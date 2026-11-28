<?php
// backfill_hot_brand_code.php：把 sp_hot_brand.code 全表按新规则重算（逻辑与 app/common.php::hotBrandCode 同一套，改动需两处同步）
// 背景：2026-11-28 起 code 不再手填，改为按名称自动推导（括号里有中文取括号内中文 > 中文跳省名/直辖市 > 英文首字母），
//       存量行仍存旧字母，跑一次本脚本让前台 /store/type 的 A-Z 分组立即正确。
// 用法（服务器上、以 root 跑——本脚本纯 PDO 直连、不碰 runtime/cache，无 www 属主文件问题）：
//   DB_PASS=*** php /www/wwwroot/new.dzyjzj.com/scripts/backfill_hot_brand_code.php dry      # 只统计+打印样例，不改库
//   DB_PASS=*** php /www/wwwroot/new.dzyjzj.com/scripts/backfill_hot_brand_code.php limit 1  # 只改 1 行跑通验证
//   DB_PASS=*** php /www/wwwroot/new.dzyjzj.com/scripts/backfill_hot_brand_code.php all      # 分批事务全量改写
// 回滚：脚本在改每行之前先把该行的 UPDATE 回滚 SQL 写入
//   /www/wwwroot/backups/new.dzyjzj.com/database/rollback_hot_brand_code_<ts>.sql
//   （先写回滚、后改库，中途崩了已改的行也能还原）；另配合 mysqldump 整表备份双保险。
// 幂等：只更新「算出来的新值 ≠ 现存值」的行，重跑 all 剩余命中应为 0。

// DB_CONF：数据库连接参数，密码走环境变量 DB_PASS，不落文件（与 scripts/reorder_goods_glm.php 同套路）
const DB_CONF = [
    'host'    => '127.0.0.1',
    'port'    => 3307,          // docker 容器 mysql8-new 映射的端口
    'db'      => 'nshop_tp8_v2',
    'user'    => 'root',
    'charset' => 'utf8mb4',
];

// BATCH：all 模式每多少行提交一次事务，500 行一批，兼顾速度与回滚粒度
const BATCH = 500;

// db()：建立 PDO 连接，关闭模拟预处理，保证 LIMIT 参数按整数下发
function db(): PDO
{
    // 从环境变量取密码，拿不到就退出，不允许空密码硬连
    $pass = getenv('DB_PASS');
    // 密码缺失直接退出
    if ($pass === false || $pass === '') {
        fwrite(STDERR, "缺少环境变量 DB_PASS\n");
        exit(2);
    }
    // host/port 显式拼上，127.0.0.1 走 TCP 而不是 socket
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', DB_CONF['host'], DB_CONF['port'], DB_CONF['db'], DB_CONF['charset']);
    // 异常模式 + 关闭模拟预处理
    $pdo = new PDO($dsn, DB_CONF['user'], $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    // 返回连接
    return $pdo;
}

// ===== 以下两个函数与 app/common.php 保持一致（2026-11-28 版）；common.php 若改规则，这里必须同步 =====

// HOT_BRAND_REGIONS：行政区划前缀白名单（剥省名/市名用），与 app/common.php 保持一致，按字节长度倒序排列
if (!defined('HOT_BRAND_REGIONS')) {
    define('HOT_BRAND_REGIONS', ['新疆维吾尔自治区', '广西壮族自治区', '宁夏回族自治区', '香港特别行政区', '澳门特别行政区', '内蒙古自治区', '呼和浩特市', '乌鲁木齐市', '西藏自治区', '黑龙江省', '石家庄市', '呼和浩特', '哈尔滨市', '乌鲁木齐', '张家港市', '连云港市', '马鞍山市', '河北省', '山西省', '辽宁省', '吉林省', '黑龙江', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '海南省', '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '台湾省', '北京市', '上海市', '天津市', '重庆市', '石家庄', '太原市', '沈阳市', '长春市', '哈尔滨', '南京市', '杭州市', '合肥市', '福州市', '南昌市', '济南市', '郑州市', '武汉市', '长沙市', '广州市', '南宁市', '海口市', '成都市', '贵阳市', '昆明市', '拉萨市', '西安市', '兰州市', '西宁市', '银川市', '深圳市', '东莞市', '佛山市', '珠海市', '中山市', '惠州市', '汕头市', '江门市', '湛江市', '茂名市', '肇庆市', '潮州市', '揭阳市', '苏州市', '无锡市', '常州市', '南通市', '昆山市', '张家港', '徐州市', '扬州市', '泰州市', '镇江市', '淮安市', '盐城市', '连云港', '宁波市', '温州市', '绍兴市', '嘉兴市', '金华市', '义乌市', '余姚市', '慈溪市', '台州市', '诸暨市', '厦门市', '泉州市', '漳州市', '莆田市', '宁德市', '赣州市', '芜湖市', '马鞍山', '青岛市', '烟台市', '威海市', '潍坊市', '淄博市', '临沂市', '济宁市', '日照市', '大连市', '鞍山市', '丹东市', '营口市', '大庆市', '唐山市', '保定市', '廊坊市', '沧州市', '邯郸市', '大同市', '包头市', '洛阳市', '株洲市', '湘潭市', '岳阳市', '常德市', '桂林市', '柳州市', '遵义市', '绵阳市', '德阳市', '宜宾市', '宝鸡市', '咸阳市', '内蒙古', '河北', '山西', '辽宁', '吉林', '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东', '海南', '四川', '贵州', '云南', '陕西', '甘肃', '青海', '台湾', '北京', '上海', '天津', '重庆', '太原', '沈阳', '长春', '南京', '杭州', '合肥', '福州', '南昌', '济南', '郑州', '武汉', '长沙', '广州', '南宁', '海口', '成都', '贵阳', '昆明', '拉萨', '西安', '兰州', '西宁', '银川', '深圳', '东莞', '佛山', '珠海', '中山', '惠州', '汕头', '江门', '湛江', '茂名', '肇庆', '潮州', '揭阳', '苏州', '无锡', '常州', '南通', '昆山', '徐州', '扬州', '泰州', '镇江', '淮安', '盐城', '宁波', '温州', '绍兴', '嘉兴', '金华', '义乌', '余姚', '慈溪', '台州', '诸暨', '厦门', '泉州', '漳州', '莆田', '宁德', '赣州', '芜湖', '青岛', '烟台', '威海', '潍坊', '淄博', '临沂', '济宁', '日照', '大连', '鞍山', '丹东', '营口', '大庆', '唐山', '保定', '廊坊', '沧州', '邯郸', '大同', '包头', '洛阳', '株洲', '湘潭', '岳阳', '常德', '桂林', '柳州', '遵义', '绵阳', '德阳', '宜宾', '宝鸡', '咸阳', '广西', '西藏', '宁夏', '新疆', '香港', '澳门']);
}

// HOT_BRAND_L2_PINYIN：GB2312 二级字库逐字拼音首字母表（生成方式与 app/common.php 相同：pinyin-pro 逐字最常用读音）
if (!defined('HOT_BRAND_L2_PINYIN')) {
    define('HOT_BRAND_L2_PINYIN', 'CQWGNSPGCGN?GYPBTYYZDXYKYGTZJNNJQMBSGZSCYJSYYFPGKBZGYDYWJKGKLJYWKPJQHYJWRDZLSYMRYPYWWCCKZNKYYGTTNJJ?YKKZYTCJNMCYLQLYPYSFQRPZSLWBTGKJFYXJWZLTBNCXJJJJTXDTTSQZYCDXXHGCKBPHFFSSTYBGMXLPBYLLBHLXSMZMYJHS?JNGHDZQYKLGJHSGQZHXQGK?ZZWYSCSCJXY?YX?DZPMDSSMZJZQJYZCJJFWQJBYZBXGZNZCPWHWXHQKMWFBPBYDTJZZKXHYLYGCFPTYJYYZPSZLFCHMQSHGMXXSXJYKDCSBBQB?FSJYHXWGZKPYLQBGLDLCDTNM?YDDKSSNGYCSGXLYZ?YPNPTSDKDYLHGYMYLCXPY?JNDQJWXQXFYYFJL?JPZRXCCQWQQSBZKYMGPLBMJRQCFLNYMYQMTQYRBZJTHZTQFRXQHXMQJCJLYQGJMSHZKBSWY?MYLTXPSYDSWLYCJQXSJNQBSCTYHBFTDCYZDJWYGHQFSXWCKQKX?BPTLPXJZSRM?BWHJLBJSLYYSMDXLCLQKXLHXJRZJMFQHXHWYWSBHTRXXGLHQHFNMGYKLDYXZPWLGGSMTCFP?JJZYLJTY?NJGBJPLQGDZYQY?XBKYS?CJSZNSLYZHZXLZCGHPXZHZNYTDSBCJKDLZ?YFFYDL?BBGQYZKXGLDNDNYSKJSHDLYXBCGYXYPKDJMMZNGMMCLGWZSZXZJFZNMLZZTHCSYDBDLLSCDDNLKJYKJSYCJLKWHQ?SDKNHCSG??HD??SHTCPLCPQYBSDMPJLPZJ?QLCDHJJYSPRCHNWJNLHLYYQYHWZPTCZGWWMZFFJQQQQYX?CLBHKDJXDGMMYDQXZLLSYGXGKJRYWZWYCLZMSSJZLDBYDCPCXYHLXCHYZJQSQQ?GMNYXPFRKSSBJLYXYSYGLNSCMHCWWMNZJJLXXHCHSYZSTTXRYCYXBYHCSMXJSZNPWGPXXT?YBG?JCXLYXDCCWZ?CWKCCSBNHCPDYZNFCYYTYCKXKYBSQKKYTQQXFCWCHCYK?LZQBSQYJQCCLMTHSYWHMKTLKJLYCXWH?QQHTQKPPQSQSCFYMMDMGBWHWLGSLLYSDLMLXPTHMJHWLJZYHZJXHTXJLHXRSWLWZJCBXMHZQXSDZPMGFCSGLSXYMQSHXPJXWMYZKSMYPLRTHBXFTPMHYXLCHLHLZYLXGSSSSTCLSLDCLRPBHZHXYYFHBMGDMYCNQQWLQHJJCYWJZY?JJDHPBLQXTQKWHLCHQX?GTLXLJXMSLJHTZKZJ?CXJCJNMFBYCSFYWYBJZGNYSDZSQYRSLJPCLPWXSDW?JBJCBCN?YTWGMP?PCLYQPCLZXSBNMSGGFNZJJBZSFZYNDXHPLQKZCZW?LSPCCJXSYZHWKYPSGXFZFCDKHJGXTLQFSGDSLQWZKXTMHSBGZMJZRGLYJBPMLMSXLZJQQHZYJCZYDJWBMJKLDDPMJ?GXYHYLXHLQYQHKYCWCJMYYXN?TJHYCCXZPCQLBZWWYTWSQCMLPMYRJCCCXFPZNZZLJPLXXYZTZLGDLTCKLYRZZGQTGJHHGJLJ?XFGFJZSLCFDQZLCLGJDJCSNZLLJPJQDCCLCJXMYZFTSXGCGSBRZXJQQCCZHGYQTJQQLZXJYLYLBCY?MCSTYLPDJBYR?GKLZYZHLYSZQLZNWCZCLLWJQJJJKDGJZ?LBBZPPGLGHTGZXYJHZMYCNQSYCYHBHGXK?MTXYXNBSKYZZGJZLQJDFCJXDYGJQJJPMGWGJJJPKQSBGBMMCJSSCLPQPDXCDYYKYPCJDDYYGYWRHJRTGZNYQLDKLJSZZGZQZJGDYKSGPZMTLCPWNJYFYZDJCNMW?SCYGLBTZCGMSSLLYXQSXXBSJSBBSGGHFJLWPMZJNLYYWDQSHZXTYYWHMCYHYWDBXBTLMSYYYFSXJCHTXXLHJHFSSXZQHFZMZCZTQCXZXRTTDJHNNYZQQMTQDMMGYYTXMJGDHCDYZBFF?LLZTDLTFXMXQZDNGWQDBDCZJDXBZGSQQDDJCMBKZFFXMKDMDSYYSZCMLJDSYNSPRSKMKMPCKLGTBQTFZSWTFGGLYPLLJZHGJJGYPZLTCSMCNBTJBQFKTHBYZGKPBBYMTDSSXTBNPDKL?YCJNYDDYKZTDHQHSYZSCT?RLLTKZLG?CLLKJLQJ?QNBDKKGHPJTZQKS?CSH?LQFMMGJNLYJBBTMLYZXDTJPLDLPCQDHZYCBZSCZBZMSLJFLKRZJSNFRGJHXPDHYJYBZGDLQCS?ZGXLBLHYXTWM?BCH?CMWYJYZLLJJYHLGNDJLSLYGKDZPZXJYYZLWCXSZFGWYYDLYHCLJSCMBJHBLYZLYCBLYDPDQYSXQZBYTDKYXJYYCNRJMPDJGKLCLJBCTBJDDBBLBLCZQRPPXJCJLZCSHLT?LJNMDDDLNGK?QHQHJHYKH?ZNMSHRPHQQJCHGMFPRXHJGDYCHGKLYRZQLCYQJNZSQTKQJYMSZSWLCFQQQXYFGGYPTQWLMCRNFKKFSYYLYBMQ?MMMYXCTPSHCPTXXZZSMPHPSHMCLMLDQFYQXSZYJDJJZZHQPDSZGLSTJBCKBXYQZYSGPSXJZQZRQTBDKYXZKHHGFLBCSMDLDGDZDBLZYYCXNNCSYBZBFGLZZXSWMSCCMQNJQSBDQSJTXXMBLTXZCLZSHZCXRQJGJYLXZFJPHYMZQQYDFQJJLZZNZJCDGZYGCTXMZYSCTLKPHTXHTLBJXJLXSCDQXCBBTJFQZFSLTJBTKQBXXJJLJCHCZDBZJDCZJDCPRNPQCJPFCZLCLZXZDMXMPHJSGZGSZZQLYLWTJPFSY?XMCJBTZYYCWMYTZSJJLQCQLWZM?LBXYFBPNLSFHTGJW?JJXXGLLJSTGSHJQLZFKCGNNDSZFD?QFHBS?QTGYLBXMMYJSZLDYDQMJJRGBJTKHDHGKBLQKBDMBYLXWCXYTTYBKMRTJZXQJBHLMHMJJZMQ?SLDCYXYQDLQC?FYWYXQHZ');
}

// gbFirstCharter：取单个汉字的拼音首字母——GB2312 区位表法，与 common.php::getFirstCharter 同实现
function gbFirstCharter(string $str): string
{
    // 空串直接返回
    if ($str === '') {
        return '';
    }
    // 取第一个字符判断是否英文字母区间，是则直接大写返回
    $fChar = mb_substr($str, 0, 1, 'utf-8');
    // A-z 区间内按英文字母处理
    if (ord($fChar) >= ord('A') && ord($fChar) <= ord('z')) return strtoupper($fChar);
    // UTF-8 转 gb2312，再转回来校验是否可逆（不可逆说明是 gb2312 覆盖不到的字符）
    $s1 = @iconv('UTF-8', 'gb2312', $fChar);
    // 转换失败（iconv 返回 false）按空串处理，最后会落到返回 null 的分支
    if ($s1 === false) $s1 = '';
    // 反向转回 UTF-8 做可逆校验
    $s2 = @iconv('gb2312', 'UTF-8', $s1);
    // 可逆则用 gb2312 字节算区码
    if ($s2 == $fChar) {
        $s = $s1;
    } else {
        // 不可逆时退回原字符，后面按字节算出来的区码不会落在任何拼音区间，返回 null
        $s = $fChar;
    }
    // 按 GB2312 双字节算出「区位偏移量」，用于匹配下面的拼音首字母区间
    $asc = ord($s[0]) * 256 + ord($s[1]) - 65536;
    // 以下区间逐段匹配拼音首字母 A-Z（A-Z 中没有 I/O/U/V，与拼音字典一致）
    if ($asc >= -20319 && $asc <= -20284) return 'A';
    if ($asc >= -20283 && $asc <= -19776) return 'B';
    if ($asc >= -19775 && $asc <= -19219) return 'C';
    if ($asc >= -19218 && $asc <= -18711) return 'D';
    if ($asc >= -18710 && $asc <= -18527) return 'E';
    if ($asc >= -18526 && $asc <= -18240) return 'F';
    if ($asc >= -18239 && $asc <= -17923) return 'G';
    if ($asc >= -17922 && $asc <= -17418) return 'H';
    if ($asc >= -17417 && $asc <= -16475) return 'J';
    if ($asc >= -16474 && $asc <= -16213) return 'K';
    if ($asc >= -16212 && $asc <= -15641) return 'L';
    if ($asc >= -15640 && $asc <= -15166) return 'M';
    if ($asc >= -15165 && $asc <= -14923) return 'N';
    if ($asc >= -14922 && $asc <= -14915) return 'O';
    if ($asc >= -14914 && $asc <= -14631) return 'P';
    if ($asc >= -14630 && $asc <= -14150) return 'Q';
    if ($asc >= -14149 && $asc <= -14091) return 'R';
    if ($asc >= -14090 && $asc <= -13319) return 'S';
    if ($asc >= -13318 && $asc <= -12839) return 'T';
    if ($asc >= -12838 && $asc <= -12557) return 'W';
    if ($asc >= -12556 && $asc <= -11848) return 'X';
    if ($asc >= -11847 && $asc <= -11056) return 'Y';
    if ($asc >= -11055 && $asc <= -10247) return 'Z';
    // 区码没落进任何区间（生僻字等）返回空串，由上层归 #
    return '';
}

// hotBrandCodeLocal：按品牌名推导首字母——括号里有中文取括号内中文；纯中文跳过省/市/直辖市前缀；英文取首字母；推不出归 #
function hotBrandCodeLocal(string $name): string
{
    // 去首尾空格；空名直接归 #
    $name = trim($name);
    // 空名没有可推导的内容
    if ($name === '') return '#';

    // 抓所有括号对（中英文括号都认），括号里含汉字的那段优先——规则3：ACES(宏致) 按「宏致」算而不是按 A
    if (preg_match_all('/[（(]([^（）()]*)[）)]/u', $name, $ms)) {
        // 多段都含中文时取最后一段
        $pick = '';
        foreach ($ms[1] as $seg) {
            // 去空格后再判断是否真含汉字，纯英文括号不切换
            $seg = trim($seg);
            // 含汉字才认定为中文别名
            if ($seg !== '' && preg_match('/[\x{4e00}-\x{9fff}]/u', $seg)) {
                // 循环覆盖成更靠后的中文段
                $pick = $seg;
            }
        }
        // 找到了含中文的括号段就改用它参与推导
        if ($pick !== '') $name = $pick;
    }

    // 规则1：首字符是英文字母 → 直接取大写首字母
    $first = mb_substr($name, 0, 1, 'utf-8');
    // A-Z 或 a-z 开头都认作英文名
    if (preg_match('/[A-Za-z]/u', $first)) {
        // 统一大写作为分组键
        return strtoupper($first);
    }

    // 规则2：中文开头 → 循环剥掉开头的行政区划前缀（白名单法，可叠加如「广东省深圳市」），见 HOT_BRAND_REGIONS 注释
    do {
        // 记录本轮剥之前的内容，用于判断是否已剥到头
        $before = $name;
        // 逐个尝试白名单前缀（已按长度倒序，长名先命中）
        foreach (HOT_BRAND_REGIONS as $p) {
            // 以该行政区名开头就剥掉这一段
            if (str_starts_with($name, $p)) {
                // 剥掉命中的前缀（前缀本身是完整 UTF-8 字符串，按字节截不会截半个字）
                $name = substr($name, strlen($p));
                // 剥到一次就重开一轮，处理叠加前缀
                break;
            }
        }
        // 白名单全不命中（剥不动）就结束循环
    } while ($name !== $before);

    // 剥完取第一个字
    $ch = mb_substr(trim($name), 0, 1, 'utf-8');
    // 不是汉字（数字、符号、空名等）不做拼音转换，直接归 #
    if ($ch === '' || !preg_match('/[\x{4e00}-\x{9fff}]/u', $ch)) return '#';
    // 先用 GB2312 区间表（一级字库）转拼音首字母
    $letter = gbFirstCharter($ch);
    // 区间表查不到（二级字库字，如 皓/鑫/瀚/钿）时走二级逐字表补查
    if ($letter === '') {
        // 把汉字转成 GB2312 双字节拿区位码
        $gb = @iconv('UTF-8', 'gb2312', $ch);
        // 转换成功、确为双字节、且行号落在二级区 0xD8-0xF7 才查逐字表
        if ($gb !== false && strlen($gb) === 2) {
            // hi=行号 lo=列号
            $hi = ord($gb[0]);
            $lo = ord($gb[1]);
            // 行列都在二级字库范围内才合法
            if ($hi >= 0xD8 && $hi <= 0xF7 && $lo >= 0xA1 && $lo <= 0xFE) {
                // 按（行-0xD8）*94+（列-0xA1）索引取表内字母
                $l2 = HOT_BRAND_L2_PINYIN[($hi - 0xD8) * 94 + ($lo - 0xA1)] ?? '?';
                // '?' 或空都视为推不出来，保持空串让下面归 #
                $letter = ($l2 !== '?' && $l2 !== '') ? $l2 : '';
            }
        }
    }
    // 推不出来归 #
    return $letter !== '' ? $letter : '#';
}

// ===== 推导逻辑结束 =====

// loadRows()：全表取出 id/name/code，用于计算与统计
function loadRows(PDO $pdo): array
{
    // 只取三个用得到的字段，code 存的是旧值
    return $pdo->query('SELECT id, name, code FROM sp_hot_brand ORDER BY id')->fetchAll();
}

// diffRows()：算出每行的新 code，返回「有变化」的行数组（id/name/old/new），并顺带统计分布
function diffRows(array $rows): array
{
    // 有变化的行收集到这里
    $changed = [];
    // 逐行计算新值
    foreach ($rows as $r) {
        // 按名称推导新首字母
        $new = hotBrandCodeLocal((string) $r['name']);
        // 与现存值相同就跳过——保证脚本幂等，重跑命中为 0
        if ($new === (string) $r['code']) continue;
        // 记录变化行：id、名称、旧值、新值
        $changed[] = ['id' => (int) $r['id'], 'name' => (string) $r['name'], 'old' => (string) $r['code'], 'new' => $new];
    }
    // 返回变化集
    return $changed;
}

// openRollback()：打开回滚 SQL 文件并写入表头注释，返回文件句柄；路径固定到备份目录，失败立即退出（备份写不进去不许跑）
function openRollback()
{
    // 回滚文件固定放备份目录，带时间戳防覆盖
    $path = '/www/wwwroot/backups/new.dzyjzj.com/database/rollback_hot_brand_code_' . date('Ymd_His') . '.sql';
    // 打不开（目录不存在/权限不足）直接退出，绝不允许「边改库边没回滚」
    $fh = fopen($path, 'w');
    if ($fh === false) {
        fwrite(STDERR, "无法创建回滚文件: $path\n");
        exit(2);
    }
    // 表头注释：用途与生成时间
    fwrite($fh, "-- sp_hot_brand.code 重算回滚（旧值→新值的反向 UPDATE，每行改库前先写入）\n");
    fwrite($fh, "-- 生成时间: " . date('Y-m-d H:i:s') . "\n\n");
    // 把路径打印出来供记录
    echo "回滚文件: $path\n";
    // 返回句柄
    return $fh;
}

// applyChanged()：把变化行按事务分批落库；每行先写回滚 SQL 并 fflush，再执行 UPDATE（先写回滚后改库）
function applyChanged(PDO $pdo, array $changed, int $limit): void
{
    // 打开回滚文件（失败即退出）
    $fh = openRollback();
    // 超出 limit 的行截掉；limit<=0 表示不限（all 模式）
    if ($limit > 0) {
        // 只取前 N 行做单条验证
        $changed = array_slice($changed, 0, $limit);
    }
    // 预编译按 id 更新 code 的语句
    $stmt = $pdo->prepare('UPDATE sp_hot_brand SET code = ? WHERE id = ?');
    // 分批计数器
    $done = 0;
    // 开启本批事务
    $pdo->beginTransaction();
    try {
        // 逐行处理变化集
        foreach ($changed as $c) {
            // 先把「新值改回旧值」的回滚 SQL 写进文件并立刻刷盘，之后才动库
            fwrite($fh, sprintf("UPDATE sp_hot_brand SET code = '%s' WHERE id = %d;\n", str_replace("'", "''", $c['old']), $c['id']));
            fflush($fh);
            // 执行 UPDATE：id 精确匹配，只动 code 一列
            $stmt->execute([$c['new'], $c['id']]);
            // 计数器累加
            $done++;
            // 达到一批的量就提交并开新事务
            if ($done % BATCH === 0) {
                // 提交本批事务
                $pdo->commit();
                // 进度打印
                echo "已提交 $done 行\n";
                // 开启下一批事务
                $pdo->beginTransaction();
            }
        }
        // 提交最后一批
        $pdo->commit();
    } catch (Throwable $e) {
        // 出任何异常立刻回滚当前事务，已提交批次靠回滚 SQL 还原
        if ($pdo->inTransaction()) $pdo->rollBack();
        // 关闭回滚文件
        fclose($fh);
        // 打印异常信息并退出
        fwrite(STDERR, '执行失败已 ROLLBACK: ' . $e->getMessage() . "\n");
        exit(1);
    }
    // 关闭回滚文件
    fclose($fh);
    // 打印本次实际改写行数
    echo "共改写 $done 行\n";
}

// main：按命令行参数分发 dry / limit N / all
$mode = $argv[1] ?? 'dry';
// 连接数据库
$pdo = db();
// 全表载入并统计
$rows = loadRows($pdo);
// 计算变化集
$changed = diffRows($rows);
// 打印总行数
echo '总行数: ' . count($rows) . "\n";
// 打印将改写的行数
echo '将改写: ' . count($changed) . " 行\n";

// dry：只打印样例不动库
if ($mode === 'dry') {
    // 打印前 50 条变化样例：id | 旧 → 新 | 名称
    echo str_repeat('-', 60) . "\n";
    foreach (array_slice($changed, 0, 50) as $c) {
        echo sprintf("%6d | %s → %s | %s\n", $c['id'], $c['old'], $c['new'], $c['name']);
    }
    // 样例超过 50 条时提示剩余未打印
    if (count($changed) > 50) {
        echo '… 其余 ' . (count($changed) - 50) . " 行未打印\n";
    }
    // dry 到此结束
    exit(0);
}

// limit N：只改前 N 行，用于先单条验证再放大
if ($mode === 'limit') {
    // 取命令行第二个参数作为 N，缺省 1
    $n = max(1, (int) ($argv[2] ?? 1));
    // 按限额执行
    applyChanged($pdo, $changed, $n);
    // 执行完退出
    exit(0);
}

// all：全量分批改写
if ($mode === 'all') {
    // 全量执行
    applyChanged($pdo, $changed, 0);
    // 幂等复核：重新载入并 diff，剩余应为 0
    $left = count(diffRows(loadRows($pdo)));
    // 打印复核结果
    echo "复核剩余待改: $left 行（应为 0）\n";
    // 正常退出
    exit(0);
}

// 未知模式给出用法提示
fwrite(STDERR, "未知模式: $mode（可用: dry / limit N / all）\n");
exit(1);

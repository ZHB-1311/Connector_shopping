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
    define('HOT_BRAND_REGIONS', ['内蒙古阿拉善高新技术产业开发区', '双江拉祜族佤族布朗族傣族自治县', '积石山保安族东乡族撒拉族自治县', '河北衡水高新技术产业开发区', '包头稀土高新技术产业开发区', '长春净月高新技术产业开发区', '合肥新站高新技术产业开发区', '中新苏滁高新技术产业开发区', '新乡市平原城乡一体化示范区', '镇沅彝族哈尼族拉祜族自治县', '石家庄高新技术产业开发区', '威海火炬高技术产业开发区', '郑州航空港经济综合实验区', '平顶山高新技术产业开发区', '平顶山市城乡一体化示范区', '湖南湘潭高新技术产业园区', '湖南衡阳高新技术产业园区', '湖南益阳高新技术产业园区', '元江哈尼族彝族傣族自治县', '孟连傣族拉祜族佤族自治县', '黔西南布依族苗族自治州', '克孜勒苏柯尔克孜自治州', '自治区直辖县级行政区划', '河北唐山芦台经济开发区', '唐山高新技术产业开发区', '河北唐山海港经济开发区', '秦皇岛市经济技术开发区', '保定高新技术产业开发区', '承德高新技术产业开发区', '沧州高新技术产业开发区', '山西转型综合改革示范区', '呼和浩特经济技术开发区', '莫力达瓦达斡尔族自治旗', '喀喇沁左翼蒙古族自治县', '长春高新技术产业开发区', '长春汽车经济技术开发区', '吉林高新技术产业开发区', '前郭尔罗斯蒙古族自治县', '大庆高新技术产业开发区', '合肥高新技术产业开发区', '安徽芜湖三山经济开发区', '宿州马鞍山现代产业园区', '济南高新技术产业开发区', '烟台高新技术产业开发区', '潍坊滨海经济技术开发区', '济宁高新技术产业开发区', '威海临港经济技术开发区', '临沂高新技术产业开发区', '郑州高新技术产业开发区', '洛阳高新技术产业开发区', '安阳高新技术产业开发区', '新乡高新技术产业开发区', '南阳高新技术产业开发区', '南阳市城乡一体化示范区', '豫东综合物流产业聚集区', '信阳高新技术产业开发区', '湖南衡阳松木经济开发区', '中沙群岛的岛礁及其海域', '威宁彝族回族苗族自治县', '金平苗族瑶族傣族自治县', '塔什库尔干塔吉克自治县', '恩施土家族苗族自治州', '湘西土家族苗族自治州', '黔东南苗族侗族自治州', '黔南布依族苗族自治州', '红河哈尼族彝族自治州', '德宏傣族景颇族自治州', '海西蒙古族藏族自治州', '围场满族蒙古族自治县', '吉林中国新加坡食品区', '杜尔伯特蒙古族自治县', '连云港经济技术开发区', '蚌埠市高新技术开发区', '阜阳合肥现代产业园区', '焦作城乡一体化示范区', '河南三门峡经济开发区', '河南驻马店经济开发区', '秀山土家族苗族自治县', '酉阳土家族苗族自治县', '彭水苗族土家族自治县', '道真仡佬族苗族自治县', '务川仡佬族苗族自治县', '镇宁布依族苗族自治县', '关岭布依族苗族自治县', '紫云苗族布依族自治县', '印江土家族苗族自治县', '宁洱哈尼族彝族自治县', '江城哈尼族彝族自治县', '贡山独龙族怒族自治县', '兰坪白族普米族自治县', '西藏文化旅游创意园区', '阿克塞哈萨克族自治县', '和布克赛尔蒙古自治县', '省直辖县级行政区划', '阿坝藏族羌族自治州', '文山壮族苗族自治州', '西双版纳傣族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '石家庄循环化工园区', '邯郸经济技术开发区', '河北邢台经济开发区', '张家口市察北管理区', '张家口市塞北管理区', '河北沧州经济开发区', '廊坊经济技术开发区', '山西大同经济开发区', '山西朔州经济开发区', '达尔罕茂明安联合旗', '通辽经济技术开发区', '乌拉盖管理区管委会', '长春经济技术开发区', '吉林松原经济开发区', '吉林白城经济开发区', '徐州经济技术开发区', '南通经济技术开发区', '淮安经济技术开发区', '盐城经济技术开发区', '扬州经济技术开发区', '宿迁经济技术开发区', '合肥经济技术开发区', '芜湖经济技术开发区', '安徽安庆经济开发区', '滁州经济技术开发区', '阜阳经济技术开发区', '宿州经济技术开发区', '东营经济技术开发区', '烟台经济技术开发区', '威海经济技术开发区', '日照经济技术开发区', '菏泽经济技术开发区', '菏泽高新技术开发区', '郑州经济技术开发区', '鹤壁经济技术开发区', '新乡经济技术开发区', '濮阳经济技术开发区', '许昌经济技术开发区', '漯河经济技术开发区', '河南商丘经济开发区', '荆州经济技术开发区', '常德市西洞庭管理区', '益阳市大通湖管理区', '永州经济技术开发区', '永州市回龙圩管理区', '靖州苗族侗族自治县', '连山壮族瑶族自治县', '保亭黎族苗族自治县', '琼中黎族苗族自治县', '禄劝彝族苗族自治县', '寻甸回族彝族自治县', '新平彝族傣族自治县', '景谷傣族彝族自治县', '耿马傣族佤族自治县', '巍山彝族回族自治县', '格尔木藏青工业园区', '拉萨经济技术开发区', '大通回族土族自治县', '民和回族土族自治县', '巴里坤哈萨克自治县', '察布查尔锡伯自治县', '新疆维吾尔自治区', '延边朝鲜族自治州', '怒江傈僳族自治州', '伊犁哈萨克自治州', '唐山市汉沽管理区', '张家口经济开发区', '五台山风景名胜区', '阜新蒙古族自治县', '长白朝鲜族自治县', '梅里斯达斡尔族区', '蚌埠市经济开发区', '宣城市经济开发区', '东营港经济开发区', '河南濮阳工业园区', '长阳土家族自治县', '五峰土家族自治县', '岳阳市屈原管理区', '怀化市洪江管理区', '罗城仫佬族自治县', '环江毛南族自治县', '石柱土家族自治县', '沿河土家族自治县', '玉龙纳西族自治县', '墨江哈尼族自治县', '澜沧拉祜族自治县', '维西傈僳族自治县', '张家川回族自治县', '肃南裕固族自治县', '肃北蒙古族自治县', '循化撒拉族自治县', '河南蒙古族自治县', '大柴旦行政委员会', '木垒哈萨克自治县', '广西壮族自治区', '宁夏回族自治区', '甘孜藏族自治州', '凉山彝族自治州', '楚雄彝族自治州', '大理白族自治州', '迪庆藏族自治州', '临夏回族自治州', '甘南藏族自治州', '海北藏族自治州', '黄南藏族自治州', '海南藏族自治州', '果洛藏族自治州', '玉树藏族自治州', '昌吉回族自治州', '青龙满族自治县', '丰宁满族自治县', '宽城满族自治县', '孟村回族自治县', '大厂回族自治县', '科尔沁左翼中旗', '科尔沁左翼后旗', '鄂温克族自治旗', '察哈尔右翼前旗', '察哈尔右翼中旗', '察哈尔右翼后旗', '科尔沁右翼前旗', '科尔沁右翼中旗', '岫岩满族自治县', '新宾满族自治县', '清原满族自治县', '本溪满族自治县', '桓仁满族自治县', '宽甸满族自治县', '吉林经济开发区', '伊通满族自治县', '景宁畲族自治县', '周口临港开发区', '湘潭昭山示范区', '湘潭九华示范区', '城步苗族自治县', '江华瑶族自治县', '麻阳苗族自治县', '新晃侗族自治县', '芷江侗族自治县', '通道侗族自治县', '乳源瑶族自治县', '连南瑶族自治县', '融水苗族自治县', '三江侗族自治县', '龙胜各族自治县', '恭城瑶族自治县', '隆林各族自治县', '富川瑶族自治县', '巴马瑶族自治县', '都安瑶族自治县', '大化瑶族自治县', '金秀瑶族自治县', '白沙黎族自治县', '昌江黎族自治县', '乐东黎族自治县', '陵水黎族自治县', '北川羌族自治县', '峨边彝族自治县', '马边彝族自治县', '木里藏族自治县', '玉屏侗族自治县', '松桃苗族自治县', '三都水族自治县', '石林彝族自治县', '峨山彝族自治县', '宁蒗彝族自治县', '景东彝族自治县', '西盟佤族自治县', '沧源佤族自治县', '屏边苗族自治县', '河口瑶族自治县', '漾濞彝族自治县', '南涧彝族自治县', '天祝藏族自治县', '互助土族自治县', '化隆回族自治县', '门源回族自治县', '焉耆回族自治县', '香港特别行政区', '澳门特别行政区', '内蒙古自治区', '大兴安岭地区', '邯郸冀南新区', '保定白沟新城', '鹰手营子矿区', '沧州渤海新区', '衡水滨湖新区', '白云鄂博矿区', '阿鲁科尔沁旗', '鄂伦春自治旗', '新巴尔虎左旗', '新巴尔虎右旗', '东乌珠穆沁旗', '西乌珠穆沁旗', '苏州工业园区', '德州天衢新区', '龙感湖管理区', '达孜工业园区', '东乡族自治县', '西藏自治区', '新疆维吾尔', '呼和浩特市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市', '锡林郭勒盟', '齐齐哈尔市', '乌鲁木齐市', '克拉玛依市', '阿克苏地区', '阿勒泰地区', '北戴河新区', '土默特左旗', '和林格尔县', '土默特右旗', '克什克腾旗', '霍林郭勒市', '鄂托克前旗', '伊金霍洛旗', '扎赉诺尔区', '陈巴尔虎旗', '额尔古纳市', '乌拉特前旗', '乌拉特中旗', '乌拉特后旗', '乌兰浩特市', '二连浩特市', '锡林浩特市', '苏尼特左旗', '苏尼特右旗', '阿拉善左旗', '阿拉善右旗', '富拉尔基区', '五大连池市', '加格达奇区', '管城回族区', '顺河回族区', '瀍河回族区', '神农架林区', '香格里拉市', '堆龙德庆区', '墨竹工卡县', '工布江达县', '沙依巴克区', '乌鲁木齐县', '克拉玛依区', '吉木萨尔县', '阿拉山口市', '霍尔果斯市', '图木舒克市', '可克达拉市', '黑龙江省', '广西壮族', '宁夏回族', '石家庄市', '秦皇岛市', '张家口市', '呼和浩特', '鄂尔多斯', '呼伦贝尔', '巴彦淖尔', '乌兰察布', '阿拉善盟', '葫芦岛市', '哈尔滨市', '齐齐哈尔', '双鸭山市', '佳木斯市', '七台河市', '牡丹江市', '连云港市', '马鞍山市', '景德镇市', '平顶山市', '三门峡市', '驻马店市', '张家界市', '防城港市', '攀枝花市', '六盘水市', '日喀则市', '阿里地区', '嘉峪关市', '石嘴山市', '乌鲁木齐', '克拉玛依', '吐鲁番市', '喀什地区', '和田地区', '塔城地区', '石景山区', '门头沟区', '滨海新区', '井陉矿区', '曹妃甸区', '山海关区', '北戴河区', '峰峰矿区', '高碑店市', '下花园区', '杏花岭区', '尖草坪区', '万柏林区', '托克托县', '清水河县', '昆都仑区', '海勃湾区', '元宝山区', '巴林左旗', '巴林右旗', '翁牛特旗', '喀喇沁旗', '科尔沁区', '扎鲁特旗', '康巴什区', '达拉特旗', '准格尔旗', '鄂托克旗', '海拉尔区', '满洲里市', '牙克石市', '扎兰屯市', '杭锦后旗', '四子王旗', '阿尔山市', '扎赉特旗', '阿巴嘎旗', '太仆寺旗', '正镶白旗', '额济纳旗', '苏家屯区', '沈北新区', '沙河口区', '甘井子区', '旅顺口区', '普兰店区', '瓦房店市', '鲅鱼圈区', '大石桥市', '清河门区', '弓长岭区', '太子河区', '双台子区', '兴隆台区', '调兵山市', '公主岭市', '二道江区', '梅河口市', '昂昂溪区', '碾子山区', '城子河区', '四方台区', '萨尔图区', '让胡路区', '大箐山县', '茄子河区', '绥芬河市', '浦东新区', '雨花台区', '张家港市', '清江浦区', '镇江新区', '龙子湖区', '田家庵区', '谢家集区', '八公山区', '武夷山市', '青云谱区', '青山湖区', '红谷滩区', '共青城市', '井冈山市', '台儿庄区', '东昌府区', '禹王台区', '东西湖区', '黄石港区', '西塞山区', '丹江口市', '伍家岗区', '老河口市', '梁子湖区', '岳阳楼区', '武陵源区', '冷水滩区', '冷水江市', '西乡塘区', '铁山港区', '金城江区', '西沙群岛', '南沙群岛', '五指山市', '大渡口区', '沙坪坝区', '九龙坡区', '龙泉驿区', '青白江区', '都江堰市', '自流井区', '龙马潭区', '五通桥区', '金口河区', '峨眉山市', '马尔康市', '九寨沟县', '若尔盖县', '观山湖区', '六枝特区', '红花岗区', '七星关区', '麻栗坡县', '桑珠孜区', '南木林县', '谢通门县', '聂拉木县', '类乌齐县', '浪卡子县', '七里河区', '兰州新区', '曲麻莱县', '格尔木市', '德令哈市', '大武口区', '红寺堡区', '青铜峡市', '沙坡头区', '水磨沟区', '头屯河区', '达坂城区', '独山子区', '白碱滩区', '乌尔禾区', '托克逊县', '呼图壁县', '玛纳斯县', '库尔勒市', '阿克苏市', '阿瓦提县', '阿图什市', '阿克陶县', '阿合奇县', '英吉沙县', '麦盖提县', '岳普湖县', '特克斯县', '尼勒克县', '阿勒泰市', '布尔津县', '哈巴河县', '吉木乃县', '石河子市', '阿拉尔市', '五家渠市', '铁门关市', '胡杨河市', '北京市', '天津市', '河北省', '山西省', '内蒙古', '辽宁省', '吉林省', '黑龙江', '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '海南省', '重庆市', '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '石家庄', '唐山市', '秦皇岛', '邯郸市', '邢台市', '保定市', '张家口', '承德市', '沧州市', '廊坊市', '衡水市', '太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市', '包头市', '乌海市', '赤峰市', '通辽市', '兴安盟', '沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛', '长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市', '哈尔滨', '鸡西市', '鹤岗市', '双鸭山', '大庆市', '伊春市', '佳木斯', '七台河', '牡丹江', '黑河市', '绥化市', '南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市', '杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市', '合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市', '福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市', '南昌市', '景德镇', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '抚州市', '上饶市', '济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市', '郑州市', '开封市', '洛阳市', '平顶山', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡', '南阳市', '商丘市', '信阳市', '周口市', '驻马店', '武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市', '长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界', '益阳市', '郴州市', '永州市', '怀化市', '娄底市', '广州市', '韶关市', '深圳市', '珠海市', '汕头市', '佛山市', '江门市', '湛江市', '茂名市', '肇庆市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市', '南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市', '海口市', '三亚市', '三沙市', '儋州市', '成都市', '自贡市', '攀枝花', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市', '贵阳市', '六盘水', '遵义市', '安顺市', '毕节市', '铜仁市', '昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市', '拉萨市', '日喀则', '昌都市', '林芝市', '山南市', '那曲市', '西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市', '兰州市', '嘉峪关', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市', '西宁市', '海东市', '银川市', '石嘴山', '吴忠市', '固原市', '中卫市', '吐鲁番', '哈密市', '东城区', '西城区', '朝阳区', '丰台区', '海淀区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区', '和平区', '河东区', '河西区', '南开区', '河北区', '红桥区', '东丽区', '西青区', '津南区', '北辰区', '武清区', '宝坻区', '宁河区', '静海区', '蓟州区', '长安区', '桥西区', '新华区', '裕华区', '藁城区', '鹿泉区', '栾城区', '井陉县', '正定县', '行唐县', '灵寿县', '高邑县', '深泽县', '赞皇县', '无极县', '平山县', '元氏县', '辛集市', '晋州市', '新乐市', '路南区', '路北区', '古冶区', '开平区', '丰南区', '丰润区', '滦南县', '乐亭县', '迁西县', '玉田县', '遵化市', '迁安市', '滦州市', '海港区', '抚宁区', '昌黎县', '卢龙县', '邯山区', '丛台区', '复兴区', '肥乡区', '永年区', '临漳县', '成安县', '大名县', '鸡泽县', '广平县', '馆陶县', '曲周县', '武安市', '襄都区', '信都区', '任泽区', '南和区', '临城县', '内丘县', '柏乡县', '隆尧县', '宁晋县', '巨鹿县', '新河县', '广宗县', '平乡县', '清河县', '临西县', '南宫市', '沙河市', '竞秀区', '莲池区', '满城区', '清苑区', '徐水区', '涞水县', '阜平县', '定兴县', '高阳县', '容城县', '涞源县', '望都县', '安新县', '曲阳县', '顺平县', '博野县', '涿州市', '定州市', '安国市', '桥东区', '宣化区', '万全区', '崇礼区', '张北县', '康保县', '沽源县', '尚义县', '阳原县', '怀安县', '怀来县', '涿鹿县', '赤城县', '双桥区', '双滦区', '承德县', '兴隆县', '滦平县', '隆化县', '平泉市', '运河区', '东光县', '海兴县', '盐山县', '肃宁县', '南皮县', '吴桥县', '泊头市', '任丘市', '黄骅市', '河间市', '安次区', '广阳区', '固安县', '永清县', '香河县', '大城县', '文安县', '霸州市', '三河市', '桃城区', '冀州区', '枣强县', '武邑县', '武强县', '饶阳县', '安平县', '故城县', '阜城县', '深州市', '小店区', '迎泽区', '晋源区', '清徐县', '阳曲县', '娄烦县', '古交市', '新荣区', '平城区', '云冈区', '云州区', '阳高县', '天镇县', '广灵县', '灵丘县', '浑源县', '左云县', '平定县', '潞州区', '上党区', '屯留区', '潞城区', '襄垣县', '平顺县', '黎城县', '壶关县', '长子县', '武乡县', '沁源县', '沁水县', '阳城县', '陵川县', '泽州县', '高平市', '朔城区', '平鲁区', '山阴县', '右玉县', '怀仁市', '榆次区', '太谷区', '榆社县', '左权县', '和顺县', '昔阳县', '寿阳县', '平遥县', '灵石县', '介休市', '盐湖区', '临猗县', '万荣县', '闻喜县', '稷山县', '新绛县', '垣曲县', '平陆县', '芮城县', '永济市', '河津市', '忻府区', '定襄县', '五台县', '繁峙县', '宁武县', '静乐县', '神池县', '五寨县', '岢岚县', '河曲县', '保德县', '偏关县', '原平市', '尧都区', '曲沃县', '翼城县', '襄汾县', '洪洞县', '安泽县', '浮山县', '乡宁县', '大宁县', '永和县', '汾西县', '侯马市', '霍州市', '离石区', '文水县', '交城县', '柳林县', '石楼县', '方山县', '中阳县', '交口县', '孝义市', '汾阳市', '新城区', '回民区', '玉泉区', '赛罕区', '武川县', '东河区', '青山区', '石拐区', '九原区', '固阳县', '海南区', '乌达区', '红山区', '松山区', '林西县', '宁城县', '敖汉旗', '开鲁县', '库伦旗', '奈曼旗', '东胜区', '杭锦旗', '乌审旗', '阿荣旗', '根河市', '临河区', '五原县', '磴口县', '集宁区', '卓资县', '化德县', '商都县', '兴和县', '凉城县', '丰镇市', '突泉县', '镶黄旗', '正蓝旗', '多伦县', '沈河区', '大东区', '皇姑区', '铁西区', '浑南区', '于洪区', '辽中区', '康平县', '法库县', '新民市', '中山区', '西岗区', '金州区', '长海县', '庄河市', '铁东区', '立山区', '千山区', '台安县', '海城市', '新抚区', '东洲区', '望花区', '顺城区', '抚顺县', '平山区', '溪湖区', '明山区', '南芬区', '元宝区', '振兴区', '振安区', '东港市', '凤城市', '古塔区', '凌河区', '太和区', '黑山县', '凌海市', '北镇市', '站前区', '西市区', '老边区', '盖州市', '海州区', '新邱区', '太平区', '细河区', '彰武县', '白塔区', '文圣区', '宏伟区', '辽阳县', '灯塔市', '大洼区', '盘山县', '银州区', '清河区', '铁岭县', '西丰县', '昌图县', '开原市', '双塔区', '龙城区', '朝阳县', '建平县', '北票市', '凌源市', '连山区', '龙港区', '南票区', '绥中县', '建昌县', '兴城市', '南关区', '宽城区', '二道区', '绿园区', '双阳区', '九台区', '农安县', '榆树市', '德惠市', '昌邑区', '龙潭区', '船营区', '丰满区', '永吉县', '蛟河市', '桦甸市', '舒兰市', '磐石市', '梨树县', '双辽市', '龙山区', '西安区', '东丰县', '东辽县', '东昌区', '通化县', '辉南县', '柳河县', '集安市', '浑江区', '江源区', '抚松县', '靖宇县', '临江市', '宁江区', '长岭县', '乾安县', '扶余市', '洮北区', '镇赉县', '通榆县', '洮南市', '大安市', '延吉市', '图们市', '敦化市', '珲春市', '龙井市', '和龙市', '汪清县', '安图县', '道里区', '南岗区', '道外区', '平房区', '松北区', '香坊区', '呼兰区', '阿城区', '双城区', '依兰县', '方正县', '巴彦县', '木兰县', '通河县', '延寿县', '尚志市', '五常市', '龙沙区', '建华区', '铁锋区', '龙江县', '依安县', '泰来县', '甘南县', '富裕县', '克山县', '克东县', '拜泉县', '讷河市', '鸡冠区', '恒山区', '滴道区', '梨树区', '麻山区', '鸡东县', '虎林市', '密山市', '向阳区', '工农区', '南山区', '兴安区', '东山区', '兴山区', '萝北县', '绥滨县', '尖山区', '岭东区', '宝山区', '集贤县', '友谊县', '宝清县', '饶河县', '龙凤区', '红岗区', '大同区', '肇州县', '肇源县', '林甸县', '伊美区', '乌翠区', '友好区', '嘉荫县', '汤旺县', '丰林县', '南岔县', '金林区', '铁力市', '前进区', '东风区', '桦南县', '桦川县', '汤原县', '同江市', '富锦市', '抚远市', '新兴区', '桃山区', '勃利县', '东安区', '阳明区', '爱民区', '林口县', '海林市', '宁安市', '穆棱市', '东宁市', '爱辉区', '逊克县', '孙吴县', '北安市', '嫩江市', '北林区', '望奎县', '兰西县', '青冈县', '庆安县', '明水县', '绥棱县', '安达市', '肇东市', '海伦市', '漠河市', '呼玛县', '塔河县', '松岭区', '新林区', '呼中区', '黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '嘉定区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区', '玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '江宁区', '六合区', '溧水区', '高淳区', '锡山区', '惠山区', '滨湖区', '梁溪区', '新吴区', '江阴市', '宜兴市', '云龙区', '贾汪区', '泉山区', '铜山区', '睢宁县', '新沂市', '邳州市', '天宁区', '钟楼区', '新北区', '武进区', '金坛区', '溧阳市', '虎丘区', '吴中区', '相城区', '姑苏区', '吴江区', '常熟市', '昆山市', '太仓市', '崇川区', '海门区', '如东县', '启东市', '如皋市', '海安市', '连云区', '赣榆区', '东海县', '灌云县', '灌南县', '淮安区', '淮阴区', '洪泽区', '涟水县', '盱眙县', '金湖县', '亭湖区', '盐都区', '大丰区', '响水县', '滨海县', '阜宁县', '射阳县', '建湖县', '东台市', '广陵区', '邗江区', '江都区', '宝应县', '仪征市', '高邮市', '京口区', '润州区', '丹徒区', '丹阳市', '扬中市', '句容市', '海陵区', '高港区', '姜堰区', '兴化市', '靖江市', '泰兴市', '宿城区', '宿豫区', '沭阳县', '泗阳县', '泗洪县', '上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '富阳区', '临安区', '临平区', '钱塘区', '桐庐县', '淳安县', '建德市', '海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市', '鹿城区', '龙湾区', '瓯海区', '洞头区', '永嘉县', '平阳县', '苍南县', '文成县', '泰顺县', '瑞安市', '乐清市', '龙港市', '南湖区', '秀洲区', '嘉善县', '海盐县', '海宁市', '平湖市', '桐乡市', '吴兴区', '南浔区', '德清县', '长兴县', '安吉县', '越城区', '柯桥区', '上虞区', '新昌县', '诸暨市', '嵊州市', '婺城区', '金东区', '武义县', '浦江县', '磐安县', '兰溪市', '义乌市', '东阳市', '永康市', '柯城区', '衢江区', '常山县', '开化县', '龙游县', '江山市', '定海区', '岱山县', '嵊泗县', '椒江区', '黄岩区', '路桥区', '三门县', '天台县', '仙居县', '温岭市', '临海市', '玉环市', '莲都区', '青田县', '缙云县', '遂昌县', '松阳县', '云和县', '庆元县', '龙泉市', '瑶海区', '庐阳区', '蜀山区', '包河区', '长丰县', '肥东县', '肥西县', '庐江县', '巢湖市', '镜湖区', '鸠江区', '弋江区', '湾沚区', '繁昌区', '南陵县', '无为市', '蚌山区', '禹会区', '淮上区', '怀远县', '五河县', '固镇县', '大通区', '潘集区', '凤台县', '花山区', '雨山区', '博望区', '当涂县', '含山县', '杜集区', '相山区', '烈山区', '濉溪县', '铜官区', '义安区', '枞阳县', '迎江区', '大观区', '宜秀区', '怀宁县', '太湖县', '宿松县', '望江县', '岳西县', '桐城市', '潜山市', '屯溪区', '黄山区', '徽州区', '休宁县', '祁门县', '琅琊区', '南谯区', '来安县', '全椒县', '定远县', '凤阳县', '天长市', '明光市', '颍州区', '颍东区', '颍泉区', '临泉县', '太和县', '阜南县', '颍上县', '界首市', '埇桥区', '砀山县', '灵璧县', '金安区', '裕安区', '叶集区', '霍邱县', '舒城县', '金寨县', '霍山县', '谯城区', '涡阳县', '蒙城县', '利辛县', '贵池区', '东至县', '石台县', '青阳县', '宣州区', '郎溪县', '绩溪县', '旌德县', '宁国市', '广德市', '台江区', '仓山区', '马尾区', '晋安区', '长乐区', '闽侯县', '连江县', '罗源县', '闽清县', '永泰县', '平潭县', '福清市', '思明区', '海沧区', '湖里区', '集美区', '同安区', '翔安区', '城厢区', '涵江区', '荔城区', '秀屿区', '仙游县', '三元区', '沙县区', '明溪县', '清流县', '宁化县', '大田县', '尤溪县', '将乐县', '泰宁县', '建宁县', '永安市', '鲤城区', '丰泽区', '洛江区', '泉港区', '惠安县', '安溪县', '永春县', '德化县', '金门县', '石狮市', '晋江市', '南安市', '芗城区', '龙文区', '龙海区', '长泰区', '云霄县', '漳浦县', '诏安县', '东山县', '南靖县', '平和县', '华安县', '延平区', '建阳区', '顺昌县', '浦城县', '光泽县', '松溪县', '政和县', '邵武市', '建瓯市', '新罗区', '永定区', '长汀县', '上杭县', '武平县', '连城县', '漳平市', '蕉城区', '霞浦县', '古田县', '屏南县', '寿宁县', '周宁县', '柘荣县', '福安市', '福鼎市', '东湖区', '新建区', '南昌县', '安义县', '进贤县', '昌江区', '珠山区', '浮梁县', '乐平市', '安源区', '湘东区', '莲花县', '上栗县', '芦溪县', '濂溪区', '浔阳区', '柴桑区', '武宁县', '修水县', '永修县', '德安县', '都昌县', '湖口县', '彭泽县', '瑞昌市', '庐山市', '渝水区', '分宜县', '月湖区', '余江区', '贵溪市', '章贡区', '南康区', '赣县区', '信丰县', '大余县', '上犹县', '崇义县', '安远县', '定南县', '全南县', '宁都县', '于都县', '兴国县', '会昌县', '寻乌县', '石城县', '瑞金市', '龙南市', '吉州区', '青原区', '吉安县', '吉水县', '峡江县', '新干县', '永丰县', '泰和县', '遂川县', '万安县', '安福县', '永新县', '袁州区', '奉新县', '万载县', '上高县', '宜丰县', '靖安县', '铜鼓县', '丰城市', '樟树市', '高安市', '临川区', '东乡区', '南城县', '黎川县', '南丰县', '崇仁县', '乐安县', '宜黄县', '金溪县', '资溪县', '广昌县', '信州区', '广丰区', '广信区', '玉山县', '铅山县', '横峰县', '弋阳县', '余干县', '鄱阳县', '万年县', '婺源县', '德兴市', '历下区', '市中区', '槐荫区', '天桥区', '历城区', '长清区', '章丘区', '济阳区', '莱芜区', '钢城区', '平阴县', '商河县', '市南区', '市北区', '黄岛区', '崂山区', '李沧区', '城阳区', '即墨区', '胶州市', '平度市', '莱西市', '淄川区', '张店区', '博山区', '临淄区', '周村区', '桓台县', '高青县', '沂源县', '薛城区', '峄城区', '山亭区', '滕州市', '东营区', '河口区', '垦利区', '利津县', '广饶县', '芝罘区', '福山区', '牟平区', '莱山区', '蓬莱区', '龙口市', '莱阳市', '莱州市', '招远市', '栖霞市', '海阳市', '潍城区', '寒亭区', '坊子区', '奎文区', '临朐县', '昌乐县', '青州市', '诸城市', '寿光市', '安丘市', '高密市', '昌邑市', '任城区', '兖州区', '微山县', '鱼台县', '金乡县', '嘉祥县', '汶上县', '泗水县', '梁山县', '曲阜市', '邹城市', '泰山区', '岱岳区', '宁阳县', '东平县', '新泰市', '肥城市', '环翠区', '文登区', '荣成市', '乳山市', '东港区', '岚山区', '五莲县', '兰山区', '罗庄区', '沂南县', '郯城县', '沂水县', '兰陵县', '平邑县', '莒南县', '蒙阴县', '临沭县', '德城区', '陵城区', '宁津县', '庆云县', '临邑县', '齐河县', '平原县', '夏津县', '武城县', '乐陵市', '禹城市', '茌平区', '阳谷县', '东阿县', '高唐县', '临清市', '滨城区', '沾化区', '惠民县', '阳信县', '无棣县', '博兴县', '邹平市', '牡丹区', '定陶区', '成武县', '巨野县', '郓城县', '鄄城县', '东明县', '中原区', '二七区', '金水区', '上街区', '惠济区', '中牟县', '巩义市', '荥阳市', '新密市', '新郑市', '登封市', '龙亭区', '祥符区', '通许县', '尉氏县', '兰考县', '老城区', '西工区', '涧西区', '偃师区', '孟津区', '洛龙区', '新安县', '栾川县', '汝阳县', '宜阳县', '洛宁县', '伊川县', '卫东区', '石龙区', '湛河区', '宝丰县', '鲁山县', '舞钢市', '汝州市', '文峰区', '北关区', '殷都区', '龙安区', '安阳县', '汤阴县', '内黄县', '林州市', '鹤山区', '山城区', '淇滨区', '红旗区', '卫滨区', '凤泉区', '牧野区', '新乡县', '获嘉县', '原阳县', '延津县', '封丘县', '卫辉市', '辉县市', '长垣市', '解放区', '中站区', '马村区', '山阳区', '修武县', '博爱县', '武陟县', '沁阳市', '孟州市', '华龙区', '清丰县', '南乐县', '台前县', '濮阳县', '魏都区', '建安区', '鄢陵县', '襄城县', '禹州市', '长葛市', '源汇区', '郾城区', '召陵区', '舞阳县', '临颍县', '湖滨区', '陕州区', '渑池县', '卢氏县', '义马市', '灵宝市', '宛城区', '卧龙区', '南召县', '方城县', '西峡县', '镇平县', '内乡县', '淅川县', '社旗县', '唐河县', '新野县', '桐柏县', '邓州市', '梁园区', '睢阳区', '民权县', '宁陵县', '柘城县', '虞城县', '夏邑县', '永城市', '浉河区', '平桥区', '罗山县', '光山县', '商城县', '固始县', '潢川县', '淮滨县', '川汇区', '淮阳区', '扶沟县', '西华县', '商水县', '沈丘县', '郸城县', '太康县', '鹿邑县', '项城市', '驿城区', '西平县', '上蔡县', '平舆县', '正阳县', '确山县', '泌阳县', '汝南县', '遂平县', '新蔡县', '济源市', '江岸区', '江汉区', '硚口区', '汉阳区', '武昌区', '洪山区', '汉南区', '蔡甸区', '江夏区', '黄陂区', '新洲区', '下陆区', '铁山区', '阳新县', '大冶市', '茅箭区', '张湾区', '郧阳区', '郧西县', '竹山县', '竹溪县', '西陵区', '点军区', '猇亭区', '夷陵区', '远安县', '兴山县', '秭归县', '宜都市', '当阳市', '枝江市', '襄城区', '樊城区', '襄州区', '南漳县', '谷城县', '保康县', '枣阳市', '宜城市', '华容区', '鄂城区', '东宝区', '掇刀区', '沙洋县', '钟祥市', '京山市', '孝南区', '孝昌县', '大悟县', '云梦县', '应城市', '安陆市', '汉川市', '沙市区', '荆州区', '公安县', '江陵县', '石首市', '洪湖市', '松滋市', '监利市', '黄州区', '团风县', '红安县', '罗田县', '英山县', '浠水县', '蕲春县', '黄梅县', '麻城市', '武穴市', '咸安区', '嘉鱼县', '通城县', '崇阳县', '通山县', '赤壁市', '曾都区', '广水市', '恩施市', '利川市', '建始县', '巴东县', '宣恩县', '咸丰县', '来凤县', '鹤峰县', '仙桃市', '潜江市', '天门市', '芙蓉区', '天心区', '岳麓区', '开福区', '雨花区', '望城区', '长沙县', '浏阳市', '宁乡市', '荷塘区', '芦淞区', '石峰区', '天元区', '渌口区', '茶陵县', '炎陵县', '醴陵市', '雨湖区', '岳塘区', '湘潭县', '湘乡市', '韶山市', '珠晖区', '雁峰区', '石鼓区', '蒸湘区', '南岳区', '衡阳县', '衡南县', '衡山县', '衡东县', '祁东县', '耒阳市', '常宁市', '双清区', '大祥区', '北塔区', '新邵县', '邵阳县', '隆回县', '洞口县', '绥宁县', '新宁县', '武冈市', '邵东市', '云溪区', '君山区', '岳阳县', '华容县', '湘阴县', '平江县', '汨罗市', '临湘市', '武陵区', '鼎城区', '安乡县', '汉寿县', '临澧县', '桃源县', '石门县', '津市市', '慈利县', '桑植县', '资阳区', '赫山区', '桃江县', '安化县', '沅江市', '北湖区', '苏仙区', '桂阳县', '宜章县', '永兴县', '嘉禾县', '临武县', '汝城县', '桂东县', '安仁县', '资兴市', '零陵区', '东安县', '双牌县', '江永县', '宁远县', '蓝山县', '新田县', '祁阳市', '鹤城区', '中方县', '沅陵县', '辰溪县', '溆浦县', '会同县', '洪江市', '娄星区', '双峰县', '新化县', '涟源市', '吉首市', '泸溪县', '凤凰县', '花垣县', '保靖县', '古丈县', '永顺县', '龙山县', '荔湾区', '越秀区', '海珠区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区', '武江区', '浈江区', '曲江区', '始兴县', '仁化县', '翁源县', '新丰县', '乐昌市', '南雄市', '罗湖区', '福田区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区', '香洲区', '斗门区', '金湾区', '龙湖区', '金平区', '濠江区', '潮阳区', '潮南区', '澄海区', '南澳县', '禅城区', '南海区', '顺德区', '三水区', '高明区', '蓬江区', '江海区', '新会区', '台山市', '开平市', '鹤山市', '恩平市', '赤坎区', '霞山区', '坡头区', '麻章区', '遂溪县', '徐闻县', '廉江市', '雷州市', '吴川市', '茂南区', '电白区', '高州市', '化州市', '信宜市', '端州区', '鼎湖区', '高要区', '广宁县', '怀集县', '封开县', '德庆县', '四会市', '惠城区', '惠阳区', '博罗县', '惠东县', '龙门县', '梅江区', '梅县区', '大埔县', '丰顺县', '五华县', '平远县', '蕉岭县', '兴宁市', '海丰县', '陆河县', '陆丰市', '源城区', '紫金县', '龙川县', '连平县', '和平县', '东源县', '江城区', '阳东区', '阳西县', '阳春市', '清城区', '清新区', '佛冈县', '阳山县', '英德市', '连州市', '湘桥区', '潮安区', '饶平县', '榕城区', '揭东区', '揭西县', '惠来县', '普宁市', '云城区', '云安区', '新兴县', '郁南县', '罗定市', '兴宁区', '青秀区', '江南区', '良庆区', '邕宁区', '武鸣区', '隆安县', '马山县', '上林县', '宾阳县', '横州市', '城中区', '鱼峰区', '柳南区', '柳北区', '柳江区', '柳城县', '鹿寨县', '融安县', '秀峰区', '叠彩区', '象山区', '七星区', '雁山区', '临桂区', '阳朔县', '灵川县', '全州县', '兴安县', '永福县', '灌阳县', '资源县', '平乐县', '荔浦市', '万秀区', '长洲区', '龙圩区', '苍梧县', '蒙山县', '岑溪市', '海城区', '银海区', '合浦县', '港口区', '防城区', '上思县', '东兴市', '钦南区', '钦北区', '灵山县', '浦北县', '港北区', '港南区', '覃塘区', '平南县', '桂平市', '玉州区', '福绵区', '陆川县', '博白县', '兴业县', '北流市', '右江区', '田阳区', '田东县', '德保县', '那坡县', '凌云县', '乐业县', '田林县', '西林县', '靖西市', '平果市', '八步区', '平桂区', '昭平县', '钟山县', '宜州区', '南丹县', '天峨县', '凤山县', '东兰县', '兴宾区', '忻城县', '象州县', '武宣县', '合山市', '江州区', '扶绥县', '宁明县', '龙州县', '大新县', '天等县', '凭祥市', '秀英区', '琼山区', '美兰区', '海棠区', '吉阳区', '天涯区', '崖州区', '琼海市', '文昌市', '万宁市', '东方市', '定安县', '屯昌县', '澄迈县', '临高县', '万州区', '涪陵区', '渝中区', '南岸区', '北碚区', '綦江区', '大足区', '渝北区', '巴南区', '黔江区', '长寿区', '江津区', '合川区', '永川区', '南川区', '璧山区', '铜梁区', '潼南区', '荣昌区', '开州区', '梁平区', '武隆区', '城口县', '丰都县', '垫江县', '云阳县', '奉节县', '巫山县', '巫溪县', '锦江区', '青羊区', '金牛区', '武侯区', '成华区', '新都区', '温江区', '双流区', '郫都区', '新津区', '金堂县', '大邑县', '蒲江县', '彭州市', '邛崃市', '崇州市', '简阳市', '贡井区', '大安区', '沿滩区', '富顺县', '仁和区', '米易县', '盐边县', '江阳区', '纳溪区', '合江县', '叙永县', '古蔺县', '旌阳区', '罗江区', '中江县', '广汉市', '什邡市', '绵竹市', '涪城区', '游仙区', '安州区', '三台县', '盐亭县', '梓潼县', '平武县', '江油市', '利州区', '昭化区', '朝天区', '旺苍县', '青川县', '剑阁县', '苍溪县', '船山区', '安居区', '蓬溪县', '大英县', '射洪市', '东兴区', '威远县', '资中县', '隆昌市', '沙湾区', '犍为县', '井研县', '夹江县', '沐川县', '顺庆区', '高坪区', '嘉陵区', '南部县', '营山县', '蓬安县', '仪陇县', '西充县', '阆中市', '东坡区', '彭山区', '仁寿县', '洪雅县', '丹棱县', '青神县', '翠屏区', '南溪区', '叙州区', '江安县', '长宁县', '筠连县', '兴文县', '屏山县', '广安区', '前锋区', '岳池县', '武胜县', '邻水县', '华蓥市', '通川区', '达川区', '宣汉县', '开江县', '大竹县', '万源市', '雨城区', '名山区', '荥经县', '汉源县', '石棉县', '天全县', '芦山县', '宝兴县', '巴州区', '恩阳区', '通江县', '南江县', '平昌县', '雁江区', '安岳县', '乐至县', '汶川县', '松潘县', '金川县', '小金县', '黑水县', '壤塘县', '阿坝县', '红原县', '康定市', '泸定县', '丹巴县', '九龙县', '雅江县', '道孚县', '炉霍县', '甘孜县', '新龙县', '德格县', '白玉县', '石渠县', '色达县', '理塘县', '巴塘县', '乡城县', '稻城县', '得荣县', '西昌市', '会理市', '盐源县', '德昌县', '会东县', '宁南县', '普格县', '布拖县', '金阳县', '昭觉县', '喜德县', '冕宁县', '越西县', '甘洛县', '美姑县', '雷波县', '南明区', '云岩区', '花溪区', '乌当区', '开阳县', '息烽县', '修文县', '清镇市', '钟山区', '水城区', '盘州市', '汇川区', '播州区', '桐梓县', '绥阳县', '正安县', '凤冈县', '湄潭县', '余庆县', '习水县', '赤水市', '仁怀市', '西秀区', '平坝区', '普定县', '大方县', '金沙县', '织金县', '纳雍县', '赫章县', '黔西市', '碧江区', '万山区', '江口县', '石阡县', '思南县', '德江县', '兴义市', '兴仁市', '普安县', '晴隆县', '贞丰县', '望谟县', '册亨县', '安龙县', '凯里市', '黄平县', '施秉县', '三穗县', '镇远县', '岑巩县', '天柱县', '锦屏县', '剑河县', '台江县', '黎平县', '榕江县', '从江县', '雷山县', '麻江县', '丹寨县', '都匀市', '福泉市', '荔波县', '贵定县', '瓮安县', '独山县', '平塘县', '罗甸县', '长顺县', '龙里县', '惠水县', '五华区', '盘龙区', '官渡区', '西山区', '东川区', '呈贡区', '晋宁区', '富民县', '宜良县', '嵩明县', '安宁市', '麒麟区', '沾益区', '马龙区', '陆良县', '师宗县', '罗平县', '富源县', '会泽县', '宣威市', '红塔区', '江川区', '通海县', '华宁县', '易门县', '澄江市', '隆阳区', '施甸县', '龙陵县', '昌宁县', '腾冲市', '昭阳区', '鲁甸县', '巧家县', '盐津县', '大关县', '永善县', '绥江县', '镇雄县', '彝良县', '威信县', '水富市', '古城区', '永胜县', '华坪县', '思茅区', '临翔区', '凤庆县', '永德县', '镇康县', '楚雄市', '禄丰市', '双柏县', '牟定县', '南华县', '姚安县', '大姚县', '永仁县', '元谋县', '武定县', '个旧市', '开远市', '蒙自市', '弥勒市', '建水县', '石屏县', '泸西县', '元阳县', '红河县', '绿春县', '文山市', '砚山县', '西畴县', '马关县', '丘北县', '广南县', '富宁县', '景洪市', '勐海县', '勐腊县', '大理市', '祥云县', '宾川县', '弥渡县', '永平县', '云龙县', '洱源县', '剑川县', '鹤庆县', '瑞丽市', '梁河县', '盈江县', '陇川县', '泸水市', '福贡县', '德钦县', '城关区', '达孜区', '林周县', '当雄县', '尼木县', '曲水县', '江孜县', '定日县', '萨迦县', '拉孜县', '昂仁县', '白朗县', '仁布县', '康马县', '定结县', '仲巴县', '亚东县', '吉隆县', '萨嘎县', '岗巴县', '卡若区', '江达县', '贡觉县', '丁青县', '察雅县', '八宿县', '左贡县', '芒康县', '洛隆县', '边坝县', '巴宜区', '墨脱县', '波密县', '察隅县', '米林市', '乃东区', '扎囊县', '贡嘎县', '桑日县', '琼结县', '曲松县', '措美县', '洛扎县', '加查县', '隆子县', '错那市', '色尼区', '嘉黎县', '比如县', '聂荣县', '安多县', '申扎县', '班戈县', '巴青县', '尼玛县', '双湖县', '普兰县', '札达县', '噶尔县', '日土县', '革吉县', '改则县', '措勤县', '碑林区', '莲湖区', '灞桥区', '未央区', '雁塔区', '阎良区', '临潼区', '高陵区', '鄠邑区', '蓝田县', '周至县', '王益区', '印台区', '耀州区', '宜君县', '渭滨区', '金台区', '陈仓区', '凤翔区', '岐山县', '扶风县', '千阳县', '麟游县', '太白县', '秦都区', '杨陵区', '渭城区', '三原县', '泾阳县', '礼泉县', '永寿县', '长武县', '旬邑县', '淳化县', '武功县', '兴平市', '彬州市', '临渭区', '华州区', '潼关县', '大荔县', '合阳县', '澄城县', '蒲城县', '白水县', '富平县', '韩城市', '华阴市', '宝塔区', '安塞区', '延长县', '延川县', '志丹县', '吴起县', '甘泉县', '洛川县', '宜川县', '黄龙县', '黄陵县', '子长市', '汉台区', '南郑区', '城固县', '西乡县', '宁强县', '略阳县', '镇巴县', '留坝县', '佛坪县', '榆阳区', '横山区', '府谷县', '靖边县', '定边县', '绥德县', '米脂县', '吴堡县', '清涧县', '子洲县', '神木市', '汉滨区', '汉阴县', '石泉县', '宁陕县', '紫阳县', '岚皋县', '平利县', '镇坪县', '白河县', '旬阳市', '商州区', '洛南县', '丹凤县', '商南县', '山阳县', '镇安县', '柞水县', '西固区', '安宁区', '红古区', '永登县', '皋兰县', '榆中县', '金川区', '永昌县', '白银区', '平川区', '靖远县', '会宁县', '景泰县', '秦州区', '麦积区', '清水县', '秦安县', '甘谷县', '武山县', '凉州区', '民勤县', '古浪县', '甘州区', '民乐县', '临泽县', '高台县', '山丹县', '崆峒区', '泾川县', '灵台县', '崇信县', '庄浪县', '静宁县', '华亭市', '肃州区', '金塔县', '瓜州县', '玉门市', '敦煌市', '西峰区', '庆城县', '华池县', '合水县', '正宁县', '镇原县', '安定区', '通渭县', '陇西县', '渭源县', '临洮县', '武都区', '宕昌县', '西和县', '两当县', '临夏市', '临夏县', '康乐县', '永靖县', '广河县', '和政县', '合作市', '临潭县', '卓尼县', '舟曲县', '迭部县', '玛曲县', '碌曲县', '夏河县', '城东区', '城西区', '城北区', '湟中区', '湟源县', '乐都区', '平安区', '祁连县', '海晏县', '刚察县', '同仁市', '尖扎县', '泽库县', '共和县', '同德县', '贵德县', '兴海县', '贵南县', '玛沁县', '班玛县', '甘德县', '达日县', '久治县', '玛多县', '玉树市', '杂多县', '称多县', '治多县', '囊谦县', '茫崖市', '乌兰县', '都兰县', '天峻县', '兴庆区', '西夏区', '金凤区', '永宁县', '贺兰县', '灵武市', '惠农区', '平罗县', '利通区', '盐池县', '同心县', '原州区', '西吉县', '隆德县', '泾源县', '彭阳县', '中宁县', '海原县', '天山区', '新市区', '米东区', '高昌区', '鄯善县', '伊州区', '伊吾县', '昌吉市', '阜康市', '奇台县', '博乐市', '精河县', '温泉县', '轮台县', '尉犁县', '若羌县', '且末县', '和静县', '和硕县', '博湖县', '库车市', '温宿县', '沙雅县', '新和县', '拜城县', '乌什县', '柯坪县', '乌恰县', '喀什市', '疏附县', '疏勒县', '泽普县', '莎车县', '叶城县', '伽师县', '巴楚县', '和田市', '和田县', '墨玉县', '皮山县', '洛浦县', '策勒县', '于田县', '民丰县', '伊宁市', '奎屯市', '伊宁县', '霍城县', '巩留县', '新源县', '昭苏县', '塔城市', '乌苏市', '沙湾市', '额敏县', '托里县', '裕民县', '富蕴县', '福海县', '青河县', '北屯市', '双河市', '昆玉市', '新星市', '白杨市', '台湾省', '北京', '天津', '河北', '山西', '辽宁', '吉林', '上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东', '海南', '重庆', '四川', '贵州', '云南', '西藏', '陕西', '甘肃', '青海', '唐山', '邯郸', '邢台', '保定', '承德', '沧州', '廊坊', '衡水', '太原', '大同', '阳泉', '长治', '晋城', '朔州', '晋中', '运城', '忻州', '临汾', '吕梁', '包头', '乌海', '赤峰', '通辽', '沈阳', '大连', '鞍山', '抚顺', '本溪', '丹东', '锦州', '营口', '阜新', '辽阳', '盘锦', '铁岭', '朝阳', '长春', '四平', '辽源', '通化', '白山', '松原', '白城', '鸡西', '鹤岗', '大庆', '伊春', '黑河', '绥化', '南京', '无锡', '徐州', '常州', '苏州', '南通', '淮安', '盐城', '扬州', '镇江', '泰州', '宿迁', '杭州', '宁波', '温州', '嘉兴', '湖州', '绍兴', '金华', '衢州', '舟山', '台州', '丽水', '合肥', '芜湖', '蚌埠', '淮南', '淮北', '铜陵', '安庆', '黄山', '滁州', '阜阳', '宿州', '六安', '亳州', '池州', '宣城', '福州', '厦门', '莆田', '三明', '泉州', '漳州', '南平', '龙岩', '宁德', '南昌', '萍乡', '九江', '新余', '鹰潭', '赣州', '吉安', '宜春', '抚州', '上饶', '济南', '青岛', '淄博', '枣庄', '东营', '烟台', '潍坊', '济宁', '泰安', '威海', '日照', '临沂', '德州', '聊城', '滨州', '菏泽', '郑州', '开封', '洛阳', '安阳', '鹤壁', '新乡', '焦作', '濮阳', '许昌', '漯河', '南阳', '商丘', '信阳', '周口', '武汉', '黄石', '十堰', '宜昌', '襄阳', '鄂州', '荆门', '孝感', '荆州', '黄冈', '咸宁', '随州', '长沙', '株洲', '湘潭', '衡阳', '邵阳', '岳阳', '常德', '益阳', '郴州', '永州', '怀化', '娄底', '广州', '韶关', '深圳', '珠海', '汕头', '佛山', '江门', '湛江', '茂名', '肇庆', '惠州', '梅州', '汕尾', '河源', '阳江', '清远', '东莞', '中山', '潮州', '揭阳', '云浮', '南宁', '柳州', '桂林', '梧州', '北海', '钦州', '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左', '海口', '三亚', '三沙', '儋州', '成都', '自贡', '泸州', '德阳', '绵阳', '广元', '遂宁', '内江', '乐山', '南充', '眉山', '宜宾', '广安', '达州', '雅安', '巴中', '资阳', '贵阳', '遵义', '安顺', '毕节', '铜仁', '昆明', '曲靖', '玉溪', '保山', '昭通', '丽江', '普洱', '临沧', '拉萨', '昌都', '林芝', '山南', '那曲', '西安', '铜川', '宝鸡', '咸阳', '渭南', '延安', '汉中', '榆林', '安康', '商洛', '兰州', '金昌', '白银', '天水', '武威', '张掖', '平凉', '酒泉', '庆阳', '定西', '陇南', '西宁', '海东', '银川', '吴忠', '固原', '中卫', '哈密', '赵县', '涉县', '磁县', '邱县', '魏县', '威县', '唐县', '易县', '蠡县', '雄县', '蔚县', '沧县', '青县', '献县', '景县', '城区', '矿区', '郊区', '盂县', '沁县', '应县', '祁县', '绛县', '夏县', '代县', '古县', '吉县', '隰县', '蒲县', '兴县', '临县', '岚县', '义县', '宾县', '丰县', '沛县', '寿县', '和县', '歙县', '黟县', '萧县', '泗县', '泾县', '莒县', '费县', '莘县', '冠县', '曹县', '单县', '杞县', '嵩县', '叶县', '郏县', '滑县', '浚县', '淇县', '温县', '范县', '睢县', '新县', '息县', '房县', '随县', '攸县', '澧县', '南县', '道县', '藤县', '容县', '忠县', '荣县', '东区', '西区', '泸县', '高县', '珙县', '渠县', '理县', '茂县', '云县', '芒市', '朗县', '索县', '眉县', '陇县', '凤县', '乾县', '富县', '洋县', '勉县', '佳县', '环县', '宁县', '漳县', '岷县', '成县', '文县', '康县', '礼县', '徽县', '香港', '澳门', '台湾']);
}

// HOT_BRAND_L2_PINYIN：GB2312 二级字库逐字拼音首字母表（生成方式与 app/common.php 相同：pinyin-pro 逐字最常用读音）
if (!defined('HOT_BRAND_L2_PINYIN')) {
    define('HOT_BRAND_L2_PINYIN', 'CQWGNSPGCGN?GYPBTYYZDXYKYGTZJNNJQMBSGZSCYJSYYFPGKBZGYDYWJKGKLJYWKPJQHYJWRDZLSYMRYPYWWCCKZNKYYGTTNJJ?YKKZYTCJNMCYLQLYPYSFQRPZSLWBTGKJFYXJWZLTBNCXJJJJTXDTTSQZYCDXXHGCKBPHFFSSTYBGMXLPBYLLBHLXSMZMYJHS?JNGHDZQYKLGJHSGQZHXQGK?ZZWYSCSCJXY?YX?DZPMDSSMZJZQJYZCJJFWQJBYZBXGZNZCPWHWXHQKMWFBPBYDTJZZKXHYLYGCFPTYJYYZPSZLFCHMQSHGMXXSXJYKDCSBBQB?FSJYHXWGZKPYLQBGLDLCDTNM?YDDKSSNGYCSGXLYZ?YPNPTSDKDYLHGYMYLCXPY?JNDQJWXQXFYYFJL?JPZRXCCQWQQSBZKYMGPLBMJRQCFLNYMYQMTQYRBZJTHZTQFRXQHXMQJCJLYQGJMSHZKBSWY?MYLTXPSYDSWLYCJQXSJNQBSCTYHBFTDCYZDJWYGHQFSXWCKQKX?BPTLPXJZSRM?BWHJLBJSLYYSMDXLCLQKXLHXJRZJMFQHXHWYWSBHTRXXGLHQHFNMGYKLDYXZPWLGGSMTCFP?JJZYLJTY?NJGBJPLQGDZYQY?XBKYS?CJSZNSLYZHZXLZCGHPXZHZNYTDSBCJKDLZ?YFFYDL?BBGQYZKXGLDNDNYSKJSHDLYXBCGYXYPKDJMMZNGMMCLGWZSZXZJFZNMLZZTHCSYDBDLLSCDDNLKJYKJSYCJLKWHQ?SDKNHCSG??HD??SHTCPLCPQYBSDMPJLPZJ?QLCDHJJYSPRCHNWJNLHLYYQYHWZPTCZGWWMZFFJQQQQYX?CLBHKDJXDGMMYDQXZLLSYGXGKJRYWZWYCLZMSSJZLDBYDCPCXYHLXCHYZJQSQQ?GMNYXPFRKSSBJLYXYSYGLNSCMHCWWMNZJJLXXHCHSYZSTTXRYCYXBYHCSMXJSZNPWGPXXT?YBG?JCXLYXDCCWZ?CWKCCSBNHCPDYZNFCYYTYCKXKYBSQKKYTQQXFCWCHCYK?LZQBSQYJQCCLMTHSYWHMKTLKJLYCXWH?QQHTQKPPQSQSCFYMMDMGBWHWLGSLLYSDLMLXPTHMJHWLJZYHZJXHTXJLHXRSWLWZJCBXMHZQXSDZPMGFCSGLSXYMQSHXPJXWMYZKSMYPLRTHBXFTPMHYXLCHLHLZYLXGSSSSTCLSLDCLRPBHZHXYYFHBMGDMYCNQQWLQHJJCYWJZY?JJDHPBLQXTQKWHLCHQX?GTLXLJXMSLJHTZKZJ?CXJCJNMFBYCSFYWYBJZGNYSDZSQYRSLJPCLPWXSDW?JBJCBCN?YTWGMP?PCLYQPCLZXSBNMSGGFNZJJBZSFZYNDXHPLQKZCZW?LSPCCJXSYZHWKYPSGXFZFCDKHJGXTLQFSGDSLQWZKXTMHSBGZMJZRGLYJBPMLMSXLZJQQHZYJCZYDJWBMJKLDDPMJ?GXYHYLXHLQYQHKYCWCJMYYXN?TJHYCCXZPCQLBZWWYTWSQCMLPMYRJCCCXFPZNZZLJPLXXYZTZLGDLTCKLYRZZGQTGJHHGJLJ?XFGFJZSLCFDQZLCLGJDJCSNZLLJPJQDCCLCJXMYZFTSXGCGSBRZXJQQCCZHGYQTJQQLZXJYLYLBCY?MCSTYLPDJBYR?GKLZYZHLYSZQLZNWCZCLLWJQJJJKDGJZ?LBBZPPGLGHTGZXYJHZMYCNQSYCYHBHGXK?MTXYXNBSKYZZGJZLQJDFCJXDYGJQJJPMGWGJJJPKQSBGBMMCJSSCLPQPDXCDYYKYPCJDDYYGYWRHJRTGZNYQLDKLJSZZGZQZJGDYKSGPZMTLCPWNJYFYZDJCNMW?SCYGLBTZCGMSSLLYXQSXXBSJSBBSGGHFJLWPMZJNLYYWDQSHZXTYYWHMCYHYWDBXBTLMSYYYFSXJCHTXXLHJHFSSXZQHFZMZCZTQCXZXRTTDJHNNYZQQMTQDMMGYYTXMJGDHCDYZBFF?LLZTDLTFXMXQZDNGWQDBDCZJDXBZGSQQDDJCMBKZFFXMKDMDSYYSZCMLJDSYNSPRSKMKMPCKLGTBQTFZSWTFGGLYPLLJZHGJJGYPZLTCSMCNBTJBQFKTHBYZGKPBBYMTDSSXTBNPDKL?YCJNYDDYKZTDHQHSYZSCT?RLLTKZLG?CLLKJLQJ?QNBDKKGHPJTZQKS?CSH?LQFMMGJNLYJBBTMLYZXDTJPLDLPCQDHZYCBZSCZBZMSLJFLKRZJSNFRGJHXPDHYJYBZGDLQCS?ZGXLBLHYXTWM?BCH?CMWYJYZLLJJYHLGNDJLSLYGKDZPZXJYYZLWCXSZFGWYYDLYHCLJSCMBJHBLYZLYCBLYDPDQYSXQZBYTDKYXJYYCNRJMPDJGKLCLJBCTBJDDBBLBLCZQRPPXJCJLZCSHLT?LJNMDDDLNGK?QHQHJHYKH?ZNMSHRPHQQJCHGMFPRXHJGDYCHGKLYRZQLCYQJNZSQTKQJYMSZSWLCFQQQXYFGGYPTQWLMCRNFKKFSYYLYBMQ?MMMYXCTPSHCPTXXZZSMPHPSHMCLMLDQFYQXSZYJDJJZZHQPDSZGLSTJBCKBXYQZYSGPSXJZQZRQTBDKYXZKHHGFLBCSMDLDGDZDBLZYYCXNNCSYBZBFGLZZXSWMSCCMQNJQSBDQSJTXXMBLTXZCLZSHZCXRQJGJYLXZFJPHYMZQQYDFQJJLZZNZJCDGZYGCTXMZYSCTLKPHTXHTLBJXJLXSCDQXCBBTJFQZFSLTJBTKQBXXJJLJCHCZDBZJDCZJDCPRNPQCJPFCZLCLZXZDMXMPHJSGZGSZZQLYLWTJPFSY?XMCJBTZYYCWMYTZSJJLQCQLWZM?LBXYFBPNLSFHTGJW?JJXXGLLJSTGSHJQLZFKCGNNDSZFD?QFHBS?QTGYLBXMMYJSZLDYDQMJJRGBJTKHDHGKBLQKBDMBYLXWCXYTTYBKMRTJZXQJBHLMHMJJZMQ?SLDCYXYQDLQC?FYWYXQHZ');
}

// HOT_BRAND_GBK3_PINYIN：GBK/3 扩展区（行 0x81-0xA0，列 0x40-0xFE 折叠 0x7F）逐字拼音首字母表——GB2312 之外的汉字靠它兜底
// 索引 =（行-0x81）*190 +（列-0x40，0x7F 空洞折叠掉）；'?' 是无拼音的占位格，命中视为推不出来归 #
// 生成方式：pinyin-pro 逐字取最常用读音首字母（2026-11-28），与 scripts/backfill_hot_brand_code.php 内的同一张表保持一致
if (!defined('HOT_BRAND_GBK3_PINYIN')) {
    define('HOT_BRAND_GBK3_PINYIN', 'KSXHMCSDQLYBJJJGCZBJFYYWJYYHCHYGJX?DSNJJSMH?XYFSNQSYZZZGQLLYJGSYSSGYQYDYXJYYDLDWJJWBBFJBXTHGBCCCRFCQWYFCWDZPYDDWYXJ?JPDFTCYCQXXCXNNXXZQBPYSYZHMZBQBZCYZBXQYBHGXGFMBHHGQCXSTGLYGYMX?L?LCCXZRJSDTNJJCZZCLJSTSTBNXTYXXGKWYFLHJQSPXFXXDCZLSHXJBCFYBYXHCZBJYCLWLCZGTSMTCXPQGLSJFZZLSLHDZBWJNCJYSNYCQRZCWYBTYFTW?CSKDCBXHYZC?YXZCFBZMJYXXCDCZTBZJWSZSXYRNYGMDTHJXSQQCCSBXRYTSYFBJZGCLYZZPSCYZQSCJHZQYDXLBPJLLMQXTYDZSQJTZPLCGQDCWJBHCTDJFXY?LBGXXMYJJQFZ?SYJNCYDKJCJSZCB?TCCLNJQMWNQNCLLKBYBZZSYHQCLTWLCCRSHLLZNTYLNZXDDTC??QYS????SD??HWNLYHT?JYMRYMCJGJMZGXYKYMSMZKLFXMTGYPFMQJSMTGJQDGY?LCMZCSDJLXDFFJCZFMZFFKGPKHRCJQCJDWJLFQDMLZBJJSCGCKD?JCJLLZYCKCCCLFCQCZGBDQDJJYHDDWGSJDKCCCTLLPSKGHZZLJLGJGJJTJJJZCZMLZYJKXZYZMLJKYWXMKJLKJGMCLYKJQLBCKMDXWYXWSLLPSJJJQXYQFJTJDMXXLLCRQYJB?XGGYPJTG?GDJGNJYJKHQFQZKHYGHDKLLSDJJXKYQXNZSXWWXDJSKXXJ?QSCXQWJ?XSWZHYDZPYQYZMTSTZFCYLDJ?GYLCLLYYYGLQQ?LDZCCC?DSGBRLZJSJWRCGQC?HMMXZCY?HYCQJB?HWNXDHGJLGWMWJHCSTH?SJPW?RDSZTXYQPZHYHDQXTPBFYHHDWZBTXHQ??XZSXKHT?XWLTXYDNX?HYLPMZHXLBLBMLSFHCYGGBHYJTYWLQCZYDQDQ?GD?LLSZWYQ?Q?JNYTLX?GZDHCQTWWDGQQDYZBCHYQZLXYGZGLYDQTJT?DYZZCWXZYMHYHHJZWSXHDYLYSCQYDPCYWY?XJZHTYHQSYGXMCHRWJPWXZLW?SZSGNQB?LZZMTJCJKTS?XLJHHG?XZCPDMHGTYSJXHMRLXJKXHFQCTDX?ZFCHZCCDJTXQHLXHYXNSYYDZZNYXJY?YKYPDXDDXPYZNDLTHHYDXZJJCXMTLHBYNYHMHZLLXNMYLLLPDCPPXMXDKYCYDLTXCHHZNXZLCCLYLZSXZJZZLN?LHYNTKYJPYCH?GWTGQRGTGYHHLGCWYQKPYYYTTTTLHYLLYTTPLKYTQQZDQXSNMJZXYQMRTFBJDJJDJPTQZWTJYFLQGXFLZFHZ?DPMJHLCCYHDZFGYDGCYXSBHDKDH?XXBPBYYHXCCBDQYJXDLJQZLHBJYDYQSQWJLZKTDTCCBKDYZZQJNKKNJGY?GLFYK?SNTCHBLGZBYMJR?GZYH?YBJMCTYFZJJHGCJPLJHDWXJJKYYKSSMWCTQZLPBZDTWZXZ?GYXWXLHLCPBCLL?QMMZSLBQDZKDCZXGQJDCYTZQWZQSSFPKTFQDZDSDDTDWFHTDYZJ?QQKYPDJYXTLJHDRQXLX?YDRJLKLYTWHLLRLLCXYLBWSZYMZZHKHXKSMCSYGJPZBSQLCXXNXWMDQ?GQMMCCGGTTYBHYJB?DPJXDQHKZBHFDXB?WHW?JLDYJSFHBLDDQJNCXFJHDFJHWZPKZYFCYZYNXFFWDBZZNYTXZ?MBS?HXFZMBFLZRSYMZJRDJGXHJGJJNZZXHGJKYMLP?YYXSGQSHXSCXMFWKCCTXNYPNZHZPTMWYWXYYSLJZQXZDL??LMCPJCLXSQHFWWTFFTNQJJQDXHWLYZCFLNHYYJLDXHHDYNRJTYWDRMDRQHWQCMFJDYZHM?YXJWZQTXDLMRSPWWCHJBXTGCYYRRLMP?MKQZYJRMYSNTPLNBPYYXMYKYNGJZZHLZHH?NMPGWQTZMXXMLLHGDZXYHXKRYCJMFFXYHJFSSQLQXNDYC?NNMTCJCYPRRNYTYQYMBSXNDLYLYLJNLQYSXHMLLYZLJMXSTYZSMCQYNZLXBNNYLRQTRYYJZZHSYTSCQGXZBSHMKCJYQHZJNBHQSNJNZYBKNLQHSNSWXKHJYYBQCBFLDPZFKJZXSDDJ??SSMLXXHWLMWWWYDKZGGTGGXBJTDSZXNXWMLBTFXLCXJJLJSXNWXL?HHHRWHSCRYBY?WJ?FWQQJZZYJGXPLTQFTP?KQPTLDPZXTXBHBL?FDL??GQYMS?WHMLFTWYQLYJ?XBQFNLYXRDSCTGGXYWLKXQCTLHJLMKKZGYGLLLDZYDHZWPJZJDYZZHYYFQYTYZS?ZKLYMHJHTWYZLKYYWZCSKQQTCXWCDRJ?LWKBDQYNCSRSZJLKCDCDTLZZ?CQQWZDDXYPLXCBQJYLZLLQTZJJYJYJZYXNYYYNXJXKGD?ZWRDLJYYYRJLXLLYXJCYKYNQCCLDDNYYYKYKHJCLJGGQZZYJXJ?FZDNFPZHDDMFMYYPQJRSSQZSQDGPZJWDSQZHZZWYBPDGPTMJTHZSBGZMBJCZHBBZMQCFMBCMCJXLJBGJTZGMQDYBJZYCTYZTZXTGKMYBBCLJSSQYMSCXFJ?GLSSZBQJJLYDLYCTSXMCWFGKKBQLLLJYXTYLTXDPHNHFJYZY?S?SDHWTJBSJTFDCZYQSXJDZJQPBSDJGFBKJBXDGQHMGWJJLHHYYYYHWYYCDYPCZTJZWDLFWXWCZJCCCDJZCZLXJJSJBFWPXZPTDZBCCJHMLXBQLRDGRGYTXFYMMWJXJWCYQCTTQHXKXKJYBMPKBNTHCYDTYFXBYXCBHXBSXTYM?SXLHKMZXTDHGXXSHQHCYXGLCSQYPDHQMYYPYYTJZLHQTBQXMYHCWLLCYLN?WCDCMLGGQKTLXKGNDGZYJJLYHQDTNCHX?SZJYDNYDCQCBMZTBXWGWBXHMYKDYCMKK?QYNCSYQGYSQYSHJGJCNXKZYCXSBKXHYYLCTYXTYMGCPMGCCCCCMZT?SGQZJL?SJYLSTMQSQDZLJQQYPLCYCZTCQQPBQJCLPKHCYYXXDTDDSJCXFFLLXMLWCJCXTSPYXNDTJSJWXQQJCKYYLSJH?YGXCYYDM?MDQMLMCZNYYBZKKYFLMCHCLHXRCJJHSLNMTJGZYGJDDZJZKZQGJYYXZHXQHH?STMDSYYYQLFRZZDYYHSCTGWDRXQJYBXZZDYKBJWHYQDZYWNPPB?ZYBZNBYZZYHNYCPJMQZJZPNQTBDJKQQHNGCYXCHBZKDDNZGJDNLZLDJLJYXYTBGTCSKMNJBJSRXCPJJHTPZSYJWBZYZLSTBWWQSMMFDLJYZCTBRZWQCSLQGDHQSQLYZLGNHYZCBTZKPJMJMSPNJZJJYNHPWSNSZZXHBYHYZXKJDLLCJTHGCXXJCBYWBWZGGQRQCSSRPKYDZNLQXJM?CSTJPLTHZWHWQTZ?NQZWSGSSCSJCCGFDQSLCCGLLZGHZQTHNJGY?ZNMCKCSTJCKBJYGQJPLDXRGZYXCNHHDNLCHJJCDDBCJXBFZWPQDHJTQZJYNLZZPCJDSQJKDXK?JY?MMJTDLJYRYYNHJBNGZZKMJXLTBSLLRTYLCSZNXJLLHYLLQQQLXYMCWCXSLJMCZLTLDWDJLLGGJXKYGBPDKMWHCCGXJCSDYBXDNDDYKYQTXDYXM??DCSLQXYJSJZYLBLXXXQQJZLBYLWSJJYJTDYQQZZZZQLZCDZCHPYMQPLFFJZYSJ?ZFPFZKSYJJHXTTDXCYSMMTCWBBJSHFGXFQHYZFSJYBXPZLHMBXHZSFYWD?B?LKTSHXKXJJZTHGXHJXKZXSZZWHWTZZZSNXQZY?WLCWXFGYYHXMYYDWQMNJYCYSPJKHWCQHYLJMZXHMCNZHHXCLTJPLXYJHDYYLTTXFSZHYXXSJBJY?YRMLCKDLYHLRLLLSTYZYYHSCSZCXHYQFBBLFTNTLJMHTJYZWTLLL?Z?RBDDLGJBCCRQYWXFZRTDMCYGGYJMWJMSYBDXCSHXNCSWJJMP?FYFNHYDXY?ZYHSDLSZXTXGBMYYYSNBYNLHPFZDCYFMSSSNYDZDGB?FBDBSSZBSGCYJLMLRZ?YXQCYXZLSKBRBRBZCYCJZ??YFGZLYZSFRYKQSXDCYZ?YJLZXSCBTGJBBRXLLFQWJGSQYLPZDXTZ?BDHZRBJHWNJTJXLKQFSLDQYJKZCWJLBXFTZLLZLQBLCQQCCDFPBHCZLYYGJDGWCFCZQYYYQYRQZFLZZFCQNWLHJCJJSZQYBZZBPDCCMHJGXDGDZQ?FGPSYSDFWWJZHYXYYJYHWPBYGXRYLYBHKJKSFTJMMKHTYYSYYZPDJYDYWMDJJRHLQXSTWSCBJYZFNMGJTYSYZMSJYJHGQMYRSZWTRTZSSKXGQGSPTGCDNJGQQMXGZTQYDJZDLSXJLHRQGGGTHSCPYJHHGNYGKGGMDZLLCCLXQSTGZSLLLMLCSKBLJZZSMNYTPZSQJCJYX?XZZCPSHGZSXCDFMWRLLQXRFZLYSTCTMSJTHJNTNRTZFQRHQGLLGXSZZJDJXCTSJLNYHSZXCGJZYPFHDJSPCCZGJJJZJQDYBSSLYTTMQTBHJQNNYGJYNQYQMZGCJKPDCGMYZHQLLSLLCLMH?LZGDYLFZSLJCQZLYLZCJ?SHNYLLQXGJXLYJYYYXNBCLJSSWCQQCJYLLCLDQYLLZLLBNYLGYQXCCQKYJXXHKLKS?CCQKKKCGYYXYWTJ?HTHXPXXXSLCY?YCHBBJQZSCSZSSLZYLG?ZWMYSXJQQSQYFYCHDZYWCTJSYCJKCDDJLBDJJZQYSQKYXHQJ?HDYXGM?JPCHCBLJSMTX?RXJQDSPJDBSMSSTHTSLMMTRZSZMLDJQYNNSQXQYDYYZBDSLNFGBZMDZCWFDTMQPQWWTJZZQJJRJHTBGZFJHNXXYYDYHHNMMCHBZPZZPZFMZTLMYFTSKJJYJZHBZCYGHPCZSCSJYSJFJGDYPYHZCWHJS?XFSZYWKL?YSLYMQPXXSKQJPXZGMWQYJSFCJLQWHMYBDHYYLHLGLCFYTLJCJSCPXSKPHJNTXT?TLSSLSDYHXSCZKWTDWJSLHTQDJGGYZPHCQFZLJLZPTYNLMJLLQYNBHYLQQZYBBYWRFYKJSSYPXYRHJNQTFWDWRCHYHMMYYHSMZHNGC?LQQMTCWCHPXJJFYYSJZTYBMSTSYJDTQQTLHYNBYQZLCXCNZMYLFLWBYPJYSYLYMZCTDWGSZSLMWZWWQZS?YYSSS?PCWCMGHHQDZXJGSJHYZLCYYXHBBZJKSSM?LHYCFYGMQYJYCXJLLJGCZGQJCCT?TYXMTSHLWCGFZKPZCXHJYSLCTJCYHXSGCKXZPYJPDHJWPJWSQXXXDMRSZCYZWTXKYTSHBCSPLWSSCJHJLCJHYLHFHHXJSX?LNYLMDHZXYSXLWZYKCLDYHZMGYSPJTQZNGJPSJHCTSDSZLMSSMNYYMJQJCWTYYDCHQLJ?WBGQYBKFCMJWLZLLYYLSZYDWHXPSBCMLJSCGBHXLQRLJXYSWHXZLLDFHLSLYMJLZYLYJCDRJLFSYZFSLLCQYQFJYYSZLYLMSTDJCYHZLLNWLXXYGYYGXXHHZZXCZQZFNWPYPKPYPMLGXGGBDXZZKZFBXXLZPTYTSWHZJXHQHXXXYWZYSWTMZKXXZPHGCHJ?LFJXPTZTHLYXCRHXSHHKJXXZJDXJYLYJLKHTXCWHCFWZFPQRXQXYJYGPXGSCSXNGQCHKZXHFLXJBYZWTQXXNCYJJMWYJQRHFQSYLJZGYNSHGTC?BHXXWYHHXYXSQYMLYWGYQBBCLJLFCYTJZHYZWLH?RJKCZJXXYXCHCYTYXQJDDSJFSYLTSFXLMTYJMZJYYXLTCXQZLHZLWYXZHDNLXHXJCDYHLBRLMRLL?XKSLLLJLYXXLYCRYLCCGQCMTLZLLYZZPCWHJYZ?CKZDQYQPCJCYZBBBCYDCNJTRMFGYGBSYKMDQQZMKQLPGTBQCJFKJCXBLJMSWMDTQXLDLPPBXCWKCBJCZGKPHYYFZKZMPJYXTLPNYYXDB');
}
// HOT_BRAND_GBK4_PINYIN：GBK/4 扩展区（行 0xAA-0xFE，列 0x40-0xA0 折叠 0x7F）逐字拼音首字母表——玥/锠等字在这区
// 索引 =（行-0xAA）*96 +（列-0x40，0x7F 空洞折叠掉）；'?' 是无拼音的占位格
if (!defined('HOT_BRAND_GBK4_PINYIN')) {
    define('HOT_BRAND_GBK4_PINYIN', 'KXHHZJXSTTLMXXBZYSHJPFXBQBYLJQKYZZZYL?ZGFWYCTYHJBYYSBMSMHDYSHQYZCHMJMC?HCFBBHPLXTYSXSDJGJDHKXXNBHNMLNGSLTXMRNLXQJMZLSQGLBHDCGYQYYHWFJYBBYJMJJDPQY?PFXCGJSCRSSYZLBZJJJLGXZYXYXSQYXBXXGCXPLDYW?CDWWCJMBTXCHXYXXFXLLJSFWDBZCMYLMSYTCBC?CBLGDBQZQFJDJHYMCXTXDRMJWRHXCJZCLQDYHLSRSYWWZJYMTLLLTQCJZBTCKZCYQJZQ?LMYYZWDXZXQDLLJSGJFJLJHJ?ZDJGTHHSSTCYJLBSZLXJXRWGLDLZRLZQTGSLLLLLYMXQGDZHBBZL?X?BPFD???HY?JCC?DWZPBZ?CYQXLD?ZLWDWYYTHCQSCCRSSLBYFPTZMBMXLMYFGJFTMDJWDNMMCZGBDZLFYHSSMJYLDHDZJCCTLCLDLJCPDDJDSDNBGZXXCJQYCBZXZFZFGSNTTJWHTCMJXTMXSPDSYBZGMMJT?CBMDKYCSZZYFYCTGWHKYJXGYCLNDZSCYZSSDLLQFLQLLXFDYHXGGNYWYLLSDLLBJCYJZMLHLJXYYYTDLLLBBBFFBJZMPCLMJPG?HBCQ?XHHHZCHXYHJ?XHLPHJGPQQZGJJZZGZDQYBDHHBWYFFQDLZLJXJP?LXZD?GLGMQYTXXFMMSYPFMXSYZYSHDZKJSMMZZSDNZCBPLTDDNMXZYMZMMQHHCCJ?MXXKSTGWLSQLZLLSJBHLYZYHMXXHHZCJMHXTXFWGMWKDCQMFZZYDKMSCLCMGWSXPSLCJYXWGJY?HJZWCSNXYHMMPMLKXMHLMLGMXTKZJYSZJSHYZJZYBDQZWZKGDJLFM?KZJP?ZSWJMJYLT?MZNPLPLBPYKKQZK?QLH?YYPLGQWQ?KQCLHYXXMLYCCYSKY?HLCNSZKYZKCQZQLJBHJHQLYWQLNRYDTYKWSZDXDTNTQDFQQMGS?LSTHPWTXXLWYDLZYZCQ?PLLKCCYLBQQCZCLJSLZJXDTPJQDLJXZQJYZHKZLJCYQDYPPYP??KJYRPCBYMXKLLZLLFQPYLLLMSGJCYRYTMXYQBDZRYSYZTFBSMCLYWZGXZGGSJSGKDTGGZLLDZBCHYYZHZYXXYZYMSDBZYJGTSMTFXQYJSSDGSLNMDLYTZLRXTRZCZXNQFHYZJZYKBPNLYPBLNZDJHTSHHYZZRDZNFGXSKGJTTYLLGZZBJZKLPBZYLXYXBJFPNJZZXCDXZYXZGGRSRJKSMZJLSJYWQ?YHQJXPJZTZLSNSHRNYPJTWCHKLBSZLCWYSJYLYBBWKJDWWCYXCKDZHSGZWWYQYYTCTDJLXWKCCKKCCLZCQQDZLQCSFQCHQHSFMQZLLBBSHJDYSJQPLZCDCWJKJLPCMZWJSQYZYHCBYDSDZNGQMBCFLNFFGFSMTQMLGQCYYBKJSRJHZLDCFTLLJGJHTXZCSZZTCGGKYOXPLZPBGTGYJZCZSZLLJFZGQJCCZPXBSXPXHSYCLWDXJJXMFCFZHQQMQGYYHTYCRZNQXGPDZCSZQLJBHBDCYZZPPYTZSGYHCKPZJLCNSCDSLZXBMSDLDFJMKDJSLXLSZQPQPGJLLYDSZGQLSLKYYHZTTNCYQTZZFSZQZTLLJTYYLLQLLQYZQLBDZLSLYYZYFSZSNHNCZQZBBWSKRBCYZMTHGJYZCSHTCLZBL?QHXFLYLJQBZGHSTBMZJLXFNBGXJZTSFJMSSNXLKBHSZXTNLZDNTLSJGZJGJCZXYHYHWRWQNZTNFJSCPZSHZJFYRDJFCJZHFZQCHZXFXSBZQLZSGYFTTDCSZXZJBQMSZKJRHXJZCGBJKHCGGTJKJQGLXBXFGTRTYLXJGDTSJXHJJJCWZLCQSBTXHQGXTXXHXFTSDKFJHZYJFJXRZCDLLJCQSQZJWQXSWTWGWBZCGCLLQZBCLMQJTZGZXZXLJFRMYZFLXYSZXXJKXRMJDZDMMYXBSQBHGZMWFWTGMXLZBYYTGZYCCDXYZXSWG?YJYZNBGPZJCQSYXCXRTFYZGRHZTXSZZTHCBFCLSYXZLZQMZLMPLXZJSSLBYSMQSXJZXRXSQZZZSSLJFLCZJRCRXHHZXQWDSHXSJJHQCXJBDYNSYSXJBQLPXZPYMLXZKYXLXCJLCYCRXZZLLLLLHRZZDXYTWXSXFFQBPXZGYGZTCQWYLTLWWWSGZJMMGTJFSGZY?FSMLBFCWBJCLJMZLPJJLMDYLYFBYGQZMYZYRQQHXYYQQYGYFSFSLNQHCFHCCFXBLPLZQXXXKHHXSHJDSCXCZWHHHPLH?LPQ?HXDLGGGDR?ZTPCQJJCLJZLJLHYHYQYDHZPZCZYWT?YTXHSLJBDGWXPCDNTJCKLLWKLLCSSTKNZDNQNTTLZSSZYQKCGBHCRRYCHBPPYRWQPXXKDFBBQTFFZNPZFXMQQCYPCX?HZGZTCMXXMXNWWXJRHLSTMCSJDZCXXTCNDNPGLZCJLSBLPGJCDNNRSZJDPGWMRZCL?D?NSYZRTWJJDBCQWSTSZYLJPXL?CLGPCJFZLJYLXCTNLCKXTFZJWCRXSFZDKNJCJLLTQCBXNWZXBXKLYLHZLQZLNZQWGLGJJGCMNGJDZXTXCXYXJJXSJTSTPPGHTXDFPTFCLLXQPKFZFLYLYBNJHKBMDDBCYCLDXYDDQLYJJHQLLCSJPYYCLDTQPYCMGYHZHSZTWQWRFXLJG?CMRHCYYQPDDLYBYZNPBXYXHZDDNHMSGBWFZZJCYXGLRCCYHZLWJGCHGJYZFMZQZHFGDCJ??QCPJLSZDCZDWLDFRYBYSCCWBXGZMZZTQSCPMXJCJYCHCJWYNSXWJNMT?MCDQDZLLWNKPZGGLCCZMLBQJQDJJQTGHQ?WBZJLTTDHHCCHFLSYYTQWCZTJBYPBPDQKXWYYFLXNCWCSBM?YKKJMZZZRXY?QJFLJPHHHXTZQMHSGZQWBWJDYJQZHSLZYYMYSZGRXHWYSYSCSYZRLQYLJXCXTLHDQZPCYCYPPNXFYRCMSMSLXGLGCTLXYGZGZTCPDSLLDTMTZ?LCPXJCJWTCYYZBLBZLQMYLJPGHDLSSDHBDCSXH?MLZPJMCNHJYJYGCHSKQMZZLWJQSM?CDRLYQZHJMYBYLR?TFJFRFKSYXFDWDSXXSWSJSLYXSNXYYXH?HHJCXWMLJCSQLKYDTTZSXFDXGSJKSXYBDPYNZWPJZCZ?NYCXQFJYKBDMLJQQLXSLYXXYLLJDZBYMHBSTTQQWLH?GYBLSC?LXQLTWRRQLSTMYPYXJJXQSJPBRYXYJLLYQYLTHYLYMLGLJDMLLHFZWKHLJLHLJKLJ?TLQXYLMBSXCHXCFXLHHJJBYZZKBXSDQDXJZSYGZXF?BCQWYYJQTQYJHQQZMWFFHFRBNDPCJLFZGPBXDBBZTTYGCHMFLYXLYPJSYWMQGQLXJQJTCBHXSFXLBYYJDDHZJQYJSLLDTKHHBFWDYSQRNWLD?BDWCYDLJTMXMJSXYRWFYMWRXXYSCTZZDYMLDQLWYQYJBSCXWLBRJWXHYBHYDNHHGMYWYTZCSQDSDLWZCQPYJLQYJWXWZZMGLCLMXCMZSQTZPJQBLGXJZBLJJYCJNXWCXSCCDLSYJDQCXSQYCLZXZZXMXQRJHZJPHFLJLMLQNLDXZLLLFYPNGYSXCQQCMJZZHNPZM?KMXKYQLXSTXXHWDCWDZGYYFFJZDRZJZXRZJCHRTLBYZBSJHXZYPFDFGZZRYTNGXZQYMBBCCKRPJBJ?RZGYKHXKNSJKLJSJZLJYBZSQLBCKTYLCCDLPFYYDZYQGKQTTFCXDKDXXYFYTYHPDYTGHRYNJSBSNYJHKLLSLYDXXWBCJSBBFJZJCJDZFBXXBRML?ZGCSNCLDSTBLFZ?SWSBXBCLLXXLZDJZSJYLYYFF?BHJJJGBYGJPMMMPSSCZJMTLYZJXSWXTYL?DQPJMYGQZJGDJLQJWJQLLSDGYTQJCZCJDDHQGSGJHQXNJJZBXSGZXCXYLJXYXYDFQQJJFXDHCTXJDRXYSQTJXY?FYYSSYXJXNCYZXFXCSYSZXYYSCHSHXZZZGZZGFJDLDYNPZGYJYZTYQZPBXQBDZTZCZYXXYHHSCXSHCGGQHJHGXWSCTMMLHYXG?BDYLZKKWJZRCL?K?TDBCYKQQS?YXCJXWWGSBHJSZYDHCSJKQCXSWXFCTYNYDPZCCZJQTZWJQDZZZQZLJCHLSBHBYDXPSXSHH?ZDXFPTJQYZZXHY?XNCFZYYHXGNXMYWXTZSBKHHGYMXMXQCXTSBCQSJYXHTYYLYBCLMMSZMJZJLLC?GXZ??JZYHJMCHHCXZSXZDZNL?YJJZJBHZWZZSQTJPSXZTDSXJJZNY?ZHHYYSRRQDTHZH?YJYJHDZJZLSWCLYBZY?CWCYCRYLCXNHZYDZYDTRXXBZSXQHXJHHHXXLHDLQLDBSXFZZYYCHTYYJBH?CJKGJFXBZJFXHWHDZFY?PNPGNYMSHKM?LNBYJTMXYJCTHJBZYFCGDYHWPHFTGZZ?ZSBZ?GPBMDSKFTYCMHBLLHGPZJXZJGZJYJZSBBQSCZZLZCCSTPGXMJSFDCCZJZDJXCYBZLFCJS?ZFGSZLYBCWZZBYZDZYPSWYJGXZBDSYSXLGZYBZFYXTXCCXTZLSQYXZJQCCCDDXZJJQCGXTDGSCXZSYJJQCCLDQZTQCHQQJZY?ZKKGCFYPQTYJLMKCQZJDPJNYJDDZQZXDBZJCDJSTCJNXBCMSJQMJJWWJJNJNLLLWQZQYCZPZYDCYDZCGTFCNCTQNDTJLZBCLLTDSXKJZQDPZLZNTJXZBCJLTQQLDGTBBJQDCJWYNZLZCDWLLXWLRXNTQJCZXKJLDFTDGLRL?JJKLYMKQLLDZYTDYYJYGJYXDXFRSKSTCD?NQMRKQZHHQKDLD?ZFKYPBGGPZR?BZZYKYQSP?GJJGLKQZZZSLYSYWYZWFQZNLZHLZHWCGKYPQGNPGBLPLRRJYXCCCGYHSFZFWFZYWTGZXYLJCZWHXZJZBLFFLGSKHYJD?YJHLPLLLLDZLWCZBLCXBBXBCBBNNZCYRDSYCGYYQZWTZDHD?DCCZCZTY?HDYNYJLXDJYQDJYZWLSHGLBCZBYZJYCTDYNDSYCTSZYY?GDWNYCXTDCYSMGZSCCSDDLCCRQXYY?LSMHZT?BBLYYLLTQSYRXFKBXSYCHBJBWKGSKGHJHXXGNLYCDLFWLJGBXBXQQZZPLNYBXJYQYMRBSYYHKXXSTMXRCZZYWXYHYMCFLZHQMQXDBXBZWZMLDMYCKFMKLZCYQYCZHXZLYYZMDDZYFTQFCZCYYPZHWLLYTZTZXDTQCYPKSCCYY?ZJPCYLZYJTPNYYYNRCYLMMNXJSMYBSSLJGYLDZDPQHZZBLFNDSQKCZFYHHGQMRDSXYCSTXNQQRPYJBFCXDYQFBNX?JDGYQBSRCNFYYQPGHYJDYZXGRHTKYL?QDZNTSMGKLBSGBPYSZBYDJZSSTJZSTXZBHBSCSBZCZPTQFZMQFLYPYBBJGSZMXXDJMTSYSKKBTXHJC?GBSMHYJZCXTMLJYXRZZSCXXQPTZHMKDXXXJCLJPRMYYG?DYSKQS?DHRSKQXZXZTCXHZTLMLWXYBSYCTBHJHJFCWZSJWWTKZLXQSHLYCZJX?MPLPRCGLTBZZTLZJCYJGDTSLKLPLLQPJMZP?PXYZL?KTKDNCZZBNCCTDQQZJYJGMCTXLDGCSZLMLHBGLKFBNWHDXPHLFMKYCLGXDTWZFRJ?JCTZHYDXYKSHWFZCQSHKNQQHTCHYMJDJSKHXZJZBZZXYMP?JQMCDBXLSKYYNWRTSQGSCBPDBSGZWYHTLKSSSWGZZLYYTNXJGMJSZSXFWNLS?ZTXGXLSMMLBWLDQCYLKQCQSTMYCFJBSLXCLZJCLXXKSBZQZLHJPHQPLSXSCGSLNHPSFQQXTXJJZLQLDXZJJZDYYDJNZPTFCDSKJFSLJHYLZQJZLBTHYDGDJFDY?ZXDZHZJNHHQBYGNXJJQCZMLLJZKSPLDSCLBBLXKL?LJLBJYCXJXGCNLCQPLZLZNJTZLSYXBXMYZXWQCZYHZBTRBLHLCCCJ?DJLMMMSSHMYBHBSKKBHRSXXJMXSDZNZPXLBBRHGGHFCHGMSKLLTSJYYCQLCSKYWY?HYWHBHQYWB?WYKQLDQ?TNTKHQCGDQKTGPKXHCPDHTWTHKDHTHLXYTYYD?SPKYZPC?QDLTBDSD?GYJQXCWXSSPZXDFQDLYJCLSXYZYRXCYYYDWND?JGYHYWTJD?XYSRLTDPSYXFN?JDYZLXLLHZYQJHGJHZYCSHHSGCZYJGLLNYZCJNFSMFPYCY?WDDHDMCZLQZHZYSTLDYWLLHYMMYLMBWWKXYDTYLDJPYWFXJMMLLH?FDLL?FLBHHHBQTZCQJJTFMPMHYDCQRDDWRQNYSNMZBXYTBJHPBYGTJ?HGQTBSTJKBTSPKLXB?QQHQMJDWTTXPGBKTLGQXJJJCDHXQDWJLWRFMQGWQHCKRYSWGBTGYGBWSDWDFJXXXJZLPHYYP?YXHYDQQXSHXYX?SKQHYWBDDDPPLCJLHQ??WJKSYYKDYPLFJTHKJLTCYJHHJTTBLTZZCDLTHQKCJQYST??YWKYZYXXYYSDDJKLLPWMCYHQGXYHCRMBXPLLNQTJHYYLFBGFXZBSBTLGXXJBSWYYSKSFLXLPPLBBBLBSFXYZSYLFFFSCJDSTZTRYYCYFFSYZYZBJTBCTSBSDHRTJHBYTCXYJ?LXBN?BJDSYSYHGSJCBXBYDFZWG?NYHHHJH?XFWGCSTBGXKLSTYWMTMBYXJSKZSXDYJRCWXZFHMYMCXLZNDTDHGXDJGGYBFBNBBTHFJ??XYFPXMYFHDTTCXZZPXRSYWZDLYBBKTYQWQJPZYPZJZNJPZJLZTFYSBTTSLMPTZRTDXQSJ?HBZYLZDHLJSQMLHTXTJ?CXSLZZSPKTLZKQQYFSYGYWPCPQFHQHYTQXZKRSGTGSQCZLPTXCDYYZSSQZSLXLZM?CPCQBZYXHBSXLZDLTCDJTYLZJYYTPZYLLTXJSJXHLBRYBXQZSKSWWWYGY?BBCTXKTGPYSBXBBCMLLXZTBKLGQKQLSKDFXRDKBFPFTBBMF??QGKPZSSTLBTPSZZSJTHLQLZPMSMMSXLQQNKNBRDDNHXDKDDJYYYFXGZLGSMJQGXYTQLGPBJXCYZYDRJBHTDJY?JSHTMJSBYPLWHLZFFNYPMHXQHPLTBQPFBJWJDBYGPNXTBFZJGSDCTJSHX??WZZYLLTYYBWJKGXGHLFKXTJTMSZSQYNZGGSWQSPHTLSSKMCLZXYSZQQXNCJDQGZDLFNYKLJCJLLZLMZZNHYDSSHTHXZLZJBBHQZWWYCRDHLYQQJB?YFSJXTHSRXWJHWPSLMSSGZTTY?YQQWRSL?LHMJTQJSMXQBJJZJXZYZKXBYQXBJXSHZSSFGLXYXZXFGHKZSZGGYLCLS?RJXHSLLLMZX?LGLXDJTBHYZBPKTZHKZJYQSBCTWWQJPJWXHGZGNYFLJBYFDJFRGSFMBYZHQFBWJSYFYJJPHZBYYZFFW?DJRLMFTMLBZGYCQXCDJYGZYYYYDYTYDW?G?ZYHXJLZYYHLRMGRJXZCLHN?LJJTHTBWJYBJJBXJJTJT??KHWSLZPLPSF?ZPQQBDLQJJTYYQLYZKDKSQJYYJZLDQCGJQYZJSYCMR?QTHT?JMFCTYHYPKMHYCWJDCFHYYXWSHCTXRLJGJSHCCYYYJLTKTTYTMXGTCJTZ?YY?CZLYLBSZYWJYTSJYHBYSHFJLYGJXXTMZYYLTXXYPZLXYJZYZYYPNHMYMDYYLBLHLSYYGQLLSCXLXHZWKQGYSHQYWLJYYHZMSLJLJXCJJYYCBCPZJMYLCJLNJJJLXXJMLZJQLYCMHCFMMFPQQMFXLMCFQMMMZ?FHJGTTHKHCHYDXTMQDYMYYDYYYDZDCYMDYDLFMYCQCWZZM?BTBCMDZGDFYCGCYTTSFWBDTZQSSSTJJHJYTSXLYWWHX?XWZNNQZJZJJCCCHYYXBZXZCYJTLLCQXYNJYCYYCYNZZQYYY?WYCZDCJYHYLPGPYLLGKDLDGQBCHJX??????????????????????????????????????????????????????????????????????????????????????????????????????');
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

// hotBrandCodeLocal：按品牌名推导首字母——英文开头时括号里的中文别名优先（算不出回退英文首字母）；中文开头忽略括号（多为地名）、跳省名取首字；与 app/common.php::hotBrandCode 同实现
function hotBrandCodeLocal(string $name): string
{
    // 去首尾空格；空名直接归 #
    $name = trim($name);
    // 空名没有可推导的内容
    if ($name === '') return '#';

    // 先看首字符决定走哪条规则
    $first = mb_substr($name, 0, 1, 'utf-8');
    // 英文开头：进入别名/英文分支
    if (preg_match('/[A-Za-z]/u', $first)) {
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
            // 括号里有中文别名：用别名推导（别名里也可能带省名，core 里会剥）
            if ($pick !== '') {
                // 别名算出的字母
                $l = hotBrandCodeCoreLocal($pick);
                // 别名是生僻字（如 PLT(錩钢)）算不出时回退英文首字母，不落到 #
                if ($l !== '#') return $l;
            }
        }
        // 纯英文名 / 括号纯英文 / 别名算不出 → 英文首字母
        return strtoupper($first);
    }

    // 中文开头：公司全名里括号多为地名（如 万可电子（天津）有限公司），忽略括号，直接剥省名取首字
    return hotBrandCodeCoreLocal($name);
}

// hotBrandCodeCoreLocal：剥掉开头的行政区划前缀后取首字拼音首字母，与 app/common.php::hotBrandCodeCore 同实现
function hotBrandCodeCoreLocal(string $name): string
{
    // 规则2：循环剥掉开头的行政区划前缀（白名单法，可叠加如「广东省深圳市」），见 HOT_BRAND_REGIONS 注释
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
    // 区间表查不到时走逐字表补查：二级字库（皓/鑫/瀚/钿）和 GBK 扩展区（玥/锠）都在这里
    if ($letter === '') {
        // 用 GBK（gb2312 的超集）转双字节拿区位码，扩展区汉字只有 GBK 能转出
        $gb = @iconv('UTF-8', 'GBK', $ch);
        // 转换成功且确为双字节才查表
        if ($gb !== false && strlen($gb) === 2) {
            // hi=行号 lo=列号
            $hi = ord($gb[0]);
            $lo = ord($gb[1]);
            // 二级字库区（编码与 gb2312 相同）：行 0xD8-0xF7、列 0xA1-0xFE
            if ($hi >= 0xD8 && $hi <= 0xF7 && $lo >= 0xA1 && $lo <= 0xFE) {
                // 按（行-0xD8）*94+（列-0xA1）索引取表内字母
                $l2 = HOT_BRAND_L2_PINYIN[($hi - 0xD8) * 94 + ($lo - 0xA1)] ?? '?';
                // '?' 或空都视为推不出来，保持空串让下面归 #
                $letter = ($l2 !== '?' && $l2 !== '') ? $l2 : '';
            } elseif ($hi >= 0x81 && $hi <= 0xA0 && $lo >= 0x40 && $lo <= 0xFE && $lo !== 0x7F) {
                // GBK/3 扩展区：行 0x81-0xA0、列 0x40-0xFE（0x7F 空洞折叠）
                $g = HOT_BRAND_GBK3_PINYIN[($hi - 0x81) * 190 + $lo - 0x40 - ($lo > 0x7F ? 1 : 0)] ?? '?';
                // '?' 视为推不出来，保持空串让下面归 #
                $letter = ($g !== '?') ? $g : '';
            } elseif ($hi >= 0xAA && $hi <= 0xFE && $lo >= 0x40 && $lo <= 0xA0 && $lo !== 0x7F) {
                // GBK/4 扩展区：行 0xAA-0xFE、列 0x40-0xA0（0x7F 空洞折叠），玥/锠在这区
                $g = HOT_BRAND_GBK4_PINYIN[($hi - 0xAA) * 96 + $lo - 0x40 - ($lo > 0x7F ? 1 : 0)] ?? '?';
                // '?' 视为推不出来，保持空串让下面归 #
                $letter = ($g !== '?') ? $g : '';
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

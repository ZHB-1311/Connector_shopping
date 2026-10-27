<?php
// +----------------------------------------------------------------------
// | SparkShop 坚持做优秀的商城系统
// +----------------------------------------------------------------------
// | Copyright (c) 2022~2099 http://sparkshop.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: NickBai  <1902822973@qq.com>
// +----------------------------------------------------------------------
namespace app\admin\service;

use app\model\goods\Goods;
use app\model\seller\Seller;
use app\model\seller\SellerCate;
use app\model\seller\SellerType;
use app\model\seller\SellerWithdrawLog;
use app\model\system\SellerNode;
use app\model\system\SellerUser;
use app\model\seller\SellerReg;
use app\model\order\Order;
use app\model\seller\SellerLog;
use app\model\seller\SellerJoinApply;
use PhpOffice\PhpSpreadsheet\IOFactory;
use think\facade\Db;
use think\facade\Filesystem;

class SellerService
{
    public $sellerModel;

    public function __construct()
    {
        $this->sellerModel = new Seller();
    }

   /**
 * 商户列表
 * @param array $param
 * @return array
 */
public function getSellerList(array $param): array
{
    $type = $param['type']??0;
    $where = [];
    
    // 新增：按首字母筛选
    if (!empty($param['code_letter'])) {
        $where[] = ['code', 'like', $param['code_letter'] . '%'];
    }
    
    if (!empty($param['status'])) {
        if($param['status'] == 3){
            $where[] = ['is_xn', '=', 1];
        } elseif($param['status'] == 1){
            $where[] = ['is_xn', '=', 0];
        }else{
            $where[] = ['status', '=', $param['status']];
        }
    }
          if (!empty($param['isT'])) {
            $where[] = ['isT', '=', $param['isT']];
        }


        if (isset($param['is_con']) && is_numeric($param['is_con'])) {
            $where[] = ['is_con', '=', intval($param['is_con'])];
        }



        if (!empty($param['is_xn'])) {
            $where[] = ['is_xn', '=', $param['is_xn']];
        }

        if (isset($param['open']) && $param['open'] !='') {
            $where[] = ['open', '=', $param['open']];
        }

        if (!empty($param['cate_id'])) {
            $where[] = ['cate_id', '=', $param['cate_id']];
        }

        if (!empty($param['type_id'])) {
            $where[] = ['type_id', '=', $param['type_id']];
        }

        if (!empty($param['apply_type'])) {
            $where[] = ['apply_type', '=', $param['apply_type']];
        }

        if (!empty($param['name'])) {
            $where[] = ['name', 'like', '%' . $param['name'] . '%'];
        }

        // 商品来源：1=Excel 导入商户，0=其他
        if (isset($param['product_source']) && $param['product_source'] !== '') {
            $where[] = ['product_source', '=', intval($param['product_source'])];
        }

    // 其他代码保持不变...
    
    $desc = $param['sort_order']??'desc';

    if($type == 1){
        $list = $this->sellerModel
            ->with(['cate', 'type', 'account'])
            ->where($where)
            ->orderRaw('SUBSTRING(code, 1, 1) ' . $desc)
            // 同首字母内按末尾数字的数值排（MFD1 → MH2 → … → MH9 → MH10），否则会退回 id 序
            ->orderRaw('CAST(REGEXP_SUBSTR(code, \'[0-9]+$\') AS UNSIGNED) ' . $desc)
            ->order('id ' . $desc)
            ->paginate($param['limit']);
    } else if($type == 2){
        $list = $this->sellerModel
            ->with(['cate', 'type', 'account'])
            ->where($where)
            ->order('update_time '.$desc)
            ->paginate($param['limit']);
    } else {
        // 如果是字母筛选（type=3），按 code 排序
        if($type == 3 || !empty($param['code_letter'])){
            $list = $this->sellerModel
                ->with(['cate', 'type', 'account'])
                ->where($where)
                ->order('code desc')
                ->paginate($param['limit']);
        } else {
            $list = $this->sellerModel
                ->with(['cate', 'type', 'account'])
                ->where($where)
                ->order('id desc')
                ->paginate($param['limit']);
        }
    }

    // 统计数量时也需要考虑字母筛选
    $totalQuery = $this->sellerModel;
    $comQuery = $this->sellerModel->where('is_xn', 0);
    $comQuery1 = $this->sellerModel->where('is_xn', 1);
    
    // 如果有字母筛选条件，应用到统计查询
    if (!empty($param['code_letter'])) {
        $totalQuery = $totalQuery->where('code', 'like', $param['code_letter'] . '%');
        $comQuery = $comQuery->where('code', 'like', $param['code_letter'] . '%');
        $comQuery1 = $comQuery1->where('code', 'like', $param['code_letter'] . '%');
    }
    
    $total = $totalQuery->count('id');
    $comNum = $comQuery->count('id');
    $comNum1 = $comQuery1->count('id');
    
    $codelist = $this->getMaxCodeByFirstChar();

    return dataReturn(0, 'success', [
        'list' => $list,
        'cate' => (new SellerCate())->getAllList([], 'id,name')['data'],
        'type' => (new SellerType())->getAllList([], 'id,name')['data'],
        'codelist' => $codelist,
        'sellerNum' => [
            'total' => $total,
            'com' => $comNum,
            'com1' => $comNum1,
            'close' => $total - $comNum
        ]
    ]);
}
    
 
/**
 * 获取每个首字母最后一条完整的code
 */
public function getMaxCodeByFirstChar()
{
    // 获取所有code
    $list = $this->sellerModel
        ->where('code', '<>', '')
        ->column('code');
    
    $result = [];
    foreach ($list as $code) {
        // 简码可能是中文等多字节字符，必须按字符截取；按字节截会留下孤立字节，
        // 作为数组键返回时 json_encode 直接失败（Malformed UTF-8）→ 整个列表接口 500
        if (!mb_check_encoding($code, 'UTF-8')) {
            continue;
        }
        // 提取首字母（转为大写）
        $firstChar = mb_strtoupper(mb_substr($code, 0, 1, 'UTF-8'), 'UTF-8');
        
        // 提取最后的数字
        preg_match('/\d+$/', $code, $matches);
        $number = $matches ? (int)$matches[0] : 0;
        
        // 保存每个首字母的最大数字对应的完整code
        if (!isset($result[$firstChar]) || $number > $result[$firstChar]['number']) {
            $result[$firstChar] = [
                'code' => $code,
                'number' => $number
            ];
        }
    }
    
    // 按字母排序key
    ksort($result);
 
    
    return $result;
}

    /**
     * 创建商户
     * @param array $param
     * @return array
     */
    public function addSeller(array $param): array
    {
        $has = $this->sellerModel->findOne(['name' => $param['name']])['data'];
        if (!empty($has)) {
            return dataReturn(-3, '该商户已经存在');
        }

        $param['create_time'] = now();
        return $this->sellerModel->insertOne($param);
    }

    /**
     * 编辑商户
     * @param array $param
     * @return array
     */
    public function editSeller(array $param): array
    {
        if (!empty($param['password'])) {
            $account['salt'] = uniqid();
            $account['password'] = makePassword($param['password'], $account['salt']);
            $account['update_time'] = now();

            (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($account);
        }
        if(!empty($param['account_name'])){



            $where[] = ['account', '=', $param['account_name']];
            $where[] = ['id', '=', $param['id']];
            $has = (new SellerUser())->checkUnique($where)['data'];

            if ($has) {

                $un['account']=$param['account_name'];
                (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($un);
            }else{
                $un['account']=$param['account_name'];
                (new SellerUser())->where('seller_id', $param['id'])->where('is_super', 1)->update($un);

            }




        }



        unset($param['password'],$param['account_name'] );

        $param['update_time'] = now();

        // 禁用商户下架所有的商品
        if ($param['status'] == 2) {
            (new Goods())->where('seller_id', $param['id'])->update([
                'is_show' => 2
            ]);
        }


        return $this->sellerModel->updateById($param, $param['id']);
    }

    /**
     * 获取商户详情
     * @param array $param
     * @return array
     */
    public function getSellerDetail(array $param): array
    {
        $baseInfo = $this->sellerModel->with(['cate', 'type'])->where(['id' => $param['id']])->find();

        $log = (new SellerWithdrawLog())->where('seller_id', $param['id'])->paginate($param['limit']);
        return dataReturn(0, 'success', compact('baseInfo', 'log'));
    }

    /**
     * 获取所有的商户
     * @return array
     */
    public function getAllSeller(): array
    {
        return $this->sellerModel->getAllList(['is_xn'=>0], 'id,name,code','code asc');
    }

    /**
     * 商户全量下拉选项（含虚拟商户，共 800+ 家）：给「商品规格-规格值绑定供应商」用。
     * 不复用 getAllSeller 是因为它只给真实商户（is_xn=0），而虚拟商户名下也挂着商品。
     * @return array
     */
    public function sellerOptions(): array
    {
        $list = Db::name('seller')->field('id,name,code,is_xn')->order('code asc, id asc')->select()->toArray();
        return dataReturn(0, 'success', $list);
    }

    /**
     * 商户登录
     * @param array $param
     * @return array
     */
    public function sellerLogin(array $param): array
    {
        $userModel = new SellerUser();
        $userInfo = $userModel->findOne([
            'seller_id' => $param['seller_id'],
            'is_super' => 1
        ])['data'];

        $sellerInfo = (new Seller())->findOne(['id' => $param['seller_id']])['data'];

        $sellerNodeModel = new SellerNode();
        $field = 'id,pid,name,auth,path,icon,component,hidden,is_menu';

        $authMenu = $sellerNodeModel->field($field)
            ->where('status', 1)->where('is_menu', 2)->order('sort desc')->select()->toArray();

        foreach ($authMenu as $key => $vo) {
            $authMenu[$key]['meta'] = [
                'icon' => $vo['icon'],
                'title' => $vo['name'],
                'type' => 'menu',
                'hidden' => $vo['hidden'] == 1
            ];
            // 确保名称唯一
            $authMenu[$key]['name'] = $vo['name'] . $vo['path'];

            if ($vo['pid'] == 0) {
                unset($authMenu[$key]['component']);
            }
        }

        // 权限菜单
        $authMenu = makeTree($authMenu);

        $token = setJWT([
            'id' => $userInfo['id'],
            'seller_id' => $userInfo['seller_id'],
            'role_id' => $userInfo['role_id'],
            'nickname' => $userInfo['account'],
            'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
            'code' => $userInfo['code'],
            'seller_name' => $sellerInfo['name'],
            'isSuper' => 1
        ], config('shop.jwt_mer_key'));

        return dataReturn(0, '登录成功', [
            'userInfo' => [
                'id' => $userInfo['id'],
                'seller_id' => $userInfo['seller_id'],
                'role_id' => $userInfo['role_id'],
                'userName' => $userInfo['account'],
                'avatar' => request()->domain() . '/statics/admin/default/image/avatar.png',
                'seller_name' => $sellerInfo['name'],
                'code' => $userInfo['code']
            ],
            'token' => $token,
            'menu' => $authMenu
        ]);
    }
    public function addQSeller(array $param): array
    {
        // 检查商户是否已存在
        $has = $this->sellerModel->findOne(['name' => $param['name']])['data'];
        if (!empty($has)) {
            return dataReturn(-3, '该商户已经存在');
        }
        $account=  $param['account'];
        $password=  $param['password'];

        unset($param['account']);
        unset($param['password']);
        unset($param['uid']);
        $param['create_time'] = now();
        // 「是否显示 / 控制属性 / 是否真实 / 是否推荐」以表单提交值为准（后台「添加商户」表单已提供这几个字段），
        // 未提交时取默认：显示(0) / 半控制(0) / 真实(0) / 不推荐(0) / 正常(1)。
        // 「经营类型 / 商户类型」表单不提供，沿用默认：商家(2) / type_id=1。
        $param['open']       = isset($param['open']) && $param['open'] !== '' ? intval($param['open']) : 0;
        $param['is_con']     = isset($param['is_con']) && $param['is_con'] !== '' ? intval($param['is_con']) : 0;
        $param['is_xn']      = isset($param['is_xn']) && $param['is_xn'] !== '' ? intval($param['is_xn']) : 0;
        $param['isT']        = isset($param['isT']) && $param['isT'] !== '' ? intval($param['isT']) : 0;
        $param['status']     = isset($param['status']) && $param['status'] !== '' ? intval($param['status']) : 1;
        $param['type_id']    = isset($param['type_id']) && $param['type_id'] !== '' ? intval($param['type_id']) : 1;
        $param['apply_type'] = isset($param['apply_type']) && $param['apply_type'] !== '' ? intval($param['apply_type']) : 2;
        // 插入商户信息
        $seller_id = $this->sellerModel->insertOne($param);

        if (!$seller_id['data']) {
            return dataReturn(-1, '商户创建失败');
        }

        // 创建商户管理员用户
        $sellerUserModel = new SellerUser();
        $salt = uniqid();
        $userResult = $sellerUserModel->insert([
            'code' => uniqid(),
            'seller_id' => $seller_id['data'],
            'role_id' => 1,
            'nickname' => $param['name'],
            'account' => $account,
            'password' => makePassword($password, $salt),
            'salt' => $salt,
            'status' => 1,
            'is_super' => 1,
            'create_time' => now()
        ]);

        if (!$userResult) {
            // 可以考虑回滚商户创建，或者返回错误信息
            return dataReturn(-2, '商户用户创建失败');
        }

        return dataReturn(0, '商户创建成功', ['seller_id' => $seller_id]);
    }
    public function sellerPageRegList($param){
        $name = $param['name']??'';
        $tel = $param['tel']??'';
        $reg = new SellerReg();
        $where[]=['id','>',0] ;
        if($name){
            $where[] = ['name', 'like', '%' . $name . '%'];
        }
        if($tel){
            $where[] = ['tel', '=',$tel];
        }
        $list = $reg->where($where)->order('id desc')->paginate(20);
        return dataReturn(0, 'success',  $list  );
    }

    public function sortUpdate($array){
        $goods = new SellerReg();

        $goods->updateById(['is_read'=>1],$array['id']);

        return jsonReturn(0 ,'排序成功');
    }


    /**
     * 删除商品
     * @param string $id
     * @return array
     */
    public function delpage( $id): array
    {

        $supply =  new SellerReg();;

        $res = $supply->delByIds($id);
        $res['msg'] = '操作成功';
        return $res;
    }

    /**
     * 删除商户（带依赖保护）
     * @param int $id
     * @return array
     */
    public function delSeller(int $id): array
    {
        $seller = $this->sellerModel->findOne(['id' => $id])['data'];
        if (empty($seller)) {
            return dataReturn(-3, '商户不存在');
        }

        // 依赖保护 1：在售商品（is_del=2 未删，status=2 审核通过，is_show=1 上架，is_open=0 未封禁，isc=0 非曝光副本，stock>0 有库存）
        $onSale = (new Goods())->findOne([
            ['seller_id', '=', $id],
            ['is_del', '=', 2],
            ['status', '=', 2],
            ['is_show', '=', 1],
            ['is_open', '=', 0],
            ['isc', '=', 0],
            ['stock', '>', 0]
        ])['data'];
        if (!empty($onSale)) {
            return dataReturn(-4, '该商户存在在售商品，无法删除');
        }

        // 依赖保护 2：未完成订单（is_del=1 未删除，status 不属于终态 6/7/8）
        $unfinished = (new Order())->findOne([
            ['seller_id', '=', $id],
            ['is_del', '!=', 2],
            ['status', 'not in', [6, 7, 8]]
        ])['data'];
        if (!empty($unfinished)) {
            return dataReturn(-4, '该商户存在未完成订单，无法删除');
        }

        // 依赖保护 3：未结算余额
        if (($seller['left_amount'] ?? 0) != 0 || ($seller['settle_amount'] ?? 0) != 0) {
            return dataReturn(-4, '该商户存在未结算余额，无法删除');
        }

        // 一并删除该商户的登录账号，阻止再登录
        (new SellerUser())->where('seller_id', $id)->delete();

        // 删除商户
        $res = $this->sellerModel->delById($id);

        // 连带清理该商户的入驻申请（软删 is_del=2），使其原账号可再次申请入驻
        if (isset($res['code']) && $res['code'] == 0 && !empty($seller['apply_id'])) {
            try {
                (new SellerJoinApply())->updateById(['is_del' => 2], $seller['apply_id']);
            } catch (\Exception $e) {
                // 申请清理失败不影响删除结果
            }
        }

        // 写操作日志
        if (isset($res['code']) && $res['code'] == 0) {
            try {
                (new SellerLog())->insertOne([
                    'seller_id' => $id,
                    'goods_id' => 0,
                    'sku' => '',
                    'type' => 0,
                    'content' => '后台删除商户：' . ($seller['name'] ?? ''),
                    'ctime' => time(),
                    'is_new' => 0,
                    'update_time' => time(),
                ]);
            } catch (\Exception $e) {
                // 日志写入失败不影响删除结果
            }
        }

        $res['msg'] = '删除成功';
        return $res;
    }

    /**
     * Excel 列索引 -> 商户字段映射（表头存在重复，按列位置取值；1 起，A=1）
     * 1=ID 2=公司名称 3=公司名称二 4=公司地址 5=公司网站 6=简码 7=联系人 8=手机
     * 9=联系人 10=手机 11=电话 12=传真 13=QQ 14=邮箱 15=供应产品 16=有无上传产品
     * @return array
     */
    private function importColumnMap(): array
    {
        return [
            2 => 'name', 3 => 'name1', 4 => 'address', 5 => 'web', 6 => 'code',
            7 => 'contacts', 8 => 'phone', 9 => 'contacts1', 10 => 'phone1',
            11 => 'tel', 12 => 'fax', 13 => 'qq', 14 => 'email',
        ];
    }

    /**
     * 读取并校验上传的 Excel，返回有效/无效行
     * @return array ['ok'=>bool, 'msg'=>'', 'valid'=>[], 'invalid'=>[]]
     */
    private function readSellerExcel(): array
    {
        $filePath = '';
        try {
            $file = request()->file('file');
            if (!$file) {
                return ['ok' => false, 'msg' => '请选择上传文件'];
            }
            $saveName = Filesystem::disk('public')->putFile('excel', $file);
            $filePath = app()->getRootPath() . 'public/storage/' . $saveName;

            $reader = IOFactory::createReaderForFile($filePath);
            $spreadsheet = $reader->load($filePath);
            $sheet = $spreadsheet->getActiveSheet();

            // 预取已存在的名称、简码、登录账号，用于去重校验
            $existName = [];
            foreach ($this->sellerModel->field('name')->select()->toArray() as $r) {
                $n = trim($r['name'] ?? '');
                if ($n !== '') $existName[$n] = 1;
            }
            $existCode = [];
            foreach ($this->sellerModel->field('code')->select()->toArray() as $r) {
                $c = trim($r['code'] ?? '');
                if ($c !== '') $existCode[$c] = 1;
            }
            $existAccount = [];
            foreach ((new SellerUser())->field('account')->select()->toArray() as $r) {
                $a = trim($r['account'] ?? '');
                if ($a !== '') $existAccount[$a] = 1;
            }

            $map = $this->importColumnMap();
            $valid = []; $invalid = [];
            $usedName = []; $usedCode = [];

            $highestRow = $sheet->getHighestRow();
            for ($row = 3; $row <= $highestRow; $row++) {
                $rowData = [];
                $empty = true;
                foreach ($map as $col => $field) {
                    $val = trim((string)$sheet->getCell([$col, $row])->getValue());
                    if ($val !== '') $empty = false;
                    $rowData[$field] = $val;
                }
                if ($empty) continue; // 整行为空直接跳过

                $reason = '';
                if ($rowData['name'] === '') {
                    $reason = '公司名称为空';
                } elseif ($rowData['code'] === '') {
                    $reason = '简码为空';
                } elseif (isset($existName[$rowData['name']]) || isset($usedName[$rowData['name']])) {
                    $reason = '公司名称已存在';
                } elseif (isset($existCode[$rowData['code']]) || isset($usedCode[$rowData['code']])) {
                    $reason = '简码已存在';
                } elseif (isset($existAccount[$rowData['code']])) {
                    $reason = '简码已被登录账号占用';
                }

                if ($reason !== '') {
                    $invalid[] = ['row' => $row, 'reason' => $reason, 'data' => $rowData];
                } else {
                    $usedName[$rowData['name']] = 1;
                    $usedCode[$rowData['code']] = 1;
                    $valid[] = ['row' => $row, 'data' => $rowData];
                }
            }

            @unlink($filePath);

            return ['ok' => true, 'msg' => '', 'valid' => $valid, 'invalid' => $invalid];
        } catch (\Exception $e) {
            if ($filePath !== '' && file_exists($filePath)) @unlink($filePath);
            return ['ok' => false, 'msg' => $e->getMessage()];
        }
    }

    /**
     * 批量导入商户 - 预览：解析 Excel 并逐行校验，不写库
     * @return array
     */
    public function importSellerPreview(): array
    {
        $res = $this->readSellerExcel();
        if (!$res['ok']) {
            return dataReturn(-1, '导入预览失败: ' . $res['msg']);
        }
        return dataReturn(0, 'success', [
            'valid' => $res['valid'],
            'invalid' => $res['invalid'],
            'validCount' => count($res['valid']),
            'invalidCount' => count($res['invalid']),
        ]);
    }

    /**
     * 批量导入商户 - 确认：接收文件，解析后直接写库（文件视为已人工审核）
     * @return array
     */
    public function importSellerConfirm(): array
    {
        $res = $this->readSellerExcel();
        if (!$res['ok']) {
            return dataReturn(-1, '导入失败: ' . $res['msg']);
        }
        if (empty($res['valid'])) {
            return dataReturn(-1, '文件没有可导入的数据');
        }

        $success = 0;
        $failed = [];
        foreach ($res['valid'] as $item) {
            $data = $item['data'];
            $excelRow = $item['row'];
            try {
                // 写库前再次校验唯一性（防止并发/脏数据）
                if (!empty($this->sellerModel->findOne(['name' => $data['name']])['data'])) throw new \Exception('公司名称已存在');
                if (!empty($this->sellerModel->findOne(['code' => $data['code']])['data'])) throw new \Exception('简码已存在');
                if (!empty((new SellerUser())->findOne(['account' => $data['code']])['data'])) throw new \Exception('简码已被登录账号占用');

                $data['apply_type'] = 2; // 经营类型：商家
                $data['type_id'] = 1;
                $data['open'] = 1;
                $data['status'] = 1;
                $data['create_time'] = now();

                $sellerResult = $this->sellerModel->insertOne($data);
                if (empty($sellerResult['data'])) throw new \Exception($sellerResult['msg'] ?? '商户创建失败');

                $salt = uniqid();
                $userResult = (new SellerUser())->insert([
                    'code' => uniqid(),
                    'seller_id' => $sellerResult['data'],
                    'role_id' => 1,
                    'nickname' => $data['name'],
                    'account' => $data['code'],
                    'password' => makePassword('123456', $salt),
                    'salt' => $salt,
                    'status' => 1,
                    'is_super' => 1,
                    'create_time' => now(),
                ]);
                if (!$userResult) throw new \Exception('商户登录账号创建失败');

                $success++;
            } catch (\Exception $e) {
                $failed[] = ['row' => $excelRow, 'name' => $data['name'] ?? '', 'reason' => $e->getMessage()];
            }
        }

        $msg = "成功导入 {$success} 家" . (count($failed) > 0 ? "，失败 " . count($failed) . " 家" : '');
        return dataReturn(0, $msg, ['success' => $success, 'failed' => $failed]);
    }

}
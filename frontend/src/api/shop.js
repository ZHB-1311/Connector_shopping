// 商城交易接口封装：购物车 / 地址 / 订单 / 我的订单
import { api, rawPost } from './index'

// 购物车
export const cartApi = {
  // 购物车列表（分页对象 { data, total }）
  list: (limit = 100) => api.get('/cart/list', { limit }),
  // 加入购物车 { goods_id, num }
  add: (goods_id, num) => api.post('/cart/add', { goods_id, num }),
  // 删除单个购物车项
  remove: (id) => api.post(`/cart/del?id=${id}`),
  // 清空购物车
  clear: () => api.post('/cart/clear'),
  // 修改数量 { id, num }
  changeNum: (id, num) => api.post('/cart/changeNum', { id, num }),
}

// 收货地址
export const addressApi = {
  list: () => api.get('/address/index'),
  add: (data) => api.post('/address/detail', data),
  edit: (data) => api.post('/address/detail', data),
  remove: (id) => api.post(`/address/del?id=${id}`),
  setDefault: (id) => api.post(`/address/setDefault?id=${id}`),
  // 省市区三级数据
  area: () => api.get('/address/areaList'),
}

// 资讯文章
export const articleApi = {
  // isc: 板块 1=行业资讯（默认）2=帮助中心/单页 3=供应求购 4=手机端
  list: (cid = 0, word = '', page = 1, isc = 1) => api.get('/article/index', { cid, word, page, isc }),
  detail: (id) => api.get('/article/detail', { id }),
}

// 推荐商品（「为你推荐」）
export const recommendApi = {
  list: () => api.get('/goods/getRecommendGoods'),
}

// 热销商品（limit 控制条数，返回 { total, data:[...] }）
export const hotApi = {
  list: (limit = 4) => api.get('/goods/getHot', { limit }),
}

// 同分类相关推荐（按商品 id 解析所属分类，返回同分类其它商品，直接数组）
export const relatedApi = {
  list: (goodsId, limit = 5) => api.get('/goods/getRelatedGoods', { goods_id: goodsId, limit }),
}

// 我的足迹（后端按日期分组返回：data:[{date, list:[{id, goods, date}]}], page）
export const footprintApi = {
  list: (page = 1, limit = 20) => api.get('/user/footprint', { page, limit }),
  clear: () => api.post('/user/delFootprint'),
}

// 文件上传（multipart，返回可访问 URL）
// 说明：request() 走 JSON，上传需单独用 FormData
export async function uploadFile(file) {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch('/api/common/uploadFile', { method: 'POST', body: fd })
  const json = await res.json()
  if (json.code !== 0) throw new Error(json.msg || '上传失败')
  return json.data.url
}

// 账户资料
export const userApi = {
  info: () => api.get('/user/getUserInfo'),
  update: (data) => api.post('/user/info', data),
  changePassword: (data) => api.post('/user/changePassword', data),
  // 我的足迹
  footprint: (limit = 20) => api.get('/user/footprint', { limit }),
  clearFootprint: () => api.post('/user/delFootprint'),
}

// 余额
export const balanceApi = {
  // type: 空=全部 1=消费 其它=充值
  list: (type = '', page = 1, limit = 10) =>
    api.get('/balancelog/getList', { type, page, limit }),
  totalInfo: () => api.get('/balancelog/getTotal'),
}

// 订单
export const orderApi = {
  // 结算初始化：根据商品/购物车生成试算基础参数
  // orderData: [{ id: 商品id, rule_id, num, cart_id }]
  prepare: (orderData) => api.post('/order/index', { order_data: JSON.stringify(orderData) }),
  // 试算 param: { ...trail, address_id, pay_way }
  trail: (param) => api.post('/order/doTrial', param),
  // 创建订单（需 X-CSRF-Token: web；返回完整响应，订单号在 msg）
  create: (param) =>
    rawPost('/order/create', param, { 'X-CSRF-Token': 'web' }),
  // 支付配置（支付方式开关 + 余额）
  payConf: () => api.get('/order/getPayConfig'),
}

// 收藏（后端校验要求同时提交商品名称/图片/价格）
export const collectApi = {
  add: (goods) =>
    api.post('/usercollect/add', {
      goods_id: goods.id,
      goods_name: goods.name,
      goods_pic: goods.image || '',
      price: goods.price || 0,
    }),
  // 我的收藏（后端必传 limit，否则分页异常）
  myCollect: (page = 1, limit = 20) =>
    api.get('/usercollect/myCollect', { page, limit }),
  remove: (id) => api.post(`/usercollect/remove?id=${id}`),
  removeByGoodsId: (goods_id) => api.post(`/usercollect/removeByGoodsId?goods_id=${goods_id}`),
}

// 商品评价
export const commentApi = {
  list: (goods_id, limit = 5, type = '') =>
    api.get('/goods/getComments', { goods_id, limit, type }),
}

// 我的订单
export const userOrderApi = {
  list: (status = '', page = 1, limit = 10) =>
    api.get('/userorder/index', { status, page, limit, keywords: '' }),
  detail: (id) => api.get('/userorder/detail', { id }),
  cancel: (id) => api.post(`/userorder/cancel?id=${id}`),
  // 去支付：PC 端默认余额支付（余额直接支付成功），需 X-CSRF-Token
  goPay: (order_id, pay_way = 'balance') =>
    rawPost('/userorder/goPay', { order_id, pay_way }, { 'X-CSRF-Token': 'web' }),
  received: (id) => api.post(`/userorder/doReceived?id=${id}`),
  // 物流轨迹（未发货时 data 为空）
  express: (id) => api.get('/userorder/getExpress', { id }),
  // 评价：GET 取待评价商品，POST 提交
  appraiseInfo: (order_id, order_detail_id) =>
    api.get('/userorder/appraise', { order_id, order_detail_id }),
  appraise: (data) => api.post('/userorder/appraise', data),
}

// 售后 / 退款
export const refundApi = {
  list: (status = '', page = 1, limit = 10) =>
    api.get('/orderrefund/index', { status, page, limit }),
  // 退款试算：{ order_id, order_detail_id: '1,2', order_num_data: JSON 字符串 }
  trail: (param) => api.post('/orderrefund/trail', param),
  // 申请售后
  apply: (param) => api.post('/orderrefund/doRefund', param),
  detail: (refund_id) => api.get('/orderrefund/detail', { refund_id }),
  cancel: (id) => api.post(`/orderrefund/cancel?id=${id}`),
}

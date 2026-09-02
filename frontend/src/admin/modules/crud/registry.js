// 后台通用 CRUD 模块注册表
// key -> { title, prefix(路由), paged, listPath, parentField(树形父级), searchKey, statusField, canAdd/Edit/Del/Sort, columns?, form?, search? }
// listPath: 'data'(默认, dataReturn 分页取 d.data.data) | 'list'(jsonReturn 取 d.list.data) | 'raw'(直接数组) | 'rule'(取 d.list)
// columns/form/search 省略时由 CrudPage 自动派生

export const crudRegistry = {
  // ===== 商品 =====
  goods: { title: '商品管理', prefix: 'goods', paged: true, searchKey: 'keywords', canAdd: false, canEdit: false, canDel: false },
  goodscate: { title: '商品分类', prefix: 'goodscate', paged: false, listPath: 'raw', parentField: 'pid', canSort: true },
  goodsbrands: { title: '商品品牌', prefix: 'goodsbrands', paged: false, listPath: 'raw', statusField: 'status', canSort: true },
  goodsattr: { title: '商品参数模板', prefix: 'goodsattr', paged: true, statusField: 'status' },
  goodsrule: { title: '商品规格模板', prefix: 'goodsrule', paged: true, listPath: 'rule', statusField: 'status' },
  label: { title: '用户标签', prefix: 'label', paged: true, searchKey: 'name', statusField: 'status', canSort: true },
  hotsearch: { title: '热门搜索', prefix: 'hotsearch', paged: true, searchKey: 'word', statusField: 'status', canSort: true },
  poster: { title: '分类海报', prefix: 'poster', paged: true, listPath: 'list', statusField: 'status', canSort: true },
  // 后端仅 index/pass/delApply：不可新增、不可编辑、不可删
  quality: { title: '质检管理', prefix: 'quality', paged: true, canAdd: false, canEdit: false, canDel: false, statusField: 'status' },
  goodsensure: { title: '服务保障', prefix: 'goodsensure', paged: true, statusField: 'status', canSort: true },
  // 后端列表入口是 list 而非 index，且无排序：关闭排序避免 404
  goodsadv: { title: '商品广告', prefix: 'goodsadv', paged: true, statusField: 'status', canSort: false },

  // ===== 采购 / 供应 =====
  purchase: { title: '采购需求', prefix: 'purchase', paged: true, searchKey: 'keywords', statusField: 'ist' },
  supply: { title: '供应信息', prefix: 'supply', paged: true, searchKey: 'keywords', statusField: 'ist' },
  partner: { title: '合作伙伴', prefix: 'partner', paged: true, searchKey: 'name', statusField: 'status', canSort: true },

  // ===== 用户 =====
  userlevel: { title: '用户等级', prefix: 'userlevel', paged: true, statusField: 'status', canSort: true },
  customer: { title: '客户管理', prefix: 'customer', paged: true, searchKey: 'keywords', statusField: 'status' },
  // 后端仅 index/del：评价由用户产生，不可新增、不可编辑
  appraise: { title: '评价管理', prefix: 'appraise', paged: true, statusField: 'status', canAdd: false, canEdit: false },
  message: { title: '消息管理', prefix: 'message', paged: true, searchKey: 'keywords' },
  sellercate: { title: '商家分类', prefix: 'sellercate', paged: true, parentField: 'pid', canSort: true },
  sellermenu: { title: '商家菜单', prefix: 'sellermenu', paged: true, canSort: true },
  sellertype: { title: '商家类型', prefix: 'sellertype', paged: true, statusField: 'status', canSort: true },

  // ===== 内容 =====
  articlecate: { title: '文章分类', prefix: 'articlecate', paged: true, statusField: 'status', canSort: true },
  slider: { title: '首页轮播', prefix: 'slider', paged: true, statusField: 'status', canSort: true },
  sitemap: { title: '站点地图', prefix: 'sitemap', paged: true },
  comimagecate: { title: '图库分类', prefix: 'comimagecate', paged: true, canSort: true },
  // 后端仅 index/del/edit/show：无 add
  comimages: { title: '公共图库', prefix: 'comimages', paged: true, searchKey: 'keywords', canAdd: false },
  attachment: { title: '附件管理', prefix: 'attachment', paged: true, searchKey: 'keywords' },
  city: { title: '城市地区', prefix: 'city', paged: true, parentField: 'pid', canSort: true },
  journal: { title: '日志/期刊', prefix: 'journal', paged: true, searchKey: 'keywords' },
  marketintelligence: { title: '市场情报', prefix: 'marketintelligence', paged: true, searchKey: 'keywords', statusField: 'status' },

  // ===== 系统 / 运营 CRUD =====
  admin: { title: '管理员', prefix: 'admin', paged: true, searchKey: 'name', statusField: 'status' },
  role: { title: '角色权限', prefix: 'role', paged: true, searchKey: 'name', statusField: 'status' },
  usergroup: { title: '用户分组', prefix: 'usergroup', paged: true, searchKey: 'name', statusField: 'status' },
  menu: { title: '菜单管理', prefix: 'menu', paged: true, parentField: 'pid', searchKey: 'name' },
  // 后端 Notice 控制器仅实现 index：只读列表
  notice: { title: '公告管理', prefix: 'notice', paged: true, statusField: 'status', canAdd: false, canEdit: false, canDel: false },
  links: { title: '友情链接', prefix: 'links', paged: true, searchKey: 'name', statusField: 'status', canSort: true },
  adv: { title: '广告管理', prefix: 'adv', paged: true, statusField: 'status', canSort: true },
  article: { title: '文章管理', prefix: 'article', paged: true, searchKey: 'title', statusField: 'status' },
  express: { title: '快递公司', prefix: 'express', paged: true, searchKey: 'name', statusField: 'status', canSort: true },
  shipping: { title: '运费模板', prefix: 'shipping', paged: true, searchKey: 'name', statusField: 'status' },
}

export const crudGroups = [
  { title: '商品', icon: 'IconBox', items: [{ k: 'goods', r: '/goods' }, 'goodscate', 'goodsbrands', 'goodsattr', 'goodsrule', 'label', 'hotsearch', 'poster', { k: 'quality', r: '/quality' }, 'goodsensure', { k: 'goodsadv', r: '/goodsadv' }] },
  { title: '采购供应', icon: 'IconTruck', items: [{ k: 'purchase', r: '/purchase' }, { k: 'supply', r: '/supply' }, 'partner'] },
  { title: '用户', icon: 'IconUsers', items: ['userlevel', 'customer', 'appraise', { k: 'message', r: '/message' }, 'sellercate', 'sellermenu', 'sellertype'] },
  { title: '内容', icon: 'IconFileText', items: ['articlecate', 'slider', { k: 'sitemap', r: '/sitemap' }, 'comimagecate', 'comimages', { k: 'attachment', r: '/attachment' }, 'city', { k: 'journal', r: '/journal' }, 'marketintelligence', 'article', 'adv', 'links', 'notice'] },
  { title: '系统', icon: 'IconSettings', items: ['admin', 'role', 'usergroup', 'menu', 'express', 'shipping'] },
]

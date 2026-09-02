// 首页模块 API
import { api } from '../../api'

export const homeApi = {
  // 商品分类
  categories: () => api.get('/goods_cate/cateList'),
  // 精选推荐商品
  featured: () => api.get('/goods/getRecommendGoods'),
}

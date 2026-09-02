// 首页模块 API
import { api } from '../../api'
import { articleApi } from '../../api/shop'

export const homeApi = {
  // 商品分类
  categories: () => api.get('/goods_cate/cateList'),
  // 精选推荐商品
  featured: () => api.get('/goods/getRecommendGoods'),
  // 品牌专区
  brands: () => api.get('/content.brand/index'),
  // 行业资讯（首页取前若干条）
  news: () => articleApi.list(0, '', 1, 1),
}

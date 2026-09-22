import request from '@/utils/request'

// 商户端（/merchant）接口契约（对照 app\merchant）：
// 登录 POST /merchant/login/index（控制器 index=doLogin），验证码 /merchant/login/captcha，
// 鉴权 Authorization: Bearer <token>；核心 /merchant/<ctrl>/<act>
export const login = (data) => request.post('/merchant/login/index', data)
export const captcha = () => request.get('/merchant/login/captcha')
// 商户端无独立 logout 动作，仅前端清理登录态
export const logout = () => Promise.resolve()

// 仪表盘：Index::home → { sellData, orderData, orderChartsData }
export const getHomeStat = () => request.post('/merchant/index/home')
// 修改当前登录账号密码：Index::password（old_pwd / new_pwd）
export const editPassword = (data) => request.post('/merchant/index/password', data)

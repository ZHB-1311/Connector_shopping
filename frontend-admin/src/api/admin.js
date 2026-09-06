import request from '@/utils/request'

// aminui 后台接口契约（从线上编译包逆向）：登录 /login，核心 /admin/...，插件 /addons/<名>/...
export const login = (data) => request.post('/login', data)
export const logout = () => request.post('/logout')
export const getAdminIndex = () => request.get('/admin/index')
export const getMenus = () => request.get('/admin/menu/index')

export const getPluginMenus = () => request.get('/addons')

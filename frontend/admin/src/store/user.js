import { defineStore } from 'pinia'

// 注意：后台（/backend）与商户后台（/merchant）同源，但各自使用独立的 localStorage key，
// 否则「后台登录商户账号」「前台供应商直进」写入的商户 token 会覆盖后台 token，导致后台频繁「登录过期」。
// 后台用 backend_*；商户后台用 admin_*。
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('backend_token') || '',
    name: localStorage.getItem('backend_name') || '',
    avatar: '',
    userInfo: null,
    menu: []
  }),
  actions: {
    // data = login 成功返回的 data：{ token, userInfo:{...}, menu:[树] }
    setLogin(data) {
      this.token = data.token
      localStorage.setItem('backend_token', data.token)
      const ui = data.userInfo || {}
      this.userInfo = ui
      this.name = ui.userName || ui.nickname || ''
      this.avatar = ui.avatar || ''
      localStorage.setItem('backend_name', this.name)
      this.menu = data.menu || []
      localStorage.setItem('backend_menu', JSON.stringify(this.menu))
    },
    // 刷新页面后 token 仍在但 store 内存被清空：从 localStorage 还原菜单
    hydrate() {
      if (this.token && this.menu.length === 0) {
        try {
          const raw = localStorage.getItem('backend_menu')
          if (raw) this.menu = JSON.parse(raw)
        } catch (e) { this.menu = [] }
      }
    },
    logout() {
      this.token = ''
      this.name = ''
      this.userInfo = null
      this.menu = []
      localStorage.removeItem('backend_token')
      localStorage.removeItem('backend_name')
      localStorage.removeItem('backend_menu')
    }
  }
})

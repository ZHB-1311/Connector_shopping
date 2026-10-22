import { defineStore } from 'pinia'

function readUser() {
  try { return JSON.parse(localStorage.getItem('admin_user') || 'null') } catch (e) { return null }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    name: localStorage.getItem('admin_name') || '',
    avatar: '',
    userInfo: readUser(),
    menu: []
  }),
  actions: {
    // data = login 成功返回的 data：{ token, userInfo:{...}, menu:[树] }
    setLogin(data) {
      this.token = data.token
      localStorage.setItem('admin_token', data.token)
      const ui = data.userInfo || {}
      this.userInfo = ui
      this.name = ui.userName || ui.nickname || ''
      this.avatar = ui.avatar || ''
      localStorage.setItem('admin_name', this.name)
      localStorage.setItem('admin_user', JSON.stringify(ui))
      this.menu = data.menu || []
      localStorage.setItem('admin_menu', JSON.stringify(this.menu))
    },
    // 刷新页面后 token 仍在但 store 内存被清空：从 localStorage 还原菜单与商户信息
    hydrate() {
      if (this.token && this.menu.length === 0) {
        try {
          const raw = localStorage.getItem('admin_menu')
          if (raw) this.menu = JSON.parse(raw)
        } catch (e) { this.menu = [] }
      }
      if (this.token && !this.userInfo) this.userInfo = readUser()
    },
    logout() {
      this.token = ''
      this.name = ''
      this.userInfo = null
      this.menu = []
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_name')
      localStorage.removeItem('admin_user')
      localStorage.removeItem('admin_menu')
    }
  }
})

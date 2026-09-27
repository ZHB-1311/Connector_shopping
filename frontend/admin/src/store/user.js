import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    name: localStorage.getItem('admin_name') || '',
    avatar: '',
    userInfo: null,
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
      this.menu = data.menu || []
      localStorage.setItem('admin_menu', JSON.stringify(this.menu))
    },
    // 刷新页面后 token 仍在但 store 内存被清空：从 localStorage 还原菜单
    hydrate() {
      if (this.token && this.menu.length === 0) {
        try {
          const raw = localStorage.getItem('admin_menu')
          if (raw) this.menu = JSON.parse(raw)
        } catch (e) { this.menu = [] }
      }
    },
    logout() {
      this.token = ''
      this.name = ''
      this.userInfo = null
      this.menu = []
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_name')
      localStorage.removeItem('admin_menu')
    }
  }
})

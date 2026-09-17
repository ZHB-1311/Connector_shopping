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
      // userInfo 必须落盘：刷新页面后 store 内存会被清空，
      // 不还原的话「当前店铺 / 店铺名」会变成空（侧栏与仪表盘都会显示 —）。
      localStorage.setItem('admin_userinfo', JSON.stringify(ui))
      this.menu = data.menu || []
      localStorage.setItem('admin_menu', JSON.stringify(this.menu))
    },
    // 刷新页面后 token 仍在但 store 内存被清空：从 localStorage 还原菜单与用户信息
    hydrate() {
      if (!this.token) return
      if (this.menu.length === 0) {
        try {
          const raw = localStorage.getItem('admin_menu')
          if (raw) this.menu = JSON.parse(raw)
        } catch (e) {
          this.menu = []
        }
      }
      if (!this.userInfo) {
        try {
          const raw = localStorage.getItem('admin_userinfo')
          if (raw) {
            const ui = JSON.parse(raw)
            this.userInfo = ui
            this.name = this.name || ui.userName || ui.nickname || ''
            this.avatar = ui.avatar || ''
          }
        } catch (e) {
          this.userInfo = null
        }
      }
    },
    logout() {
      this.token = ''
      this.name = ''
      this.avatar = ''
      this.userInfo = null
      this.menu = []
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_name')
      localStorage.removeItem('admin_userinfo')
      localStorage.removeItem('admin_menu')
    }
  }
})

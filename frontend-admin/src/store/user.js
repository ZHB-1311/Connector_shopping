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
    },
    logout() {
      this.token = ''
      this.name = ''
      this.userInfo = null
      this.menu = []
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_name')
    }
  }
})

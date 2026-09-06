import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    name: localStorage.getItem('admin_name') || '',
    avatar: ''
  }),
  actions: {
    setToken(t) {
      this.token = t
      localStorage.setItem('admin_token', t)
    },
    setUser(info) {
      this.name = info?.username || info?.nickname || ''
      this.avatar = info?.avatar || ''
      localStorage.setItem('admin_name', this.name)
    },
    logout() {
      this.token = ''
      this.name = ''
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_name')
    }
  }
})

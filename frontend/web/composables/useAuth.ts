/**
 * 登录/注册成功后的回跳地址。
 * 只允许站内路径，避免被构造成外站跳转（开放重定向）。
 */
export function safeRedirect(raw: unknown, fallback = '/user'): string {
  const s = String(raw ?? '').trim()
  if (!s || !s.startsWith('/') || s.startsWith('//')) return fallback
  return s
}

// 登录态：JWT 存 cookie，SSR/CSR 通用。
export function useAuth() {
  const token = useCookie<string | null>('token', { maxAge: 60 * 60 * 24 * 7, path: '/' })
  const user = useState<any>('auth-user', () => null)
  const isSeller = useState<boolean>('auth-is-seller', () => false)

  const loggedIn = computed(() => !!token.value)

  async function fetchUser(force = false) {
    if (!token.value) {
      user.value = null
      isSeller.value = false
      return null
    }
    if (user.value && !force) return user.value
    try {
      const d = await apiGet<any>('/api/user/info')
      user.value = d?.userInfo || null
      isSeller.value = !!d?.isSeller
    } catch (e: any) {
      if (e?.code === 403) {
        token.value = null
        user.value = null
        isSeller.value = false
      }
    }
    return user.value
  }

  async function sendSms(phone: string, type = 'login_sms_code') {
    return apiPost('/api/common/sendMsg', { phone, type })
  }

  async function loginByAccount(phone: string, password: string) {
    const d = await apiPost<any>('/api/login/loginByAccount', { phone, password })
    token.value = d.token
    user.value = d.userInfo || null
    await fetchUser(true)
    return d
  }

  async function loginBySms(phone: string, code: string, type = 'login_sms_code') {
    const d = await apiPost<any>('/api/login/loginBySms', { phone, code, type })
    token.value = d.token
    user.value = d.userInfo || null
    await fetchUser(true)
    return d
  }

  async function register(phone: string, password: string, code: string, type = 'reg_sms_code') {
    return apiPost('/api/login/reg', { phone, password, code, type })
  }

  async function logout(redirect = '/') {
    token.value = null
    user.value = null
    isSeller.value = false
    await navigateTo(redirect)
  }

  return { token, user, isSeller, loggedIn, fetchUser, sendSms, loginByAccount, loginBySms, register, logout }
}

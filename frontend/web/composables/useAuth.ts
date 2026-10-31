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

  const loggedIn = computed(() => !!token.value)

  // clearMerchantSession：清掉商户中心（/merchant）在本浏览器的登录态。
  // 商户会话存在同源 localStorage 里、与 PC 登录态相互独立，PC 账号登录/切换/登出时
  // 必须同步作废，否则下一个 PC 用户会直接沿用上一个账号留下的商户后台会话
  function clearMerchantSession() {
    if (!import.meta.client) return
    for (const k of ['merchant_token', 'merchant_menu', 'merchant_user', 'merchant_name', 'merchant_tabs', 'merchant_bound']) {
      try {
        localStorage.removeItem(k)
        sessionStorage.removeItem(k)
      } catch { /* 隐私模式等场景忽略 */ }
    }
  }

  async function fetchUser(force = false) {
    if (!token.value) {
      user.value = null
      return null
    }
    if (user.value && !force) return user.value
    try {
      const d = await apiGet<any>('/api/user/info')
      user.value = d?.userInfo || null
    } catch (e: any) {
      if (e?.code === 403) {
        token.value = null
        user.value = null
      }
    }
    return user.value
  }

  async function sendSms(phone: string, type = 'login_sms_code') {
    return apiPost('/api/common/sendMsg', { phone, type })
  }

  async function loginByAccount(phone: string, password: string) {
    const d = await apiPost<any>('/api/login/loginByAccount', { phone, password })
    clearMerchantSession()
    token.value = d.token
    user.value = d.userInfo || null
    await fetchUser(true)
    return d
  }

  async function loginBySms(phone: string, code: string, type = 'login_sms_code') {
    const d = await apiPost<any>('/api/login/loginBySms', { phone, code, type })
    clearMerchantSession()
    token.value = d.token
    user.value = d.userInfo || null
    await fetchUser(true)
    return d
  }

  async function register(phone: string, password: string, code: string, type = 'reg_sms_code') {
    clearMerchantSession()
    return apiPost('/api/login/reg', { phone, password, code, type })
  }

  async function logout(redirect = '/') {
    clearMerchantSession()
    token.value = null
    user.value = null
    await navigateTo(redirect)
  }

  return { token, user, loggedIn, fetchUser, sendSms, loginByAccount, loginBySms, register, logout }
}

// 统一请求封装：后端 app/api 返回 { code, msg, data }，此处解包为 data。
// 少数接口（如 search）直接返回分页对象，则原样返回。
// apiBase 为空时走同源相对路径（生产由 Apache 把 /api 反代到 PHP）。
// 缓存：SSR 中 await 之后 Nuxt 上下文可能已丢失，useRuntimeConfig() 会抛错，
// 不缓存则后续请求退化成相对路径、被当成前端路由而 404。
let cachedBase: string | undefined

function base(): string {
  if (cachedBase !== undefined) return cachedBase
  try {
    const c = useRuntimeConfig()
    cachedBase = (c.public.apiBase as string) || ''
    return cachedBase
  } catch {
    return ''
  }
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'x-csrf-token': 'pc' }
  try {
    const t = useCookie('token').value
    if (t) headers.Authorization = `Bearer ${t}`
  } catch {
    /* ignore */
  }
  return headers
}

export class ApiError extends Error {
  code: number
  data: any
  constructor(code: number, msg: string, data: any = null) {
    super(msg)
    this.code = code
    this.data = data
  }
}

export function unwrap<T = any>(res: any): T {
  if (res && typeof res === 'object' && 'code' in res) {
    if (res.code === 0 || res.code === 200) return res.data as T
    throw new ApiError(Number(res.code), res.msg || '接口请求失败', res.data)
  }
  return res as T
}

export async function apiGet<T = any>(url: string, params?: Record<string, any>): Promise<T> {
  return unwrap<T>(await $fetch(base() + url, { params, headers: authHeaders() }))
}

export async function apiPost<T = any>(url: string, body?: Record<string, any>): Promise<T> {
  return unwrap<T>(await $fetch(base() + url, { method: 'POST', body, headers: authHeaders() }))
}

// 商品图：slider_image 可能是 JSON 字符串、数组或单串
export function firstImage(v: any): string {
  if (!v) return ''
  if (Array.isArray(v)) return v[0] || ''
  if (typeof v === 'string') {
    const s = v.trim()
    if (s.startsWith('[')) {
      try {
        const a = JSON.parse(s)
        return Array.isArray(a) ? a[0] || '' : s
      } catch {
        return s
      }
    }
    return s
  }
  return ''
}

// 把 slider_image 统一成字符串数组
export function imageList(v: any): string[] {
  if (!v) return []
  if (Array.isArray(v)) return v.filter(Boolean)
  if (typeof v === 'string') {
    const s = v.trim()
    if (s.startsWith('[')) {
      try {
        const a = JSON.parse(s)
        return Array.isArray(a) ? a.filter(Boolean) : [s]
      } catch {
        return [s]
      }
    }
    return [s]
  }
  return []
}

// 金额格式化
export function money(v: any): string {
  const n = Number(v || 0)
  return n.toFixed(2)
}

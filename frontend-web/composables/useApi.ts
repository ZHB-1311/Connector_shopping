// 统一请求封装：后端 app/api 返回 { code, msg, data }，此处解包为 data。
// 少数接口（如 search）直接返回分页对象，则原样返回。
// apiBase 为空时走同源相对路径（生产由 nginx 把 /api 反代到 PHP）。
function base(): string {
  try {
    const c = useRuntimeConfig()
    return (c.public.apiBase as string) || ''
  } catch {
    return ''
  }
}

export function unwrap<T = any>(res: any): T {
  if (res && typeof res === 'object' && 'code' in res) {
    if (res.code === 0 || res.code === 200) return res.data as T
    throw new Error(res.msg || '接口请求失败')
  }
  return res as T
}

export async function apiGet<T = any>(url: string, params?: Record<string, any>): Promise<T> {
  return unwrap<T>(await $fetch(base() + url, { params }))
}

export async function apiPost<T = any>(url: string, body?: Record<string, any>): Promise<T> {
  return unwrap<T>(await $fetch(base() + url, { method: 'POST', body }))
}

// 商品图：slider_image 可能是 JSON 字符串、数组或单串
export function firstImage(v: any): string {
  if (!v) return ''
  if (Array.isArray(v)) return v[0] || ''
  if (typeof v === 'string') {
    const s = v.trim()
    if (s.startsWith('[')) {
      try { const a = JSON.parse(s); return Array.isArray(a) ? (a[0] || '') : s } catch { return s }
    }
    return s
  }
  return ''
}

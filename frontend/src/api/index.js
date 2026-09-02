// app/api 后端接口封装
const BASE = '/api'

function token() {
  return localStorage.getItem('token') || ''
}

// 剥离响应文本中的 UTF-8 BOM 后解析，避免 BOM 破坏 JSON.parse
async function parseJson(res) {
  const text = await res.text()
  return JSON.parse(text.replace(/^\uFEFF/, ''))
}

async function request(path, { method = 'GET', data, headers: extra = {}, raw = false } = {}) {
  const headers = { 'Content-Type': 'application/json', ...extra }
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t

  const res = await fetch(BASE + path, {
    method,
    cache: 'no-store',
    headers,
    body: data ? JSON.stringify(data) : undefined,
  })

  let json
  try {
    json = await parseJson(res)
  } catch {
    throw new Error('接口返回异常')
  }

  if (json.code !== 0) {
    throw new Error(json.msg || '请求失败')
  }
  return raw ? json : json.data
}

export const api = {
  get: (path, params) => {
    const qs = params
      ? '?' + new URLSearchParams(params).toString()
      : ''
    return request(path + qs)
  },
  post: (path, data) => request(path, { method: 'POST', data }),
}

// 返回完整响应（含 code/msg/data），用于需要读取 msg（如订单号）的场景
export const rawPost = (path, data, extraHeaders) =>
  request(path, { method: 'POST', data, headers: extraHeaders, raw: true })

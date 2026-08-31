// app/api 后端接口封装
const BASE = '/api'

function token() {
  return localStorage.getItem('token') || ''
}

async function request(path, { method = 'GET', data } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  })

  let json
  try {
    json = await res.json()
  } catch {
    throw new Error('接口返回异常')
  }

  if (json.code !== 0) {
    throw new Error(json.msg || '请求失败')
  }
  return json.data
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

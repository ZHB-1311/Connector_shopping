// addon 接口封装：addon 控制器不走 /api 前缀，直接 /addons/{addon}/{controller}/{action}
function token() {
  return localStorage.getItem('token') || ''
}

async function parseJson(res) {
  const text = await res.text()
  return JSON.parse(text.replace(/^\uFEFF/, ''))
}

async function request(path, { method = 'GET', data } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t
  const res = await fetch(path, {
    method,
    cache: 'no-store',
    headers,
    body: data ? JSON.stringify(data) : undefined,
  })
  const json = await parseJson(res)
  if (json.code !== 0) throw new Error(json.msg || '请求失败')
  return json.data
}

export const addonApi = {
  get: (path, params) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request(path + qs)
  },
  post: (path, data) => request(path, { method: 'POST', data }),
}

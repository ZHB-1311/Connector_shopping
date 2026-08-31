// admin 后端接口封装（返回 code=0 成功，带 JWT token）
const BASE = '/admin'

function token() {
  return localStorage.getItem('admin_token') || ''
}

// 剥离 UTF-8 BOM 后解析，避免 BOM 破坏 JSON.parse
async function parseJson(res) {
  const text = await res.text()
  return JSON.parse(text.replace(/^\uFEFF/, ''))
}

function postForm(url, data) {
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' }
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t
  return fetch(BASE + url, {
    method: 'POST',
    headers,
    body: new URLSearchParams(data),
  })
}

export async function adminPost(url, data = {}) {
  const res = await postForm(url, data)
  const json = await parseJson(res)
  if (json.code !== 0) {
    throw new Error(json.msg || '请求失败')
  }
  return json.data
}

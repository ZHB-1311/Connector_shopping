// admin 后端接口封装（返回 code=0 成功，带 JWT token）
// 后端 admin 应用跑在 /admin 子路径（multi-app），接口前缀固定用 /admin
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
    cache: 'no-store',
    headers,
    body: new URLSearchParams(data),
  })
}

export async function adminPost(url, data = {}) {
  const res = await postForm(url, data)
  const json = await parseJson(res)
  if (json.code !== 0) {
    // 登录过期：清掉本地凭证并跳回登录页
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem('admin_token')
      if (!location.hash.startsWith('#/login')) {
        location.hash = '#/login'
      }
    }
    throw new Error(json.msg || '请求失败')
  }
  return json.data
}

// multipart 文件上传（用于商品批量导入等需传文件的接口）
export async function adminUpload(url, file, extra = {}) {
  const fd = new FormData()
  fd.append('file', file)
  Object.keys(extra).forEach(k => fd.append(k, extra[k]))
  const headers = {}
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t
  const res = await fetch(BASE + url, {
    method: 'POST',
    cache: 'no-store',
    headers,
    body: fd,
  })
  const json = await parseJson(res)
  if (json.code !== 0) {
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem('admin_token')
      if (!location.hash.startsWith('#/login')) {
        location.hash = '#/login'
      }
    }
    throw new Error(json.msg || '请求失败')
  }
  return json.data
}

// GET 形式（部分只读接口用 query 传参即可）
export async function adminGet(url, params = {}) {
  const qs = Object.keys(params).length ? '?' + new URLSearchParams(params).toString() : ''
  const headers = {}
  const t = token()
  if (t) headers['Authorization'] = 'Bearer ' + t
  const res = await fetch(BASE + url + qs, { cache: 'no-store', headers })
  const json = await parseJson(res)
  if (json.code !== 0) {
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem('admin_token')
      if (!location.hash.startsWith('#/login')) {
        location.hash = '#/login'
      }
    }
    throw new Error(json.msg || '请求失败')
  }
  return json.data
}

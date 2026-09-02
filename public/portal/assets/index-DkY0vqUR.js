const BASE = "/api";
function token() {
  return localStorage.getItem("token") || "";
}
async function parseJson(res) {
  const text = await res.text();
  return JSON.parse(text.replace(/^\uFEFF/, ""));
}
async function request(path, { method = "GET", data, headers: extra = {}, raw = false } = {}) {
  const headers = { "Content-Type": "application/json", ...extra };
  const t = token();
  if (t) headers["Authorization"] = "Bearer " + t;
  const res = await fetch(BASE + path, {
    method,
    cache: "no-store",
    headers,
    body: data ? JSON.stringify(data) : void 0
  });
  let json;
  try {
    json = await parseJson(res);
  } catch {
    throw new Error("接口返回异常");
  }
  if (json.code !== 0) {
    throw new Error(json.msg || "请求失败");
  }
  return raw ? json : json.data;
}
const api = {
  get: (path, params) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request(path + qs);
  },
  post: (path, data) => request(path, { method: "POST", data })
};
const rawPost = (path, data, extraHeaders) => request(path, { method: "POST", data, headers: extraHeaders, raw: true });
export {
  api as a,
  rawPost as r
};
//# sourceMappingURL=index-DkY0vqUR.js.map

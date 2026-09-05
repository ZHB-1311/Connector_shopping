const BASE = "/portal/admin";
function token() {
  return localStorage.getItem("admin_token") || "";
}
async function parseJson(res) {
  const text = await res.text();
  return JSON.parse(text.replace(/^\uFEFF/, ""));
}
function postForm(url, data) {
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  const t = token();
  if (t) headers["Authorization"] = "Bearer " + t;
  return fetch(BASE + url, {
    method: "POST",
    cache: "no-store",
    headers,
    body: new URLSearchParams(data)
  });
}
async function adminPost(url, data = {}) {
  const res = await postForm(url, data);
  const json = await parseJson(res);
  if (json.code !== 0) {
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem("admin_token");
      if (!location.hash.startsWith("#/login")) {
        location.hash = "#/login";
      }
    }
    throw new Error(json.msg || "请求失败");
  }
  return json.data;
}
async function adminUpload(url, file, extra = {}) {
  const fd = new FormData();
  fd.append("file", file);
  Object.keys(extra).forEach((k) => fd.append(k, extra[k]));
  const headers = {};
  const t = token();
  if (t) headers["Authorization"] = "Bearer " + t;
  const res = await fetch(BASE + url, {
    method: "POST",
    cache: "no-store",
    headers,
    body: fd
  });
  const json = await parseJson(res);
  if (json.code !== 0) {
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem("admin_token");
      if (!location.hash.startsWith("#/login")) {
        location.hash = "#/login";
      }
    }
    throw new Error(json.msg || "请求失败");
  }
  return json.data;
}
async function adminGet(url, params = {}) {
  const qs = Object.keys(params).length ? "?" + new URLSearchParams(params).toString() : "";
  const headers = {};
  const t = token();
  if (t) headers["Authorization"] = "Bearer " + t;
  const res = await fetch(BASE + url + qs, { cache: "no-store", headers });
  const json = await parseJson(res);
  if (json.code !== 0) {
    if (json.code === 401 || json.code === 403) {
      localStorage.removeItem("admin_token");
      if (!location.hash.startsWith("#/login")) {
        location.hash = "#/login";
      }
    }
    throw new Error(json.msg || "请求失败");
  }
  return json.data;
}
export {
  adminPost as a,
  adminGet as b,
  adminUpload as c
};
//# sourceMappingURL=api-CDqXkMXI.js.map

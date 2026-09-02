function token() {
  return localStorage.getItem("token") || "";
}
async function parseJson(res) {
  const text = await res.text();
  return JSON.parse(text.replace(/^\uFEFF/, ""));
}
async function request(path, { method = "GET", data } = {}) {
  const headers = { "Content-Type": "application/json" };
  const t = token();
  if (t) headers["Authorization"] = "Bearer " + t;
  const res = await fetch(path, {
    method,
    cache: "no-store",
    headers,
    body: data ? JSON.stringify(data) : void 0
  });
  const json = await parseJson(res);
  if (json.code !== 0) throw new Error(json.msg || "请求失败");
  return json.data;
}
const addonApi = {
  get: (path, params) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request(path + qs);
  },
  post: (path, data) => request(path, { method: "POST", data })
};
export {
  addonApi as a
};
//# sourceMappingURL=addon-Ds1XVzXj.js.map

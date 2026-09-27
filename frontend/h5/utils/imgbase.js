// H5 部署在 /h5/ 子路径，模板里写的 /static/... 直链会 404；
// 小程序端 /static/... 是包内绝对路径，不能加前缀。此工具按端修正。
let staticBase = ''
// #ifdef H5
staticBase = '/h5'
// #endif

export function fixStatic(path) {
	if (!path) return path
	if (path.indexOf('http') === 0 || path.indexOf('data:') === 0 || path.indexOf('blob:') === 0) return path
	if (path.indexOf('/static/') === 0) return staticBase + path
	return path
}

export default fixStatic

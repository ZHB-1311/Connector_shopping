// 动态站点地图
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = (config.public.apiBase as string) || 'https://new.dzyjzj.com'
  const site = 'https://new.dzyjzj.com'

  const urls: string[] = ['/', '/brand', '/article', '/journal', '/store', '/coupon', '/integral', '/seckill', '/purchase', '/supply', '/bom', '/replace']

  try {
    const cates: any = await $fetch(`${base}/api/goodsCate/index`)
    if (cates?.code === 0 && Array.isArray(cates.data)) {
      for (const c of cates.data) urls.push(`/cate/${c.id}`)
    }
  } catch { /* ignore */ }

  try {
    const hot: any = await $fetch(`${base}/api/goods/getHot`, { params: { limit: 200 } })
    const list = hot?.data?.data || []
    for (const g of list) urls.push(`/goods/${g.id}`)
  } catch { /* ignore */ }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}
</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return body
})

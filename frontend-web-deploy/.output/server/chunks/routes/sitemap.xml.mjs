import { c as defineEventHandler, u as useRuntimeConfig, e as setHeader } from '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';

const sitemap_xml = defineEventHandler(async (event) => {
  var _a;
  const config = useRuntimeConfig(event);
  const base = config.public.apiBase || "https://new.dzyjzj.com";
  const site = "https://new.dzyjzj.com";
  const urls = ["/", "/brand", "/article", "/journal", "/store", "/coupon", "/integral", "/seckill", "/purchase", "/supply", "/bom", "/replace"];
  try {
    const cates = await $fetch(`${base}/api/goodsCate/index`);
    if ((cates == null ? void 0 : cates.code) === 0 && Array.isArray(cates.data)) {
      for (const c of cates.data) urls.push(`/cate/${c.id}`);
    }
  } catch {
  }
  try {
    const hot = await $fetch(`${base}/api/goods/getHot`, { params: { limit: 200 } });
    const list = ((_a = hot == null ? void 0 : hot.data) == null ? void 0 : _a.data) || [];
    for (const g of list) urls.push(`/goods/${g.id}`);
  } catch {
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join("\n")}
</urlset>`;
  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  return body;
});

export { sitemap_xml as default };
//# sourceMappingURL=sitemap.xml.mjs.map

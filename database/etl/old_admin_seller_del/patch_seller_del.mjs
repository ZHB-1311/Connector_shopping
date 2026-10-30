#!/usr/bin/env node
/**
 * 旧后台（SCUI 编译产物）「商户列表」补「删除商户」按钮。
 *
 * 目标文件（线上，dzyjzj.com / www.dzyjzj.com 的 /backend）：
 *   /www/wwwroot/test.dzyjzj.com/public/backend/js/app.26650791.js      —— 接口聚合（$API.seller.*）
 *   /www/wwwroot/test.dzyjzj.com/public/backend/js/scuiChunks.4d06bc45.js —— 页面 chunk（模块 55090 = views/seller/index）
 *
 * 背景：后端 app/admin/controller/Seller.php::del → SellerService::delSeller 早就有了（带
 * 在售商品/未完成订单/未结算余额三重依赖保护），但编译产物里既没有 $API.seller.del，
 * 商户列表的操作列也只有「登录/编辑/详情」。本补丁把这两处补上。
 *
 * 补丁做三件事（三个锚点在原文件里各只出现 1 次）：
 *   1) app chunk：在 seller 命名空间的 delApply 之后插入 del（GET /admin/seller/del）；
 *   2) page chunk：操作列宽 200 → 260（多一个按钮），并在「详情」按钮后插入「删除」按钮；
 *   3) page chunk：methods 里在 handleDetail 之后插入 handleDel（二次确认 → 调接口 → 刷新列表）。
 *
 * 用法：
 *   node patch_seller_del.mjs <含上述两个文件的目录>          # 干跑：只校验锚点并打印片段
 *   node patch_seller_del.mjs <目录> --write                  # 实际写入（原地覆盖）
 * 幂等：已打过补丁的输入直接提示并退出，不重复写。
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const APP_FILE = 'app.26650791.js'
const CHUNK_FILE = 'scuiChunks.4d06bc45.js'

// ---- app chunk：接口聚合里补 $API.seller.del ----
const APP_ANCHOR =
  'delApply:{url:`${a.A.API_URL}/admin/seller/delApply`,name:"删除申请",' +
  'get:async function(e={}){return await r.A.get(this.url,e)}}'
const APP_ADD = ',del:{url:`${a.A.API_URL}/admin/seller/del`,name:"删除商户",get:async function(e={}){return await r.A.get(this.url,e)}}'

// ---- page chunk：操作列加宽 ----
const WIDTH_ANCHOR = 'label:"操作",width:"200"'
const WIDTH_NEW = 'label:"操作",width:"260"'

// ---- page chunk：新增「删除」按钮（插在「详情」按钮之后）----
const BTN_ANCHOR =
  '(0,a.bF)(G,{onClick:t=>O.handleDetail(e.row),type:"text",size:"small",class:"action-btn detail-btn"},' +
  '{default:(0,a.k6)((()=>[j,N])),_:2},1032,["onClick"])'
const BTN_NEW =
  BTN_ANCHOR +
  ',(0,a.bF)(G,{onClick:t=>O.handleDel(e.row),type:"text",size:"small",class:"action-btn del-btn",' +
  'style:{color:"#f56c6c"}},{default:(0,a.k6)((()=>[(0,a.eW)(" 删除 ")])),_:2},1032,["onClick"])'

// ---- page chunk：handleDel 方法（插在 handleDetail 之后）----
const METHOD_ANCHOR =
  'handleDetail(e){this.dialogViewVisible=!0,this.$nextTick((()=>{this.$refs.sellerViewDialog.open().setData(e)}))},'
const METHOD_ADD =
  'handleDel(e){this.$confirm("确定删除商户「"+(e.name||"")+"」？删除后不可恢复。","提示",' +
  '{confirmButtonText:"确定",cancelButtonText:"取消",type:"warning"}).then((async()=>{' +
  'let t=await this.$API.seller.del.get({id:e.id});' +
  '0==t.code?(this.$message.success(t.msg||"删除成功"),this.getList()):this.$message.error(t.msg||"删除失败")' +
  '})).catch((()=>{}))},'

// count 是子串出现次数，用来断言锚点唯一
const count = (hay, needle) => hay.split(needle).length - 1

const [dir, flag] = process.argv.slice(2)
if (!dir) {
  console.error('用法: node patch_seller_del.mjs <含 app.26650791.js 与 scuiChunks.4d06bc45.js 的目录> [--write]')
  process.exit(2)
}

const appSrc = readFileSync(join(dir, APP_FILE), 'utf8')
const chunkSrc = readFileSync(join(dir, CHUNK_FILE), 'utf8')

const appDone = appSrc.includes('name:"删除商户"')
const chunkDone = chunkSrc.includes('handleDel(e){this.$confirm("确定删除商户')
console.log(`已打补丁标记：app=${appDone} chunk=${chunkDone}`)
if (appDone && chunkDone) {
  console.log('该目录已包含补丁，跳过。')
  process.exit(0)
}

const anchors = [
  ['app.delApply', count(appSrc, APP_ANCHOR), 1],
  ['chunk.操作列宽', count(chunkSrc, WIDTH_ANCHOR), 1],
  ['chunk.详情按钮', count(chunkSrc, BTN_ANCHOR), 1],
  ['chunk.handleDetail', count(chunkSrc, METHOD_ANCHOR), 1]
]
let ok = true
for (const [name, got, want] of anchors) {
  console.log(`锚点 ${name}: 命中 ${got}（期望 ${want}）`)
  if (got !== want) ok = false
}
if (!ok) {
  console.error('锚点数量不符（产物已变动？），中止，未写文件。')
  process.exit(1)
}

const newApp = appSrc.replace(APP_ANCHOR, APP_ANCHOR + APP_ADD)
const newChunk = chunkSrc
  .replace(WIDTH_ANCHOR, WIDTH_NEW)
  .replace(BTN_ANCHOR, BTN_NEW)
  .replace(METHOD_ANCHOR, METHOD_ANCHOR + METHOD_ADD)

// 写入前自检：补丁片段必须原样出现在结果里
const selfChecks = [
  [newApp, 'name:"删除商户"'],
  [newApp, 'admin/seller/del`'],
  [newChunk, 'label:"操作",width:"260"'],
  [newChunk, 'class:"action-btn del-btn"'],
  [newChunk, 'handleDel(e){this.$confirm("确定删除商户'],
  [newChunk, 'this.$API.seller.del.get({id:e.id})']
]
for (const [src, needle] of selfChecks) {
  if (!src.includes(needle)) {
    console.error('自检失败：结果中缺少 ' + needle + '，中止，未写文件。')
    process.exit(1)
  }
}
console.log(`app 体积 ${appSrc.length} → ${newApp.length}；chunk 体积 ${chunkSrc.length} → ${newChunk.length}`)

if (flag !== '--write') {
  console.log('\n干跑结束（未写文件）。确认无误后加 --write 执行。')
  process.exit(0)
}

writeFileSync(join(dir, APP_FILE), newApp)
writeFileSync(join(dir, CHUNK_FILE), newChunk)
console.log('已写入。请用 node --check 校验语法后再上传。')

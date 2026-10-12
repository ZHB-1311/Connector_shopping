#!/usr/bin/env node
/**
 * 旧后台（SCUI 编译产物）「3d多文件」列表拖拽排序补丁。
 *
 * 目标文件（线上）：
 *   /www/wwwroot/test.dzyjzj.com/public/backend/js/scuiChunks.4d06bc45.js
 *   —— dzyjzj.com / www.dzyjzj.com 的后台；该文件是 app.<hash>.js 里唯一被引用的
 *      含「3d多文件」的 chunk（同目录还有 15 个旧版 chunk 已不被引用）。
 *
 * 补丁做两件事（两个锚点在原文件里都只出现 1 次）：
 *   1) 列表行 div.uploaded-file 加 draggable + dragstart/dragover/drop 监听；
 *   2) 在 methods 的 remove3dFile 后面插入 drag3dStart/drag3dOver/drag3dDrop，
 *      drop 时对 this.form.img3dlist 做 splice 换位（保存时即按该数组顺序落库）。
 *
 * 用法：
 *   node patch_3d_order.mjs <输入 chunk.js> <输出 chunk.js>
 * 幂等：已打过补丁的输入会直接提示并退出（不重复写）。
 */
import { readFileSync, writeFileSync } from 'node:fs'

const ANCHOR_ROW = '("div",{key:t,class:"uploaded-file"},['
const PATCHED_ROW =
  '("div",{key:t,class:"uploaded-file",draggable:"true",title:"可拖拽调整顺序",' +
  'style:{cursor:"move"},onDragstart:e=>Re.drag3dStart(e,t),' +
  'onDragover:e=>Re.drag3dOver(e),onDrop:e=>Re.drag3dDrop(e,t)},['

const ANCHOR_METHOD = 'remove3dFile(e){this.form.img3dlist.splice(e,1)}'
const DRAG_METHODS =
  ',drag3dStart(e,t){try{e.dataTransfer.effectAllowed="move",' +
  'e.dataTransfer.setData("text/plain",String(t))}catch(l){}},' +
  'drag3dOver(e){e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect="move")},' +
  'drag3dDrop(e,t){e.preventDefault();let l=NaN;try{' +
  'l=parseInt(e.dataTransfer.getData("text/plain"),10)}catch(a){}' +
  'if(isNaN(l)||l===t)return;const a=this.form.img3dlist;if(!Array.isArray(a))return;' +
  'const o=a.slice();o.splice(t,0,o.splice(l,1)[0]),this.form.img3dlist=o}'

const PATCHED_METHOD = ANCHOR_METHOD + DRAG_METHODS

const [inFile, outFile] = process.argv.slice(2)
if (!inFile || !outFile) {
  console.error('用法: node patch_3d_order.mjs <输入 chunk.js> <输出 chunk.js>')
  process.exit(2)
}

let src = readFileSync(inFile, 'utf8')

if (src.includes('drag3dDrop')) {
  console.log('该文件已包含补丁（drag3dDrop 已存在），跳过。')
  process.exit(0)
}

const count = (hay, needle) => hay.split(needle).length - 1
const cRow = count(src, ANCHOR_ROW)
const cMethod = count(src, ANCHOR_METHOD)
console.log(`锚点命中：行=${cRow} 方法=${cMethod}`)
if (cRow !== 1 || cMethod !== 1) {
  console.error('锚点数量不符（源码已变动？），中止，未写文件。')
  process.exit(1)
}

src = src.replace(ANCHOR_ROW, PATCHED_ROW).replace(ANCHOR_METHOD, PATCHED_METHOD)
writeFileSync(outFile, src)
console.log(`已写入 ${outFile}（${src.length} 字节）`)

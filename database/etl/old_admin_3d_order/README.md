# 旧后台「3d多文件」拖拽排序补丁

## 背景

`dzyjzj.com` / `www.dzyjzj.com`（代码目录 `/www/wwwroot/test.dzyjzj.com`）的后台是
SCUI 的 webpack 编译产物，**无源码**（仓库与服务器都没有）。商品编辑页的「3d多文件」
字段（`sp_goods.img3dlist`，存 JSON 数组）此前只能靠「按所需顺序依次选文件再点『顺序上传』」
间接决定顺序，事后无法调整，前台「资料下载 · 3D多图」就跟着乱。

本补丁给该列表加**拖拽排序**：直接把 `this.form.img3dlist` 换位，保存时按新顺序落库，
前台随之一致（旧站 `app/index/view/default/goods/detail.html` 的 `volist`）。

## 目标文件

- 线上：`/www/wwwroot/test.dzyjzj.com/public/backend/js/scuiChunks.4d06bc45.js`
  （该文件名是 `app.26650791.js` 里唯一被引用的、含「3d多文件」的 chunk；同目录另 15 个
  含旧版处理函数的 chunk（`1e30737f`/`28519979`/…）已不被引用，不要改它们。）
- 该文件本就被人就地维护过（`auto-upload=false` +「顺序上传」+ 编辑时回显
  `JSON.parse(img3dlist)`），补丁沿用同一做法。

## 补丁内容（两个锚点，原文各只出现 1 次）

1. 列表行加拖拽属性
   - 原文：`("div",{key:t,class:"uploaded-file"},[`
   - 改为：加 `draggable:"true"`、`title`、`style:{cursor:"move"}` 与
     `onDragstart/onDragover/onDrop`
2. `methods` 里紧跟 `remove3dFile(e){this.form.img3dlist.splice(e,1)}` 之后插入
   `drag3dStart/drag3dOver/drag3dDrop`（`drop` 用 `dataTransfer` 取源索引后 splice 换位；
   `dragover` 只 `preventDefault()`，避免拖动过程中重渲染抖动）。

## 用法

```bash
# 下载线上文件 → 打补丁 → 语法校验 → 备份 → 覆盖上传
node database/etl/old_admin_3d_order/patch_3d_order.mjs <输入 chunk.js> <输出 chunk.js>
node --check <输出 chunk.js>       # 必须通过
```

脚本幂等：已打过补丁的文件会直接提示并退出；锚点数量不为 1 时报错不写文件（源码变动时保护）。

## 备份与回滚

- 备份（2026-10-12 首次执行）：
  - `/www/wwwroot/backups/scuiChunks.4d06bc45.js.bak_3dorder_20261012_163115`
  - 同目录便捷副本：`.../js/scuiChunks.4d06bc45.js.bak_3dorder`
- 回滚：`cp` 回上述任一文件覆盖即可（无数据库改动、无 PHP 改动，无需重启）。
- 变更前后的 md5：
  - 变更前 `484ab13bd63e206c6d3dc1e550d4ef9e`（1278367 字节）
  - 变更后 `0e4db48fdbe38312719de3cedd88f64d`（1278997 字节）

## 生效与验证

- 生效：直接覆盖文件即可；chunk 名带 hash 但内容变化后 webpack runtime 仍按名加载，
  运营需**强刷**（Ctrl+F5）。
- 验证：`dzyjzj.com/backend` → 商品管理 → 编辑含 3D 文件的商品（如 sku `HYC195-LFN-200`，
  老库 `nshop` id 5827）→ 拖动行 → 保存 → 前台商品详情「3D多图」顺序一致；
  并查 `nshop.sp_goods.img3dlist` 确认顺序。
- 已做：`node --check` 通过；补丁后 HTTP 200 且内容 md5 与本地一致；
  注入的换位逻辑单测通过（`A->2`=`B,C,A,D`、`D->1`=`A,D,B,C`、同索引不变、非数组安全返回）。
- 未做（需登录后台）：页面上的真实拖拽交互验证。

## 已知风险 / 兜底

- 编译产物补丁：若将来有人用源码重新构建该后台，补丁会丢失，需重跑本脚本
  （脚本幂等，锚点变了会报错提示重新定位）。
- 拖动时请抓「文件名文字或行的空白处」；抓「查看」链接拖是浏览器默认拖链接行为，
  不会触发排序（安全，但不生效）。
- 若拖拽在编译渲染里表现不稳，兜底方案：把同一行改成「上移 / 下移」两个文字按钮
  （同一个锚点，逻辑更简单、最稳）。
- 旧后台写的是 `nshop` 库，新后台写 `nshop_tp8_v2`（docker mysql8-new:3307），两者数据独立。

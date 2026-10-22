import io

p = 'frontend/admin/src/views/goods/components/ImportProductsDialog.vue'
s = io.open(p, encoding='utf-8').read()

# ---------- 1) 收集时跳过平铺文件并计数 ----------
old = """async function collectResources(dirHandle, prefix = '', depth = 0) {
  const out = []
  if (depth > 3) return out
  for await (const entry of dirHandle.values()) {
    if (entry.name.startsWith('.')) continue
    if (entry.kind === 'directory') {
      out.push(...(await collectResources(entry, prefix + entry.name + '/', depth + 1)))
      continue
    }
    if (!RESOURCE_EXT.test(entry.name)) continue // 含 xlsx/xls，天然排除
    const file = await entry.getFile()
    out.push({ file, path: prefix + entry.name })
  }
  return out
}"""
assert old in s, 'collectResources not found'
new = """async function collectResources(dirHandle, prefix = '', depth = 0) {
  const out = []
  if (depth > 3) return out
  for await (const entry of dirHandle.values()) {
    if (entry.name.startsWith('.')) continue
    if (entry.kind === 'directory') {
      out.push(...(await collectResources(entry, prefix + entry.name + '/', depth + 1)))
      continue
    }
    if (!RESOURCE_EXT.test(entry.name)) continue // 含 xlsx/xls，天然排除
    // 平铺在所选文件夹根下的图片**不导入**（归属只看子文件夹名），这里直接不收、不上传
    if (prefix === '') {
      flatIgnored.value++
      continue
    }
    const file = await entry.getFile()
    out.push({ file, path: prefix + entry.name })
  }
  return out
}"""
s = s.replace(old, new, 1)

# ---------- 2) flatIgnored ref + 复位 ----------
old = """// 资源上传结果统计（{ stored, failed }），导入完成后展示
const uploadStats = ref(null)"""
new = """// 资源上传结果统计（{ stored, failed }），导入完成后展示
const uploadStats = ref(null)
// 平铺在所选文件夹根下、被忽略的图片数（这类图片不导入）
const flatIgnored = ref(0)"""
assert old in s, 'refs block not found'
s = s.replace(old, new, 1)

old = """  uploadStats.value = null
  uploadedItems = []"""
new = """  uploadStats.value = null
  flatIgnored.value = 0
  uploadedItems = []"""
assert old in s, 'reset block not found'
s = s.replace(old, new, 1)

# ---------- 3) 扫描后提示平铺被忽略 ----------
old = """    resourceFiles.value = list
    resourceSize.value = list.reduce((s, it) => s + (it.file.size || 0), 0)"""
new = """    resourceFiles.value = list
    resourceSize.value = list.reduce((s, it) => s + (it.file.size || 0), 0)
    if (flatIgnored.value) {
      ElMessage.warning(
        `有 ${flatIgnored.value} 个图片平铺在文件夹里，不会导入：请新建一个以商品料号命名的子文件夹，把它们放进去`
      )
    }"""
assert old in s, 'pick result block not found'
s = s.replace(old, new, 1)

# ---------- 4) 资源行显示被忽略的数量 ----------
old = """      <el-tag v-else type="warning" effect="plain">未发现图片/资料（只导 Excel 数据）</el-tag>"""
new = """      <el-tag v-else type="warning" effect="plain">未发现图片/资料（只导 Excel 数据）</el-tag>
      <el-tag v-if="flatIgnored" type="danger" effect="plain">
        已忽略平铺的 {{ flatIgnored }} 个图片
      </el-tag>"""
assert old in s, 'res-row tag not found'
s = s.replace(old, new, 1)

# ---------- 5) 提示文案：平铺不导入 ----------
old = """          <p class="tip-note">也可以和 Excel 平铺在一起，这时文件名前面要加料号：<code>批量上传测试123_img.jpg</code>（料号写错就认不出商品）。</p>"""
new = """          <p class="tip-note">图片<b>必须放进这样的子文件夹</b>里；平铺在 Excel 旁边的图片<b>不导入</b>。文件名前面的料号加不加都行、写错也没关系（归属只看文件夹）。</p>"""
assert old in s, 'tip-note not found'
s = s.replace(old, new, 1)

# ---------- 6) 折叠规则表下的说明 ----------
old = """              与 Excel 平铺时，文件名前面要加商品料号：<code>批量上传测试123_img.jpg</code>。
              图片格式 jpg / jpeg / png / gif / webp / bmp 都可以；名字里的用途必须是上面这几个词，否则会被忽略。"""
new = """              表里的「料号」不用写：文件放进以商品料号命名的子文件夹里，名字只写用途就行；写上前缀也不影响（写错也认）。
              平铺在 Excel 旁边的图片不导入。图片格式 jpg / jpeg / png / gif / webp / bmp 都可以；名字里的用途必须是上面这几个词，否则会被忽略。"""
assert old in s, 'rules note not found'
s = s.replace(old, new, 1)

# ---------- 7) 规则表表头：说明前缀可省 ----------
old = """              <tr><th>这是什么图</th><th>文件名（放进以料号命名的子文件夹里时）</th><th>几张</th></tr>"""
new = """              <tr><th>这是什么图</th><th>文件名（放在以料号命名的子文件夹里）</th><th>几张</th></tr>"""
assert old in s, 'rules header not found'
s = s.replace(old, new, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('frontend ok')

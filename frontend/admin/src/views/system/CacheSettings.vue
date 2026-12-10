<template>
  <!-- 缓存设置面板：列出全部可清理缓存，勾选后二次确认再执行 -->
  <div class="cache-panel">
    <!-- 顶部说明：运营先读这一段 -->
    <el-alert type="info" :closable="false" show-icon class="cp-alert"
      title="只清理勾选的缓存，清理后大部分缓存会在下次访问时自动重建"
      description="建议在低峰期操作。水印缓存约 81G，清理可能需要 1~3 分钟，期间请不要关闭页面；清理水印缓存时会自动更换图片地址，用户浏览器不会再命中 30 天旧缓存。" />

    <!-- 操作条：已选统计 + 刷新 + 清理入口 -->
    <div class="cp-bar">
      <span class="cp-sum">已选 {{ selected.length }} 项，涉及体积 {{ fmtSize(selectedSize) }}</span>
      <div class="cp-ops">
        <el-button :loading="loading" @click="load(true)">刷新状态</el-button>
        <el-button type="primary" :disabled="!selected.length" :loading="submitting" @click="openConfirm">
          清理所选缓存
        </el-button>
      </div>
    </div>

    <!-- 缓存清单：勾选列 + 名称/说明/影响/体积/文件数 -->
    <el-table v-loading="loading" :data="groups" row-key="key" border
      @selection-change="onSelectionChange">
      <el-table-column type="selection" width="46" :selectable="rowSelectable" />
      <el-table-column label="缓存项目" min-width="220">
        <template #default="{ row }">
          <div class="cp-name">{{ row.name }}</div>
          <el-tag v-if="row.level === 'safe'" size="small" type="success">安全</el-tag>
          <el-tag v-else-if="row.level === 'caution'" size="small" type="warning">谨慎</el-tag>
          <el-tag v-else-if="row.level === 'danger'" size="small" type="danger">高风险</el-tag>
          <el-tag v-else size="small" type="info">说明</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="desc" label="说明" min-width="300" />
      <el-table-column prop="impact" label="清理后的影响" min-width="360" />
      <el-table-column label="体积" width="110" align="right">
        <template #default="{ row }">
          {{ row.mode === 'opcache' ? row.extra : fmtSize(row.size) }}
        </template>
      </el-table-column>
      <el-table-column prop="files" label="文件数" width="90" align="right" />
    </el-table>

    <!-- 第一次确认：逐项列出将清理的内容与影响，必须勾选「我已了解」 -->
    <el-dialog v-model="dialogVisible" title="确认清理缓存（第 1 步 / 共 2 步）" width="680px"
      :close-on-click-modal="false" :close-on-press-escape="false">
      <div class="cp-dialog">
        <p class="cp-warn">即将清理以下 {{ selected.length }} 项缓存，涉及体积 {{ fmtSize(selectedSize) }}：</p>
        <ul class="cp-list">
          <li v-for="row in selected" :key="row.key">
            <b>{{ row.name }}</b>：{{ row.impact }}
          </li>
        </ul>
        <!-- 只有选了水印缓存才显示：换 URL 能让浏览器立刻拿到新图，但会重新下载 -->
        <el-checkbox v-if="hasWatermark" v-model="swapVer">
          同时更换图片地址，让用户浏览器立即看到新图（会重新下载，流量增加）
        </el-checkbox>
        <el-checkbox v-model="ack">我已了解上述影响，确认继续</el-checkbox>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!ack" @click="confirmAgain">下一步</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// ref/computed 负责面板状态，computed 用来实时算「已选几项、共多少体积」
import { ref, computed, onMounted } from 'vue'
// ElMessage 做轻提示，ElMessageBox 做第二次确认（不可跳过的强确认）
import { ElMessage, ElMessageBox } from 'element-plus'
// request 已统一带后台 token，并会把响应里的 data 直接返回
import request from '@/utils/request'

// groups：后端返回的全部缓存项（含不可勾选的说明项）
const groups = ref([])
// selected：表格当前勾选的行，el-table 每次勾选变化都会回传
const selected = ref([])
// loading：是否正在拉取缓存清单/体积
const loading = ref(false)
// submitting：是否正在执行清理（水印缓存可能要几分钟）
const submitting = ref(false)
// dialogVisible：第 1 步确认弹窗是否打开
const dialogVisible = ref(false)
// ack：第 1 步里「我已了解影响」的勾选状态，不勾不让进入第 2 步
const ack = ref(false)
// swapVer：清空水印缓存时是否同时更换图片地址；默认开，保证用户端不继续用旧图
const swapVer = ref(true)

// selectedSize：把已选行的 size 累加，用于显示涉及体积
const selectedSize = computed(() => {
  // reduce：从 0 开始累加每一项的 size（opcache 没有体积，按 0 处理）
  return selected.value.reduce((sum, row) => sum + Number(row.size || 0), 0)
})

// hasWatermark：当前选择里是否包含水印缓存，决定要不要显示「同时换地址」开关
const hasWatermark = computed(() => selected.value.some((row) => row.key === 'watermark_cache'))

// load：拉取缓存清单与体积；打开页签、点「刷新状态」、清理完成后都会调用
async function load(fresh = false) {
  // 进入加载态，表格显示遮罩
  loading.value = true
  try {
    // fresh=true 时让后端跳过体积缓存，强制重新扫描（水印目录较大，首次可能 10~30 秒）
    const data = await request.get('/admin/system/cacheInfo', {
      timeout: 120000,
      params: fresh ? { fresh: 1 } : {}
    })
    // 兜底成数组，避免后端异常时表格报错
    groups.value = Array.isArray(data?.groups) ? data.groups : []
    // 数据整体刷新后旧勾选已失效，清空选择，避免拿旧对象去提交
    selected.value = []
    // 选择变了，第 1 步的「我已了解」也要重新确认
    ack.value = false
  } catch (e) {
    // 错误提示由 request 拦截器统一弹出，这里不再重复提示
  } finally {
    // 无论成功失败都要退出加载态
    loading.value = false
  }
}

// onSelectionChange：表格勾选变化时同步 selected，并清掉上一次的确认勾选
function onSelectionChange(rows) {
  // rows 是当前所有被勾选的行
  selected.value = rows
  // 选择变了，第 1 步的「我已了解」要重新确认
  ack.value = false
}

// rowSelectable：控制每一行能不能勾选；说明项（mode=info）不可勾选
function rowSelectable(row) {
  // selectable=false 的行只是提示信息，不参与清理
  return row.selectable !== false
}

// openConfirm：点「清理所选缓存」时打开第 1 步确认弹窗
function openConfirm() {
  // 没有选择时直接拦住（按钮已 disabled，这里再兜一层）
  if (!selected.value.length) {
    // 提示运营先勾选
    ElMessage.warning('请先勾选要清理的缓存')
    // 结束函数
    return
  }
  // 重置「我已了解」勾选，避免上次的勾选被沿用
  ack.value = false
  // 换地址开关每次回到默认开启，避免上次取消后被沿用
  swapVer.value = true
  // 打开第 1 步弹窗
  dialogVisible.value = true
}

// confirmAgain：第 1 步通过后弹第二次确认（二次确认的第二步），然后再真正执行
async function confirmAgain() {
  // 没勾「我已了解」就提示并停住
  if (!ack.value) {
    // 明确告诉运营还差哪一步
    ElMessage.warning('请先勾选「我已了解上述影响」')
    // 结束函数
    return
  }
  // 第二次确认：Element Plus 的 MessageBox，红色警告按钮，误点成本更高
  try {
    // await 用户点确认；点取消会抛异常进入 catch
    await ElMessageBox.confirm(
      `即将永久删除这 ${selected.value.length} 项缓存（涉及 ${fmtSize(selectedSize.value)}），删除后无法撤销，是否继续？`,
      '再次确认',
      { type: 'warning', confirmButtonText: '确认清理', cancelButtonText: '取消' }
    )
  } catch (e) {
    // 用户点了取消，什么都不做
    return
  }
  // 两次确认都通过，执行清理
  await doClear()
}

// doClear：把选中的 key 用逗号串提交给后端，并展示每一项的结果
async function doClear() {
  // 进入提交态，按钮转圈防重复点击
  submitting.value = true
  // 先把弹窗关掉，避免长时间停留
  dialogVisible.value = false
  try {
    // 只提交 key 列表；后端只认白名单，传别的 key 会被忽略
    const keys = selected.value.map((row) => row.key).join(',')
    // bump_ver=1 时后端会写 runtime/wm_cache_ver，全站图片/PDF URL 立即换代
    const data = await request.post('/admin/system/clearCache',
      { keys, bump_ver: swapVer.value ? 1 : 0 }, { timeout: 600000 })
    // 后端逐项返回 { results: [{ name, ok, msg, seconds }] }
    const results = Array.isArray(data?.results) ? data.results : []
    // 把结果拼成多行 HTML，成功绿色、失败橙色，方便运营一眼看出
    const html = results.map((r) => {
      // 按成功/失败给不同颜色，并带上耗时
      return r.ok
        ? `<div style="color:#3a9d5d">✓ ${r.name}：${r.msg}（${r.seconds}s）</div>`
        : `<div style="color:#e6a23c">✗ ${r.name}：${r.msg}（${r.seconds}s）</div>`
    }).join('')
    // 用 alert 展示明细；HTML 只来自后端固定文案，不含用户输入
    await ElMessageBox.alert(html || '清理完成', '清理结果', {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '知道了'
    })
    // 清理成功后强制重算体积并刷新清单（无需手动刷新页面）
    await load(true)
  } catch (e) {
    // 网络或超时错误由拦截器提示；这里只保证状态复位
  } finally {
    // 无论成功失败都退出提交态
    submitting.value = false
  }
}

// fmtSize：把字节数转成运营看得懂的 B/KB/MB/GB，保留一位小数
function fmtSize(bytes) {
  // 强制转数字，null/undefined 按 0 处理
  const n = Number(bytes || 0)
  // 小于 1KB 直接显示字节
  if (n < 1024) return `${n} B`
  // 小于 1MB 显示 KB
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  // 小于 1GB 显示 MB
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`
  // 其余显示 GB
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`
}

// 组件挂载后先读缓存体积（命中 10 分钟缓存，打开页签很快）
onMounted(() => load(false))
</script>

<style scoped>
.cache-panel { max-width: 1400px; }
.cp-alert { margin-bottom: 12px; }
.cp-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.cp-sum { color: #606266; font-size: 13.5px; }
.cp-ops { margin-left: auto; display: flex; gap: 8px; }
.cp-name { font-weight: 600; color: #303133; margin-bottom: 4px; }
.cp-dialog { font-size: 13.5px; color: #606266; line-height: 1.8; }
.cp-warn { color: #e6a23c; font-weight: 600; margin-bottom: 8px; }
.cp-list { margin: 0 0 12px; padding-left: 20px; }
.cp-list li { margin-bottom: 4px; }
</style>

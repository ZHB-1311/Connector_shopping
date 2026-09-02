<script setup>
// 站点地图（生成/下载/提交百度）
import { ref, onMounted } from 'vue'
import { IconRefresh, IconDownload, IconSend, IconTrash } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const rows = ref([])
const lastPage = ref(1)
const page = ref(1)

async function load(p = 1) {
  page.value = p
  try {
    const d = await adminPost('/sitemap/index', { limit: 10, page: p })
    const list = d.list || d.data || {}
    rows.value = (list.data || (Array.isArray(d) ? d : [])) || []
    lastPage.value = list.last_page || 1
  } catch {}
}

async function generate() {
  try { await adminPost('/sitemap/generate', {}); alert('已生成站点地图') }
  catch (e) { alert(e.message) }
}
async function download() {
  try { await adminPost('/sitemap/download', {}); alert('已请求下载') }
  catch (e) { alert(e.message) }
}
async function submitBaidu() {
  try { await adminPost('/sitemap/submitBaidu', {}); alert('已提交百度收录') }
  catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除？')) return
  try { await adminPost('/sitemap/del', { id: r.id }); load(page.value) }
  catch (e) { alert(e.message) }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <button @click="generate" class="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"><IconRefresh :size="15" /> 生成</button>
      <button @click="download" class="inline-flex items-center gap-1 rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"><IconDownload :size="15" /> 下载</button>
      <button @click="submitBaidu" class="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-100"><IconSend :size="15" /> 提交百度</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">链接</th>
            <th class="px-4 py-3.5 font-medium">优先级</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-mono text-xs text-ink">{{ r.url || r.link }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ r.priority || r.level }}</td>
            <td class="px-4 py-3"><button @click="del(r)" class="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"><IconTrash :size="13" /> 删除</button></td>
          </tr>
          <tr v-if="!rows.length"><td colspan="4" class="px-4 py-16 text-center text-sm text-ink-faint">暂无数据</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

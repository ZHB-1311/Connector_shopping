<template>
  <el-card shadow="never" v-loading="loading">
    <template #header>
      <div class="card-header">{{ isEdit ? '编辑期刊' : '添加期刊' }}（当前期刊数：{{ form.address.length }}）</div>
    </template>

    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-form-item label="海报管理">
        <el-button type="primary" :loading="grouping" :disabled="!form.address.length" @click="groupSameNamePosters">
          {{ grouping ? '归类中...' : '同名归类' }}
        </el-button>
        <span class="tip">将同名海报移动到同名海报的最前面位置</span>
      </el-form-item>

      <el-form-item label="期刊分类" prop="cate_id">
        <el-cascader v-model="form.cate_id" :options="cateTree" :props="cascaderProps"
          filterable clearable style="width:500px" />
      </el-form-item>

      <el-form-item label="期刊名称" prop="name">
        <el-input v-model="form.name" style="width:500px" />
      </el-form-item>

      <el-form-item label="描述">
        <el-input v-model="form.desc" type="textarea" :rows="2" style="width:500px" />
      </el-form-item>

      <el-form-item label="封面" prop="pic">
        <div v-if="form.pic" class="cover-box">
          <!-- 封面用 220px webp 缩略图（约 15KB，比原 PNG 3MB 快 200 倍），保留原图的话点封面区开浮窗可加（后续按需） -->
          <img :src="toThumb(form.pic)" alt="封面" decoding="async" />
          <div class="cover-update" @click="openPicker('cover')">更新封面</div>
          <el-icon class="cover-del" @click="form.pic = ''"><Delete /></el-icon>
        </div>
        <div v-else class="add-tile" @click="openPicker('cover')"><el-icon><Plus /></el-icon></div>
      </el-form-item>

      <el-form-item label="海报">
        <div class="poster-wrap">
          <div v-for="(p, i) in form.address" :key="i" class="poster" draggable="true"
            @dragstart="onDragStart(i)" @dragover.prevent @drop="onDrop(i)">
            <!-- 海报九宫格走 220px webp 缩略图，3.2MB 原图 → 15KB，快 200 倍 -->
            <img :src="toThumb(p.img)" :alt="p.txt" loading="lazy" decoding="async" @click="openPreview(p)" />
            <el-icon class="poster-del" @click="removePoster(i)"><Delete /></el-icon>
            <el-input v-model="p.txt" placeholder="标题" />
            <div class="poster-ops">
              <el-button size="small" type="primary" :disabled="!isEdit" @click="openMove(i)">移动</el-button>
              <el-button size="small" type="primary" :disabled="!isEdit" @click="openCopy(i)">复制</el-button>
              <el-button size="small" type="primary" @click="removePoster(i)">删除</el-button>
            </div>
          </div>
          <div class="add-tile" @click="openPicker('posters')"><el-icon><Plus /></el-icon></div>
        </div>
      </el-form-item>

      <el-form-item label="排序">
        <el-input-number v-model="form.ord" :min="0" :max="9999" controls-position="right" style="width:200px" />
      </el-form-item>

      <el-form-item label="是否推荐">
        <el-radio-group v-model="form.is_recommend">
          <el-radio :value="1">是</el-radio>
          <el-radio :value="2">否</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="是否显示">
        <el-radio-group v-model="form.status">
          <el-radio :value="1">是</el-radio>
          <el-radio :value="2">否</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="seo标题">
        <el-input v-model="form.seo_title" style="width:500px" />
      </el-form-item>
      <el-form-item label="seo描述">
        <el-input v-model="form.seo_desc" style="width:500px" />
      </el-form-item>
      <el-form-item label="seo关键词">
        <el-input v-model="form.seo_keywords" style="width:500px" />
      </el-form-item>

      <el-form-item label="">
        <el-button type="primary" :loading="saving" @click="save">确 定</el-button>
      </el-form-item>
    </el-form>

    <ImagePicker v-model="pickerVisible" :limit="pickerLimit" :title="pickerTitle" @confirm="onPicked" />

    <el-dialog v-model="moveVisible" title="移动到其他期刊" width="500px">
      <el-select v-model="targetJid" filterable placeholder="请选择目标期刊" style="width:100%">
        <el-option v-for="j in otherJournals" :key="j.id" :label="`${j.name} (ID:${j.id}, 海报:${j.poster_count})`" :value="j.id" />
      </el-select>
      <template #footer>
        <el-button @click="moveVisible = false">取消</el-button>
        <el-button type="primary" :loading="moving" @click="confirmMove">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="copyVisible" title="复制到其他期刊" width="500px">
      <el-select v-model="targetJids" multiple filterable placeholder="请选择目标期刊" style="width:100%">
        <el-option v-for="j in otherJournals" :key="j.id" :label="`${j.name} (ID:${j.id}, 海报:${j.poster_count})`" :value="j.id" />
      </el-select>
      <template #footer>
        <el-button @click="copyVisible = false">取消</el-button>
        <el-button type="primary" :loading="copying" @click="confirmCopy">确定复制</el-button>
      </template>
    </el-dialog>

    <div v-if="previewVisible" class="preview" :style="{ left: previewLeft + 'px', top: previewTop + 'px' }">
      <div class="preview-head" @mousedown="startDrag">
        <span>{{ previewItem.txt }}</span>
        <span class="preview-close" @click="previewVisible = false">×</span>
      </div>
      <img :src="previewItem.img" alt="" />
    </div>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList } from '@/utils/list'
import { toThumb } from '@/utils/img'
import ImagePicker from '@/components/ImagePicker.vue'

// POSTER_LIMIT：单本期刊最多海报数，和旧站 slider_limit 一致
const POSTER_LIMIT = 200
// cascaderProps：分类级联配置。emitPath:false 让 v-model 直接是 [分类id,...]，和库里 cate_id 的存法一致
const cascaderProps = { multiple: true, checkStrictly: true, emitPath: false, label: 'name', value: 'id', children: 'children' }

const route = useRoute()
const router = useRouter()

// isEdit：带 id 是编辑，不带是新增
const isEdit = computed(() => !!route.query.id)

// loading：页面数据加载中
const loading = ref(false)
// saving：保存按钮 loading
const saving = ref(false)
// grouping：同名归类按钮 loading
const grouping = ref(false)
// formRef：表单实例，保存前做校验
const formRef = ref()
// cateTree：分类树，交给 el-cascader
const cateTree = ref([])

// emptyForm：表单默认值，新增和切换期刊时复用
function emptyForm() {
  // 返回一份全新的默认值对象，避免多处共享同一个引用
  return {
    // 编辑时来自路由 query.id，新增为 0
    id: Number(route.query.id) || 0,
    // 期刊名称
    name: '',
    // 分类 id 数组（和库里 cate_id 一致）
    cate_id: [],
    // 描述（入库字段叫 desc1）
    desc: '',
    // 封面地址
    pic: '',
    // 海报数组：[{img,txt}]
    address: [],
    // 排序值
    ord: 0,
    // 是否推荐：1 是 / 2 否
    is_recommend: 2,
    // 是否显示：1 是 / 2 否
    status: 1,
    // seo 三项
    seo_title: '',
    seo_desc: '',
    seo_keywords: ''
  }
}
// form：整页表单数据（reactive 保证海报数组改动能直接刷新界面）
const form = reactive(emptyForm())

// rules：只强校验期刊名称和分类；海报允许为空（旧站 address 规则因没有 prop 实际没生效）
const rules = {
  // 名称必填
  name: [{ required: true, message: '请输入期刊名称', trigger: 'blur' }],
  // 分类至少选一个
  cate_id: [{ required: true, type: 'array', message: '请选择期刊分类', trigger: 'change' }]
}

// load：编辑取详情 + 分类树，新增只取分类树
async function load() {
  // 重新进入时先清空旧数据，避免切换期刊后残留上一本的海报
  Object.assign(form, emptyForm())
  // 清掉上一次的分类树
  cateTree.value = []
  // 打开遮罩
  loading.value = true
  try {
    // 编辑和新增走的接口不同
    if (isEdit.value) {
      // GET /admin/journal/edit?id= 返回 { info, cate }
      const res = await request.get('/admin/journal/edit', { params: { id: route.query.id } })
      // 详情取不到就按空对象处理，避免整页报错
      const info = res?.info || {}
      // 分类树给级联用
      cateTree.value = res?.cate || []
      // address 里可能是纯字符串（老数据）或 {img,txt,time}
      const addr = Array.isArray(info.address) ? info.address : []
      // 逐字段回填，缺省值兜底
      Object.assign(form, {
        // id 以接口返回为准，拿不到再用路由参数
        id: Number(info.id || route.query.id),
        // 名称
        name: info.name || '',
        // 分类 id 数组
        cate_id: Array.isArray(info.cate_id) ? info.cate_id : [],
        // 描述（后端字段 desc1）
        desc: info.desc1 || '',
        // 封面
        pic: info.pic || '',
        // 海报：字符串老数据转成对象
        address: addr.map((x) => (typeof x === 'string'
          ? { img: x, txt: '' }
          : { img: x.img || '', txt: x.txt || '', time: x.time })),
        // 排序
        ord: Number(info.ord ?? 0),
        // 是否推荐
        is_recommend: Number(info.is_recommend ?? 2),
        // 是否显示
        status: Number(info.status ?? 1),
        // seo 三项
        seo_title: info.seo_title || '',
        seo_desc: info.seo_desc || '',
        seo_keywords: info.seo_keywords || ''
      })
    } else {
      // 新增：GET /admin/journal/add 只返回 { cate }
      const res = await request.get('/admin/journal/add')
      // 分类树
      cateTree.value = res?.cate || []
    }
  } catch (e) {
    // 拦截器已弹提示，这里只保证页面可用
  } finally {
    // 关掉遮罩
    loading.value = false
  }
}

// ---------- 选图 ----------
// pickerVisible：素材库弹窗开关
const pickerVisible = ref(false)
// pickerKind：本次是选封面还是选海报
const pickerKind = ref('posters')
// pickerLimit：本次最多能选几张（封面 1 张，海报 = 200 - 已有）
const pickerLimit = ref(1)

// pickerTitle：弹窗标题随用途变化
const pickerTitle = computed(() => (pickerKind.value === 'cover' ? '选择封面' : '选择海报'))

// openPicker：点「更新封面」或海报区「+」时打开素材库
function openPicker(kind) {
  // 记录本次用途，决定回填到封面还是海报
  pickerKind.value = kind
  // 封面只能选 1 张
  if (kind === 'cover') {
    pickerLimit.value = 1
  } else {
    // 海报受总上限约束，超了直接提示，不再打开弹窗
    const left = POSTER_LIMIT - form.address.length
    // 剩余名额为 0 就提示退出
    if (left <= 0) {
      ElMessage.warning(`最多只能添加 ${POSTER_LIMIT} 张海报`)
      return
    }
    // 剩余名额就是本次最多可选数
    pickerLimit.value = left
  }
  // 打开素材库
  pickerVisible.value = true
}

// onPicked：素材库确认后回填。封面覆盖，海报追加到末尾（和旧站一致：不写 time，后端会自动补）
function onPicked(urls) {
  // 封面：只取第一张
  if (pickerKind.value === 'cover') {
    form.pic = urls[0] || ''
    return
  }
  // 海报：逐张追加
  urls.forEach((u) => form.address.push({ img: u, txt: '' }))
}

// ---------- 海报排序 / 删除 ----------
// dragIndex：正在被拖动的海报下标，-1 表示没有拖动
const dragIndex = ref(-1)
// onDragStart：开始拖动时记住源下标
function onDragStart(i) {
  // 记下被拖的是第几张
  dragIndex.value = i
}
// onDrop：松手时把源海报插到目标位置，完成拖动排序
function onDrop(i) {
  // 取出源下标
  const from = dragIndex.value
  // 立刻复位，避免下次误用
  dragIndex.value = -1
  // 原地放下或不合法就什么都不做
  if (from < 0 || from === i) return
  // splice 取出再插入，数组顺序就是海报顺序
  const [item] = form.address.splice(from, 1)
  // 插到目标位置
  form.address.splice(i, 0, item)
}

// removePoster：删除某张海报，先确认再 splice（和旧站一样有二次确认）
async function removePoster(i) {
  // 二次确认，避免误删
  try {
    await ElMessageBox.confirm('是否删除该海报?', '提示', { type: 'warning' })
  } catch (e) {
    // 点了取消就直接返回
    return
  }
  // 确认后删除
  form.address.splice(i, 1)
}

// ---------- 同名归类 ----------
// baseName：把标题归一化成「基名」——去掉末尾的序号数字，如「华宝林 1」和「华宝林 2」算同名
function baseName(t) {
  // 先去掉首尾空白
  const s = String(t || '').trim()
  // 拆成「主体 + 可选的尾部数字」
  const m = s.match(/^(.*?)(\s*\d+)?$/)
  // 理论上一定匹配，兜底直接返回原串
  return m ? m[1].trim() : s
}

// groupSameNamePosters：点「同名归类」——把同名海报聚拢，并整体前移到该名字最早出现的位置
function groupSameNamePosters() {
  // 没有海报就直接结束
  if (!form.address.length) {
    ElMessage.warning('没有海报可进行归类')
    return
  }
  // 按钮进入 loading
  grouping.value = true
  try {
    // groups：基名 → [{poster,index}]，index 用来还原顺序
    const groups = new Map()
    // 遍历海报，按基名分组
    form.address.forEach((p, i) => {
      // 空标题统一按「未命名」归类
      const raw = p.txt ? p.txt.trim() : '未命名'
      // 取同名判断用的基名
      const key = baseName(raw)
      // 第一次见到该基名先建空数组
      if (!groups.has(key)) groups.set(key, [])
      // 海报和原下标一起入组
      groups.get(key).push({ poster: p, index: i })
    })
    // dupKeys：只处理真正重复（>=2 张）的基名
    const dupKeys = Array.from(groups.entries()).filter(([, arr]) => arr.length > 1).map(([k]) => k)
    // 没有重复就提示退出，不改原顺序
    if (!dupKeys.length) {
      ElMessage.info('没有发现同名海报，无需归类')
      return
    }
    // plans：每个重复组的「最早下标 + 组内成员」，按最早下标升序
    const plans = dupKeys.map((k) => {
      // 组内最小下标就是这个组该落到的新位置
      const firstIndex = Math.min(...groups.get(k).map((x) => x.index))
      // 返回该组的处理计划
      return { name: k, firstIndex, items: groups.get(k) }
    }).sort((a, b) => a.firstIndex - b.firstIndex)

    // next：先复制一份原数组，后面在副本上删/插
    let next = [...form.address]
    // 从后往前处理，先动后面的组，不会打乱前面组已记下的 firstIndex
    for (let i = plans.length - 1; i >= 0; i--) {
      // 当前要处理的组
      const plan = plans[i]
      // 组内按原下标排序，保持组内相对顺序
      plan.items.sort((a, b) => a.index - b.index)
      // 先把这一组全部移除，避免重复插入
      next = next.filter((p) => baseName(p.txt ? p.txt.trim() : '未命名') !== plan.name)
      // 再整体插回最早出现的位置，实现同名聚拢并前移
      next.splice(plan.firstIndex, 0, ...plan.items.map((x) => x.poster))
    }
    // 写回响应式数组，界面立刻重排
    form.address = next
    // 告诉用户处理了多少个同名分组
    ElMessage.success(`已完成同名海报归类，共处理 ${plans.length} 个同名分组`)
  } catch (e) {
    // 兜底：结构异常只提示，不改动原数据
    ElMessage.error('归类操作失败')
  } finally {
    // 无论成败都要放开按钮
    grouping.value = false
  }
}

// ---------- 移动 / 复制 ----------
// otherJournals：可选的其它期刊（排除当前这本）
const otherJournals = ref([])
// moveVisible / targetJid / moving：移动弹窗状态
const moveVisible = ref(false)
const targetJid = ref('')
const moving = ref(false)
// moveIndex：要移动的海报下标
const moveIndex = ref(-1)
// copyVisible / targetJids / copying：复制弹窗状态（复制支持多选目标）
const copyVisible = ref(false)
const targetJids = ref([])
const copying = ref(false)
// copyIndex：要复制的海报下标
const copyIndex = ref(-1)

// loadOtherJournals：拉平台期刊列表做目标下拉；只拉一次，避免反复请求
async function loadOtherJournals() {
  // 已经有数据就不再请求
  if (otherJournals.value.length) return
  try {
    // limit 放大到 500 覆盖全部平台期刊（后台期刊总量在几百本以内）
    const res = await request.get('/admin/journal/index', { params: { page: 1, limit: 500 } })
    // 排除当前正在编辑的这本，并给每条算好海报数（address 后端没 json_decode，这里自己 parse）
    otherJournals.value = pickList(res)
      .filter((j) => Number(j.id) !== Number(form.id))
      .map((j) => {
        // 海报数：address 是 JSON 字符串或数组，try-catch 兜底非法值
        let count = 0
        try {
          // 先看是不是已经是数组（理论上列表没 decode，但兜底）
          const arr = Array.isArray(j.address) ? j.address : JSON.parse(j.address || '[]')
          count = Array.isArray(arr) ? arr.length : 0
        } catch (e) { count = 0 }
        // 挂到期刊对象上，el-option 的 label 模板直接用
        return { ...j, poster_count: count }
      })
  } catch (e) {
    // 失败清空，调用方会提示没有可选期刊
    otherJournals.value = []
  }
}

// openMove：点海报「移动」——选目标期刊后把这 1 张移过去
async function openMove(i) {
  // 记下要移动的是第几张
  moveIndex.value = i
  // 重置上次选的目标
  targetJid.value = ''
  // 拉目标下拉数据
  await loadOtherJournals()
  // 没有其它期刊就没必要开弹窗
  if (!otherJournals.value.length) {
    ElMessage.warning('没有其他期刊可供选择')
    return
  }
  // 打开移动弹窗
  moveVisible.value = true
}

// openCopy：点海报「复制」——可多选目标期刊
async function openCopy(i) {
  // 记下要复制的是第几张
  copyIndex.value = i
  // 重置上次选的目标
  targetJids.value = []
  // 拉目标下拉数据
  await loadOtherJournals()
  // 同上
  if (!otherJournals.value.length) {
    ElMessage.warning('没有其他期刊可供选择')
    return
  }
  // 打开复制弹窗
  copyVisible.value = true
}

// confirmMove：先静默保存一次保证服务端下标与页面一致，再调 posterMove
async function confirmMove() {
  // 必须选目标期刊
  if (!targetJid.value) {
    ElMessage.warning('请选择目标期刊')
    return
  }
  // 按钮 loading，防重复点
  moving.value = true
  try {
    // posterMove 按 idx 定位，所以必须先把页面顺序落库，否则可能移错海报
    const ok = await saveSilent()
    // 保存失败就中止移动
    if (!ok) {
      ElMessage.error('保存失败，未执行移动')
      return
    }
    // 后端接口：jid=源期刊、idx=海报下标、target_jid=目标期刊
    await request.post('/admin/journal/posterMove', { jid: form.id, idx: moveIndex.value, target_jid: targetJid.value })
    // 成功提示
    ElMessage.success('移动成功')
    // 本地同步删除，标题里的期刊数立即减少
    form.address.splice(moveIndex.value, 1)
    // 关闭弹窗
    moveVisible.value = false
  } catch (e) {
    // 拦截器已提示
  } finally {
    // 释放按钮
    moving.value = false
  }
}

// confirmCopy：同移动，但目标可以多个，后端一次只接一个目标所以循环调用
async function confirmCopy() {
  // 至少选一个目标
  if (!targetJids.value.length) {
    ElMessage.warning('请至少选择一个目标期刊')
    return
  }
  // 按钮 loading
  copying.value = true
  try {
    // 同样先落库，保证 idx 有效
    const ok = await saveSilent()
    // 保存失败就中止
    if (!ok) {
      ElMessage.error('保存失败，未执行复制')
      return
    }
    // 逐个目标复制
    for (const tid of targetJids.value) {
      // posterCopy 不改变源期刊，所以循环里 idx 始终不变
      await request.post('/admin/journal/posterCopy', { jid: form.id, idx: copyIndex.value, target_jid: tid })
    }
    // 成功提示
    ElMessage.success(`已成功复制到 ${targetJids.value.length} 个期刊`)
    // 关闭弹窗
    copyVisible.value = false
  } catch (e) {
    // 拦截器已提示
  } finally {
    // 释放按钮
    copying.value = false
  }
}

// ---------- 海报浮窗预览（可拖动，对齐旧站） ----------
// previewVisible / previewItem：浮窗开关与当前看图
const previewVisible = ref(false)
const previewItem = ref({ img: '', txt: '' })
// previewLeft / previewTop：浮窗坐标（fixed 定位）
const previewLeft = ref(100)
const previewTop = ref(100)
// dragging：是否正在拖动浮窗
const dragging = ref(false)
// dragOffset：鼠标相对浮窗左上角的偏移，避免拖动时跳一下
const dragOffset = { x: 0, y: 0 }

// openPreview：点海报图片打开浮窗，并居中显示
function openPreview(p) {
  // 记录当前看的是哪张
  previewItem.value = p
  // 打开浮窗
  previewVisible.value = true
  // 等 DOM 渲染完再量宽高，否则 offsetWidth 是 0
  nextTick(() => {
    // 取浮窗元素
    const el = document.querySelector('.preview')
    // 拿到元素才算得出居中坐标
    if (el) {
      // 水平居中
      previewLeft.value = (window.innerWidth - el.offsetWidth) / 2
      // 垂直居中
      previewTop.value = (window.innerHeight - el.offsetHeight) / 2
    }
  })
}

// startDrag：按住标题栏开始拖，记录鼠标相对浮窗的偏移
function startDrag(e) {
  // 标记进入拖动
  dragging.value = true
  // 拿浮窗当前位置
  const el = document.querySelector('.preview')
  // 元素还没渲染就退出
  if (!el) return
  // 一次性取元素相对视口的位置
  const rect = el.getBoundingClientRect()
  // 鼠标 x 减去左边 = 抓取点水平偏移
  dragOffset.x = e.clientX - rect.left
  // 鼠标 y 减去上边 = 抓取点垂直偏移
  dragOffset.y = e.clientY - rect.top
  // 挂到 document 上，鼠标移出浮窗也能继续拖
  document.addEventListener('mousemove', onDrag)
  // 松手时解绑
  document.addEventListener('mouseup', stopDrag)
}

// onDrag：拖动中更新坐标，并限制在视口内
function onDrag(e) {
  // 没在拖就忽略
  if (!dragging.value) return
  // 先把坐标算出来
  previewLeft.value = e.clientX - dragOffset.x
  // 垂直方向同理
  previewTop.value = e.clientY - dragOffset.y
  // 取浮窗尺寸做边界约束
  const el = document.querySelector('.preview')
  // 元素不在就跳过约束
  if (!el) return
  // 不允许拖出左边界
  if (previewLeft.value < 0) previewLeft.value = 0
  // 不允许拖出上边界
  if (previewTop.value < 0) previewTop.value = 0
  // 不允许拖出右边界
  if (previewLeft.value + el.offsetWidth > window.innerWidth) previewLeft.value = window.innerWidth - el.offsetWidth
  // 不允许拖出下边界
  if (previewTop.value + el.offsetHeight > window.innerHeight) previewTop.value = window.innerHeight - el.offsetHeight
}

// stopDrag：松手时解绑全局监听，避免越拖越卡
function stopDrag() {
  // 退出拖动状态
  dragging.value = false
  // 解绑移动监听
  document.removeEventListener('mousemove', onDrag)
  // 解绑松手监听
  document.removeEventListener('mouseup', stopDrag)
}

// ---------- 提交 ----------
// buildUsp：把 {name, address:[{img,txt}]} 展开成 PHP 能识别的 address[0][img]=... 形式
function buildUsp(obj) {
  // 用 URLSearchParams 保证 axios 不把它当普通对象再转一次
  const usp = new URLSearchParams()
  // append：递归展开对象/数组，prefix 是当前层的键前缀
  const append = (o, prefix) => {
    // 逐个键值对处理
    for (const [k, v] of Object.entries(o)) {
      // 拼出这一层完整的键名
      const key = prefix ? `${prefix}[${k}]` : k
      // 数组：每个元素单独一项
      if (Array.isArray(v)) {
        // 遍历下标，PHP 端按下标还原海报顺序
        v.forEach((item, idx) => {
          // 对象元素继续递归成 key[idx][子键]
          if (item && typeof item === 'object') append(item, `${key}[${idx}]`)
          // 标量直接写 key[idx]=值
          else usp.append(`${key}[${idx}]`, item == null ? '' : item)
        })
      } else if (v && typeof v === 'object') {
        // 普通对象继续往下展开
        append(v, key)
      } else {
        // 标量：null/undefined 统一成空串，别拼出 "null"
        usp.append(key, v == null ? '' : v)
      }
    }
  }
  // 从根层开始展开
  append(obj, '')
  // 返回表单体，直接交给 axios
  return usp
}

// buildPayload：整理接口字段（描述在库里叫 desc1，入参叫 desc）
function buildPayload() {
  // 只取接口需要的字段，避免把内部状态带上
  return {
    name: form.name,
    cate_id: form.cate_id || [],
    desc: form.desc,
    pic: form.pic,
    ord: form.ord,
    is_recommend: form.is_recommend,
    status: form.status,
    seo_title: form.seo_title,
    seo_desc: form.seo_desc,
    seo_keywords: form.seo_keywords,
    address: form.address
  }
}

// saveSilent：静默保存，给移动/复制用；成功返回 true
async function saveSilent() {
  // 新增还没 id，服务端没有可定位的海报，直接失败
  if (!isEdit.value) return false
  try {
    // 编辑必须带 id
    const data = buildPayload()
    // 补上 id，后端按 id 更新
    data.id = form.id
    // 直接提交，成功即 true
    await request.post('/admin/journal/edit', buildUsp(data))
    // 保存成功
    return true
  } catch (e) {
    // 失败交给调用方提示
    return false
  }
}

// save：点「确定」——校验后按新增/编辑提交，成功后回列表页
async function save() {
  // 校验失败直接返回，不提交
  try {
    await formRef.value?.validate()
  } catch (e) {
    return
  }
  // 保存中，防重复提交
  saving.value = true
  try {
    // 组装字段
    const data = buildPayload()
    // 编辑补 id
    if (isEdit.value) data.id = form.id
    // 提交到对应接口
    await request.post(isEdit.value ? '/admin/journal/edit' : '/admin/journal/add', buildUsp(data))
    // 成功提示
    ElMessage.success(isEdit.value ? '编辑成功' : '添加成功')
    // 旧站是关掉当前标签页，这里用回列表页达到同样效果
    router.push('/journal/index')
  } catch (e) {
    // 拦截器已提示
  } finally {
    // 释放按钮
    saving.value = false
  }
}

// 路由 query.id 变化时重新加载，避免同一个页面里切换期刊后仍是旧数据
watch(() => route.query.id, () => { load() })

// 组件卸载时确保全局拖动监听被清掉
onUnmounted(stopDrag)

// 进入页面就加载
onMounted(load)
</script>

<style scoped>
.card-header { font-size: 16px; font-weight: 600; }
.tip { margin-left: 12px; color: #909399; font-size: 12.5px; }

.cover-box { position: relative; width: 280px; height: 380px; border: 1px solid #dcdfe6; border-radius: 4px; overflow: hidden; }
.cover-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover-update { position: absolute; left: 0; right: 0; bottom: 0; height: 32px; line-height: 32px;
  text-align: center; color: #fff; background: rgba(0, 0, 0, .5); cursor: pointer; }
.cover-del { position: absolute; right: 6px; top: 6px; color: #fff; background: rgba(0, 0, 0, .5);
  border-radius: 50%; padding: 4px; cursor: pointer; }

.add-tile { width: 280px; height: 380px; border: 1px dashed #dcdfe6; border-radius: 4px;
  display: flex; align-items: center; justify-content: center; color: #909399; font-size: 30px; cursor: pointer; }
.add-tile:hover { border-color: #409eff; color: #409eff; }

.poster-wrap { display: flex; flex-wrap: wrap; gap: 16px; }
.poster { position: relative; width: 280px; }
.poster > img { width: 280px; height: 380px; object-fit: cover; border: 1px solid #dcdfe6;
  border-radius: 4px; display: block; cursor: zoom-in; }
.poster-del { position: absolute; right: 6px; top: 6px; color: #fff; background: rgba(0, 0, 0, .5);
  border-radius: 50%; padding: 4px; cursor: pointer; }
.poster :deep(.el-input) { margin-top: 8px; }
.poster-ops { margin-top: 8px; display: flex; gap: 6px; }

.preview { position: fixed; z-index: 3000; background: #fff; border-radius: 4px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, .25); overflow: hidden; }
.preview-head { display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 8px 12px; background: #f5f7fa; cursor: move; user-select: none; font-size: 13px; }
.preview-close { cursor: pointer; font-size: 18px; line-height: 1; }
.preview img { display: block; max-width: 80vw; max-height: 78vh; }
</style>

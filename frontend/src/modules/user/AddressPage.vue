<script setup>
// 收货地址管理：列表 / 新增 / 编辑 / 删除 / 设默认
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IconMapPin,
  IconPlus,
  IconPencil,
  IconTrash,
  IconCheck,
  IconX,
} from '@tabler/icons-vue'
import { addressApi } from '../../api/shop'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const list = ref([])
const loading = ref(true)
const error = ref('')

// 省市区
const areaTree = ref([])
const provinces = computed(() => areaTree.value || [])
const cities = computed(() => currentProvince.value?.children || [])
const counties = computed(() => currentCity.value?.children || [])
const currentProvince = ref(null)
const currentCity = ref(null)
const currentCounty = ref(null)

// 表单
const editing = ref(false)
const form = ref(blankForm())
const saving = ref(false)

function blankForm() {
  return {
    id: 0,
    real_name: '',
    phone: '',
    province: '',
    city: '',
    county: '',
    detail: '',
    is_default: 2,
  }
}

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  const path = router.currentRoute.value.fullPath
  router.push(`/login?redirect=${encodeURIComponent(path)}`)
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    list.value = (await addressApi.list()) || []
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/address')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

async function loadArea() {
  try {
    areaTree.value = (await addressApi.area()) || []
  } catch {
    areaTree.value = []
  }
}

function openAdd() {
  if (!ensureLogin()) return
  form.value = blankForm()
  currentProvince.value = null
  currentCity.value = null
  currentCounty.value = null
  editing.value = true
}

function openEdit(item) {
  if (!ensureLogin()) return
  form.value = {
    id: item.id,
    real_name: item.real_name || '',
    phone: item.phone || '',
    province: item.province || '',
    city: item.city || '',
    county: item.county || '',
    detail: item.detail || '',
    is_default: item.is_default || 2,
  }
  // 回填省市区选中项
  currentProvince.value = provinces.value.find((p) => p.name === item.province) || null
  currentCity.value = cities.value.find((c) => c.name === item.city) || null
  currentCounty.value = counties.value.find((c) => c.name === item.county) || null
  editing.value = true
}

function pickProvince(p) {
  currentProvince.value = p
  currentCity.value = null
  currentCounty.value = null
  form.value.province = p.name
  form.value.city = ''
  form.value.county = ''
}

function pickCity(c) {
  currentCity.value = c
  currentCounty.value = null
  form.value.city = c.name
  form.value.county = ''
}

function pickCounty(c) {
  currentCounty.value = c
  form.value.county = c.name
}

async function submit() {
  const f = form.value
  if (!f.real_name.trim()) return (error.value = '请填写收件人')
  if (!/^1[3-9]\d{9}$/.test(f.phone)) return (error.value = '请填写正确的手机号')
  if (!f.province || !f.city) return (error.value = '请选择所在地区')
  if (!f.detail.trim()) return (error.value = '请填写详细地址')

  error.value = ''
  saving.value = true
  try {
    const payload = {
      real_name: f.real_name,
      phone: f.phone,
      province: f.province,
      city: f.city,
      county: f.county || '',
      detail: f.detail,
      is_default: f.is_default,
    }
    if (f.id) {
      await addressApi.edit({ id: f.id, ...payload })
    } else {
      await addressApi.add(payload)
    }
    editing.value = false
    await load()
  } catch (e) {
    error.value = e.message
  }
  saving.value = false
}

async function remove(item) {
  if (!confirm(`确定删除「${item.real_name}」的收货地址吗？`)) return
  try {
    await addressApi.remove(item.id)
    await load()
  } catch (e) {
    alert(e.message)
  }
}

async function setDefault(item) {
  try {
    await addressApi.setDefault(item.id)
    await load()
  } catch (e) {
    alert(e.message)
  }
}

useReveal()
onMounted(() => {
  if (!ensureLogin()) return
  load()
  loadArea()
})
</script>

<template>
  <div>
    <PageHeader
      title="收货地址"
      desc="管理您的收货地址，下单时可快速选择"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '收货地址' }]"
    />

    <div class="container-px py-12">
      <!-- 顶部操作 -->
      <div class="mb-6 flex items-center justify-between">
        <p class="text-sm text-ink-soft">
          共 <b class="text-ink">{{ list.length }}</b> 个收货地址
        </p>
        <button
          class="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500"
          @click="openAdd"
        >
          <IconPlus :size="16" /> 新增地址
        </button>
      </div>

      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <!-- 加载 -->
      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <!-- 空态 -->
      <div
        v-else-if="!editing && !list.length"
        class="rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
      >
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconMapPin :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">还没有收货地址</p>
        <button
          class="mt-6 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
          @click="openAdd"
        >
          添加第一个地址
        </button>
      </div>

      <!-- 列表 -->
      <div v-else-if="!editing" class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="a in list"
          :key="a.id"
          class="reveal relative rounded-2xl bg-white p-6 shadow-card ring-1 transition-all hover:ring-brand-200"
          :class="a.is_default == 1 ? 'ring-2 ring-brand-400' : 'ring-line'"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-display text-base font-bold text-ink">{{ a.real_name }}</span>
                <span class="text-sm text-ink-soft">{{ a.phone }}</span>
              </div>
              <p class="mt-2 text-sm leading-relaxed text-ink-soft">
                {{ a.province }} {{ a.city }} {{ a.county }} {{ a.detail }}
              </p>
            </div>
            <span
              v-if="a.is_default == 1"
              class="shrink-0 rounded-lg bg-brand-600/10 px-2 py-1 text-xs font-semibold text-brand-600"
            >
              默认
            </span>
          </div>

          <div class="mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm">
            <button
              v-if="a.is_default != 1"
              class="inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-brand-600"
              @click="setDefault(a)"
            >
              <IconCheck :size="15" /> 设为默认
            </button>
            <button
              class="inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-brand-600"
              @click="openEdit(a)"
            >
              <IconPencil :size="15" /> 编辑
            </button>
            <button
              class="inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-danger"
              @click="remove(a)"
            >
              <IconTrash :size="15" /> 删除
            </button>
          </div>
        </div>
      </div>

      <!-- 表单 -->
      <div v-else class="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
        <h3 class="flex items-center justify-between font-bold text-ink">
          {{ form.id ? '编辑地址' : '新增地址' }}
          <button class="text-ink-faint transition-colors hover:text-ink" @click="editing = false">
            <IconX :size="20" />
          </button>
        </h3>

        <div class="mt-6 space-y-5">
          <div class="grid gap-5 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">收件人</span>
              <input
                v-model="form.real_name"
                placeholder="请输入收件人姓名"
                class="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
              />
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">手机号</span>
              <input
                v-model="form.phone"
                maxlength="11"
                placeholder="请输入手机号"
                class="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
              />
            </label>
          </div>

          <div>
            <span class="mb-1.5 block text-sm text-ink-soft">所在地区</span>
            <div class="grid gap-3 sm:grid-cols-3">
              <select
                class="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                :value="currentProvince?.id || ''"
                @change="pickProvince(provinces.find((p) => p.id == $event.target.value))"
              >
                <option value="">请选择省</option>
                <option v-for="p in provinces" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
              <select
                class="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                :value="currentCity?.id || ''"
                :disabled="!currentProvince"
                @change="pickCity(cities.find((c) => c.id == $event.target.value))"
              >
                <option value="">请选择市</option>
                <option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
              <select
                class="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                :value="currentCounty?.id || ''"
                :disabled="!currentCity"
                @change="pickCounty(counties.find((c) => c.id == $event.target.value))"
              >
                <option value="">请选择区</option>
                <option v-for="c in counties" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
          </div>

          <label class="block">
            <span class="mb-1.5 block text-sm text-ink-soft">详细地址</span>
            <textarea
              v-model="form.detail"
              rows="3"
              placeholder="街道、门牌号等"
              class="w-full resize-none rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
            />
          </label>

          <label class="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
            <input
              v-model="form.is_default"
              type="checkbox"
              true-value="1"
              false-value="2"
              class="h-4 w-4 rounded border-line accent-brand-600"
            />
            设为默认收货地址
          </label>

          <div class="flex gap-3 pt-2">
            <button
              class="flex-1 rounded-xl border border-line py-3 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
              @click="editing = false"
            >
              取消
            </button>
            <button
              class="flex-1 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50"
              :disabled="saving"
              @click="submit"
            >
              {{ saving ? '保存中…' : '保存地址' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

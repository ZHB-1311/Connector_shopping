<template>
  <el-drawer
    v-model="visible"
    title="编辑商户"
    size="800px"
    destroy-on-close
    :close-on-click-modal="false"
    @closed="emit('closed')"
  >
    <el-form ref="formRef" :model="form" label-width="100px" class="edit-form">
      <div class="section-title">商户基础信息</div>
      <el-row :gutter="12">
        <el-col :span="24">
          <el-form-item label="公司名称">
            <el-input v-model="form.name" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="公司名称二">
            <el-input v-model="form.name1" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="公司地址">
            <el-input v-model="form.address" type="textarea" :rows="3" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="公司网址">
            <el-input v-model="form.web" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="简码">
            <el-input v-model="form.code" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人">
            <el-input v-model="form.contacts" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机">
            <el-input v-model="form.phone" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人二">
            <el-input v-model="form.contacts1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机二">
            <el-input v-model="form.phone1" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="电话">
            <el-input v-model="form.tel" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="传真">
            <el-input v-model="form.fax" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="QQ">
            <el-input v-model="form.qq" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="邮箱">
            <el-input v-model="form.email" />
          </el-form-item>
        </el-col>
      </el-row>

      <div class="section-title">商户列表管理</div>
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="商户类型">
            <el-select v-model="form.type_id" placeholder="选择商户类型" clearable style="width: 100%">
              <el-option v-for="t in typeList" :key="t.id" :label="t.name" :value="t.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经营类型">
            <el-select v-model="form.apply_type" placeholder="请选择" clearable style="width: 100%">
              <el-option label="个人" :value="1" />
              <el-option label="商家" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否显示">
            <el-select v-model="form.open" placeholder="请选择" clearable style="width: 100%">
              <el-option label="显示" :value="0" />
              <el-option label="不显示" :value="1" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="控制属性">
            <el-select v-model="form.is_con" placeholder="请选择" clearable style="width: 100%">
              <el-option label="半控制" :value="0" />
              <el-option label="完全控制" :value="1" />
              <el-option label="不控制" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否真实">
            <el-select v-model="form.is_xn" placeholder="请选择" clearable style="width: 100%">
              <el-option label="真实" :value="0" />
              <el-option label="虚拟" :value="1" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否推荐">
            <el-select v-model="form.isT" placeholder="请选择" clearable style="width: 100%">
              <el-option label="推荐" :value="1" />
              <el-option label="不推荐" :value="0" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结算费率(%)">
            <el-input v-model="form.rate" type="number" />
          </el-form-item>
        </el-col>
      </el-row>

      <div class="section-title">商户账号</div>
      <el-row :gutter="12">
        <el-col :span="24">
          <el-form-item label="账号">
            <el-input v-model="form.account_name" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="密码">
            <el-input v-model="form.password" placeholder="输入则为修改" show-password />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="状态">
            <el-radio-group v-model="form.status">
              <el-radio :label="1">正常</el-radio>
              <el-radio :label="2">禁用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

defineProps({
  typeList: { type: Array, default: () => [] },
  cateList: { type: Array, default: () => [] }
})
const emit = defineEmits(['success', 'closed'])

const visible = ref(false)
const loading = ref(false)
const formRef = ref()

const form = reactive({
  id: 0, name: '', name1: '', type_id: '', code: '', apply_type: '', status: '',
  contacts: '', contacts1: '', phone: '', phone1: '', tel: '', fax: '', qq: '', email: '',
  account_name: '', password: '', rate: '', address: '', isT: '', is_xn: '', open: '', web: '', is_con: ''
})

function open(row) {
  Object.assign(form, {
    id: row.id ?? 0,
    name: row.name ?? '', name1: row.name1 ?? '', type_id: row.type_id ?? '', code: row.code ?? '',
    apply_type: row.apply_type ?? '', status: row.status ?? '', contacts: row.contacts ?? '',
    contacts1: row.contacts1 ?? '', phone: row.phone ?? '', phone1: row.phone1 ?? '', tel: row.tel ?? '',
    fax: row.fax ?? '', qq: row.qq ?? '', email: row.email ?? '', account_name: row.account_name ?? '',
    password: '', rate: row.rate ?? '', address: row.address ?? '', isT: row.isT ?? '',
    is_xn: row.is_xn ?? '', open: row.open ?? '', web: row.web ?? '', is_con: row.is_con ?? ''
  })
  visible.value = true
}

async function submit() {
  loading.value = true
  try {
    const res = await request.post('/admin/seller/edit', { ...form })
    ElMessage.success(res?.msg || '保存成功')
    visible.value = false
    emit('success')
  } catch (e) { /* 拦截器已提示 */ } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.section-title {
  margin: 4px 0 14px;
  padding-left: 10px;
  border-left: 3px solid var(--el-color-primary);
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
}
.section-title:not(:first-child) {
  margin-top: 18px;
}
.edit-form :deep(.el-form-item) {
  margin-bottom: 14px;
}
</style>

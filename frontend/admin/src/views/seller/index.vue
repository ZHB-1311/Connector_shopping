<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商户列表</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增商户</el-button>
        <el-input v-model="keyword" placeholder="商户名/联系电话" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="shop_logo" label="Logo" width="80">
        <template #default="{ row }">
          <el-avatar v-if="row.shop_logo" :src="row.shop_logo" :size="32" />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="商户名" min-width="180" show-overflow-tooltip />
      <el-table-column prop="contacts" label="联系人" width="120" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="type_id" label="类型" width="120">
        <template #default="{ row }">{{ typeName(row.type_id) }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="score" label="评分" width="90" />
      <el-table-column prop="create_time" label="创建时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商户'" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="商户名" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="商户类型" prop="type_id">
          <el-select v-model="form.type_id" style="width:100%" filterable clearable>
            <el-option v-for="t in types" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contacts"><el-input v-model="form.contacts" /></el-form-item>
        <el-form-item label="联系电话" prop="phone"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="店铺Logo" prop="shop_logo"><el-input v-model="form.shop_logo" placeholder="图片URL" /></el-form-item>
        <el-form-item label="网址" prop="web"><el-input v-model="form.web" /></el-form-item>
        <el-form-item label="地址" prop="address"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="简介" prop="desc"><el-input v-model="form.desc" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="银行" prop="bank_name"><el-input v-model="form.bank_name" /></el-form-item>
        <el-form-item label="银行卡号" prop="bank_no"><el-input v-model="form.bank_no" /></el-form-item>
        <el-form-item label="开户行" prop="bank_sub_name"><el-input v-model="form.bank_sub_name" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="正常" :value="1" />
            <el-option label="待审核" :value="2" />
            <el-option label="冻结" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'

const fields = [
  { key: 'name', label: '商户名', type: 'text', required: true },
  { key: 'type_id', label: '商户类型', type: 'number', required: true, default: 0 },
  { key: 'contacts', label: '联系人', type: 'text', required: true, default: '' },
  { key: 'phone', label: '联系电话', type: 'text', required: true, default: '' },
  { key: 'shop_logo', label: '店铺Logo', type: 'text', required: true, default: '' },
  { key: 'web', label: '网址', type: 'text', required: true, default: '' },
  { key: 'address', label: '地址', type: 'text', required: true, default: '' },
  { key: 'desc', label: '简介', type: 'text', required: true, default: '' },
  { key: 'bank_name', label: '银行', type: 'text', required: true, default: '' },
  { key: 'bank_no', label: '银行卡号', type: 'text', required: true, default: '' },
  { key: 'bank_sub_name', label: '开户行', type: 'text', required: true, default: '' },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/seller/index',
  addUrl: '/admin/seller/add',
  editUrl: '/admin/seller/edit',
  delUrl: '/admin/seller/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const types = ref([])
function typeName(id) {
  const t = types.value.find((x) => x.id === id)
  return t ? t.name : (id || '-')
}
function viewDetail(row) { openForm(row) }

function statusLabel(s) {
  return ({ 1: '正常', 2: '待审核', 3: '冻结' })[s] || s
}
function statusTag(s) {
  return s === 1 ? 'success' : (s === 2 ? 'warning' : 'info')
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/sellerType/index', { params: { page: 1, limit: 200 } })
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    types.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>

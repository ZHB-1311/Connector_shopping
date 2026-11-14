<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">会员卡管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="卡名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="卡名" min-width="160" show-overflow-tooltip />
      <el-table-column prop="price" label="价格" width="100">
        <template #default="{ row }">¥{{ row.price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="valid_day" label="有效天数" width="100" />
      <el-table-column prop="discount" label="折扣" width="90">
        <template #default="{ row }">{{ row.discount === 100 ? '无' : row.discount }}</template>
      </el-table-column>
      <el-table-column prop="free_postage" label="包邮" width="80">
        <template #default="{ row }">{{ row.free_postage === 1 ? '包邮' : '不包邮' }}</template>
      </el-table-column>
      <el-table-column prop="integral" label="积分倍数" width="90" />
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 会员卡'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="卡名" prop="title"><el-input v-model="form.title" placeholder="如:季度会员" /></el-form-item>
        <el-form-item label="价格" prop="price"><el-input-number v-model="form.price" :controls="false" :precision="2" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="有效天数" prop="valid_day"><el-input-number v-model="form.valid_day" :controls="false" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="折扣" prop="discount">
          <el-input-number v-model="form.discount" :controls="false" :precision="2" :step="1" :min="1" :max="100" style="width:100%" />
          <div class="hint">100 = 不打折;95 = 95折(下单按此比例减价)</div>
        </el-form-item>
        <el-form-item label="包邮" prop="free_postage">
          <el-select v-model="form.free_postage" style="width:100%">
            <el-option label="不包邮" :value="2" />
            <el-option label="包邮" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="积分倍数" prop="integral"><el-input-number v-model="form.integral" :controls="false" :precision="2" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="2" />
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
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'

// fields:与后端 VipCardValidate 字段一一对应(title/valid_day/price/free_postage/discount/integral/status)
const fields = [
  { key: 'title', label: '卡名', type: 'text', required: true },
  { key: 'price', label: '价格', type: 'number', required: true, default: 0 },
  { key: 'valid_day', label: '有效天数', type: 'number', required: true, default: 90 },
  { key: 'free_postage', label: '包邮', type: 'select', required: true, default: 2 },
  { key: 'discount', label: '折扣', type: 'number', required: true, default: 100 },
  { key: 'integral', label: '积分倍数', type: 'number', required: true, default: 1 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/vip/admin.index/index',
  addUrl: '/addons/vip/admin.index/add',
  editUrl: '/addons/vip/admin.index/edit',
  delUrl: '/addons/vip/admin.index/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.hint { color: #909399; font-size: 12px; line-height: 1.5; margin-top: 4px; }
</style>

<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">文章管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="img" label="封面" width="80">
      <template #default="{ row }">
        <el-image v-if="row.img" :src="row.img" style="width:48px;height:32px" fit="cover" :preview-src-list="[row.img]" preview-teleported />
      </template>
    </el-table-column>
    <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
    <el-table-column prop="cate_id" label="分类" width="140">
      <template #default="{ row }">{{ cateName(row.cate_id) }}</template>
    </el-table-column>
    <el-table-column prop="views" label="浏览" width="90" />
    <el-table-column prop="pos" label="推荐位" width="100">
      <template #default="{ row }">
        <el-tag v-if="row.pos" type="warning">推荐</el-tag>
        <span v-else style="color:#909399">-</span>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 文章'"
    width="760px" :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const cates = ref([])

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'cate_id', label: '分类', type: 'select', required: true, default: 0,
    options: () => cates.value.map((c) => ({ label: c.name, value: c.id })) },
  { key: 'img', label: '封面图', type: 'text', required: true, default: '', placeholder: '图片URL' },
  { key: 'desc', label: '描述', type: 'textarea', required: true, default: '', rows: 2 },
  { key: 'content', label: '内容', type: 'textarea', required: true, default: '', rows: 8, placeholder: '支持HTML' },
  { key: 'tag', label: '标签', type: 'text', required: true, default: '', placeholder: '多个用逗号分隔' },
  { key: 'seo_title', label: 'SEO标题', type: 'text', required: true, default: '' },
  { key: 'seo_desc', label: 'SEO描述', type: 'text', required: true, default: '' },
  { key: 'seo_keywords', label: 'SEO关键词', type: 'text', required: true, default: '' },
  { key: 'pos', label: '推荐位', type: 'select', required: true, default: 0,
    options: [{ label: '普通', value: 0 }, { label: '推荐', value: 1 }] },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '上架', value: 1 }, { label: '下架', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/article/index',
  addUrl: '/admin/article/add',
  editUrl: '/admin/article/edit',
  delUrl: '/admin/article/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})

function cateName(id) {
  const c = cates.value.find((x) => x.id === id)
  return c ? c.name : (id || '-')
}
onMounted(async () => {
  // useCrudPage 已自动调用 load()，这里只补充拉取分类
  try {
    const res = await request.get('/admin/articleCate/index', { params: { page: 1, limit: 200 } })
    cates.value = pickList(res)
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>

<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">供应信息</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
      <el-table-column prop="price" label="价格" width="110">
        <template #default="{ row }">¥{{ row.price }} / {{ row.unit }}</template>
      </el-table-column>
      <el-table-column prop="num" label="数量" width="100" />
      <el-table-column prop="chandi" label="产地" width="120" show-overflow-tooltip />
      <el-table-column prop="brand" label="品牌" width="120" show-overflow-tooltip />
      <el-table-column prop="province" label="地区" width="120">
        <template #default="{ row }">{{ [row.province, row.city, row.county].filter(Boolean).join(' / ') }}</template>
      </el-table-column>
      <el-table-column prop="name" label="联系人" width="100" />
      <el-table-column prop="tel" label="电话" width="130" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="up_time" label="发布时间" width="170" />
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
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 供应信息'" width="780px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="副标题" prop="btitle"><el-input v-model="form.btitle" /></el-form-item>
        <el-form-item label="描述" prop="miaoshu"><el-input v-model="form.miaoshu" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input v-model="form.price" style="width:200px">
            <template #append>
              <el-input v-model="form.unit" style="width:80px" placeholder="单位" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="数量" prop="num"><el-input-number v-model="form.num" :min="0" /></el-form-item>
        <el-form-item label="产地" prop="chandi"><el-input v-model="form.chandi" /></el-form-item>
        <el-form-item label="品牌" prop="brand"><el-input v-model="form.brand" /></el-form-item>
        <el-form-item label="型号" prop="sku"><el-input v-model="form.sku" /></el-form-item>
        <el-form-item label="图号" prop="dhh"><el-input v-model="form.dhh" /></el-form-item>
        <el-form-item label="货号" prop="hh"><el-input v-model="form.hh" /></el-form-item>
        <el-form-item label="图片" prop="pics"><el-input v-model="form.pics" type="textarea" :rows="2" placeholder="图片URL，逗号分隔" /></el-form-item>
        <el-form-item label="视频" prop="video_src"><el-input v-model="form.video_src" /></el-form-item>
        <el-form-item label="详细内容" prop="content"><el-input v-model="form.content" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="省" prop="province"><el-input v-model="form.province" /></el-form-item>
        <el-form-item label="市" prop="city"><el-input v-model="form.city" /></el-form-item>
        <el-form-item label="区/县" prop="county"><el-input v-model="form.county" /></el-form-item>
        <el-form-item label="地址" prop="address"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="是否含发票" prop="fapiao">
          <el-select v-model="form.fapiao" style="width:100%">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-select v-model="form.sex" style="width:100%">
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="电话" prop="tel"><el-input v-model="form.tel" /></el-form-item>
        <el-form-item label="QQ" prop="qq"><el-input v-model="form.qq" /></el-form-item>
        <el-form-item label="微信" prop="wechat"><el-input v-model="form.wechat" /></el-form-item>
        <el-form-item label="排序" prop="ord"><el-input-number v-model="form.ord" :min="0" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="2" />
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

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'btitle', label: '副标题', type: 'text', required: true, default: '' },
  { key: 'miaoshu', label: '描述', type: 'text', required: true, default: '' },
  { key: 'price', label: '价格', type: 'text', required: true, default: '0' },
  { key: 'num', label: '数量', type: 'number', required: true, default: 0 },
  { key: 'unit', label: '单位', type: 'text', required: true, default: '个' },
  { key: 'chandi', label: '产地', type: 'text', required: true, default: '' },
  { key: 'brand', label: '品牌', type: 'text', required: true, default: '' },
  { key: 'sku', label: '型号', type: 'text', required: true, default: '' },
  { key: 'dhh', label: '图号', type: 'text', required: true, default: '' },
  { key: 'hh', label: '货号', type: 'text', required: true, default: '' },
  { key: 'pics', label: '图片', type: 'text', required: true, default: '' },
  { key: 'video_src', label: '视频', type: 'text', required: true, default: '' },
  { key: 'content', label: '详细内容', type: 'text', required: true, default: '' },
  { key: 'province', label: '省', type: 'text', required: true, default: '' },
  { key: 'city', label: '市', type: 'text', required: true, default: '' },
  { key: 'county', label: '区/县', type: 'text', required: true, default: '' },
  { key: 'address', label: '地址', type: 'text', required: true, default: '' },
  { key: 'fapiao', label: '是否含发票', type: 'number', required: true, default: 0 },
  { key: 'name', label: '联系人', type: 'text', required: true, default: '' },
  { key: 'sex', label: '性别', type: 'number', required: true, default: 1 },
  { key: 'tel', label: '电话', type: 'text', required: true, default: '' },
  { key: 'qq', label: 'QQ', type: 'text', required: true, default: '' },
  { key: 'wechat', label: '微信', type: 'text', required: true, default: '' },
  { key: 'ord', label: '排序', type: 'number', required: true, default: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/supply/index',
  addUrl: '/admin/supply/add',
  editUrl: '/admin/supply/edit',
  delUrl: '/admin/supply/del',
  delMethod: 'body', // 后端 input('post.id')
  searchKey: 'title',
  formFields: fields
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>

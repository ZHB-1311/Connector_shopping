<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">热销品牌管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="品牌名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>

    <!-- 表格：展示 sp_hot_brand 的可编辑字段；logo 有缩略图与预览，状态用标签区分显示/隐藏 -->
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="品牌名称" min-width="180" show-overflow-tooltip />
      <el-table-column prop="code" label="首字母" width="80" />
      <el-table-column label="Logo" width="80">
        <template #default="{ row }">
          <el-image v-if="row.logo" :src="row.logo" style="width:48px;height:28px" fit="contain"
            :preview-src-list="[row.logo]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="link" label="外链" min-width="180" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '显示' : '隐藏' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="update_time" label="更新时间" width="170" />
      <el-table-column label="操作" width="130" fixed="right">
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

    <!-- 弹窗：新增/编辑共用一套表单；首字母只允许 1 个字符，logo 用地址输入并实时预览 -->
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 热销品牌'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="品牌名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="首字母" prop="code">
          <el-input v-model="form.code" maxlength="1" placeholder="A-Z，其它填 #" style="width:120px" />
        </el-form-item>
        <el-form-item label="公司简介" prop="summary">
          <el-input v-model="form.summary" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="品牌链接" prop="link"><el-input v-model="form.link" placeholder="https://" /></el-form-item>
        <el-form-item label="Logo" prop="logo">
          <!-- 运营上传图片：ImageUploader 输出 URL 数组，这里桥接回单字符串存进 logo 字段 -->
          <ImageUploader :model-value="form.logo ? [form.logo] : []" :limit="1" :multiple="false"
            @update:model-value="(v) => form.logo = v[0] || ''" />
        </el-form-item>
        <el-form-item label="排序" prop="sort"><el-input-number v-model="form.sort" style="width:100%" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="显示" :value="1" />
            <el-option label="隐藏" :value="2" />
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
// 引入三个图标，分别用于新增、查询、刷新按钮
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
// 复用通用 CRUD composable，列表/分页/弹窗/保存/删除的状态与方法都由它提供
import { useCrudPage } from '@/composables/useCrudPage'
// ImageUploader：通用图片上传组件，内部走 /admin/attachment/upload，用数组接口桥接 logo 字符串字段
import ImageUploader from '@/components/ImageUploader.vue'

// fields：弹窗要提交的字段清单，key 必须与后端白名单列名严格一致
const fields = [
  // 品牌名必填，前台 A-Z 列表直接展示它
  { key: 'name', label: '品牌名称', type: 'text', required: true },
  // 首字母 A-Z 单字符，数字/中文填 # 会归到前台最后一组
  { key: 'code', label: '首字母', type: 'text', required: true, default: '#' },
  // 公司简介只在详情页使用，允许留空
  { key: 'summary', label: '公司简介', type: 'textarea' },
  // 外链是前台品牌名的点击目标
  { key: 'link', label: '品牌链接', type: 'text' },
  // logo 留空的品牌不会进入热门推荐的回退列表
  { key: 'logo', label: 'Logo 地址', type: 'text' },
  // 排序值越大越靠前，回退推荐按它取前 90 条
  { key: 'sort', label: '排序', type: 'number', default: 0 },
  // 状态 1 显示 2 隐藏，隐藏后前台列表不再出现
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

// 从 composable 取出页面需要的状态与方法；四个接口路径对应新建的 HotBrand 控制器
// delMethod=query 表示删除走 GET ?id=，searchKey=name 对应后端读取的 post.name
const {
  // 表格行数据
  list,
  // 表格加载态
  loading,
  // 总条数，供分页组件显示
  total,
  // 当前页码
  page,
  // 每页条数
  pageSize,
  // 顶部搜索框双向绑定的关键字
  keyword,
  // 弹窗开关
  dialogVisible,
  // 是否编辑态，决定弹窗标题和提交接口
  editing,
  // 保存按钮的加载态
  saving,
  // 弹窗表单数据对象
  form,
  // el-form 实例，保存前调用 validate
  formRef,
  // 由 fields.required 自动生成的校验规则
  formRules,
  // 重新拉取当前页
  load,
  // 回到第一页并拉取
  reload,
  // 打开弹窗：传行数据为编辑，不传为新增
  openForm,
  // 提交表单，内部自动选择新增或编辑接口
  save,
  // 删除一行，内部先弹确认框
  remove
} = useCrudPage({
  // 列表接口：POST，body 带 page/limit/name
  listUrl: '/admin/hotBrand/index',
  // 新增接口：POST
  addUrl: '/admin/hotBrand/add',
  // 编辑接口：POST
  editUrl: '/admin/hotBrand/edit',
  // 删除接口：GET ?id=
  delUrl: '/admin/hotBrand/del',
  // 删除方式：查询参数传 id
  delMethod: 'query',
  // 搜索关键字的字段名
  searchKey: 'name',
  // 提交字段清单
  formFields: fields
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>

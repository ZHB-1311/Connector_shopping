<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">入驻申请</span>
      <el-tag v-if="prePass > 0" type="warning" effect="dark">待审核 {{ prePass }}</el-tag>
      <div class="ops">
        <el-select v-model="status" placeholder="全部状态" clearable style="width:140px" @change="reload">
          <el-option label="待审核" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已拒绝" :value="3" />
        </el-select>
        <el-input v-model="keyword" placeholder="商户名/电话" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="seller_name" label="申请商户名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="contacts" label="联系人" width="120" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="apply_type" label="申请类型" width="100">
        <template #default="{ row }">{{ row.apply_type === 1 ? '个人' : '企业' }}</template>
      </el-table-column>
      <el-table-column label="经营类目" width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.cate?.name || row.cate_id }}</template>
      </el-table-column>
      <el-table-column prop="business_pic" label="营业执照" width="100">
        <template #default="{ row }">
          <el-image v-if="row.business_pic" :src="row.business_pic" style="width:40px;height:40px" fit="cover" :preview-src-list="[row.business_pic]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="applyStatusTag(row.status)">{{ applyStatusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="申请时间" width="170" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button v-if="row.status === 1 || row.status === 4" link type="success" @click="openAudit(row)">审核</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <!-- 审核弹窗 -->
    <el-dialog v-model="auditVisible" title="审核入驻申请" width="560px" destroy-on-close>
      <el-alert v-if="current" :title="`申请商户：${current.seller_name}（${current.contacts} / ${current.phone}）`"
        type="info" :closable="false" style="margin-bottom:14px" />
      <el-form label-width="96px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.status">
            <el-radio :value="2">通过（生成商户）</el-radio>
            <el-radio :value="3">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="auditForm.status === 2">
          <el-form-item label="商户账号" required>
            <el-input v-model="auditForm.account" placeholder="供应商后台登录账号" />
          </el-form-item>
          <el-form-item label="商户密码" required>
            <el-input v-model="auditForm.password" placeholder="供应商后台登录密码" show-password />
          </el-form-item>
          <el-form-item v-if="Number(current?.is_ensure) === 1" label="打款凭据">
            <el-input v-model="auditForm.payment_pic" placeholder="该商户需缴纳保证金，请填写打款凭据图片地址" />
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="拒绝理由" required>
            <el-input v-model="auditForm.remark" type="textarea" :rows="3" placeholder="请填写拒绝理由" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitAudit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="入驻申请详情" width="640px" destroy-on-close>
      <el-descriptions v-if="current" :column="2" border>
        <el-descriptions-item label="ID">{{ current.id }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ current.create_time }}</el-descriptions-item>
        <el-descriptions-item label="商户名">{{ current.seller_name }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ current.contacts }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ current.phone }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ current.apply_type === 1 ? '个人' : '企业' }}</el-descriptions-item>
        <el-descriptions-item label="经营类目">{{ current.cate?.name || current.cate_id }}</el-descriptions-item>
        <el-descriptions-item label="供应商类型">{{ current.type?.name || current.type_id }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ applyStatusLabel(current.status) }}</el-descriptions-item>
        <el-descriptions-item label="初始账号">{{ current.init_account }}</el-descriptions-item>
        <el-descriptions-item label="身份证正面" :span="2">
          <el-image v-if="current.id_card_front" :src="current.id_card_front" style="width:120px;height:80px" fit="cover" :preview-src-list="[current.id_card_front]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="身份证背面" :span="2">
          <el-image v-if="current.id_card_back" :src="current.id_card_back" style="width:120px;height:80px" fit="cover" :preview-src-list="[current.id_card_back]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="营业执照" :span="2">
          <el-image v-if="current.business_pic" :src="current.business_pic" style="width:160px;height:100px" fit="cover" :preview-src-list="[current.business_pic]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="付款凭证" :span="2">
          <el-image v-if="current.payment_pic" :src="current.payment_pic" style="width:160px;height:100px" fit="cover" :preview-src-list="[current.payment_pic]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ current.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const status = ref('')
const prePass = ref(0)

const detailVisible = ref(false)
const current = ref(null)

const auditVisible = ref(false)
const saving = ref(false)
const auditForm = reactive({ status: 2, account: '', password: '', payment_pic: '', remark: '' })

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.name = keyword.value
    if (status.value !== '' && status.value != null) body.status = status.value
    const res = await request.post('/admin/seller/apply', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
    prePass.value = Number(res?.prePass || 0)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

function viewDetail(row) {
  current.value = row
  detailVisible.value = true
}

function openAudit(row) {
  current.value = row
  auditForm.status = 2
  auditForm.account = row.init_account || ''
  auditForm.password = ''
  auditForm.payment_pic = ''
  auditForm.remark = ''
  auditVisible.value = true
}

async function submitAudit() {
  if (!current.value) return
  if (auditForm.status === 2) {
    if (!auditForm.account.trim()) { ElMessage.warning('请填写商户账号'); return }
    if (!auditForm.password.trim()) { ElMessage.warning('请填写商户密码'); return }
    if (Number(current.value.is_ensure) === 1 && !auditForm.payment_pic.trim()) { ElMessage.warning('该商户需缴纳保证金，请填写打款凭据'); return }
  } else {
    if (!auditForm.remark.trim()) { ElMessage.warning('请填写拒绝理由'); return }
  }
  saving.value = true
  try {
    const payload = { id: current.value.id, status: auditForm.status, remark: auditForm.remark, makeSeller: auditForm.status === 2 ? 1 : 0 }
    if (auditForm.status === 2) {
      payload.account = auditForm.account
      payload.password = auditForm.password
      payload.payment_pic = auditForm.payment_pic
    }
    await request.post('/admin/seller/pass', payload)
    ElMessage.success(auditForm.status === 2 ? '已通过并生成商户' : '已拒绝')
    auditVisible.value = false
    load()
  } catch (e) { /* 拦截器已提示 */ } finally { saving.value = false }
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该申请？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/seller/delApply', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

function applyStatusLabel(s) {
  return ({ 1: '待审核', 2: '已通过', 3: '已拒绝', 4: '待打款' })[s] || s
}
function applyStatusTag(s) {
  return s === 1 ? 'warning' : (s === 2 ? 'success' : (s === 4 ? 'warning' : 'info'))
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>

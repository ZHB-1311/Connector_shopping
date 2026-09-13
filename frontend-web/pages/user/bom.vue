<template>
  <div class="quotation-container" id="quotation-list" style="width: 958px; margin: 0 auto; float: right">
    <div class="quotation-header">
      <h2><i class="layui-icon layui-icon-form"></i> 我的BOM</h2>
    </div>
    <div class="quotation-list layui-card bom-user">
      <div class="layui-card-body">
        <table class="layui-table" lay-size="sm">
          <thead>
            <tr>
              <th width="10%">序号</th>
              <th width="20%">BOM名</th>
              <th width="30%">BOM编号</th>
              <th width="15%">创建时间</th>
              <th width="13%">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(b, i) in list" :key="b.id">
              <td>{{ i + 1 }}</td>
              <td :title="b.name || b.oname">{{ (b.name || b.oname || '').slice(0, 20) }}...</td>
              <td :title="b.bh">{{ (b.bh || '').slice(0, 45) }}...</td>
              <td>{{ b.create_time }}</td>
              <td>
                <NuxtLink :to="`/bom?bom=${b.bh}`" class="layui-btn-xs layui-btn-primary">
                  <i class="layui-icon layui-icon-edit"></i> 查看
                </NuxtLink>
                <a href="javascript:;" :data-id="b.bh" class="del" @click="del(b)">
                  <i class="layui-icon layui-icon-delete"></i> 删除
                </a>
              </td>
            </tr>
            <tr v-if="!list.length">
              <td colspan="5"><div class="no-res">暂无结果</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const list = ref<any[]>([])

async function load() {
  try {
    const d = await apiGet<any>('/api/webBom/myList')
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
async function del(b: any) {
  if (!confirm('确定删除该数据？')) return
  try {
    await apiGet('/api/webBom/myDel', { id: b.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
useHead({ title: '我的BOM - 电子元器件之家' })
await load()
</script>

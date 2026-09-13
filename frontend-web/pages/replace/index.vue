<template>
  <div class="replace">
    <div class="rep-ban">
      <div class="container rep">
        <span class="txt1">电子元器件短缺？如何快速寻找替代料</span>
        <span class="txt2"></span>
      </div>
    </div>
    <div class="container rep">
      <div class="rep-box">
        <div class="rep-form">
          <img alt="Image" :src="img('logo.png')">
          <span class="rep-name">替代型号</span>
          <form class="layui-form" @submit.prevent="search">
            <input v-model.trim="word" class="layui-input inp" name="word" placeholder="查找型号" type="text">
            <span class="ser" @click="search">查找</span>
          </form>
          <div id="list" class="rlist">
            <ul>
              <li v-for="g in list" :key="g.id">
                <NuxtLink :to="`/goods/${g.id}`" target="_blank">{{ g.sku }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('replace')
const img = (n: string) => `/statics/home/default/image/${n}`

const word = ref('')
const list = ref<any[]>([])

async function search() {
  if (!word.value) {
    if (import.meta.client) alert('不能为空！')
    return
  }
  try {
    const d = await apiPost<any>('/api/webReplace/find', { word: word.value })
    list.value = d?.list || []
  } catch (e: any) {
    list.value = []
    if (import.meta.client) alert(e?.message || '暂未找到该型号替代料')
  }
}

useHead({ title: '替代型号 - 电子元器件之家' })
</script>

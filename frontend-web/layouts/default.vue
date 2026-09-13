<template>
  <div class="app">
    <header class="site-header">
      <div class="container head-row">
        <NuxtLink to="/" class="logo">电子元器件之家</NuxtLink>
        <form class="search" @submit.prevent="onSearch">
          <input v-model="kw" type="text" placeholder="搜索型号 / 料号 / 商品名" />
          <button class="btn btn-primary" type="submit">搜索</button>
        </form>
        <nav class="top-nav">
          <NuxtLink to="/cate/2">商品分类</NuxtLink>
        </nav>
      </div>
    </header>
    <main class="container">
      <slot />
    </main>
    <footer class="site-footer">
      <div class="container">© {{ new Date().getFullYear() }} 电子元器件之家 · Nuxt3 前台</div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const kw = ref('')
function onSearch() {
  router.push({ path: '/search', query: { keyword: kw.value.trim() } })
}
</script>

<style scoped>
.site-header { background: #fff; border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 10; }
.head-row { display: flex; align-items: center; gap: 24px; height: 64px; }
.logo { font-size: 20px; font-weight: 800; color: var(--primary); white-space: nowrap; }
.search { flex: 1; display: flex; max-width: 560px; }
.search input { flex: 1; height: 38px; padding: 0 12px; border: 1px solid var(--border); border-right: none; border-radius: var(--radius) 0 0 var(--radius); outline: none; }
.search input:focus { border-color: var(--primary); }
.search .btn { border-radius: 0 var(--radius) var(--radius) 0; height: 38px; }
.top-nav { display: flex; gap: 18px; color: var(--text-2); }
main { padding-top: 16px; padding-bottom: 40px; min-height: 60vh; }
.site-footer { border-top: 1px solid var(--border); background: #fff; padding: 24px 0; color: var(--text-3); text-align: center; }
</style>

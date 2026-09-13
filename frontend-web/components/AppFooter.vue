<template>
  <footer class="site-footer">
    <div class="container">
      <div class="foot-cols">
        <div class="col">
          <h4>购物指南</h4>
          <NuxtLink to="/article">帮助中心</NuxtLink>
          <NuxtLink to="/article/help">售后政策</NuxtLink>
          <NuxtLink to="/bom">BOM配单</NuxtLink>
        </div>
        <div class="col">
          <h4>商家服务</h4>
          <NuxtLink to="/user/apply">商家入驻</NuxtLink>
          <NuxtLink to="/supply">供货中心</NuxtLink>
          <NuxtLink to="/purchase">求购中心</NuxtLink>
        </div>
        <div class="col">
          <h4>关于我们</h4>
          <NuxtLink to="/page/about">公司简介</NuxtLink>
          <NuxtLink to="/page/contact">联系我们</NuxtLink>
          <NuxtLink to="/journal">行业期刊</NuxtLink>
        </div>
        <div class="col contact">
          <h4>客服热线</h4>
          <p class="phone">400-000-0000</p>
          <p class="muted">周一至周五 9:00-18:00</p>
        </div>
      </div>
      <div class="copyright">© {{ year }} 电子元器件之家 · 版权所有</div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<style scoped>
.site-footer { background: #fff; border-top: 1px solid var(--border); margin-top: 40px; padding: 34px 0 20px; }
.foot-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.col { display: flex; flex-direction: column; gap: 10px; color: var(--text-2); font-size: 13px; }
.col h4 { margin: 0 0 4px; color: var(--text); font-size: 15px; }
.phone { color: var(--primary); font-size: 22px; font-weight: 700; margin: 0; }
.copyright { margin-top: 26px; padding-top: 16px; border-top: 1px solid var(--border); text-align: center; color: var(--text-3); font-size: 12px; }
@media (max-width: 768px) { .foot-cols { grid-template-columns: repeat(2, 1fr); } }
</style>

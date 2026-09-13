<template>
  <div class="site">
    <AppHeader :variant="headerVariant" />
    <main class="site-main"><slot /></main>
    <AppFooter />
    <GoTop />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const headerVariant = computed<'index' | 'user'>(() => (route.path.startsWith('/user') ? 'user' : 'index'))
</script>

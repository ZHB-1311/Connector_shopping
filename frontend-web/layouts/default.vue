<template>
  <div class="app">
    <AppHeader />
    <main class="container">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
main { padding-top: 16px; padding-bottom: 40px; min-height: 60vh; }
</style>

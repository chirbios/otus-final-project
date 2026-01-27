<script setup lang="ts">

</script>

<template>
  <nav>
    <RouterLink to="/projects">Мои сайты</RouterLink>
    <RouterLink to="/profile">Александр(Профиль)</RouterLink>
		<RouterLink to="/auth">Выйти(Войти)</RouterLink>
  </nav>
  <main>
    <RouterView />
  </main>
</template>

<style scoped>

</style>

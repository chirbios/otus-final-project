<template>
  <div class="divider-wrapper">
    <hr class="divider" />
    <span class="divider-label">Разделитель</span>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  block: {
    id: number
    content: string
  }
}>()
// props пока не используются, но оставляем для совместимости интерфейса
</script>

<style scoped>
.divider-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0;
}

.divider {
  flex: 1;
  border: none;
  border-top: 1px dashed #dcdfe6;
}

.divider-label {
  font-size: 12px;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
</style>


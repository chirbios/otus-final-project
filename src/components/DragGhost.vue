<template>
  <div 
    v-if="visible"
    class="drag-ghost"
    :style="ghostStyle"
  >
    {{ content }}
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  visible: boolean
  x: number
  y: number
  content: string
  width?: number
}>()

const ghostStyle = computed(() => ({
  left: `${props.x}px`,
  top: `${props.y}px`,
  width: props.width ? `${props.width}px` : '200px',
  transform: 'translate(-50%, -50%)'
}))
</script>

<style scoped>
.drag-ghost {
  position: fixed;
  background: white;
  border: 1px solid #409eff;
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  z-index: 9999;
  pointer-events: none;
  opacity: 0.9;
  font-size: 14px;
  color: #333;
  max-width: 300px;
  word-break: break-word;
}
</style>
<template>
  <div 
    class="drag-drop-container"
    @dragover.prevent="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <slot :dragging="isDragging" :drop-target="dropTargetId"></slot>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  blockId?: number
}>()

const emit = defineEmits<{
  'drag-over': [targetId: number | undefined]
  'drag-leave': []
  'drop': [sourceId: number, targetId: number | undefined]
}>()

const isDragging = ref(false)
const dropTargetId = ref<number | undefined>(props.blockId)

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
  emit('drag-over', dropTargetId.value)
}

const handleDragLeave = () => {
  isDragging.value = false
  emit('drag-leave')
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  
  const sourceId = event.dataTransfer?.getData('text/plain')
  if (sourceId && !isNaN(parseInt(sourceId))) {
    emit('drop', parseInt(sourceId), dropTargetId.value)
  }
}

// Методы для ручного управления
const setDropTarget = (id: number) => {
  dropTargetId.value = id
}

defineExpose({ setDropTarget })
</script>

<style scoped>
.drag-drop-container {
  position: relative;
  transition: all 0.2s ease;
}

.drag-drop-container.drag-over {
  background-color: rgba(64, 158, 255, 0.1);
  border: 2px dashed #409eff;
  border-radius: 8px;
}
</style>
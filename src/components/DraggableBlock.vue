<template>
  <div
    class="draggable-block"
    :class="{ 'is-dragging': isDragging, 'drag-over': isDragOver }"
    draggable="true"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @dragover.prevent="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <!-- Верхняя зона для вставки перед блоком -->
    <div 
      v-if="showDropZones"
      class="drop-zone drop-zone-top"
      @dragover.prevent="handleZoneDragOver('top')"
      @dragleave="handleZoneDragLeave"
      @drop="handleZoneDrop('top')"
      :class="{ 'drag-active': activeZone === 'top' }"
    ></div>

    <!-- Контент блока -->
    <div class="block-content" @click="handleClick">
      <slot></slot>
    </div>

    <!-- Нижняя зона для вставки после блока -->
    <div 
      v-if="showDropZones"
      class="drop-zone drop-zone-bottom"
      @dragover.prevent="handleZoneDragOver('bottom')"
      @dragleave="handleZoneDragLeave"
      @drop="handleZoneDrop('bottom')"
      :class="{ 'drag-active': activeZone === 'bottom' }"
    ></div>

    <!-- Ручка для перетаскивания -->
    <div class="drag-handle" @mousedown="startDrag">
      ⋮⋮
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePageStore } from '../composables/usePageStore'

const props = defineProps<{
  blockId: number
  blockIndex: number
}>()

const emit = defineEmits<{
  'drag-start': [blockId: number]
  'drag-end': []
  'move': [fromIndex: number, toIndex: number]
}>()

const { state, setDraggingState } = usePageStore()

const isDragging = ref(false)
const isDragOver = ref(false)
const activeZone = ref<'top' | 'bottom' | null>(null)
const dragStartTime = ref(0)

const showDropZones = computed(() => {
  return state.isDragging && state.dragSourceId !== props.blockId
})

const handleDragStart = (event: DragEvent) => {
  isDragging.value = true
  dragStartTime.value = Date.now()
  
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', props.blockId.toString())
    event.dataTransfer.effectAllowed = 'move'
    // Устанавливаем полупрозрачное изображение при перетаскивании
    event.dataTransfer.setDragImage(event.target as HTMLElement, 20, 20)
  }
  
  setDraggingState(true, props.blockId)
  emit('drag-start', props.blockId)
}

const handleDragEnd = () => {
  isDragging.value = false
  isDragOver.value = false
  activeZone.value = null
  
  // Если перетаскивание было коротким, это клик
  if (Date.now() - dragStartTime.value < 200) {
    handleClick()
  }
  
  setDraggingState(false)
  emit('drag-end')
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (state.dragSourceId !== props.blockId) {
    isDragOver.value = true
    event.dataTransfer!.dropEffect = 'move'
  }
}

const handleDragLeave = () => {
  isDragOver.value = false
  activeZone.value = null
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragOver.value = false
  
  const sourceId = event.dataTransfer?.getData('text/plain')
  if (sourceId && !isNaN(parseInt(sourceId))) {
    const sourceIndex = state.blocks.findIndex(b => b.id === parseInt(sourceId))
    emit('move', sourceIndex, props.blockIndex)
  }
}

// Обработка зон вставки
const handleZoneDragOver = (zone: 'top' | 'bottom') => {
  event?.preventDefault()
  activeZone.value = zone
}

const handleZoneDragLeave = () => {
  activeZone.value = null
}

const handleZoneDrop = (zone: 'top' | 'bottom') => {
  event?.preventDefault()
  activeZone.value = null
  
  const sourceId = state.dragSourceId
  if (sourceId && sourceId !== props.blockId) {
    const sourceIndex = state.blocks.findIndex(b => b.id === sourceId)
    const currentIndex = state.blocks.findIndex(b => b.id === props.blockId)
    
    // Проверяем, что оба блока существуют
    if (sourceIndex === -1 || currentIndex === -1) {
      console.error('Один из блоков не найден')
      return
    }
    
    let targetIndex = currentIndex
    
    // Корректируем индекс в зависимости от зоны
    if (zone === 'bottom') {
      targetIndex += 1
    }
    
    // Корректировка для случая, когда перемещаем вниз
    if (sourceIndex < targetIndex && zone === 'bottom') {
      targetIndex -= 1
    }
    
    // Корректировка для случая, когда перемещаем вверх
    if (sourceIndex > targetIndex && zone === 'top') {
      targetIndex += 1
    }
    
    emit('move', sourceIndex, targetIndex)
  }
}

const handleClick = () => {
  state.currentBlockId = props.blockId
}

// Альтернативный способ перетаскивания мышью
const startDrag = (event: MouseEvent) => {
  handleDragStart(event as unknown as DragEvent)
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const handleMouseMove = (event: MouseEvent) => {
  // Визуальная обратная связь при перетаскивании мышью
}

const handleMouseUp = () => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  handleDragEnd()
}
</script>

<style scoped>
.draggable-block {
  position: relative;
  margin: 8px 0;
  transition: all 0.2s ease;
  border-radius: 8px;
}

.draggable-block.is-dragging {
  opacity: 0.5;
  transform: scale(0.98);
}

.draggable-block.drag-over {
  background-color: rgba(64, 158, 255, 0.05);
}

.block-content {
  position: relative;
  z-index: 1;
}

.drop-zone {
  height: 12px;
  transition: all 0.2s;
  position: relative;
  z-index: 2;
}

.drop-zone-top {
  margin-bottom: 4px;
}

.drop-zone-bottom {
  margin-top: 4px;
}

.drop-zone.drag-active {
  height: 40px;
  background-color: rgba(64, 158, 255, 0.2);
  border: 2px dashed #409eff;
  border-radius: 4px;
}

.drag-handle {
  position: absolute;
  top: 8px;
  left: -30px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  color: #999;
  font-size: 18px;
  opacity: 0;
  transition: opacity 0.2s;
  user-select: none;
}

.draggable-block:hover .drag-handle {
  opacity: 1;
}

.drag-handle:active {
  cursor: grabbing;
}
</style>
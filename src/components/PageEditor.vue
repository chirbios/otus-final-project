<template>
  <div class="editor-container">
    <!-- Верхняя панель управления -->
    <header class="header-controls">
      <div class="project-info">
        <h2>WYSIWYG Редактор</h2>
        <div v-if="state.lastSaved" class="save-status">
          📅 Последнее сохранение: {{ formatTime(state.lastSaved) }}
        </div>
        <div v-else class="save-status">
          💡 Начните редактирование
        </div>
      </div>
      
      <div class="control-buttons">
        <el-button 
          type="success" 
          @click="saveToLocalStorage"
          :loading="state.isLoading"
          :disabled="state.blocks.length === 0"
        >
          💾 Сохранить
        </el-button>
        
        <el-button 
          type="primary" 
          @click="loadFromLocalStorage"
        >
          📂 Загрузить
        </el-button>
        
        <el-button 
          type="warning" 
          @click="showPreview"
          :disabled="state.blocks.length === 0"
        >
          👁️ Превью
        </el-button>
        
        <el-button 
          type="info" 
          @click="downloadHTML"
          :disabled="state.blocks.length === 0"
        >
          📄 Экспорт HTML
        </el-button>
        
        <el-button 
          type="danger" 
          @click="clearLocalStorage"
        >
          🗑️ Очистить
        </el-button>
      </div>
    </header>

    <div class="workspace">
      <!-- Левая панель: компоненты для добавления -->
      <aside class="components-panel">
        <h3>📦 Компоненты</h3>
        <div class="components-list">
          <div 
            v-for="component in componentTypes" 
            :key="component.type"
            class="component-item"
            draggable="true"
            @dragstart="handleComponentDragStart($event, component.type)"
            @click="addBlock(component.type as any)"
          >
            <div class="component-icon" :class="component.type">
              {{ component.icon }}
            </div>
            <span>{{ component.label }}</span>
          </div>
        </div>
        
        <div class="stats-panel">
          <div class="stat">
            <span class="stat-label">Блоков:</span>
            <span class="stat-value">{{ state.blocks.length }}</span>
          </div>
        </div>
      </aside>

      <!-- Основная рабочая область -->
      <main 
        class="blocks-area"
        ref="blocksAreaRef"
        @dragover.prevent="handleAreaDragOver"
        @dragleave="handleAreaDragLeave"
        @drop="handleAreaDrop"
        :class="{ 'drag-over': isAreaDragOver }"
      >
        <div v-if="state.blocks.length === 0" class="empty-state">
          <div class="empty-icon">📝</div>
          <h3>Пустая страница</h3>
          <p>Перетащите компоненты сюда или кликните на них в панели слева</p>
          <div class="empty-hint">
            Совет: попробуйте добавить "Заголовок" для начала
          </div>
        </div>

        <!-- Drag-and-drop контейнер для блоков -->
        <Draggable
          v-model="state.blocks"
          item-key="id"
          handle=".drag-handle"
          ghost-class="drag-ghost"
          chosen-class="drag-chosen"
          animation="200"
          @start="onDragStart"
          @end="onDragEnd"
          class="draggable-container"
        >
          <template #item="{ element, index }">
            <div 
              class="block-wrapper"
              :class="{ 
                'selected': state.currentBlockId === element.id,
                'is-dragging': state.isDragging
              }"
              @click="selectBlock(element.id)"
            >
              <!-- Ручка для перетаскивания -->
              <div class="drag-handle" title="Перетащить">
                ⋮⋮
              </div>

              <!-- Компонент блока -->
              <component
                :is="getComponent(element.type)"
                :block="element"
                @update:content="updateBlockContent(element.id, $event)"
                @update:props="updateBlockProps(element.id, $event)"
              />

              <!-- Кнопки управления блоком -->
              <div class="block-actions" v-if="state.currentBlockId === element.id">
                <button 
                  class="action-btn delete-btn"
                  @click.stop="removeBlock(element.id)"
                  title="Удалить"
                >
                  🗑️
                </button>
                <button 
                  class="action-btn move-up-btn"
                  @click.stop="moveBlockUp(index)"
                  :disabled="index === 0"
                  title="Поднять выше"
                >
                  ↑
                </button>
                <button 
                  class="action-btn move-down-btn"
                  @click.stop="moveBlockDown(index)"
                  :disabled="index === state.blocks.length - 1"
                  title="Опустить ниже"
                >
                  ↓
                </button>
              </div>
            </div>
          </template>
        </Draggable>

        <!-- Зона для перетаскивания в конец -->
        <div 
          v-if="isAreaDragOver && state.blocks.length > 0"
          class="drop-zone-end"
          :class="{ 'drag-active': isEndZoneActive }"
        >
          <div class="drop-hint">
            Отпустите здесь, чтобы добавить в конец
          </div>
        </div>
      </main>

      <!-- Правая панель: свойства выбранного блока -->
      <aside class="properties-panel" v-if="state.currentBlockId">
        <h3>⚙️ Свойства</h3>
        <div class="properties-content">
          <div v-if="selectedBlock">
            <div class="property-group">
              <label class="property-label">Тип блока</label>
              <div class="property-value type-badge" :class="selectedBlock.type">
                {{ getBlockTypeLabel(selectedBlock.type) }}
              </div>
            </div>

            <div class="property-group">
              <label class="property-label">ID</label>
              <div class="property-value">
                <code>{{ selectedBlock.id }}</code>
              </div>
            </div>

            <!-- Специфичные свойства в зависимости от типа -->
            <div v-if="selectedBlock.type === 'image'" class="property-group">
              <label class="property-label">URL изображения</label>
              <el-input
                v-model="imageUrl"
                placeholder="Введите URL изображения"
                @change="updateImageUrl"
              />
              <div class="property-hint">
                Поддерживаются прямые ссылки на изображения
              </div>
            </div>

            <div class="property-group">
              <label class="property-label">Порядок</label>
              <div class="property-value">
                #{{ selectedBlock.order + 1 }} из {{ state.blocks.length }}
              </div>
            </div>

            <div class="property-actions">
              <el-button 
                type="danger" 
                size="small" 
                @click="removeBlock(selectedBlock.id)"
              >
                Удалить этот блок
              </el-button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Модальное окно превью -->
    <PreviewModal 
      ref="previewModalRef" 
      :html="exportedHTML" 
    />

    <!-- Drag-ghost для визуальной обратной связи -->
    <div 
      v-if="isDraggingComponent"
      class="drag-ghost-visual"
      :style="ghostStyle"
    >
      {{ draggedComponentLabel }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { usePageStore } from '../composables/usePageStore'
import Draggable from 'vuedraggable'
import { ElButton, ElInput } from 'element-plus'
import PreviewModal from './PreviewModal.vue'
import WidgetText from './widgets/WidgetText.vue'
import WidgetHeading from './widgets/WidgetHeading.vue'
import WidgetImage from './widgets/WidgetImage.vue'
import WidgetQuote from './widgets/WidgetQuote.vue'
import WidgetDivider from './widgets/WidgetDivider.vue'
import WidgetVideo from './widgets/WidgetVideo.vue'
import WidgetLink from './widgets/WidgetLink.vue'
import WidgetList from './widgets/WidgetList.vue'
import WidgetGrid from './widgets/WidgetGrid.vue'
import WidgetTable from './widgets/WidgetTable.vue'
import WidgetAccordion from './widgets/WidgetAccordion.vue'
import WidgetCard from './widgets/WidgetCard.vue'

// Хранилище
const { 
  state, 
  addBlock, 
  removeBlock, 
  updateBlockContent,
  updateBlockProps,
  saveToLocalStorage,
  loadFromLocalStorage,
  clearLocalStorage,
  exportToHTML,
  downloadHTML,
  moveBlock,
  setDraggingState
} = usePageStore()

// Рефы
const blocksAreaRef = ref<HTMLElement>()
const previewModalRef = ref()

// Состояние для drag-and-drop
const isAreaDragOver = ref(false)
const isEndZoneActive = ref(false)
const isDraggingComponent = ref(false)
const draggedComponentLabel = ref('')
const ghostPosition = ref({ x: 0, y: 0 })

// Данные для выбранного блока
const selectedBlock = computed(() => {
  return state.blocks.find(b => b.id === state.currentBlockId)
})

const imageUrl = computed({
  get: () => selectedBlock.value?.props?.src || '',
  set: (value) => {
    if (selectedBlock.value) {
      updateBlockProps(selectedBlock.value.id, { src: value })
    }
  }
})

// Типы компонентов для панели
interface ComponentTypeItem {
  type: string
  label: string
  icon: string
}

const componentTypes: ComponentTypeItem[] = [
  { type: 'heading', label: 'Заголовок', icon: 'H' },
  { type: 'text', label: 'Текст', icon: 'T' },
  { type: 'image', label: 'Изображение', icon: '🖼️' },
  { type: 'video', label: 'Видео', icon: '🎬' },
  { type: 'quote', label: 'Цитата', icon: '❝' },
  { type: 'link', label: 'Ссылка', icon: '🔗' },
  { type: 'list', label: 'Список', icon: '📋' },
  { type: 'grid', label: 'Сетка', icon: '⊞' },
  { type: 'table', label: 'Таблица', icon: '📊' },
  { type: 'accordion', label: 'Аккордеон', icon: '📑' },
  { type: 'card', label: 'Карточка', icon: '🃏' },
  { type: 'divider', label: 'Разделитель', icon: '―' },
]

// HTML для экспорта
const exportedHTML = computed(() => exportToHTML())

// ===== ФУНКЦИИ =====

// Выбор блока
const selectBlock = (id: number) => {
  state.currentBlockId = id
}

// Получение компонента по типу
const getComponent = (type: string) => {
  const components: Record<string, any> = {
    'text': WidgetText,
    'heading': WidgetHeading,
    'image': WidgetImage,
    'video': WidgetVideo,
    'quote': WidgetQuote,
    'link': WidgetLink,
    'list': WidgetList,
    'grid': WidgetGrid,
    'table': WidgetTable,
    'accordion': WidgetAccordion,
    'card': WidgetCard,
    'divider': WidgetDivider,
  }
  return components[type] || 'div'
}

// Получение читаемого названия типа
const getBlockTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    'text': 'Текст',
    'heading': 'Заголовок',
    'image': 'Изображение',
    'video': 'Видео',
    'quote': 'Цитата',
    'link': 'Ссылка',
    'list': 'Список',
    'grid': 'Сетка',
    'table': 'Таблица',
    'accordion': 'Аккордеон',
    'card': 'Карточка',
    'divider': 'Разделитель',
  }
  return labels[type] || type
}

// Форматирование времени
const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ===== DRAG-AND-DROP ФУНКЦИИ =====

// Перетаскивание компонентов из панели
const handleComponentDragStart = (event: DragEvent, type: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('component-type', type)
    event.dataTransfer.effectAllowed = 'copy'
    
    // Устанавливаем метку для визуального отображения
    const component = componentTypes.find(c => c.type === type)
    draggedComponentLabel.value = component?.label || type
    isDraggingComponent.value = true
    
    // Позиция для визуального призрака
    updateGhostPosition(event)
  }
}

// Обработка перетаскивания над рабочей областью
const handleAreaDragOver = (event: DragEvent) => {
  event.preventDefault()
  isAreaDragOver.value = true
  updateGhostPosition(event)
  
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

const handleAreaDragLeave = () => {
  isAreaDragOver.value = false
}

const handleAreaDrop = (event: DragEvent) => {
  event.preventDefault()
  isAreaDragOver.value = false
  isDraggingComponent.value = false
  
  const componentType = event.dataTransfer?.getData('component-type')
  if (componentType && ['text', 'heading', 'image', 'video', 'quote', 'link', 'list', 'grid', 'table', 'accordion', 'card', 'divider'].includes(componentType)) {
    addBlock(componentType as any)
  }
}

// Drag-and-drop с помощью vuedraggable
const onDragStart = () => {
  setDraggingState(true)
}

const onDragEnd = () => {
  setDraggingState(false)
}

// Перемещение блоков кнопками
const moveBlockUp = (index: number) => {
  if (index > 0) {
    moveBlock(index, index - 1)
  }
}

const moveBlockDown = (index: number) => {
  if (index < state.blocks.length - 1) {
    moveBlock(index, index + 1)
  }
}

// Обновление позиции визуального призрака
const updateGhostPosition = (event: MouseEvent | DragEvent) => {
  ghostPosition.value = {
    x: event.clientX,
    y: event.clientY
  }
}

// Стиль для визуального призрака
const ghostStyle = computed(() => ({
  left: `${ghostPosition.value.x + 20}px`,
  top: `${ghostPosition.value.y + 20}px`
}))

// ===== СВОЙСТВА ИЗОБРАЖЕНИЯ =====
const updateImageUrl = () => {
  if (selectedBlock.value) {
    updateBlockProps(selectedBlock.value.id, { src: imageUrl.value })
  }
}

// ===== ПРЕВЬЮ =====
const showPreview = () => {
  previewModalRef.value?.show()
}

// ===== ЖИЗНЕННЫЙ ЦИКЛ =====
onMounted(() => {
  // Автозагрузка при старте
  loadFromLocalStorage()
  
  // Следим за движением мыши для визуального призрака
  document.addEventListener('mousemove', (event) => {
    if (isDraggingComponent.value) {
      updateGhostPosition(event)
    }
  })
  
  document.addEventListener('dragend', () => {
    isDraggingComponent.value = false
  })
})

onUnmounted(() => {
  // Очистка
})
</script>

<style scoped>
.editor-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

/* Заголовок */
.header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.project-info h2 {
  margin: 0 0 4px 0;
  color: #333;
  font-size: 20px;
}

.save-status {
  font-size: 12px;
  color: #666;
}

.control-buttons {
  display: flex;
  gap: 10px;
}

/* Основная рабочая область */
.workspace {
  display: flex;
  flex: 1;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

/* Панель компонентов */
.components-panel {
  width: 220px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
}

.components-panel h3 {
  margin: 0 0 16px 0;
  color: #333;
  font-size: 16px;
}

.components-list {
  flex: 1;
}

.component-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  margin: 8px 0;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s;
  user-select: none;
}

.component-item:hover {
  background: #e9ecef;
  border-color: #dee2e6;
  transform: translateY(-1px);
}

.component-item:active {
  cursor: grabbing;
}

.component-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 6px;
  font-weight: bold;
  font-size: 14px;
  border: 1px solid #dee2e6;
}

.component-icon.heading {
  background: #e3f2fd;
  color: #1976d2;
}

.component-icon.text {
  background: #f3e5f5;
  color: #7b1fa2;
}

.component-icon.image {
  background: #e8f5e9;
  color: #388e3c;
}

.component-icon.video {
  background: #fff3e0;
  color: #f57c00;
}

.component-icon.quote {
  background: #fce4ec;
  color: #c2185b;
}

.component-icon.link {
  background: #e1f5fe;
  color: #0277bd;
}

.component-icon.list {
  background: #f1f8e9;
  color: #558b2f;
}

.component-icon.grid {
  background: #e8eaf6;
  color: #3949ab;
}

.component-icon.table {
  background: #fff8e1;
  color: #f57f17;
}

.component-icon.accordion {
  background: #f3e5f5;
  color: #7b1fa2;
}

.component-icon.card {
  background: #e0f2f1;
  color: #00695c;
}

.component-icon.divider {
  background: #fafafa;
  color: #757575;
}

/* Статистика */
.stats-panel {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
}

.stat {
  display: flex;
  justify-content: space-between;
  margin: 6px 0;
  font-size: 14px;
}

.stat-label {
  color: #666;
}

.stat-value {
  font-weight: 500;
  color: #333;
}

/* Область блоков */
.blocks-area {
  flex: 1;
  background: white;
  border-radius: 8px;
  padding: 24px;
  overflow-y: auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: all 0.2s;
  min-height: 400px;
}

.blocks-area.drag-over {
  border: 2px dashed #409eff;
  background: rgba(64, 158, 255, 0.02);
}

/* Пустое состояние */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  color: #333;
}

.empty-state p {
  margin: 0 0 16px 0;
  color: #666;
}

.empty-hint {
  font-size: 12px;
  color: #999;
  font-style: italic;
}

/* Обертка блока */
.block-wrapper {
  position: relative;
  margin: 16px 0;
  padding: 16px 16px 16px 40px;
  border: 1px solid transparent;
  border-radius: 8px;
  transition: all 0.2s;
}

.block-wrapper.selected {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.03);
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.1);
}

.block-wrapper:hover .drag-handle {
  opacity: 1;
}

/* Ручка для перетаскивания */
.drag-handle {
  position: absolute;
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  color: #999;
  font-size: 16px;
  opacity: 0;
  transition: opacity 0.2s;
  user-select: none;
  z-index: 1;
}

.drag-handle:hover {
  color: #409eff;
}

.drag-handle:active {
  cursor: grabbing;
}

/* Действия с блоком */
.block-actions {
  position: absolute;
  right: 8px;
  top: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
  z-index: 1;
}

.block-wrapper:hover .block-actions {
  opacity: 1;
}

.action-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  background: white;
  border: 1px solid #dcdfe6;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f5f7fa;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.delete-btn:hover {
  background: #fef0f0;
  border-color: #f56c6c;
  color: #f56c6c;
}

.move-up-btn:hover, .move-down-btn:hover {
  background: #f0f9ff;
  border-color: #409eff;
  color: #409eff;
}

/* Панель свойств */
.properties-panel {
  width: 280px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  overflow-y: auto;
}

.properties-panel h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 16px;
}

.property-group {
  margin-bottom: 20px;
}

.property-label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.property-value {
  font-size: 14px;
  color: #333;
}

.type-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.heading {
  background: #e3f2fd;
  color: #1976d2;
}

.type-badge.text {
  background: #f3e5f5;
  color: #7b1fa2;
}

.type-badge.image {
  background: #e8f5e9;
  color: #388e3c;
}

.type-badge.video {
  background: #fff3e0;
  color: #f57c00;
}

.type-badge.quote {
  background: #fce4ec;
  color: #c2185b;
}

.type-badge.link {
  background: #e1f5fe;
  color: #0277bd;
}

.type-badge.list {
  background: #f1f8e9;
  color: #558b2f;
}

.type-badge.grid {
  background: #e8eaf6;
  color: #3949ab;
}

.type-badge.table {
  background: #fff8e1;
  color: #f57f17;
}

.type-badge.accordion {
  background: #f3e5f5;
  color: #7b1fa2;
}

.type-badge.card {
  background: #e0f2f1;
  color: #00695c;
}

.type-badge.divider {
  background: #fafafa;
  color: #757575;
}

.property-hint {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  font-style: italic;
}

.property-actions {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
}

/* Зона для перетаскивания в конец */
.drop-zone-end {
  height: 80px;
  margin-top: 20px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.drop-zone-end.drag-active {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.05);
}

.drop-hint {
  color: #999;
  font-size: 14px;
}

/* Визуальный призрак при перетаскивании */
.drag-ghost-visual {
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  background: white;
  border: 1px solid #409eff;
  border-radius: 6px;
  padding: 8px 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  font-size: 13px;
  color: #333;
  transform: translate(-50%, -50%);
}

/* Анимации для vuedraggable */
.drag-ghost {
  opacity: 0.5;
  background: #f8f9fa;
}

.drag-chosen {
  opacity: 0.8;
  transform: rotate(2deg);
}

/* Адаптивность */
@media (max-width: 1200px) {
  .properties-panel {
    display: none;
  }
  
  .components-panel {
    width: 180px;
  }
}

@media (max-width: 768px) {
  .workspace {
    flex-direction: column;
  }
  
  .components-panel,
  .blocks-area {
    width: 100%;
  }
  
  .header-controls {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
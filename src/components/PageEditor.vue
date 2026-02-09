<template>
  <div class="editor-container">
    <!-- Панель инструментов -->
    <div class="toolbar">
      <button @click="addBlock('text')" class="toolbar-btn">
        <i class="icon-text">T</i> Текстовый блок
      </button>
      <button @click="addBlock('heading')" class="toolbar-btn">
        <i class="icon-heading">H</i> Заголовок
      </button>
      <div class="toolbar-info">
        Блоков: {{ state.blocks.length }}
      </div>
    </div>

    <!-- Область редактирования -->
    <div class="workspace">
      <!-- Боковая панель с компонентами -->
      <aside class="components-panel">
        <h3>Компоненты</h3>
        <div class="component-item" @click="addBlock('text')">
          <div class="component-icon">T</div>
          <span>Текст</span>
        </div>
        <div class="component-item" @click="addBlock('heading')">
          <div class="component-icon">H</div>
          <span>Заголовок</span>
        </div>
        <div class="component-item" @click="addBlock('image')">
          <div class="component-icon">🖼️</div>
          <span>Изображение</span>
        </div>
      </aside>

      <!-- Основная рабочая область -->
      <main class="blocks-area">
        <div v-if="state.blocks.length === 0" class="empty-state">
          <p>Добавьте первый блок нажатием кнопки выше</p>
        </div>

        <div 
          v-for="block in state.blocks" 
          :key="block.id" 
          class="block-wrapper"
          :class="{ 'selected': state.currentBlockId === block.id }"
          @click="selectBlock(block.id)"
        >
          <!-- Динамическое подключение компонентов -->
          <component
  					:is="getComponent(block.type)"
  					:block="block"
  					@update:content="updateBlockContent(block.id, $event)"
  					@update:props="updateBlockProps(block.id, $event)"
          />
          
          <!-- Кнопка удаления -->
          <button 
            v-if="state.currentBlockId === block.id"
            @click="removeBlock(block.id)" 
            class="block-remove-btn"
          >
            ×
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePageStore } from '../composables/usePageStore'
import WidgetText from './widgets/WidgetText.vue'
import WidgetHeading from './widgets/WidgetHeading.vue'
import WidgetImage from './widgets/WidgetImage.vue'

const { state, addBlock, removeBlock, updateBlockContent, updateBlockProps } = usePageStore()

const selectBlock = (id: number) => {
  state.currentBlockId = id
}

// const updateBlockProps = (id: number, props: Record<string, any>) => {
//   const block = state.blocks.find(b => b.id === id)
//   if (block) {
//     block.props = { ...block.props, ...props }
//   }
// }

const getComponent = (type: string) => {
  const components: Record<string, any> = {
    'text': WidgetText,
    'heading': WidgetHeading,
    'image': WidgetImage
  }
  return components[type] || 'div'
}
</script>

<style scoped>
/* Добавьте эти стили */
.workspace {
  display: flex;
  gap: 20px;
  min-height: 600px;
}
.components-panel {
  width: 200px;
  background: #fafafa;
  padding: 16px;
  border-radius: 8px;
}
.component-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  margin: 8px 0;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s;
}
.component-item:hover {
  border-color: #409eff;
  transform: translateY(-2px);
}
.component-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 4px;
  font-weight: bold;
}
.blocks-area {
  flex: 1;
  min-height: 400px;
  padding: 20px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}
.block-wrapper {
  position: relative;
  margin-bottom: 16px;
}
.block-wrapper.selected {
  outline: 2px solid #409eff;
  outline-offset: 4px;
  border-radius: 4px;
}
.block-remove-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: #f56c6c;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}
</style>
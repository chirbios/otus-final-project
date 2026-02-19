<template>
  <div class="grid-widget" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="grid-preview" @dblclick="startEditing">
      <div
        class="grid-display"
        :style="{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: gap,
        }"
      >
        <div
          v-for="(cell, index) in cells"
          :key="index"
          class="grid-cell"
        >
          {{ cell || 'Пусто' }}
        </div>
      </div>
    </div>

    <div v-else class="grid-edit-form">
      <div class="form-group">
        <label>Колонок:</label>
        <select v-model="localColumns" class="select-input">
          <option :value="2">2</option>
          <option :value="3">3</option>
          <option :value="4">4</option>
        </select>
      </div>
      <div class="form-group">
        <label>Отступ между ячейками (gap):</label>
        <select v-model="localGap" class="select-input">
          <option value="8px">8px</option>
          <option value="16px">16px</option>
          <option value="24px">24px</option>
        </select>
      </div>
      <div class="form-group">
        <label>Содержимое ячеек (каждая с новой строки):</label>
        <textarea
          v-model="localContent"
          rows="8"
          placeholder="Ячейка 1&#10;Ячейка 2&#10;Ячейка 3"
          class="textarea-input"
          ref="textareaRef"
        />
      </div>

      <div class="edit-actions">
        <button @click="saveChanges" class="save-btn">Сохранить</button>
        <button @click="cancelEditing" class="cancel-btn">Отмена</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'

const props = defineProps<{
  block: {
    id: number
    content: string
    props?: {
      columns?: number
      gap?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(!props.block.content || props.block.content.trim() === '')
const localContent = ref(props.block.content || '')
const localColumns = ref(props.block.props?.columns ?? 3)
const localGap = ref(props.block.props?.gap || '16px')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const columns = computed(() => Math.max(1, Number(localColumns.value) || 3))
const gap = computed(() => localGap.value || '16px')

const cells = computed(() => {
  return localContent.value
    .split('\n')
    .map(line => line.trim())
})

const startEditing = () => {
  isEditing.value = true
  localContent.value = props.block.content || ''
  localColumns.value = props.block.props?.columns ?? 3
  localGap.value = props.block.props?.gap || '16px'
  nextTick(() => {
    textareaRef.value?.focus()
  })
}

const saveChanges = () => {
  emit('update:content', localContent.value || '')
  emit('update:props', {
    columns: localColumns.value,
    gap: localGap.value,
  })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localContent.value = props.block.content || ''
  localColumns.value = props.block.props?.columns ?? 3
  localGap.value = props.block.props?.gap || '16px'
}
</script>

<style scoped>
.grid-widget {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.grid-widget.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.grid-preview {
  cursor: pointer;
}

.grid-display {
  min-height: 60px;
}

.grid-cell {
  padding: 16px;
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.5;
}

.grid-edit-form {
  padding: 12px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  color: #333;
  font-weight: 500;
}

.select-input,
.textarea-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
}

.select-input:focus,
.textarea-input:focus {
  border-color: #409eff;
  outline: none;
}

.textarea-input {
  resize: vertical;
  min-height: 140px;
}

.edit-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.save-btn,
.cancel-btn {
  padding: 6px 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.save-btn {
  background-color: #67c23a;
  color: white;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #606266;
}
</style>

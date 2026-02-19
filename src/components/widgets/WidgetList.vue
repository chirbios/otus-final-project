<template>
  <div class="list-block" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="list-preview" @dblclick="startEditing">
      <ul v-if="listType === 'ul'" class="list-display">
        <li v-for="(item, index) in listItems" :key="index">{{ item }}</li>
      </ul>
      <ol v-else class="list-display">
        <li v-for="(item, index) in listItems" :key="index">{{ item }}</li>
      </ol>
    </div>

    <div v-else class="list-edit-form">
      <div class="form-group">
        <label>Тип списка:</label>
        <select v-model="localListType" class="select-input">
          <option value="ul">Маркированный (ul)</option>
          <option value="ol">Нумерованный (ol)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Элементы списка (каждый с новой строки):</label>
        <textarea
          v-model="localContent"
          rows="6"
          placeholder="Элемент 1&#10;Элемент 2&#10;Элемент 3"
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
      listType?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(!props.block.content || props.block.content.trim() === '')
const localContent = ref(props.block.content || '')
const localListType = ref(props.block.props?.listType || 'ul')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const listType = computed(() => localListType.value || 'ul')

const listItems = computed(() => {
  return localContent.value
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0)
})

const startEditing = () => {
  isEditing.value = true
  localContent.value = props.block.content || ''
  localListType.value = props.block.props?.listType || 'ul'
  nextTick(() => {
    textareaRef.value?.focus()
  })
}

const saveChanges = () => {
  emit('update:content', localContent.value || '')
  emit('update:props', { listType: localListType.value })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localContent.value = props.block.content || ''
  localListType.value = props.block.props?.listType || 'ul'
}
</script>

<style scoped>
.list-block {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.list-block.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.list-preview {
  cursor: pointer;
}

.list-display {
  margin: 0;
  padding-left: 30px;
}

.list-display li {
  margin: 6px 0;
  line-height: 1.6;
}

.list-edit-form {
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
  min-height: 120px;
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

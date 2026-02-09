<template>
  <div class="text-block" :class="{ 'is-editing': isEditing }">
    <!-- Режим просмотра -->
    <div 
      v-if="!isEditing" 
      class="text-content ql-editor" 
      v-html="block.content"
      @dblclick="startEditing"
    ></div>
    
    <!-- Режим редактирования -->
    <QuillEditor
      v-else
      v-model:content="localContent"
      content-type="html"
      :toolbar="toolbarOptions"
      theme="snow"
      @blur="saveChanges"
      @keydown.ctrl.enter="saveChanges"
      ref="editorRef"
    />
    
    <div v-if="isEditing" class="edit-actions">
      <button @click="saveChanges" class="save-btn">Сохранить</button>
      <button @click="cancelEditing" class="cancel-btn">Отмена</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { QuillEditor } from '@vueup/vue-quill'

const props = defineProps<{
  block: {
    id: number
    content: string
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
}>()

// Локальные состояния
const isEditing = ref(false)
const localContent = ref(props.block.content)
const editorRef = ref<InstanceType<typeof QuillEditor> | null>(null)

// Упрощенная панель инструментов (только самое нужное)
const toolbarOptions = [
  ['bold', 'italic', 'underline'],
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  ['link', 'clean']
]

const startEditing = () => {
  isEditing.value = true
  localContent.value = props.block.content
  nextTick(() => {
    editorRef.value?.getQuill()?.focus()
  })
}

const saveChanges = () => {
  emit('update:content', localContent.value)
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localContent.value = props.block.content
}

// Следим за изменениями извне
watch(() => props.block.content, (newVal) => {
  localContent.value = newVal
})
</script>

<style scoped>
.text-block {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}
.text-block.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}
.text-content {
  min-height: 24px;
  cursor: pointer;
}
.text-content:hover {
  background-color: #f9f9f9;
}
.edit-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.save-btn, .cancel-btn {
  padding: 6px 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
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
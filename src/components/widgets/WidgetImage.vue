<template>
  <div class="image-block" :class="{ 'is-editing': isEditing }">
    <!-- Режим просмотра -->
    <div 
      v-if="!isEditing" 
      class="image-preview" 
      @dblclick="startEditing"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
      :class="{ 'drag-over': isDragOver }"
    >
      <img 
        v-if="props.block.props?.src" 
        :src="props.block.props.src" 
        :alt="props.block.content"
        class="image-display"
        loading="lazy"
      />
      <div v-else class="image-placeholder">
        🖼️ Дважды кликните или перетащите файл сюда
      </div>
      <div class="image-caption">{{ props.block.content || 'Описание изображения' }}</div>
    </div>

    <!-- Режим редактирования -->
    <div v-else class="image-edit-form">
      <div class="form-group">
        <label>URL изображения:</label>
        <input 
          v-model="localSrc" 
          placeholder="https://example.com/image.jpg" 
          class="url-input"
          ref="urlInputRef"
        />
      </div>
      <div class="form-group">
        <label>Или загрузите файл с компьютера:</label>
        <label class="upload-btn">
          <span>Выбрать файл</span>
          <input
            type="file"
            class="file-input"
            accept="image/*"
            @change="handleFileChange"
          />
        </label>
        <div class="upload-hint">
          Изображение будет сохранено в проекте как data URL и попадёт в экспортируемый HTML.
        </div>
      </div>
      <div class="form-group">
        <label>Описание:</label>
        <input 
          v-model="localCaption" 
          placeholder="Описание изображения" 
          class="caption-input"
        />
      </div>
      
      <!-- Кнопки действий -->
      <div class="edit-actions">
        <button @click="saveChanges" class="save-btn">Сохранить</button>
        <button @click="cancelEditing" class="cancel-btn">Отмена</button>
        <button @click="insertPlaceholder" class="placeholder-btn">Использовать тестовое</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'

const props = defineProps<{
  block: {
    id: number
    content: string
    props?: {
      src?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

// Локальные состояния
const isEditing = ref(!props.block.props?.src) // Если нет картинки - сразу в режиме редактирования
const isDragOver = ref(false)
const localSrc = ref(props.block.props?.src || '')
const localCaption = ref(props.block.content || '')
const urlInputRef = ref<HTMLInputElement | null>(null)

const startEditing = () => {
  isEditing.value = true
  localSrc.value = props.block.props?.src || ''
  localCaption.value = props.block.content || ''
  nextTick(() => {
    urlInputRef.value?.focus()
  })
}

const saveChanges = () => {
  emit('update:content', localCaption.value)
  emit('update:props', { src: localSrc.value })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localSrc.value = props.block.props?.src || ''
  localCaption.value = props.block.content || ''
}

const processFile = (file: File) => {
  if (!file.type.startsWith('image/')) {
    alert('Пожалуйста, выберите файл изображения')
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      localSrc.value = reader.result
      if (!isEditing.value) {
        saveChanges()
      }
    }
  }
  reader.readAsDataURL(file)
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  processFile(file)
  target.value = ''
}

const handleDragOver = (event: DragEvent) => {
  isDragOver.value = true
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  const file = event.dataTransfer?.files[0]
  if (file) {
    processFile(file)
  }
}

// Функция для тестового изображения
const insertPlaceholder = () => {
  localSrc.value = 'https://images.unsplash.com/photo-1579546929662-711aa81148cf?w=400&h=300&fit=crop'
  saveChanges()
}
</script>

<style scoped>
.image-block {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}
.image-block.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}
.image-preview {
  cursor: pointer;
  text-align: center;
}
.image-display {
  max-width: 100%;
  max-height: 300px;
  border-radius: 6px;
  display: block;
  margin: 0 auto;
}
.image-placeholder {
  padding: 40px;
  background: #f5f5f5;
  border: 2px dashed #ccc;
  border-radius: 8px;
  color: #999;
  font-size: 14px;
  transition: all 0.2s;
}

.image-preview.drag-over .image-placeholder {
  border-color: #409eff;
  background: #f0f9ff;
  color: #409eff;
}
.image-caption {
  margin-top: 8px;
  color: #666;
  font-size: 14px;
  font-style: italic;
}
.image-edit-form {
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
.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background-color: #f5f5f5;
  cursor: pointer;
  font-size: 13px;
}
.file-input {
  display: none;
}
.upload-hint {
  margin-top: 6px;
  font-size: 11px;
  color: #999;
}
.url-input, .caption-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}
.url-input:focus, .caption-input:focus {
  border-color: #409eff;
  outline: none;
}
.edit-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.save-btn, .cancel-btn, .placeholder-btn {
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
.placeholder-btn {
  background-color: #e6a23c;
  color: white;
}
</style>
<template>
  <div class="card-widget" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="card-preview" @dblclick="startEditing">
      <div class="card-display">
        <img
          v-if="localImage"
          :src="localImage"
          :alt="localImageAlt"
          class="card-image-display"
          loading="lazy"
        />
        <div v-else class="card-image-placeholder">🖼️</div>
        <h3 v-if="localTitle" class="card-title-display">{{ localTitle }}</h3>
        <div v-if="localContent" class="card-content-display">{{ localContent }}</div>
      </div>
    </div>

    <div v-else class="card-edit-form">
      <div class="form-group">
        <label>Заголовок:</label>
        <input
          v-model="localTitle"
          placeholder="Заголовок карточки"
          class="text-input"
          ref="titleInputRef"
        />
      </div>
      <div class="form-group">
        <label>Изображение (URL или загрузите файл):</label>
        <input
          v-model="localImage"
          placeholder="https://example.com/image.jpg"
          class="url-input"
        />
        <label class="upload-btn">
          <span>Выбрать файл</span>
          <input
            type="file"
            class="file-input"
            accept="image/*"
            @change="handleFileChange"
          />
        </label>
      </div>
      <div class="form-group" v-if="localImage">
        <label>Alt текст для изображения:</label>
        <input
          v-model="localImageAlt"
          placeholder="Описание изображения"
          class="text-input"
        />
      </div>
      <div class="form-group">
        <label>Описание:</label>
        <textarea
          v-model="localContent"
          placeholder="Описание карточки"
          rows="4"
          class="textarea-input"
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
import { ref, nextTick } from 'vue'

const props = defineProps<{
  block: {
    id: number
    content: string
    props?: {
      title?: string
      image?: string
      imageAlt?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(!props.block.props?.title && !props.block.content)
const localTitle = ref(props.block.props?.title || '')
const localImage = ref(props.block.props?.image || '')
const localImageAlt = ref(props.block.props?.imageAlt || '')
const localContent = ref(props.block.content || '')
const titleInputRef = ref<HTMLInputElement | null>(null)

const startEditing = () => {
  isEditing.value = true
  localTitle.value = props.block.props?.title || ''
  localImage.value = props.block.props?.image || ''
  localImageAlt.value = props.block.props?.imageAlt || ''
  localContent.value = props.block.content || ''
  nextTick(() => {
    titleInputRef.value?.focus()
  })
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      localImage.value = reader.result
    }
    target.value = ''
  }
  reader.readAsDataURL(file)
}

const saveChanges = () => {
  emit('update:content', localContent.value)
  emit('update:props', {
    title: localTitle.value,
    image: localImage.value,
    imageAlt: localImageAlt.value,
  })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localTitle.value = props.block.props?.title || ''
  localImage.value = props.block.props?.image || ''
  localImageAlt.value = props.block.props?.imageAlt || ''
  localContent.value = props.block.content || ''
}
</script>

<style scoped>
.card-widget {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.card-widget.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.card-preview {
  cursor: pointer;
}

.card-display {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.card-image-display {
  width: 100%;
  height: auto;
  display: block;
  max-height: 300px;
  object-fit: cover;
}

.card-image-placeholder {
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  font-size: 48px;
  color: #ccc;
}

.card-title-display {
  margin: 16px 16px 8px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.card-content-display {
  margin: 0 16px 16px;
  color: #666;
  line-height: 1.6;
}

.card-edit-form {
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

.text-input,
.url-input,
.textarea-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
}

.text-input:focus,
.url-input:focus,
.textarea-input:focus {
  border-color: #409eff;
  outline: none;
}

.textarea-input {
  resize: vertical;
  min-height: 100px;
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  margin-top: 8px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background-color: #f5f5f5;
  cursor: pointer;
  font-size: 13px;
}

.file-input {
  display: none;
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

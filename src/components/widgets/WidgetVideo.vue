<template>
  <div class="video-block" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="video-preview" @dblclick="startEditing">
      <div v-if="videoEmbedUrl" class="video-embed">
        <iframe
          :src="videoEmbedUrl"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          class="video-iframe"
        ></iframe>
      </div>
      <div v-else class="video-placeholder">
        🎬 Дважды кликните, чтобы добавить видео
      </div>
      <div class="video-caption">{{ props.block.content || 'Видео' }}</div>
    </div>

    <div v-else class="video-edit-form">
      <div class="form-group">
        <label>URL видео (YouTube):</label>
        <input
          v-model="localSrc"
          placeholder="https://www.youtube.com/watch?v=..."
          class="url-input"
          ref="urlInputRef"
        />
        <div class="form-hint">
          Поддерживаются ссылки вида: youtube.com/watch?v=... или youtu.be/...
        </div>
      </div>
      <div class="form-group">
        <label>Описание:</label>
        <input
          v-model="localCaption"
          placeholder="Описание видео"
          class="caption-input"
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
      src?: string
      platform?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(!props.block.props?.src)
const localSrc = ref(props.block.props?.src || '')
const localCaption = ref(props.block.content || '')
const urlInputRef = ref<HTMLInputElement | null>(null)

const videoEmbedUrl = computed(() => {
  if (!localSrc.value) return ''
  
  // Извлекаем ID из YouTube URL
  let videoId = ''
  if (localSrc.value.includes('youtube.com/watch?v=')) {
    videoId = localSrc.value.split('v=')[1]?.split('&')[0] || ''
  } else if (localSrc.value.includes('youtu.be/')) {
    videoId = localSrc.value.split('youtu.be/')[1]?.split('?')[0] || ''
  }
  
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`
  }
  
  return ''
})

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
  emit('update:props', { src: localSrc.value, platform: 'youtube' })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localSrc.value = props.block.props?.src || ''
  localCaption.value = props.block.content || ''
}
</script>

<style scoped>
.video-block {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.video-block.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.video-preview {
  cursor: pointer;
  text-align: center;
}

.video-embed {
  position: relative;
  padding-bottom: 56.25%; /* 16:9 */
  height: 0;
  overflow: hidden;
  margin-bottom: 8px;
}

.video-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 6px;
}

.video-placeholder {
  padding: 40px;
  background: #f5f5f5;
  border: 2px dashed #ccc;
  border-radius: 8px;
  color: #999;
  font-size: 14px;
}

.video-caption {
  margin-top: 8px;
  color: #666;
  font-size: 14px;
  font-style: italic;
}

.video-edit-form {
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

.url-input,
.caption-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}

.url-input:focus,
.caption-input:focus {
  border-color: #409eff;
  outline: none;
}

.form-hint {
  margin-top: 4px;
  font-size: 11px;
  color: #999;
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

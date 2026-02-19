<template>
  <div class="link-block" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="link-preview" @dblclick="startEditing">
      <a
        :href="props.block.props?.url || '#'"
        :target="props.block.props?.target || '_blank'"
        class="link-button"
        @click.stop
      >
        {{ props.block.content || 'Текст ссылки' }}
      </a>
    </div>

    <div v-else class="link-edit-form">
      <div class="form-group">
        <label>Текст ссылки:</label>
        <input
          v-model="localText"
          placeholder="Текст ссылки"
          class="text-input"
          ref="textInputRef"
        />
      </div>
      <div class="form-group">
        <label>URL:</label>
        <input
          v-model="localUrl"
          placeholder="https://example.com"
          class="url-input"
        />
      </div>
      <div class="form-group">
        <label>
          <input
            type="checkbox"
            v-model="openInNewTab"
            class="checkbox-input"
          />
          Открывать в новой вкладке
        </label>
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
      url?: string
      target?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(!props.block.props?.url)
const localText = ref(props.block.content || '')
const localUrl = ref(props.block.props?.url || '')
const openInNewTab = ref(props.block.props?.target === '_blank')
const textInputRef = ref<HTMLInputElement | null>(null)

const startEditing = () => {
  isEditing.value = true
  localText.value = props.block.content || ''
  localUrl.value = props.block.props?.url || ''
  openInNewTab.value = props.block.props?.target === '_blank'
  nextTick(() => {
    textInputRef.value?.focus()
  })
}

const saveChanges = () => {
  emit('update:content', localText.value || 'Текст ссылки')
  emit('update:props', {
    url: localUrl.value || '#',
    target: openInNewTab.value ? '_blank' : '_self',
  })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localText.value = props.block.content || ''
  localUrl.value = props.block.props?.url || ''
  openInNewTab.value = props.block.props?.target === '_blank'
}
</script>

<style scoped>
.link-block {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.link-block.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.link-preview {
  cursor: pointer;
  text-align: center;
}

.link-button {
  display: inline-block;
  padding: 10px 20px;
  background-color: #409eff;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.link-button:hover {
  background-color: #66b1ff;
}

.link-edit-form {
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
.url-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}

.text-input:focus,
.url-input:focus {
  border-color: #409eff;
  outline: none;
}

.checkbox-input {
  margin-right: 6px;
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

<template>
  <div class="quote-block" @dblclick="startEditing">
    <div v-if="!isEditing">
      <p class="quote-text">“{{ block.content || 'Новая цитата' }}”</p>
      <p v-if="block.props?.author" class="quote-author">— {{ block.props.author }}</p>
      <p v-else class="quote-author muted">Дважды кликните, чтобы добавить автора</p>
    </div>

    <div v-else class="quote-edit">
      <label class="field">
        <span>Текст цитаты</span>
        <textarea v-model="localContent" rows="3" />
      </label>
      <label class="field">
        <span>Автор</span>
        <input v-model="localAuthor" type="text" />
      </label>
      <div class="actions">
        <button class="save-btn" @click.stop="saveChanges">Сохранить</button>
        <button class="cancel-btn" @click.stop="cancelEditing">Отмена</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  block: {
    id: number
    content: string
    props?: {
      author?: string
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(false)
const localContent = ref(props.block.content || '')
const localAuthor = ref(props.block.props?.author || '')

const startEditing = () => {
  isEditing.value = true
  localContent.value = props.block.content || ''
  localAuthor.value = props.block.props?.author || ''
}

const saveChanges = () => {
  emit('update:content', localContent.value || '')
  emit('update:props', { author: localAuthor.value || '' })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  localContent.value = props.block.content || ''
  localAuthor.value = props.block.props?.author || ''
}
</script>

<style scoped>
.quote-block {
  padding: 16px 20px;
  border-left: 4px solid #d0d0d0;
  background: #fafafa;
  border-radius: 4px;
  margin: 12px 0;
  cursor: pointer;
}

.quote-text {
  margin: 0 0 8px 0;
  font-style: italic;
  color: #555;
}

.quote-author {
  margin: 0;
  font-weight: 500;
  color: #333;
}

.quote-author.muted {
  color: #999;
  font-style: italic;
  font-weight: 400;
}

.quote-edit {
  cursor: default;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #555;
}

textarea,
input {
  width: 100%;
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  font-size: 13px;
  resize: vertical;
}

.actions {
  display: flex;
  gap: 8px;
}

.save-btn,
.cancel-btn {
  padding: 6px 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 13px;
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


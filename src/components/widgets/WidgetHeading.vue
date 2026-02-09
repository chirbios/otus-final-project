<template>
  <div class="heading-block">
    <!-- Простая версия - без WYSIWYG, только input -->
    <input
      v-if="isEditing"
      v-model="localContent"
      @blur="saveChanges"
      @keydown.enter="saveChanges"
      class="heading-input"
      ref="inputRef"
    />
    <h2 
      v-else 
      @dblclick="startEditing" 
      class="heading-display"
    >
      {{ block.content || 'Заголовок' }}
    </h2>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'

const props = defineProps<{
  block: { id: number; content: string }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
}>()

const isEditing = ref(false)
const localContent = ref(props.block.content)
const inputRef = ref<HTMLInputElement | null>(null)

const startEditing = () => {
  isEditing.value = true
  localContent.value = props.block.content
  nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
}

const saveChanges = () => {
  if (localContent.value.trim()) {
    emit('update:content', localContent.value.trim())
  }
  isEditing.value = false
}
</script>

<style scoped>
.heading-block {
  margin: 20px 0;
}
.heading-display {
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.heading-display:hover {
  background-color: #f0f9ff;
}
.heading-input {
  width: 100%;
  font-size: 2em;
  font-weight: bold;
  padding: 8px 12px;
  border: 2px solid #409eff;
  border-radius: 6px;
  outline: none;
}
</style>
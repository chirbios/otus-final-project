<template>
  <div class="accordion-widget" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="accordion-preview" @dblclick="startEditing">
      <div class="accordion-display">
        <details
          v-for="(item, index) in accordionData"
          :key="index"
          :open="openFirst && index === 0"
          class="accordion-item"
        >
          <summary>{{ item.title || 'Секция' }}</summary>
          <div class="accordion-content">{{ item.content || '' }}</div>
        </details>
      </div>
    </div>

    <div v-else class="accordion-edit-form">
      <div class="form-group">
        <label>
          <input type="checkbox" v-model="localOpenFirst" class="checkbox-input" />
          Открыть первую секцию по умолчанию
        </label>
      </div>
      <div class="form-group">
        <div class="sections-list">
          <div
            v-for="(item, index) in localAccordionData"
            :key="index"
            class="section-item"
          >
            <div class="section-header">
              <span class="section-number">{{ index + 1 }}</span>
              <input
                v-model="item.title"
                placeholder="Заголовок секции"
                class="section-title-input"
              />
              <button @click="removeSection(index)" class="remove-btn">×</button>
            </div>
            <textarea
              v-model="item.content"
              placeholder="Содержимое секции"
              rows="3"
              class="section-content-input"
            />
          </div>
        </div>
        <button @click="addSection" class="add-section-btn">+ Добавить секцию</button>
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

interface AccordionItem {
  title: string
  content: string
}

const props = defineProps<{
  block: {
    id: number
    content: string
    props?: {
      openFirst?: boolean
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(false)
const localOpenFirst = ref(props.block.props?.openFirst === true)
const localAccordionData = ref<AccordionItem[]>([])

const accordionData = computed(() => localAccordionData.value)
const openFirst = computed(() => localOpenFirst.value)

const initAccordionData = () => {
  try {
    const parsed = JSON.parse(props.block.content || '[]')
    if (Array.isArray(parsed) && parsed.length > 0) {
      localAccordionData.value = parsed.map((item: any) => ({
        title: String(item.title || 'Секция'),
        content: String(item.content || '')
      }))
    } else {
      localAccordionData.value = [
        { title: 'Секция 1', content: 'Содержимое секции 1' },
        { title: 'Секция 2', content: 'Содержимое секции 2' }
      ]
    }
  } catch {
    localAccordionData.value = [
      { title: 'Секция 1', content: 'Содержимое секции 1' },
      { title: 'Секция 2', content: 'Содержимое секции 2' }
    ]
  }
}

const startEditing = () => {
  isEditing.value = true
  initAccordionData()
  localOpenFirst.value = props.block.props?.openFirst === true
}

const addSection = () => {
  localAccordionData.value.push({
    title: `Секция ${localAccordionData.value.length + 1}`,
    content: ''
  })
}

const removeSection = (index: number) => {
  if (localAccordionData.value.length > 1) {
    localAccordionData.value.splice(index, 1)
  }
}

const saveChanges = () => {
  emit('update:content', JSON.stringify(localAccordionData.value))
  emit('update:props', { openFirst: localOpenFirst.value })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  initAccordionData()
  localOpenFirst.value = props.block.props?.openFirst === true
}

initAccordionData()
</script>

<style scoped>
.accordion-widget {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.accordion-widget.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.accordion-preview {
  cursor: pointer;
}

.accordion-display {
  width: 100%;
}

.accordion-item {
  margin-bottom: 8px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.accordion-item summary {
  padding: 12px 16px;
  cursor: pointer;
  font-weight: 500;
  background-color: #f9f9f9;
  user-select: none;
  transition: background-color 0.2s;
}

.accordion-item summary:hover {
  background-color: #f0f0f0;
}

.accordion-content {
  padding: 12px 16px;
  line-height: 1.6;
  color: #666;
}

.accordion-edit-form {
  padding: 12px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
  font-weight: 500;
}

.checkbox-input {
  margin: 0;
}

.sections-list {
  margin-bottom: 12px;
}

.section-item {
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #fafafa;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.section-number {
  font-weight: bold;
  color: #666;
  min-width: 24px;
}

.section-title-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}

.section-title-input:focus {
  border-color: #409eff;
  outline: none;
}

.remove-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: #f56c6c;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background: #f78989;
}

.section-content-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
}

.section-content-input:focus {
  border-color: #409eff;
  outline: none;
}

.add-section-btn {
  width: 100%;
  padding: 8px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  background: white;
  color: #666;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.add-section-btn:hover {
  border-color: #409eff;
  color: #409eff;
  background: #f0f9ff;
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

<template>
  <div class="table-widget" :class="{ 'is-editing': isEditing }">
    <div v-if="!isEditing" class="table-preview" @dblclick="startEditing">
      <table class="table-display">
        <thead v-if="hasHeader">
          <tr>
            <th v-for="(cell, colIndex) in tableData[0] || []" :key="colIndex">
              {{ cell || '' }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, rowIndex) in (hasHeader ? tableData.slice(1) : tableData)" :key="rowIndex">
            <td v-for="(cell, colIndex) in row" :key="colIndex">
              {{ cell || '' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="table-edit-form">
      <div class="form-group">
        <label>
          <input type="checkbox" v-model="localHasHeader" class="checkbox-input" />
          Первая строка - заголовок
        </label>
      </div>
      <div class="form-group">
        <div class="table-controls">
          <button @click="addRow" class="control-btn">+ Строка</button>
          <button @click="addColumn" class="control-btn">+ Колонка</button>
          <button @click="removeRow" class="control-btn danger">- Строка</button>
          <button @click="removeColumn" class="control-btn danger">- Колонка</button>
        </div>
      </div>
      <div class="form-group">
        <div class="table-editor">
          <table class="editable-table">
            <thead v-if="localHasHeader">
              <tr>
                <th v-for="(cell, colIndex) in localTableData[0] || []" :key="colIndex">
                  <input
                    v-model="localTableData[0][colIndex]"
                    class="cell-input"
                    @keydown.enter.prevent="focusNextCell(0, colIndex)"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, rowIndex) in (localHasHeader ? localTableData.slice(1) : localTableData)" :key="rowIndex">
                <td v-for="(cell, colIndex) in row" :key="colIndex">
                  <input
                    v-model="localTableData[localHasHeader ? rowIndex + 1 : rowIndex][colIndex]"
                    class="cell-input"
                    @keydown.enter.prevent="focusNextCell(localHasHeader ? rowIndex + 1 : rowIndex, colIndex)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
      hasHeader?: boolean
    }
  }
}>()

const emit = defineEmits<{
  'update:content': [content: string]
  'update:props': [props: Record<string, any>]
}>()

const isEditing = ref(false)
const localHasHeader = ref(props.block.props?.hasHeader !== false)
const localTableData = ref<string[][]>([])

const hasHeader = computed(() => localHasHeader.value)
const tableData = computed(() => localTableData.value)

const initTableData = () => {
  try {
    const parsed = JSON.parse(props.block.content || '[]')
    if (Array.isArray(parsed) && parsed.length > 0) {
      localTableData.value = parsed.map((row: any) => 
        Array.isArray(row) ? row.map(String) : [String(row)]
      )
    } else {
      localTableData.value = [
        ['Заголовок 1', 'Заголовок 2', 'Заголовок 3'],
        ['Ячейка 1', 'Ячейка 2', 'Ячейка 3']
      ]
    }
  } catch {
    localTableData.value = [
      ['Заголовок 1', 'Заголовок 2'],
      ['Ячейка 1', 'Ячейка 2']
    ]
  }
}

const startEditing = () => {
  isEditing.value = true
  initTableData()
  localHasHeader.value = props.block.props?.hasHeader !== false
}

const addRow = () => {
  const cols = localTableData.value[0]?.length || 1
  localTableData.value.push(new Array(cols).fill(''))
}

const addColumn = () => {
  localTableData.value.forEach(row => row.push(''))
}

const removeRow = () => {
  if (localTableData.value.length > 1) {
    localTableData.value.pop()
  }
}

const removeColumn = () => {
  if (localTableData.value[0]?.length > 1) {
    localTableData.value.forEach(row => row.pop())
  }
}

const focusNextCell = (rowIndex: number, colIndex: number) => {
  const nextCol = colIndex + 1
  if (nextCol < localTableData.value[rowIndex]?.length) {
    nextTick(() => {
      const inputs = document.querySelectorAll('.cell-input')
      const currentIndex = Array.from(inputs).findIndex((_, i) => {
        let idx = 0
        for (let r = 0; r < localTableData.value.length; r++) {
          for (let c = 0; c < localTableData.value[r].length; c++) {
            if (r === rowIndex && c === colIndex) {
              return idx === i
            }
            idx++
          }
        }
        return false
      })
      if (currentIndex >= 0 && currentIndex < inputs.length - 1) {
        (inputs[currentIndex + 1] as HTMLInputElement)?.focus()
      }
    })
  }
}

const saveChanges = () => {
  emit('update:content', JSON.stringify(localTableData.value))
  emit('update:props', { hasHeader: localHasHeader.value })
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  initTableData()
  localHasHeader.value = props.block.props?.hasHeader !== false
}

// Инициализация при монтировании
initTableData()
</script>

<style scoped>
.table-widget {
  padding: 16px;
  margin: 12px 0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
  overflow-x: auto;
}

.table-widget.is-editing {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.table-preview {
  cursor: pointer;
}

.table-display {
  width: 100%;
  border-collapse: collapse;
}

.table-display th,
.table-display td {
  padding: 12px;
  border: 1px solid #e0e0e0;
  text-align: left;
}

.table-display th {
  background-color: #f5f5f5;
  font-weight: bold;
}

.table-edit-form {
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

.table-controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.control-btn {
  padding: 6px 12px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background: white;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.control-btn:hover {
  background: #f5f7fa;
  border-color: #409eff;
}

.control-btn.danger {
  color: #f56c6c;
}

.control-btn.danger:hover {
  background: #fef0f0;
  border-color: #f56c6c;
}

.table-editor {
  overflow-x: auto;
}

.editable-table {
  width: 100%;
  border-collapse: collapse;
}

.editable-table th,
.editable-table td {
  padding: 4px;
  border: 1px solid #dcdfe6;
}

.editable-table th {
  background-color: #f5f5f5;
}

.cell-input {
  width: 100%;
  padding: 6px;
  border: none;
  outline: none;
  font-size: 13px;
  min-width: 80px;
}

.cell-input:focus {
  background-color: #f0f9ff;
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

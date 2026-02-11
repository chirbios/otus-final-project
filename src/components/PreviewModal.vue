<template>
  <el-dialog 
    v-model="visible" 
    title="Предпросмотр страницы" 
    width="90%"
    fullscreen
  >
    <div class="preview-container">
      <iframe 
        :srcdoc="html" 
        class="preview-frame"
        sandbox="allow-same-origin"
      ></iframe>
    </div>
    
    <template #footer>
      <el-button @click="download">Скачать HTML</el-button>
      <el-button type="primary" @click="visible = false">Закрыть</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  html: string
}>()

const visible = ref(false)

const show = () => { visible.value = true }
const hide = () => { visible.value = false }

const download = () => {
  const blob = new Blob([props.html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `page-${Date.now()}.html`
  a.click()
}

defineExpose({ show, hide })
</script>

<style scoped>
.preview-container {
  width: 100%;
  height: 70vh;
}

.preview-frame {
  width: 100%;
  height: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}
</style>
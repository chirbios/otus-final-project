<template>
  <el-dialog 
    v-model="visible" 
    title="Предпросмотр страницы" 
    width="90%"
    fullscreen
  >
    <div class="preview-controls">
      <div class="device-selector">
        <button
          v-for="device in devices"
          :key="device.name"
          @click="selectedDevice = device.name"
          :class="['device-btn', { active: selectedDevice === device.name }]"
        >
          {{ device.icon }} {{ device.label }}
        </button>
      </div>
    </div>
    <div class="preview-container" :style="containerStyle">
      <div class="device-frame" :style="frameStyle">
        <iframe 
          :srcdoc="html" 
          class="preview-frame"
          sandbox="allow-same-origin"
          :style="iframeStyle"
        ></iframe>
      </div>
    </div>
    
    <template #footer>
      <el-button @click="download">Скачать HTML</el-button>
      <el-button type="primary" @click="visible = false">Закрыть</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  html: string
}>()

const visible = ref(false)
const selectedDevice = ref('desktop')

const devices = [
  { name: 'mobile', label: 'Мобильный', icon: '📱', width: 375, height: 667 },
  { name: 'tablet', label: 'Планшет', icon: '📱', width: 768, height: 1024 },
  { name: 'desktop', label: 'Десктоп', icon: '💻', width: 1920, height: 1080 },
]

const currentDevice = computed(() => 
  devices.find(d => d.name === selectedDevice.value) || devices[2]
)

const containerStyle = computed(() => {
  if (selectedDevice.value === 'desktop') {
    return { justifyContent: 'center' }
  }
  return {}
})

const frameStyle = computed(() => {
  if (selectedDevice.value === 'desktop') {
    return { width: '100%', maxWidth: '100%' }
  }
  return {
    width: `${currentDevice.value.width}px`,
    maxWidth: '100%',
    height: `${currentDevice.value.height}px`,
    maxHeight: '80vh',
  }
})

const iframeStyle = computed(() => {
  if (selectedDevice.value === 'desktop') {
    return { width: '100%', height: '100%' }
  }
  return {
    width: `${currentDevice.value.width}px`,
    height: `${currentDevice.value.height}px`,
    transform: 'scale(0.8)',
    transformOrigin: 'top left',
  }
})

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
.preview-controls {
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.device-selector {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.device-btn {
  padding: 8px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.device-btn:hover {
  border-color: #409eff;
  color: #409eff;
}

.device-btn.active {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.preview-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  width: 100%;
  height: 70vh;
  overflow: auto;
  padding: 20px;
}

.device-frame {
  border: 8px solid #333;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  position: relative;
	height: 100%;
}

.preview-frame {
  border: none;
  border-radius: 0;
  display: block;
}
</style>
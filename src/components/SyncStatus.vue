<template>
  <div class="sync-status">
    <button v-if="!isSignedIn" @click="handleSignIn" class="btn btn-small">
      连接 Google Drive
    </button>
    <div v-else class="sync-info">
      <button @click="handleSync" :disabled="syncing" class="btn btn-small">
        {{ syncing ? '同步中...' : '手动同步' }}
      </button>
      <button @click="handleSignOut" class="btn btn-small btn-secondary">
        断开连接
      </button>
      <span v-if="lastSyncTime" class="sync-time">
        上次同步: {{ lastSyncTime }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import dayjs from 'dayjs'
import {
  initGoogleAPI,
  initGoogleIdentity,
  signIn,
  signOut,
  isSignedIn as checkSignIn,
  syncData
} from '../googleDrive.js'

const props = defineProps({
  data: Object
})

const emit = defineEmits(['dataSync'])

const isSignedIn = ref(false)
const syncing = ref(false)
const lastSyncTime = ref('')

const handleSignIn = async () => {
  try {
    await signIn()
    isSignedIn.value = true
    await handleSync()
  } catch (error) {
    console.error('登录失败:', error)
    alert('Google 登录失败，请重试')
  }
}

const handleSignOut = () => {
  signOut()
  isSignedIn.value = false
  lastSyncTime.value = ''
}

const handleSync = async () => {
  if (syncing.value) return

  syncing.value = true
  try {
    const syncedData = await syncData(props.data)
    emit('dataSync', syncedData)
    lastSyncTime.value = dayjs().format('HH:mm:ss')
  } catch (error) {
    console.error('同步失败:', error)
    alert('数据同步失败')
  } finally {
    syncing.value = false
  }
}

onMounted(async () => {
  await initGoogleAPI()
  await initGoogleIdentity()
  isSignedIn.value = checkSignIn()
})

defineExpose({ handleSync })
</script>

<style scoped>
.sync-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sync-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sync-time {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>

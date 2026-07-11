<template>
  <div class="semesters-tab">
    <div class="section-header">
      <h2>学期管理</h2>
      <button @click="$emit('add')" class="btn">+ 创建学期</button>
    </div>

    <div v-if="semesters.length === 0" class="empty-state">
      <p>暂无学期，请先创建一个学期</p>
    </div>

    <div v-else class="semesters-list">
      <div v-for="semester in semesters" :key="semester.id" class="semester-card card">
        <div class="semester-header">
          <div class="semester-name">
            {{ semester.name }}
            <span v-if="semester.id === currentSemesterId" class="badge">当前学期</span>
          </div>
          <div class="semester-actions">
            <button
              v-if="semester.id !== currentSemesterId"
              @click="$emit('setCurrent', semester.id)"
              class="btn btn-small"
            >
              设为当前
            </button>
            <button @click="$emit('edit', semester)" class="btn btn-small btn-secondary">编辑</button>
            <button @click="$emit('delete', semester)" class="btn btn-small btn-danger">删除</button>
          </div>
        </div>

        <div class="semester-details">
          <div class="detail-item">
            <span class="detail-label">时间范围</span>
            <span class="detail-value">{{ formatDate(semester.startDate) }} - {{ formatDate(semester.endDate) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">总预算</span>
            <span class="detail-value">{{ semester.budget.toFixed(2) }} {{ semester.currency }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">时长</span>
            <span class="detail-value">{{ calculateDuration(semester) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'

defineProps({
  semesters: Array,
  currentSemesterId: Number
})

defineEmits(['add', 'edit', 'delete', 'setCurrent'])

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const calculateDuration = (semester) => {
  const start = dayjs(semester.startDate)
  const end = dayjs(semester.endDate)
  const months = end.diff(start, 'month', true)
  return `${months.toFixed(1)} 个月`
}
</script>

<style scoped>
h2 {
  font-size: 20px;
  font-weight: 600;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.semester-card {
  margin-bottom: 16px;
}

.semester-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.semester-name {
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
}

.semester-actions {
  display: flex;
  gap: 8px;
}

.semester-details {
  display: grid;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.detail-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.detail-value {
  font-weight: 500;
}

@media (max-width: 768px) {
  .semester-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .semester-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .semester-actions button {
    flex: 1;
  }
}
</style>

<template>
  <div class="tuition-tab">
    <div class="section-header">
      <h2>学费管理</h2>
      <button @click="$emit('add')" class="btn">+ 记录学费</button>
    </div>

    <div v-if="!semester" class="empty-state">
      <p>请先选择一个学期</p>
    </div>

    <template v-else>
      <div class="summary-card card">
        <div class="summary-item">
          <span>本学期已缴学费</span>
          <span class="text-danger">-{{ totalTuition.toFixed(2) }} AUD</span>
        </div>
      </div>

      <div v-if="semesterTuitions.length === 0" class="empty-state">
        <p>暂无学费记录</p>
        <p style="font-size: 14px; color: var(--text-secondary); margin-top: 8px;">
          支付学费时记录在这里，会自动从账户余额扣除
        </p>
      </div>

      <div v-else class="tuitions-list">
        <div v-for="tuition in semesterTuitions" :key="tuition.id" class="tuition-card card">
          <div class="tuition-main">
            <div class="tuition-info">
              <div class="tuition-name">{{ tuition.name || '学费' }}</div>
              <div class="tuition-note" v-if="tuition.note">{{ tuition.note }}</div>
              <div class="tuition-meta">
                <span>{{ formatDate(tuition.date) }}</span>
                <span>·</span>
                <span>{{ getAccountName(tuition.accountId) }}</span>
              </div>
            </div>
            <div class="tuition-right">
              <div class="tuition-amount text-danger">
                -{{ tuition.amount.toFixed(2) }} {{ tuition.currency }}
              </div>
              <button @click="$emit('delete', tuition)" class="delete-btn">删除</button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import dayjs from 'dayjs'

const props = defineProps({
  tuitions: Array,
  accounts: Array,
  semester: Object
})

defineEmits(['add', 'delete'])

const semesterTuitions = computed(() => {
  if (!props.semester) return []
  return props.tuitions
    .filter(t => t.semesterId === props.semester.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
})

const totalTuition = computed(() => {
  return semesterTuitions.value.reduce((sum, t) => sum + t.amount, 0)
})

const getAccountName = (accountId) => {
  const account = props.accounts.find(a => a.id === accountId)
  return account ? account.name : '未知账户'
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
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

.summary-card {
  margin-bottom: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-item span:first-child {
  font-size: 14px;
  color: var(--text-secondary);
}

.summary-item span:last-child {
  font-size: 24px;
  font-weight: 600;
}

.tuition-card {
  margin-bottom: 12px;
}

.tuition-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.tuition-info {
  flex: 1;
}

.tuition-name {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.tuition-note {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.tuition-meta {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  gap: 8px;
}

.tuition-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.tuition-amount {
  font-size: 20px;
  font-weight: 600;
}

.delete-btn {
  background: none;
  border: none;
  color: var(--danger);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
}

.delete-btn:hover {
  text-decoration: underline;
}
</style>

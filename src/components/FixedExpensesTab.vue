<template>
  <div class="fixed-expenses-tab">
    <div class="section-header">
      <h2>固定开销</h2>
      <button @click="$emit('add')" class="btn">+ 添加固定开销</button>
    </div>

    <div v-if="!semester" class="empty-state">
      <p>请先选择一个学期</p>
    </div>

    <template v-else>
      <div class="summary-card card">
        <div class="summary-item">
          <span>每月固定开销</span>
          <span class="text-danger">-{{ monthlyTotal.toFixed(2) }} {{ semester.currency }}</span>
        </div>
      </div>

      <div v-if="semesterExpenses.length === 0" class="empty-state">
        <p>暂无固定开销</p>
      </div>

      <div v-else class="expenses-list">
        <div v-for="expense in semesterExpenses" :key="expense.id" class="expense-card card">
          <div class="expense-main">
            <div class="expense-info">
              <div class="expense-name">{{ expense.name }}</div>
              <div class="expense-period">
                <span class="badge">{{ getPeriodText(expense.period) }}</span>
              </div>
            </div>
            <div class="expense-right">
              <div class="expense-amount text-danger">
                -{{ expense.amount.toFixed(2) }} {{ expense.currency }}
              </div>
              <div class="expense-monthly">
                月均: {{ getMonthlyAmount(expense).toFixed(2) }} {{ expense.currency }}
              </div>
              <div class="expense-actions">
                <button @click="$emit('edit', expense)" class="btn btn-small btn-secondary">编辑</button>
                <button @click="$emit('delete', expense)" class="btn btn-small btn-danger">删除</button>
              </div>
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
  expenses: Array,
  semester: Object
})

defineEmits(['add', 'edit', 'delete'])

const semesterExpenses = computed(() => {
  if (!props.semester) return []
  return props.expenses.filter(e => e.semesterId === props.semester.id)
})

const getMonthlyAmount = (expense) => {
  if (!props.semester) return 0

  if (expense.period === 'weekly') {
    return expense.amount * 4.33
  } else if (expense.period === 'monthly') {
    return expense.amount
  } else if (expense.period === 'once') {
    const start = dayjs(props.semester.startDate)
    const end = dayjs(props.semester.endDate)
    const totalMonths = end.diff(start, 'month', true)
    return expense.amount / totalMonths
  } else {
    return 0
  }
}

const monthlyTotal = computed(() => {
  return semesterExpenses.value.reduce((sum, e) => sum + getMonthlyAmount(e), 0)
})

const getPeriodText = (period) => {
  const map = {
    weekly: '每周',
    monthly: '每月',
    once: '一次性'
  }
  return map[period] || period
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

.expense-card {
  margin-bottom: 12px;
}

.expense-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.expense-info {
  flex: 1;
}

.expense-name {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.expense-period {
  margin-top: 8px;
}

.expense-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.expense-amount {
  font-size: 20px;
  font-weight: 600;
}

.expense-monthly {
  font-size: 13px;
  color: var(--text-secondary);
}

.expense-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
</style>

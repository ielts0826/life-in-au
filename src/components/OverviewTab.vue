<template>
  <div class="overview">
    <div v-if="!semester" class="empty-state">
      <p>请先在"学期管理"中创建一个学期</p>
    </div>

    <template v-else>
      <div class="grid grid-3">
        <div class="card stat-card">
          <div class="stat-label">本学期总预算</div>
          <div class="stat-value">{{ formatCurrency(semester.budget, semester.currency) }}</div>
        </div>

        <div class="card stat-card">
          <div class="stat-label">总账户余额</div>
          <div class="stat-value">{{ formatCurrency(totalBalance, 'AUD') }}</div>
        </div>

        <div class="card stat-card">
          <div class="stat-label">本月盈余</div>
          <div class="stat-value" :class="monthlyBalance >= 0 ? 'text-success' : 'text-danger'">
            {{ formatCurrency(monthlyBalance, semester.currency) }}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="month-header">
          <h2>本月概览</h2>
          <div class="month-info">
            <div class="month-range">{{ currentMonthRange }}</div>
            <div class="month-budget">本月预算: {{ formatCurrency(monthlyBudget, semester.currency) }}</div>
          </div>
        </div>
        <div class="overview-stats">
          <div class="overview-item">
            <span>固定开销</span>
            <span class="text-danger">-{{ formatCurrency(monthlyFixedExpenses, semester.currency) }}</span>
          </div>
          <div class="overview-item">
            <span>日常消费</span>
            <span class="text-danger">-{{ formatCurrency(monthlyTransactions, semester.currency) }}</span>
          </div>
          <div class="overview-item">
            <span>本月总支出</span>
            <span class="text-danger">-{{ formatCurrency(monthlyTotal, semester.currency) }}</span>
          </div>
        </div>

        <div class="progress-section">
          <div class="progress-header">
            <span>预算使用进度</span>
            <span>{{ budgetUsedPercent.toFixed(1) }}%</span>
          </div>
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: budgetUsedPercent + '%', background: getProgressColor(budgetUsedPercent) }"
            ></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-header">
          <h2>近期消费</h2>
          <button @click="$emit('addTransaction')" class="btn btn-small">+ 记一笔</button>
        </div>
        <div v-if="recentTransactions.length === 0" class="empty-state">
          <p>暂无消费记录</p>
        </div>
        <div v-else class="transactions-list">
          <div v-for="t in recentTransactions" :key="t.id" class="list-item">
            <div>
              <div class="transaction-category">{{ t.category }}</div>
              <div class="transaction-note">{{ t.note }}</div>
              <div class="transaction-date">{{ formatDate(t.date) }}</div>
            </div>
            <div class="transaction-amount text-danger">
              -{{ formatCurrency(t.amount, t.currency) }}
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
  semester: Object,
  accounts: Array,
  fixedExpenses: Array,
  transactions: Array
})

defineEmits(['addTransaction'])

const totalBalance = computed(() => {
  return props.accounts.reduce((sum, acc) => sum + acc.balance, 0)
})

const currentMonth = dayjs().format('YYYY-MM')

const currentMonthRange = computed(() => {
  const start = dayjs().startOf('month').format('M月D日')
  const end = dayjs().endOf('month').format('M月D日')
  return `${start} - ${end}`
})

const monthlyTransactions = computed(() => {
  if (!props.semester) return 0
  return props.transactions
    .filter(t =>
      t.semesterId === props.semester.id &&
      dayjs(t.date).format('YYYY-MM') === currentMonth
    )
    .reduce((sum, t) => sum + t.amount, 0)
})

const monthlyFixedExpenses = computed(() => {
  if (!props.semester) return 0
  const start = dayjs(props.semester.startDate)
  const end = dayjs(props.semester.endDate)
  const totalMonths = end.diff(start, 'month', true)

  return props.fixedExpenses
    .filter(e => e.semesterId === props.semester.id)
    .reduce((sum, e) => {
      if (e.period === 'weekly') {
        return sum + (e.amount * 4.33)
      } else if (e.period === 'monthly') {
        return sum + e.amount
      } else if (e.period === 'once') {
        return sum + (e.amount / totalMonths)
      } else {
        return sum
      }
    }, 0)
})

const monthlyTotal = computed(() => {
  return monthlyTransactions.value + monthlyFixedExpenses.value
})

const monthlyBudget = computed(() => {
  if (!props.semester) return 0
  const start = dayjs(props.semester.startDate)
  const end = dayjs(props.semester.endDate)
  const months = end.diff(start, 'month', true)
  return props.semester.budget / months
})

const monthlyBalance = computed(() => {
  return monthlyBudget.value - monthlyTotal.value
})

const budgetUsedPercent = computed(() => {
  if (monthlyBudget.value === 0) return 0
  return Math.min((monthlyTotal.value / monthlyBudget.value) * 100, 100)
})

const recentTransactions = computed(() => {
  if (!props.semester) return []
  return props.transactions
    .filter(t => t.semesterId === props.semester.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
})

const formatCurrency = (amount, currency) => {
  return `${amount.toFixed(2)} ${currency}`
}

const formatDate = (date) => {
  return dayjs(date).format('MM月DD日 HH:mm')
}

const getProgressColor = (percent) => {
  if (percent < 70) return 'var(--success)'
  if (percent < 90) return 'var(--warning)'
  return 'var(--danger)'
}
</script>

<style scoped>
h2 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 0;
}

.month-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.month-info {
  text-align: right;
}

.month-range {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.month-budget {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.overview-stats {
  margin: 20px 0;
}

.overview-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}

.overview-item:last-child {
  border-bottom: none;
  font-weight: 600;
}

.progress-section {
  margin-top: 20px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.transactions-list {
  margin-top: 16px;
}

.transaction-category {
  font-weight: 500;
  margin-bottom: 4px;
}

.transaction-note {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.transaction-date {
  font-size: 12px;
  color: var(--text-secondary);
}

.transaction-amount {
  font-size: 18px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .month-header {
    flex-direction: column;
    gap: 12px;
  }

  .month-info {
    text-align: left;
  }
}
</style>

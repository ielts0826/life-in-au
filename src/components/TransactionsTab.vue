<template>
  <div class="transactions-tab">
    <div class="section-header">
      <h2>日常消费记录</h2>
      <button @click="$emit('add')" class="btn">+ 记一笔</button>
    </div>

    <div v-if="!semester" class="empty-state">
      <p>请先选择一个学期</p>
    </div>

    <template v-else>
      <div class="filters">
        <select v-model="filterMonth">
          <option value="">全部月份</option>
          <option v-for="month in availableMonths" :key="month" :value="month">
            {{ month }}
          </option>
        </select>

        <select v-model="filterCategory">
          <option value="">全部分类</option>
          <option v-for="cat in categories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <div class="summary-card card">
        <div class="summary-item">
          <span>消费笔数</span>
          <span>{{ filteredTransactions.length }}</span>
        </div>
        <div class="summary-item">
          <span>总消费</span>
          <span class="text-danger">-{{ totalAmount.toFixed(2) }} {{ semester.currency }}</span>
        </div>
      </div>

      <div v-if="filteredTransactions.length === 0" class="empty-state">
        <p>暂无消费记录</p>
      </div>

      <div v-else class="transactions-list">
        <div v-for="t in filteredTransactions" :key="t.id" class="transaction-card card">
          <div class="transaction-main">
            <div class="transaction-info">
              <div class="transaction-category">
                <span class="badge">{{ t.category }}</span>
              </div>
              <div class="transaction-note">{{ t.note || '无备注' }}</div>
              <div class="transaction-meta">
                <span>{{ formatDate(t.date) }}</span>
                <span>·</span>
                <span>{{ getAccountName(t.accountId) }}</span>
              </div>
            </div>
            <div class="transaction-right">
              <div class="transaction-amount text-danger">
                -{{ t.amount.toFixed(2) }} {{ t.currency }}
              </div>
              <div class="transaction-actions">
                <button @click="$emit('edit', t)" class="edit-btn">编辑</button>
                <button @click="$emit('delete', t)" class="delete-btn">删除</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import dayjs from 'dayjs'

const props = defineProps({
  transactions: Array,
  accounts: Array,
  semester: Object
})

defineEmits(['add', 'edit', 'delete'])

const filterMonth = ref('')
const filterCategory = ref('')

const semesterTransactions = computed(() => {
  if (!props.semester) return []
  return props.transactions
    .filter(t => t.semesterId === props.semester.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
})

const availableMonths = computed(() => {
  const months = new Set()
  semesterTransactions.value.forEach(t => {
    months.add(dayjs(t.date).format('YYYY-MM'))
  })
  return Array.from(months).sort().reverse()
})

const categories = computed(() => {
  const cats = new Set()
  semesterTransactions.value.forEach(t => cats.add(t.category))
  return Array.from(cats).sort()
})

const filteredTransactions = computed(() => {
  let result = semesterTransactions.value

  if (filterMonth.value) {
    result = result.filter(t => dayjs(t.date).format('YYYY-MM') === filterMonth.value)
  }

  if (filterCategory.value) {
    result = result.filter(t => t.category === filterCategory.value)
  }

  return result
})

const totalAmount = computed(() => {
  return filteredTransactions.value.reduce((sum, t) => sum + t.amount, 0)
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

.filters {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.summary-card {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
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
  font-size: 20px;
  font-weight: 600;
}

.transaction-card {
  margin-bottom: 12px;
}

.transaction-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.transaction-info {
  flex: 1;
}

.transaction-category {
  margin-bottom: 8px;
}

.transaction-note {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
}

.transaction-meta {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  gap: 8px;
}

.transaction-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.transaction-amount {
  font-size: 20px;
  font-weight: 600;
}

.transaction-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.edit-btn {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
}

.edit-btn:hover {
  text-decoration: underline;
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

@media (max-width: 768px) {
  .filters {
    grid-template-columns: 1fr;
  }

  .summary-card {
    grid-template-columns: 1fr;
  }
}
</style>

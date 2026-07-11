<template>
  <div class="accounts-tab">
    <div class="section-header">
      <h2>账户管理</h2>
      <button @click="$emit('add')" class="btn">+ 添加账户</button>
    </div>

    <div class="summary-card card">
      <div class="summary-item">
        <span>总余额 (AUD)</span>
        <span class="stat-value">{{ totalBalanceAUD.toFixed(2) }} AUD</span>
      </div>
      <div class="summary-item">
        <span>总余额 (CNY)</span>
        <span class="stat-value">{{ totalBalanceCNY.toFixed(2) }} CNY</span>
      </div>
    </div>

    <div v-if="accounts.length === 0" class="empty-state">
      <p>暂无账户</p>
    </div>

    <div v-else class="accounts-list">
      <div v-for="account in accounts" :key="account.id" class="account-card card">
        <div class="account-main">
          <div class="account-info">
            <div class="account-name">{{ account.name }}</div>
            <div class="account-currency">
              <span class="badge">{{ account.currency }}</span>
            </div>
          </div>
          <div class="account-right">
            <div class="account-balance">
              {{ account.balance.toFixed(2) }} {{ account.currency }}
            </div>
            <div class="account-actions">
              <button @click="$emit('edit', account)" class="btn btn-small btn-secondary">编辑</button>
              <button @click="$emit('delete', account)" class="btn btn-small btn-danger">删除</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  accounts: Array
})

defineEmits(['add', 'edit', 'delete'])

const totalBalanceAUD = computed(() => {
  return props.accounts
    .filter(a => a.currency === 'AUD')
    .reduce((sum, a) => sum + a.balance, 0)
})

const totalBalanceCNY = computed(() => {
  return props.accounts
    .filter(a => a.currency === 'CNY')
    .reduce((sum, a) => sum + a.balance, 0)
})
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

.stat-value {
  font-size: 24px;
  font-weight: 600;
}

.account-card {
  margin-bottom: 12px;
}

.account-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.account-info {
  flex: 1;
}

.account-name {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.account-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.account-balance {
  font-size: 24px;
  font-weight: 600;
}

.account-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .summary-card {
    grid-template-columns: 1fr;
  }
}
</style>

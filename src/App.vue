<template>
  <div class="app">
    <div class="header">
      <h1>生活费管理</h1>
      <div class="header-info">
        <SyncStatus :data="allData" @dataSync="handleDataSync" ref="syncRef" />
        <span class="exchange-rate" v-if="exchangeRate">
          汇率: 1 AUD = {{ exchangeRate.toFixed(2) }} CNY
          <button @click="refreshExchangeRate" class="btn btn-small">刷新</button>
        </span>
        <span class="date">{{ currentDate }}</span>
      </div>
    </div>

    <div class="tabs">
      <button
        class="tab"
        :class="{ active: currentTab === 'overview' }"
        @click="currentTab = 'overview'"
      >
        概览
      </button>
      <button
        class="tab"
        :class="{ active: currentTab === 'transactions' }"
        @click="currentTab = 'transactions'"
      >
        日常消费
      </button>
      <button
        class="tab"
        :class="{ active: currentTab === 'fixed' }"
        @click="currentTab = 'fixed'"
      >
        固定开销
      </button>
      <button
        class="tab"
        :class="{ active: currentTab === 'accounts' }"
        @click="currentTab = 'accounts'"
      >
        账户
      </button>
      <button
        class="tab"
        :class="{ active: currentTab === 'tuition' }"
        @click="currentTab = 'tuition'"
      >
        学费
      </button>
      <button
        class="tab"
        :class="{ active: currentTab === 'semesters' }"
        @click="currentTab = 'semesters'"
      >
        学期管理
      </button>
    </div>

    <div v-if="currentTab === 'overview'" class="overview">
      <OverviewTab
        :semester="currentSemester"
        :accounts="accounts"
        :fixedExpenses="fixedExpenses"
        :transactions="transactions"
        @addTransaction="showTransactionModal = true"
      />
    </div>

    <div v-if="currentTab === 'transactions'" class="transactions">
      <TransactionsTab
        :transactions="transactions"
        :accounts="accounts"
        :semester="currentSemester"
        @add="showTransactionModal = true"
        @edit="editTransaction"
        @delete="deleteTransaction"
      />
    </div>

    <div v-if="currentTab === 'fixed'" class="fixed-expenses">
      <FixedExpensesTab
        :expenses="fixedExpenses"
        :semester="currentSemester"
        @add="showFixedModal = true"
        @edit="editFixedExpense"
        @delete="deleteFixedExpense"
      />
    </div>

    <div v-if="currentTab === 'accounts'" class="accounts">
      <AccountsTab
        :accounts="accounts"
        @add="showAccountModal = true"
        @edit="editAccount"
        @delete="deleteAccount"
      />
    </div>

    <div v-if="currentTab === 'tuition'" class="tuition">
      <TuitionTab
        :tuitions="tuitions"
        :accounts="accounts"
        :semester="currentSemester"
        @add="showTuitionModal = true"
        @delete="deleteTuition"
      />
    </div>

    <div v-if="currentTab === 'semesters'" class="semesters">
      <SemestersTab
        :semesters="semesters"
        :currentSemesterId="currentSemesterId"
        @add="showSemesterModal = true"
        @edit="editSemester"
        @delete="deleteSemester"
        @setCurrent="setCurrentSemester"
      />
    </div>

    <TransactionModal
      v-if="showTransactionModal"
      :accounts="accounts"
      :semester="currentSemester"
      :transaction="editingTransaction"
      @save="saveTransaction"
      @close="closeTransactionModal"
    />

    <FixedExpenseModal
      v-if="showFixedModal"
      :expense="editingFixedExpense"
      :semester="currentSemester"
      @save="saveFixedExpense"
      @close="closeFixedModal"
    />

    <AccountModal
      v-if="showAccountModal"
      :account="editingAccount"
      @save="saveAccount"
      @close="closeAccountModal"
    />

    <SemesterModal
      v-if="showSemesterModal"
      :semester="editingSemester"
      @save="saveSemester"
      @close="closeSemesterModal"
    />

    <TuitionModal
      v-if="showTuitionModal"
      :accounts="accounts"
      :semester="currentSemester"
      @save="saveTuition"
      @close="closeTuitionModal"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import { getAllItems, addItem, updateItem, deleteItem, getSetting, setSetting } from './db.js'
import { getExchangeRate } from './exchange.js'
import OverviewTab from './components/OverviewTab.vue'
import TransactionsTab from './components/TransactionsTab.vue'
import FixedExpensesTab from './components/FixedExpensesTab.vue'
import AccountsTab from './components/AccountsTab.vue'
import SemestersTab from './components/SemestersTab.vue'
import TuitionTab from './components/TuitionTab.vue'
import TransactionModal from './components/TransactionModal.vue'
import FixedExpenseModal from './components/FixedExpenseModal.vue'
import AccountModal from './components/AccountModal.vue'
import SemesterModal from './components/SemesterModal.vue'
import TuitionModal from './components/TuitionModal.vue'
import SyncStatus from './components/SyncStatus.vue'

const currentTab = ref('overview')
const currentDate = ref(dayjs().format('YYYY年MM月DD日'))
const exchangeRate = ref(null)

const semesters = ref([])
const accounts = ref([])
const fixedExpenses = ref([])
const transactions = ref([])
const tuitions = ref([])
const currentSemesterId = ref(null)

const showTransactionModal = ref(false)
const showFixedModal = ref(false)
const showAccountModal = ref(false)
const showSemesterModal = ref(false)
const showTuitionModal = ref(false)

const editingTransaction = ref(null)
const editingFixedExpense = ref(null)
const editingAccount = ref(null)
const editingSemester = ref(null)
const syncRef = ref(null)

const allData = computed(() => ({
  semesters: semesters.value,
  accounts: accounts.value,
  fixedExpenses: fixedExpenses.value,
  transactions: transactions.value,
  tuitions: tuitions.value,
  currentSemesterId: currentSemesterId.value
}))

const currentSemester = computed(() => {
  return semesters.value.find(s => s.id === currentSemesterId.value)
})

const loadData = async () => {
  semesters.value = await getAllItems('semesters')
  accounts.value = await getAllItems('accounts')
  fixedExpenses.value = await getAllItems('fixedExpenses')
  transactions.value = await getAllItems('transactions')
  tuitions.value = await getAllItems('tuitions')

  const savedSemesterId = await getSetting('currentSemesterId')
  if (savedSemesterId && semesters.value.find(s => s.id === savedSemesterId)) {
    currentSemesterId.value = savedSemesterId
  } else if (semesters.value.length > 0) {
    currentSemesterId.value = semesters.value[0].id
  }
}

const handleDataSync = async (syncedData) => {
  if (syncedData.semesters) semesters.value = syncedData.semesters
  if (syncedData.accounts) accounts.value = syncedData.accounts
  if (syncedData.fixedExpenses) fixedExpenses.value = syncedData.fixedExpenses
  if (syncedData.transactions) transactions.value = syncedData.transactions
  if (syncedData.tuitions) tuitions.value = syncedData.tuitions
  if (syncedData.currentSemesterId) currentSemesterId.value = syncedData.currentSemesterId
}

const refreshExchangeRate = async () => {
  exchangeRate.value = await getExchangeRate()
}

const saveTransaction = async (transaction) => {
  if (transaction.id) {
    await updateItem('transactions', transaction)
  } else {
    await addItem('transactions', transaction)
  }

  await loadData()
  closeTransactionModal()
}

const editTransaction = (transaction) => {
  editingTransaction.value = { ...transaction }
  showTransactionModal.value = true
}

const deleteTransaction = async (transaction) => {
  if (confirm('确定要删除这笔消费记录吗？')) {
    const index = transactions.value.findIndex(t => t.id === transaction.id)
    if (index > -1) {
      transactions.value.splice(index, 1)
    }

    await deleteItem('transactions', transaction.id)
    await loadData()
  }
}

const saveFixedExpense = async (expense) => {
  if (expense.id) {
    await updateItem('fixedExpenses', expense)
  } else {
    await addItem('fixedExpenses', expense)
  }
  await loadData()
  closeFixedModal()
}

const editFixedExpense = (expense) => {
  editingFixedExpense.value = { ...expense }
  showFixedModal.value = true
}

const deleteFixedExpense = async (expense) => {
  if (confirm('确定要删除这项固定开销吗？')) {
    await deleteItem('fixedExpenses', expense.id)
    await loadData()
  }
}

const saveAccount = async (account) => {
  if (account.id) {
    await updateItem('accounts', account)
  } else {
    await addItem('accounts', account)
  }
  await loadData()
  closeAccountModal()
}

const editAccount = (account) => {
  editingAccount.value = { ...account }
  showAccountModal.value = true
}

const deleteAccount = async (account) => {
  if (confirm('确定要删除这个账户吗？')) {
    await deleteItem('accounts', account.id)
    await loadData()
  }
}

const saveSemester = async (semester) => {
  if (semester.id) {
    await updateItem('semesters', semester)
  } else {
    const id = await addItem('semesters', semester)
    if (semesters.value.length === 0) {
      currentSemesterId.value = id
      await setSetting('currentSemesterId', id)
    }
  }
  await loadData()
  closeSemesterModal()
}

const editSemester = (semester) => {
  editingSemester.value = { ...semester }
  showSemesterModal.value = true
}

const deleteSemester = async (semester) => {
  if (confirm('确定要删除这个学期吗？所有相关数据也会被删除。')) {
    await deleteItem('semesters', semester.id)

    const relatedTransactions = transactions.value.filter(t => t.semesterId === semester.id)
    for (const t of relatedTransactions) {
      await deleteItem('transactions', t.id)
    }

    const relatedExpenses = fixedExpenses.value.filter(e => e.semesterId === semester.id)
    for (const e of relatedExpenses) {
      await deleteItem('fixedExpenses', e.id)
    }

    if (currentSemesterId.value === semester.id) {
      currentSemesterId.value = null
    }

    await loadData()
  }
}

const setCurrentSemester = async (semesterId) => {
  currentSemesterId.value = semesterId
  await setSetting('currentSemesterId', semesterId)
}

const closeTransactionModal = () => {
  showTransactionModal.value = false
  editingTransaction.value = null
}

const closeFixedModal = () => {
  showFixedModal.value = false
  editingFixedExpense.value = null
}

const closeAccountModal = () => {
  showAccountModal.value = false
  editingAccount.value = null
}

const closeSemesterModal = () => {
  showSemesterModal.value = false
  editingSemester.value = null
}

const saveTuition = async (tuition) => {
  await addItem('tuitions', tuition)

  const account = accounts.value.find(a => a.id === tuition.accountId)
  if (account) {
    account.balance -= tuition.amount
    await updateItem('accounts', account)
  }

  await loadData()
  closeTuitionModal()
}

const deleteTuition = async (tuition) => {
  if (confirm('确定要删除这条学费记录吗？删除后账户余额将恢复。')) {
    await deleteItem('tuitions', tuition.id)

    const account = accounts.value.find(a => a.id === tuition.accountId)
    if (account) {
      account.balance += tuition.amount
      await updateItem('accounts', account)
    }

    await loadData()
  }
}

const closeTuitionModal = () => {
  showTuitionModal.value = false
}

onMounted(async () => {
  await loadData()
  await refreshExchangeRate()

  setInterval(() => {
    currentDate.value = dayjs().format('YYYY年MM月DD日')
  }, 60000)
})
</script>

<style scoped>
.app {
  min-height: 100vh;
}

h1 {
  font-size: 28px;
  font-weight: 600;
}

.header-info {
  display: flex;
  gap: 20px;
  align-items: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.exchange-rate {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>

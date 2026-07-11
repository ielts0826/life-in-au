<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ transaction ? '编辑消费' : '记一笔' }}</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>金额 *</label>
          <input
            v-model.number="form.amount"
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="0.00"
          />
        </div>

        <div class="form-group">
          <label>币种 *</label>
          <select v-model="form.currency" required>
            <option value="AUD">AUD</option>
            <option value="CNY">CNY</option>
          </select>
        </div>

        <div class="form-group">
          <label>分类 *</label>
          <input
            v-model="form.category"
            type="text"
            required
            placeholder="如：饮食、交通、服饰"
            list="category-suggestions"
          />
          <datalist id="category-suggestions">
            <option value="饮食"></option>
            <option value="交通"></option>
            <option value="服饰"></option>
            <option value="娱乐"></option>
            <option value="学习"></option>
            <option value="日用"></option>
            <option value="医疗"></option>
            <option value="其他"></option>
          </datalist>
        </div>

        <div class="form-group">
          <label>备注</label>
          <textarea
            v-model="form.note"
            rows="3"
            placeholder="记录一下这笔消费的详细信息"
          ></textarea>
        </div>

        <div class="form-group">
          <label>账户 *</label>
          <select v-model.number="form.accountId" required>
            <option value="" disabled>选择账户</option>
            <option v-for="account in accounts" :key="account.id" :value="account.id">
              {{ account.name }} ({{ account.balance.toFixed(2) }} {{ account.currency }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>日期时间 *</label>
          <input
            v-model="form.date"
            type="datetime-local"
            required
          />
        </div>

        <div class="form-actions">
          <button type="button" @click="$emit('close')" class="btn btn-secondary">取消</button>
          <button type="submit" class="btn">保存</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import dayjs from 'dayjs'

const props = defineProps({
  transaction: Object,
  accounts: Array,
  semester: Object
})

const emit = defineEmits(['save', 'close'])

const form = ref({
  amount: 0,
  currency: 'AUD',
  category: '',
  note: '',
  accountId: '',
  date: dayjs().format('YYYY-MM-DDTHH:mm'),
  semesterId: null
})

onMounted(() => {
  if (props.transaction) {
    form.value = {
      ...props.transaction,
      date: dayjs(props.transaction.date).format('YYYY-MM-DDTHH:mm')
    }
  } else {
    form.value.semesterId = props.semester?.id
    if (props.accounts.length > 0) {
      form.value.accountId = props.accounts[0].id
    }
  }
})

const handleSubmit = () => {
  const data = {
    ...form.value,
    date: new Date(form.value.date).toISOString()
  }

  if (props.transaction) {
    data.id = props.transaction.id
  }

  emit('save', data)
}
</script>

<style scoped>
.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.form-actions button {
  flex: 1;
}
</style>

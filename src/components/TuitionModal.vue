<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">记录学费</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>学费名称</label>
          <input
            v-model="form.name"
            type="text"
            placeholder="如：2024 S2 学费、注册费"
          />
        </div>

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
          <label>从哪个账户支付 *</label>
          <select v-model.number="form.accountId" required>
            <option value="" disabled>选择账户</option>
            <option v-for="account in accounts" :key="account.id" :value="account.id">
              {{ account.name }} ({{ account.balance.toFixed(2) }} {{ account.currency }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>备注</label>
          <textarea
            v-model="form.note"
            rows="3"
            placeholder="记录学费相关信息"
          ></textarea>
        </div>

        <div class="form-group">
          <label>支付日期 *</label>
          <input
            v-model="form.date"
            type="datetime-local"
            required
          />
        </div>

        <div class="info-box">
          <strong>提示：</strong>
          <p>记录学费后，会从选择的账户中扣除相应金额。</p>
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
  accounts: Array,
  semester: Object
})

const emit = defineEmits(['save', 'close'])

const form = ref({
  name: '',
  amount: 0,
  currency: 'AUD',
  accountId: '',
  note: '',
  date: dayjs().format('YYYY-MM-DDTHH:mm'),
  semesterId: null
})

onMounted(() => {
  form.value.semesterId = props.semester?.id
  if (props.accounts.length > 0) {
    form.value.accountId = props.accounts[0].id
  }
})

const handleSubmit = () => {
  const data = {
    ...form.value,
    date: new Date(form.value.date).toISOString()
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

.info-box {
  background: var(--background);
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 16px;
}

.info-box p {
  margin-top: 8px;
  color: var(--text-secondary);
}
</style>

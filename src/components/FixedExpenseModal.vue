<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ expense ? '编辑固定开销' : '添加固定开销' }}</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>名称 *</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="如：房租、水电、网费"
            list="expense-suggestions"
          />
          <datalist id="expense-suggestions">
            <option value="房租"></option>
            <option value="水电费"></option>
            <option value="网费"></option>
            <option value="电话费"></option>
            <option value="保险"></option>
            <option value="健身房会员"></option>
            <option value="流媒体订阅"></option>
          </datalist>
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
          <label>周期 *</label>
          <select v-model="form.period" required>
            <option value="weekly">每周</option>
            <option value="monthly">每月</option>
            <option value="once">一次性</option>
          </select>
        </div>

        <div class="info-box">
          <strong>提示：</strong>
          <ul>
            <li>每周：金额会自动按 4.33 周计算月均开销</li>
            <li>每月：直接计入月度预算</li>
            <li>一次性：总金额平摊到整个学期的每个月</li>
          </ul>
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

const props = defineProps({
  expense: Object,
  semester: Object
})

const emit = defineEmits(['save', 'close'])

const form = ref({
  name: '',
  amount: 0,
  currency: 'AUD',
  period: 'monthly',
  semesterId: null
})

onMounted(() => {
  if (props.expense) {
    form.value = { ...props.expense }
  } else {
    form.value.semesterId = props.semester?.id
  }
})

const handleSubmit = () => {
  const data = { ...form.value }

  if (props.expense) {
    data.id = props.expense.id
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

.info-box ul {
  margin: 8px 0 0 20px;
  color: var(--text-secondary);
}

.info-box li {
  margin: 4px 0;
}
</style>

<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ account ? '编辑账户' : '添加账户' }}</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>账户名称 *</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="如：中国银行、BOC、支付宝"
          />
        </div>

        <div class="form-group">
          <label>余额 *</label>
          <input
            v-model.number="form.balance"
            type="number"
            step="0.01"
            required
            placeholder="0.00"
          />
        </div>

        <div class="form-group">
          <label>币种 *</label>
          <select v-model="form.currency" required>
            <option value="AUD">AUD (澳元)</option>
            <option value="CNY">CNY (人民币)</option>
          </select>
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
  account: Object
})

const emit = defineEmits(['save', 'close'])

const form = ref({
  name: '',
  balance: 0,
  currency: 'AUD'
})

onMounted(() => {
  if (props.account) {
    form.value = { ...props.account }
  }
})

const handleSubmit = () => {
  const data = { ...form.value }

  if (props.account) {
    data.id = props.account.id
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

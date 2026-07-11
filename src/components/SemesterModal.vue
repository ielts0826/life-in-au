<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ semester ? '编辑学期' : '创建学期' }}</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>学期名称 *</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="如：2024 S1、2024 S2"
          />
        </div>

        <div class="grid grid-2">
          <div class="form-group">
            <label>开始日期 *</label>
            <input
              v-model="form.startDate"
              type="date"
              required
            />
          </div>

          <div class="form-group">
            <label>结束日期 *</label>
            <input
              v-model="form.endDate"
              type="date"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label>总预算 *</label>
          <input
            v-model.number="form.budget"
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="本学期总生活费"
          />
        </div>

        <div class="form-group">
          <label>币种 *</label>
          <select v-model="form.currency" required>
            <option value="AUD">AUD (澳元)</option>
            <option value="CNY">CNY (人民币)</option>
          </select>
        </div>

        <div class="info-box">
          <strong>提示：</strong>
          <p>学期预算将用于计算每月可用额度和盈余情况。</p>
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
  semester: Object
})

const emit = defineEmits(['save', 'close'])

const form = ref({
  name: '',
  startDate: dayjs().format('YYYY-MM-DD'),
  endDate: dayjs().add(4, 'month').format('YYYY-MM-DD'),
  budget: 0,
  currency: 'AUD'
})

onMounted(() => {
  if (props.semester) {
    form.value = {
      ...props.semester,
      startDate: dayjs(props.semester.startDate).format('YYYY-MM-DD'),
      endDate: dayjs(props.semester.endDate).format('YYYY-MM-DD')
    }
  }
})

const handleSubmit = () => {
  if (new Date(form.value.endDate) <= new Date(form.value.startDate)) {
    alert('结束日期必须晚于开始日期')
    return
  }

  const data = {
    ...form.value,
    startDate: new Date(form.value.startDate).toISOString(),
    endDate: new Date(form.value.endDate).toISOString()
  }

  if (props.semester) {
    data.id = props.semester.id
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

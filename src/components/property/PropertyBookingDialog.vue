<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Property } from '../../types/property'

const props = defineProps<{
  property: Property
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

const form = ref({ date: '', time: '', name: '', email: '', phone: '', message: '' })
const errors = ref<Record<string, string>>({})
const confirmation = ref(false)

watch(() => props.open, (open) => {
  if (!open) return
  errors.value = {}
})

function close() {
  emit('update:open', false)
}

function submitBooking() {
  errors.value = {}

  if (!form.value.date) errors.value.date = 'Choose a date'
  if (!form.value.time) errors.value.time = 'Choose a time'
  if (!form.value.name.trim()) errors.value.name = 'Enter your name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) errors.value.email = 'Enter a valid email'
  if (form.value.phone.replace(/\D/g, '').length < 7) errors.value.phone = 'Enter a valid phone'
  if (Object.keys(errors.value).length) return

  const requests = JSON.parse(localStorage.getItem('ie-bookings') || '[]')
  requests.push({
    propertyId: props.property.id,
    ...form.value,
    createdAt: new Date().toISOString(),
  })
  localStorage.setItem('ie-bookings', JSON.stringify(requests))
  confirmation.value = true
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="close">
    <div class="modal booking-modal">
      <button class="modal-close" aria-label="Close booking dialog" @click="close">×</button>

      <template v-if="!confirmation">
        <p class="eyebrow">PRIVATE VIEWING</p>
        <h2>Request a visit</h2>
        <p>{{ property.title }}</p>

        <form novalidate @submit.prevent="submitBooking">
          <div class="dual-fields">
            <label>
              Date
              <input v-model="form.date" type="date" />
              <small>{{ errors.date }}</small>
            </label>
            <label>
              Time
              <select v-model="form.time">
                <option value="">Select</option>
                <option>09:30</option>
                <option>11:00</option>
                <option>14:30</option>
                <option>17:00</option>
              </select>
              <small>{{ errors.time }}</small>
            </label>
          </div>

          <label>Full name<input v-model="form.name" /><small>{{ errors.name }}</small></label>
          <label>Email<input v-model="form.email" type="email" /><small>{{ errors.email }}</small></label>
          <label>Phone<input v-model="form.phone" type="tel" /><small>{{ errors.phone }}</small></label>
          <label>Message<textarea v-model="form.message" rows="3"></textarea></label>
          <button class="primary" type="submit">Submit viewing request</button>
        </form>
      </template>

      <div v-else class="confirmation">
        <span>✓</span>
        <h2>Request received</h2>
        <p>Your demo request is saved locally. This is not a confirmed appointment.</p>
        <button class="primary" @click="close">Done</button>
      </div>
    </div>
  </div>
</template>

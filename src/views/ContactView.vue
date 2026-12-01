<script setup lang="ts">
import { ref } from 'vue'
const form = ref({ name: '', email: '', phone: '', message: '' })
const errors = ref<Record<string, string>>({})
const sent = ref(false)
function submit() {
  errors.value = {}
  if (!form.value.name.trim()) errors.value.name = 'Enter your name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) errors.value.email = 'Enter a valid email'
  if (!form.value.message.trim()) errors.value.message = 'Enter a message'
  if (Object.keys(errors.value).length) return
  localStorage.setItem('ie-contact-last', JSON.stringify({ ...form.value, createdAt: new Date().toISOString() }))
  sent.value = true
}
</script>

<template>
  <section class="contact-view">
    <div class="contact-intro"><p class="eyebrow">PRIVATE INQUIRIES</p><h1>Begin a conversation.</h1><p>Architectural advisory · Private viewings · International property</p><div><span>NEW YORK / 09:00—18:00</span><span>CLIENT@INFINITEESTATE.COM</span></div></div>
    <div v-if="!sent" class="contact-form"><h2>Send an inquiry</h2><form @submit.prevent="submit" novalidate><label>Full name<input v-model="form.name" /><small>{{ errors.name }}</small></label><label>Email<input v-model="form.email" type="email" /><small>{{ errors.email }}</small></label><label>Phone <em>optional</em><input v-model="form.phone" type="tel" /></label><label>Message<textarea v-model="form.message" rows="5"></textarea><small>{{ errors.message }}</small></label><button class="primary" type="submit">Send inquiry</button></form></div>
    <div v-else class="contact-confirmation"><span>✓</span><h2>Inquiry received</h2><p>Your demo inquiry is saved locally.</p><button class="text-action" @click="sent = false">Send another →</button></div>
  </section>
</template>

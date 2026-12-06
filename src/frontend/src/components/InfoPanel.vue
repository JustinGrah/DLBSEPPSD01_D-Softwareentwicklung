<script setup>
defineProps({
  title: { type: String, default: 'Informationen' },
  message: { type: String, default: '' },
  placeholder: { type: String, default: 'Keine Hinweise' },
  variant: { type: String, default: 'default' }, // 'default' | 'info' | 'success' | 'error'
});

const headerClassMap = {
  default: 'bg-light text-dark',
  info: 'bg-light text-dark',
  success: 'bg-success-subtle text-success-emphasis',
  error: 'bg-danger-subtle text-danger-emphasis',
};
</script>

<template>
  <div class="card border-dark mb-4">
    <div class="card-header text-center py-2 border-dark" :class="headerClassMap[variant] || headerClassMap.default">
      {{ title }}
    </div>
    <div class="card-body" style="min-height: 110px; white-space: pre-line;">
      <slot>{{ message || placeholder }}</slot>
    </div>
  </div>
</template>
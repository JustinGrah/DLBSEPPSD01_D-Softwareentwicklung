<script setup>
import { RouterLink } from 'vue-router';

const navItems = [
  { to: '/', label: 'Übersicht' },
  { to: '/betreuung', label: 'Betreuung' },
  { to: '/verpflegung', label: 'Verpflegung' },
  { to: '/transport', label: 'Transport' },
];
</script>

<template>
  <aside class="bg-light border-end d-flex flex-column" style="width: 240px; min-height: 100vh;">
    <div class="p-3 border-bottom">
      <span class="fs-5 fw-semibold">Einsatzbetreuung</span>
    </div>
    <nav class="nav nav-pills flex-column p-2 gap-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-link text-dark"
        active-class="active text-white"
        exact-active-class="active text-white"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </aside>
</template>
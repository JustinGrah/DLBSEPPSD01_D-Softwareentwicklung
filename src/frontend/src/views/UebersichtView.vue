<script setup>
import KpiGrid from '../components/KpiGrid.vue';

defineProps({
  stats: { type: Object, required: true },
});
</script>

<template>
  <section>
    <KpiGrid
      :personen-gesamt="stats.personenGesamt"
      :transport="stats.transport"
      :an-betreuungsstelle="stats.anBetreuungsstelle"
    />
  </section>
</template>
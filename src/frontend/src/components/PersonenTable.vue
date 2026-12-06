<script setup>
defineProps({
  personen: { type: Array, required: true },
  selectedId: { type: [Number, String, null], default: null },
  emptyText: { type: String, default: 'Keine Einträge vorhanden' },
});

const emit = defineEmits(['select']);

function formatDateTime(val) {
  if (!val) return '–';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString('de-DE');
}
</script>

<template>
  <div class="table-responsive mb-4">
    <table class="table table-bordered table-hover align-middle border-dark mb-0">
      <thead class="table-light border-dark">
        <tr>
          <th>Vorname</th>
          <th>Nachname</th>
          <th>Betroffenen Nr.</th>
          <th>Status</th>
          <th>Registriert</th>
          <th>Ausregistriert</th>
          <th>Info</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="person in personen"
          :key="person.person_id"
          :class="{ 'table-active': person.person_id === selectedId }"
          style="cursor: pointer;"
          @click="emit('select', person.person_id)"
        >
          <td>{{ person.vorname }}</td>
          <td>{{ person.nachname }}</td>
          <td>{{ person.interne_kennung }}</td>
          <td>{{ person.status || 'Anwesend' }}</td>
          <td>{{ formatDateTime(person.erstellt_am) }}</td>
          <td>{{ formatDateTime(person.ausregistriert) }}</td>
          <td>{{ person.info || '–' }}</td>
        </tr>
        <tr v-if="personen.length === 0">
          <td colspan="7" class="text-center text-muted py-5">{{ emptyText }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
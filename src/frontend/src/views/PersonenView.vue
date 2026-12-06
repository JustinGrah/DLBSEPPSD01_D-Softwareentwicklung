<script setup>
import { ref, computed } from 'vue';
import { api } from '../services/api.js';
import PersonenTable from '../components/PersonenTable.vue';

const props = defineProps({
  einsatzId: { type: Number, default: 1 },
  personen: { type: Array, required: true },
});

const emit = defineEmits(['notify', 'person-added', 'person-deregistered']);

const selectedPersonId = ref(null);
const searchQuery = ref('');
const showRegisterForm = ref(false);
const newPerson = ref({ interne_kennung: '', vorname: '', nachname: '' });

const filteredPersonen = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return props.personen;
  return props.personen.filter(
    (p) =>
      String(p.vorname || '').toLowerCase().includes(q) ||
      String(p.nachname || '').toLowerCase().includes(q) ||
      String(p.interne_kennung || '').toLowerCase().includes(q)
  );
});

async function registerPerson() {
  try {
    const data = await api.registerPerson(props.einsatzId || 1, newPerson.value);
    emit('person-added', {
      ...data,
      status: 'Anwesend',
      ausregistriert: null,
      info: '',
    });
    newPerson.value = { interne_kennung: '', vorname: '', nachname: '' };
    showRegisterForm.value = false;
    emit('notify', `Betroffene Person ${data.interne_kennung} registriert`);
  } catch (e) {
    emit('notify', e.message, true);
  }
}

function deregisterSelected() {
  if (!selectedPersonId.value) {
    return emit('notify', 'Bitte zuerst eine Person in der Tabelle auswählen', true);
  }
  emit('person-deregistered', selectedPersonId.value);
}
</script>

<template>
  <section>
    <h1 class="h3 fw-normal mb-4">Modul: Personen</h1>

    <div class="d-flex justify-content-between align-items-start gap-3 mb-3 flex-wrap">
      <div class="d-flex flex-column gap-2">
        <button class="btn btn-outline-dark text-start" @click="showRegisterForm = !showRegisterForm">
          + Betroffenen Registrieren
        </button>
        <button class="btn btn-outline-dark text-start" @click="deregisterSelected">
          - Betroffenen Ausregistrieren
        </button>
      </div>

      <input
        v-model="searchQuery"
        type="text"
        class="form-control border-dark"
        style="max-width: 260px;"
        placeholder="Suche nach Name o. Nr"
      />
    </div>

    <div v-if="showRegisterForm" class="card border-secondary mb-4">
      <div class="card-body d-flex gap-2 flex-wrap">
        <input v-model="newPerson.vorname" type="text" class="form-control border-dark" style="max-width: 200px;" placeholder="Vorname" />
        <input v-model="newPerson.nachname" type="text" class="form-control border-dark" style="max-width: 200px;" placeholder="Nachname" />
        <input
          v-model="newPerson.interne_kennung"
          type="text"
          class="form-control border-dark"
          style="max-width: 240px;"
          placeholder="Betroffenen Nr. (z. B. 001-JD-BETR)"
        />
        <button class="btn btn-dark" @click="registerPerson">Speichern</button>
      </div>
    </div>

    <PersonenTable
      :personen="filteredPersonen"
      :selected-id="selectedPersonId"
      @select="selectedPersonId = $event"
    />
  </section>
</template>
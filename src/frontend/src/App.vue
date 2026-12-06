<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, RouterView } from 'vue-router';
import { api } from './services/api.js';
import SidebarNav from './components/SidebarNav.vue';

const route = useRoute();
const activeEinsatz = ref({ einsatz_id: null, bezeichnung: '0123456' });
const statusMessage = ref('');
const errorMessage = ref('');

const stats = ref({ personenGesamt: 0, transport: 0, anBetreuungsstelle: 0 });
const personen = ref([]);

function notify(msg, isError = false) {
  if (isError) {
    errorMessage.value = msg;
    statusMessage.value = '';
  } else {
    statusMessage.value = msg;
    errorMessage.value = '';
  }
}

async function createEinsatz() {
  const bez = window.prompt('Bezeichnung / Einsatz Nr. eingeben:', '0123456');
  if (!bez) return;
  try {
    activeEinsatz.value = await api.createEinsatz(bez.trim());
    notify(`Neuer Einsatz angelegt (ID: ${activeEinsatz.value.einsatz_id})`);
    await refreshDashboard();
  } catch (e) {
    notify(e.message, true);
  }
}

async function finishEinsatz() {
  if (!activeEinsatz.value.einsatz_id) return notify('Kein aktiver Einsatz vorhanden', true);
  try {
    activeEinsatz.value = await api.beendeEinsatz(activeEinsatz.value.einsatz_id);
    notify('Einsatz wurde beendet');
  } catch (e) {
    notify(e.message, true);
  }
}

function onPersonAdded(person) {
  personen.value.unshift(person);
  stats.value.personenGesamt += 1;
  stats.value.anBetreuungsstelle += 1;
}

function onPersonDeregistered(personId) {
  const p = personen.value.find((item) => item.person_id === personId);
  if (!p || p.status === 'Ausregistriert') return;
  p.status = 'Ausregistriert';
  p.ausregistriert = new Date().toISOString();
  stats.value.anBetreuungsstelle = Math.max(0, stats.value.anBetreuungsstelle - 1);
  notify(`${p.interne_kennung} ausregistriert`);
}

async function onTransportUpdated({ type, zielort }) {
  if (type === 'start') {
    stats.value.transport += 1;
    stats.value.anBetreuungsstelle = Math.max(0, stats.value.anBetreuungsstelle - 1);
  } else if (type === 'end') {
    stats.value.transport = Math.max(0, stats.value.transport - 1);
    if (zielort === 'Betreuungstelle') stats.value.anBetreuungsstelle += 1;
  }
  await refreshDashboard();
}

async function refreshDashboard() {
  try {
    const einsaetze = await api.getAktiveEinsaetze();
    if (Array.isArray(einsaetze) && einsaetze.length > 0) {
      activeEinsatz.value = einsaetze[0];
    }
    const transporte = await api.getTransporte();
    stats.value.transport = transporte.filter((t) => !t.ausstieg).length;
  } catch {
    // Backend ggf. noch nicht gestartet
  }
}

onMounted(refreshDashboard);
</script>

<template>
  <div class="d-flex min-vh-100 bg-white text-dark">
    <SidebarNav />

    <main class="flex-grow-1 p-4">
      <header class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div class="d-flex gap-2">
          <template v-if="route.name === 'uebersicht'">
            <button class="btn btn-outline-dark" @click="createEinsatz">Neuer Einsatz</button>
            <button class="btn btn-outline-dark" @click="finishEinsatz">Einsatz Beenden</button>
          </template>
        </div>
        <div class="fw-medium">
          Einsatz Nr. {{ activeEinsatz.bezeichnung || activeEinsatz.einsatz_id }}
        </div>
      </header>

      <div v-if="statusMessage" class="alert alert-success py-2">{{ statusMessage }}</div>
      <div v-if="errorMessage" class="alert alert-danger py-2">{{ errorMessage }}</div>

      <RouterView v-slot="{ Component }">
        <component
          :is="Component"
          :stats="stats"
          :einsatz-id="activeEinsatz.einsatz_id"
          :personen="personen"
          @notify="notify"
          @person-added="onPersonAdded"
          @person-deregistered="onPersonDeregistered"
          @transport-updated="onTransportUpdated"
        />
      </RouterView>
    </main>
  </div>
</template>
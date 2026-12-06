<script setup>
import { ref } from 'vue';
import { api } from '../services/api.js';

const emit = defineEmits(['notify', 'transport-updated']);

const kennungInput = ref('');
const personRow = ref(null);
const mahlzeiten = ref([]);
const kennzeichen = ref('');
const zielort = ref('');
const activeTransportId = ref(null);

function hasMeal(meal) {
  if (!personRow.value) return '–';
  return mahlzeiten.value.some((m) => m.mahlzeit === meal) ? 'Ausgegeben' : 'Offen';
}

async function lookupPerson() {
  const kennung = kennungInput.value.trim();
  if (!kennung) return;
  try {
    const vData = await api.getVerpflegungPerson(kennung);
    personRow.value = vData.person;
    mahlzeiten.value = vData.ausgegebene_mahlzeiten || [];

    const tData = await api.getTransporteByPerson(kennung);
    const offen = (tData.transporte || []).find((t) => !t.ausstieg);
    if (offen) {
      activeTransportId.value = offen.transport_id;
      kennzeichen.value = offen.kennzeichen;
      zielort.value = offen.zielort;
    } else {
      activeTransportId.value = null;
    }
    emit('notify', `Person ${vData.person.interne_kennung} geladen`);
  } catch (e) {
    personRow.value = null;
    mahlzeiten.value = [];
    emit('notify', e.message, true);
  }
}

async function handleEinstieg() {
  const kennung = (personRow.value?.interne_kennung || kennungInput.value).trim();
  if (!kennung || !kennzeichen.value.trim() || !zielort.value.trim()) {
    return emit('notify', 'Bitte Betroffenen Nr., Kennzeichen und Zielort angeben', true);
  }
  try {
    const data = await api.startTransport(kennung, kennzeichen.value.trim(), zielort.value.trim());
    activeTransportId.value = data.transport.transport_id;
    emit('notify', `Einstieg erfasst (Transport #${data.transport.transport_id})`);
    emit('transport-updated', { type: 'start', zielort: zielort.value });
  } catch (e) {
    emit('notify', e.message, true);
  }
}

async function handleAusstieg() {
  if (!activeTransportId.value) {
    return emit('notify', 'Kein offener Transport zum Aussteigen ausgewählt', true);
  }
  try {
    await api.beendeTransport(activeTransportId.value);
    const ziel = zielort.value;
    activeTransportId.value = null;
    emit('notify', 'Ausstieg erfasst');
    emit('transport-updated', { type: 'end', zielort: ziel });
  } catch (e) {
    emit('notify', e.message, true);
  }
}
</script>

<template>
  <section>
    <h1 class="h3 fw-normal mb-4">Modul: Transport</h1>

    <div class="d-flex gap-2 mb-3" style="max-width: 360px;">
      <input
        v-model="kennungInput"
        type="text"
        class="form-control border-dark"
        placeholder="Betroffenen Nr."
        @keyup.enter="lookupPerson"
      />
      <button class="btn btn-outline-dark" @click="lookupPerson">Laden</button>
    </div>

    <div class="table-responsive mb-4">
      <table class="table table-bordered align-middle border-dark mb-0">
        <thead class="table-light border-dark">
          <tr>
            <th>Vorname</th>
            <th>Nachname</th>
            <th>Betroffenen Nr.</th>
            <th>Frühstück</th>
            <th>Mittagessen</th>
            <th>Abendessen</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="personRow">
            <td>{{ personRow.vorname }}</td>
            <td>{{ personRow.nachname }}</td>
            <td>{{ personRow.interne_kennung }}</td>
            <td>{{ hasMeal('fruehstueck') }}</td>
            <td>{{ hasMeal('mittag') }}</td>
            <td>{{ hasMeal('abend') }}</td>
          </tr>
          <tr v-else>
            <td colspan="6" class="text-center text-muted py-4">Keine Person ausgewählt</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mb-4">
      <h2 class="h5 fw-normal mb-3">Transport Info:</h2>
      <div class="d-flex flex-column align-items-start gap-2" style="max-width: 280px;">
        <input
          v-model="kennzeichen"
          type="text"
          class="form-control border-dark"
          placeholder="Amtliches Kennzeichen"
        />

        <button
          type="button"
          class="btn w-100 text-start"
          :class="zielort === 'Betreuungstelle' ? 'btn-dark' : 'btn-outline-dark'"
          @click="zielort = 'Betreuungstelle'"
        >
          Transport Betreuungstelle
        </button>
        <button
          type="button"
          class="btn w-100 text-start"
          :class="zielort === 'Klinik' ? 'btn-dark' : 'btn-outline-dark'"
          @click="zielort = 'Klinik'"
        >
          Transport Klinik
        </button>
        <button
          type="button"
          class="btn w-100 text-start"
          :class="zielort === 'Zuhause' ? 'btn-dark' : 'btn-outline-dark'"
          @click="zielort = 'Zuhause'"
        >
          Transport Zuhause
        </button>
      </div>
    </div>

    <div class="d-flex justify-content-between align-items-center pt-3">
      <button type="button" class="btn btn-outline-dark px-4" @click="handleEinstieg">
        Einstieg
      </button>
      <button type="button" class="btn btn-outline-dark px-4" @click="handleAusstieg">
        Ausstieg
      </button>
    </div>
  </section>
</template>
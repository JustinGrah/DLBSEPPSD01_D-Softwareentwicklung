<script setup>
import { ref } from 'vue';
import { api } from '../services/api.js';
import InfoPanel from '../components/InfoPanel.vue';

const emit = defineEmits(['notify']);

const kennungInput = ref('');
const personData = ref(null);
const selectedMahlzeit = ref('mittag');
const infoText = ref('');
const infoVariant = ref('default');

function hasMeal(mahlzeit) {
  if (!personData.value) return '–';
  const found = (personData.value.ausgegebene_mahlzeiten || []).find(
    (m) => m.mahlzeit === mahlzeit
  );
  return found ? 'Ausgegeben' : 'Offen';
}

async function lookupPerson() {
  const kennung = kennungInput.value.trim();
  if (!kennung) return;
  try {
    const data = await api.getVerpflegungPerson(kennung);
    personData.value = data;
    const gebucht = (data.ausgegebene_mahlzeiten || []).map((m) => m.mahlzeit).join(', ');
    infoText.value = `Person: ${data.person.vorname} ${data.person.nachname} (${data.person.interne_kennung}) | Bereits heute: ${gebucht || 'keine'}`;
    infoVariant.value = 'info';
    emit('notify', `Person ${data.person.interne_kennung} geladen`);
  } catch (e) {
    personData.value = null;
    infoText.value = e.message;
    infoVariant.value = 'error';
    emit('notify', e.message, true);
  }
}

async function confirmMeal() {
  const kennung = (personData.value?.person?.interne_kennung || kennungInput.value).trim();
  if (!kennung) {
    infoText.value = 'Bitte zuerst eine Betroffenen Nr. eingeben';
    infoVariant.value = 'error';
    return emit('notify', infoText.value, true);
  }

  try {
    const data = await api.bucheMahlzeit(kennung, selectedMahlzeit.value);
    infoText.value = `Ausgabe gebucht: ${data.buchung.mahlzeit} für ${data.person.vorname} ${data.person.nachname} (${data.person.interne_kennung})`;
    infoVariant.value = 'success';
    await lookupPerson();
    emit('notify', `Mahlzeit '${data.buchung.mahlzeit}' bestätigt`);
  } catch (e) {
    infoText.value = e.message;
    infoVariant.value = 'error';
    emit('notify', e.message, true);
  }
}
</script>

<template>
  <section>
    <h1 class="h3 fw-normal mb-4">Modul: Verpflegung</h1>

    <div class="d-flex gap-2 mb-3" style="max-width: 360px;">
      <input
        v-model="kennungInput"
        type="text"
        class="form-control border-dark"
        placeholder="Betroffenen Nr."
        @keyup.enter="lookupPerson"
      />
      <button class="btn btn-outline-dark" @click="lookupPerson">Suchen</button>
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
          <tr v-if="personData">
            <td>{{ personData.person.vorname }}</td>
            <td>{{ personData.person.nachname }}</td>
            <td>{{ personData.person.interne_kennung }}</td>
            <td>{{ hasMeal('fruehstueck') }}</td>
            <td>{{ hasMeal('mittag') }}</td>
            <td>{{ hasMeal('abend') }}</td>
          </tr>
          <tr v-else>
            <td colspan="6" class="text-center text-muted py-4">
              Betroffenen Nr. eingeben, um Person anzuzeigen
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <InfoPanel :message="infoText" :variant="infoVariant" placeholder="Keine Hinweise" />

    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-2">
      <div class="btn-group" role="group" aria-label="Mahlzeit auswählen">
        <button
          type="button"
          class="btn"
          :class="selectedMahlzeit === 'fruehstueck' ? 'btn-dark' : 'btn-outline-dark'"
          @click="selectedMahlzeit = 'fruehstueck'"
        >
          Frühstück
        </button>
        <button
          type="button"
          class="btn"
          :class="selectedMahlzeit === 'mittag' ? 'btn-dark' : 'btn-outline-dark'"
          @click="selectedMahlzeit = 'mittag'"
        >
          Mittagsessen
        </button>
        <button
          type="button"
          class="btn"
          :class="selectedMahlzeit === 'abend' ? 'btn-dark' : 'btn-outline-dark'"
          @click="selectedMahlzeit = 'abend'"
        >
          Abendessen
        </button>
      </div>

      <button type="button" class="btn btn-outline-dark" @click="confirmMeal">
        Ausgabe Bestätigen
      </button>
    </div>
  </section>
</template>
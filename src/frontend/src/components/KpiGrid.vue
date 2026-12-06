<script setup>
defineProps({
  personenGesamt: { type: Number, default: 0 },
  transport: { type: Number, default: 0 },
  anBetreuungsstelle: { type: Number, default: 0 },
});
</script>

<template>
  <div class="row g-4 mt-4 text-center">
    <div class="col-md-4">
      <div class="card h-100 border-dark">
        <div class="card-body py-4">
          <div class="fs-5 mb-3">Personen Gesamt</div>
          <div class="fs-2 fw-semibold">{{ personenGesamt }}</div>
        </div>
      </div>
    </div>

    <div class="col-md-4">
      <div class="card h-100 border-dark">
        <div class="card-body py-4">
          <div class="fs-5 mb-3">Transport</div>
          <div class="fs-2 fw-semibold">{{ transport }}</div>
        </div>
      </div>
    </div>

    <div class="col-md-4">
      <div class="card h-100 border-dark">
        <div class="card-body py-4">
          <div class="fs-5 mb-3">An Betreuungstelle</div>
          <div class="fs-2 fw-semibold">{{ anBetreuungsstelle }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
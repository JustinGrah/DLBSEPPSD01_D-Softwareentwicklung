const API_BASE = 'http://localhost:3000/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `API-Fehler (${res.status})`);
  }
  return data;
}

export const api = {
  // Einsätze
  getAktiveEinsaetze: () => request('/einsaetze/aktiv'),
  createEinsatz: (bezeichnung) =>
    request('/einsaetze', {
      method: 'POST',
      body: JSON.stringify({ bezeichnung, beginn: new Date().toISOString() }),
    }),
  beendeEinsatz: (einsatzId) =>
    request(`/einsaetze/${einsatzId}/beenden`, { method: 'PATCH' }),

  // Personen
  registerPerson: (einsatzId, personData) =>
    request(`/person/${einsatzId}`, {
      method: 'POST',
      body: JSON.stringify(personData),
    }),

  // Verpflegung
  getVerpflegungPerson: (kennung) =>
    request(`/verpflegung/person/${encodeURIComponent(kennung)}`),
  bucheMahlzeit: (kennung, mahlzeit) =>
    request(`/verpflegung/buchen/${encodeURIComponent(kennung)}`, {
      method: 'POST',
      body: JSON.stringify({ mahlzeit }),
    }),

  // Transport
  getTransporte: () => request('/transport'),
  getTransporteByPerson: (kennung) =>
    request(`/transport/person/${encodeURIComponent(kennung)}`),
  startTransport: (kennung, kennzeichen, zielort) =>
    request(`/transport/${encodeURIComponent(kennung)}`, {
      method: 'POST',
      body: JSON.stringify({ kennzeichen, zielort }),
    }),
  beendeTransport: (transportId) =>
    request(`/transport/${transportId}/ausstieg`, { method: 'PATCH' }),
};
## Router /api/einsaetze

## Beispiele:
```
curl -X POST http://localhost:3000/api/einsaetze \
    -H "Content-Type: application/json" \
    -d '{
        "bezeichnung": "Notunterkunft Sporthalle Nord",
        "beginn": "2026-12-06 08:30:00",
        "ende": null
    }'

curl -X GET http://localhost:3000/api/einsaetze -H "Content-Type: application/json"
curl -X GET http://localhost:3000/api/einsaetze/aktiv -H "Content-Type: application/json"

curl -X PUT http://localhost:3000/api/einsaetze/{ID}/beenden -H "Content-Type: application/json"
```
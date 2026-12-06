## Router /api/personen

## Beispiele:
```
curl -X POST http://localhost:3000/api/personen/:einsatzId \
    -H "Content-Type: application/json" \
    -d '{
        "interne_kennung": "001-JD-BETR",
        "vorname": "John",
        "nachname": "Doe"
    }'

curl -X GET http://localhost:3000/api/personen/:einsatzId  -H "Content-Type: application/json"
```
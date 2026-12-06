# Wie wird die Datenbank installiert?

## Entfernen der Datenbank
```sql
DROP TABLE IF EXISTS essensmarke;
DROP TABLE IF EXISTS transport;
DROP TABLE IF EXISTS betroffene_person;
DROP TABLE IF EXISTS betreuungseinsatz;
```

## SQL Befehl zum erstellen der Datenbank
```sql
CREATE TABLE betreuungseinsatz (
  einsatz_id INT NOT NULL AUTO_INCREMENT,
  bezeichnung VARCHAR(255) NOT NULL,
  beginn DATETIME NOT NULL,
  ende DATETIME NULL,
  PRIMARY KEY (einsatz_id)
);

CREATE TABLE betroffene_person (
  person_id INT NOT NULL AUTO_INCREMENT,
  einsatz_id INT NOT NULL,
  interne_kennung VARCHAR(255) NOT NULL,
  vorname VARCHAR(255) NOT NULL,
  nachname VARCHAR(255) NOT NULL,
  erstellt_am DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (person_id),
  CONSTRAINT fk_person_einsatz
    FOREIGN KEY (einsatz_id) REFERENCES betreuungseinsatz(einsatz_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE essensmarke (
  marke_id INT NOT NULL AUTO_INCREMENT,
  person_id INT NOT NULL,
  mahlzeit VARCHAR(255) NOT NULL,
  ausgabe DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (marke_id),
  CONSTRAINT fk_essensmarke_person
    FOREIGN KEY (person_id) REFERENCES betroffene_person(person_id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE transport (
  transport_id INT NOT NULL AUTO_INCREMENT,
  person_id INT NOT NULL,
  zielort VARCHAR(255) NOT NULL,
  kennzeichen VARCHAR(255) NOT NULL,
  einstieg DATETIME NOT NULL,
  ausstieg DATETIME NULL,
  PRIMARY KEY (transport_id),
  CONSTRAINT fk_transport_person
    FOREIGN KEY (person_id) REFERENCES betroffene_person(person_id)
    ON DELETE CASCADE ON UPDATE CASCADE
);
```

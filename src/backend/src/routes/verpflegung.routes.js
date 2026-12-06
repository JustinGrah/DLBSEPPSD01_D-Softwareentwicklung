import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

// GET Router für /api/verpflegung/person/:interneKennung
router.get("/person/:interneKennung", async (req, res) => {
  try {
    const kennung = String(req.params.interneKennung || "").trim();

    if (!kennung) {
      return res
        .status(400)
        .json({ error: "interne_kennung ist erforderlich" });
    }

    const [personen] = await pool.execute(
      `SELECT person_id, einsatz_id, interne_kennung, vorname, nachname
            FROM betroffene_person
            WHERE interne_kennung = ?`,
      [kennung],
    );

    if (personen.length === 0) {
      return res
        .status(404)
        .json({ error: "Person mit dieser internen Kennung nicht gefunden" });
    }

    const person = personen[0];
    const [marken] = await pool.execute(
      `SELECT marke_id, mahlzeit, ausgabe
            FROM essensmarke
            WHERE person_id = ?
            ORDER BY ausgabe DESC`,
      [person.person_id],
    );

    res.json({
      person,
      ausgegebene_mahlzeiten: marken,
    });
  } catch (error) {
    console.error("Fehler beim Laden der Verpflegungsdaten:", error);
    res.status(500).json({ error: "Fehler beim Laden der Verpflegungsdaten" });
  }
});

router.post("/buchen/:interneKennung", async (req, res) => {
  try {
    const kennung = decodeURIComponent(
      String(req.params.interneKennung || ""),
    ).trim();
    const meal = String(req.body?.mahlzeit || "")
      .trim()
      .toLowerCase();

    if (!kennung) {
      return res
        .status(400)
        .json({ error: "interneKennung in der URL ist erforderlich" });
    }

    if (!ERLAUBTE_MAHLZEITEN.includes(meal)) {
      return res.status(400).json({
        error: "Ungültige mahlzeit. Erlaubt sind: fruehstueck, mittag, abend",
      });
    }

    const [personen] = await pool.execute(
      `SELECT person_id, einsatz_id, interne_kennung, vorname, nachname
            FROM betroffene_person
            WHERE interne_kennung = ?`,
      [kennung],
    );

    if (personen.length === 0) {
      return res
        .status(404)
        .json({ error: "Betroffene Person nicht gefunden" });
    }

    const person = personen[0];
    const [bereitsGebucht] = await pool.execute(
      `SELECT marke_id, ausgabe
            FROM essensmarke
            WHERE person_id = ?
                AND mahlzeit = ?
                AND DATE(ausgabe) = CURDATE()`,
      [person.person_id, meal],
    );

    if (bereitsGebucht.length > 0) {
      return res.status(409).json({
        error: `Mahlzeit '${meal}' wurde für ${person.interne_kennung} heute bereits ausgegeben`,
        buchung: bereitsGebucht[0],
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO essensmarke (person_id, mahlzeit, ausgabe)
            VALUES (?, ?, NOW())`,
      [person.person_id, meal],
    );

    const [createdRows] = await pool.execute(
      `SELECT marke_id, person_id, mahlzeit, ausgabe
            FROM essensmarke
            WHERE marke_id = ?`,
      [result.insertId],
    );

    res.status(201).json({
      person,
      buchung: createdRows[0],
    });
  } catch (error) {
    console.error("Fehler beim Buchen der Mahlzeit:", error);
    res.status(500).json({ error: "Fehler beim Buchen der Mahlzeit" });
  }
});

export default router;

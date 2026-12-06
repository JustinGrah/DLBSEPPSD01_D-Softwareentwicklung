import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

// GET Router für /api/transport
router.get("/", async (req, res) => {});

router.get("/person/:interneKennung", async (req, res) => {
  try {
    const kennung = decodeURIComponent(
      String(req.params.interneKennung || ""),
    ).trim();
    
    if (!kennung) {
      return res.status(400).json({ error: "interneKennung ist erforderlich" });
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
    const [fahrten] = await pool.execute(
      `SELECT transport_id, person_id, zielort, kennzeichen, einstieg, ausstieg
            FROM transport
            WHERE person_id = ?
            ORDER BY einstieg DESC`,
      [person.person_id],
    );

    res.json({
      person,
      transporte: fahrten,
    });
  } catch (error) {
    console.error("Fehler beim Laden der Personentransporte:", error);
    res.status(500).json({ error: "Fehler beim Laden der Personentransporte" });
  }
});

export default router;

import {Router} from 'express';
import pool from '../config/database.js';

const router = Router();

// GET Router für /api/personen/:einsatzId
router.get('/:einsatzId', async (req, res) => {
    try {
        const einsatzId = Number(req.params.einsatzId);

        if (!Number.isInteger(einsatzId) || einsatzId <= 0) {
            return res.status(400).json({ error: 'ungültige einsatz_id' });
        }

        const [existingRows] = await pool.execute(
            'SELECT person_id, einsatz_id, interne_kennung, vorname, nachname, erstellt_am FROM betroffene_person WHERE einsatz_id = ?',
            [einsatzId]
        );

        if (existingRows.length === 0) {
            return res.status(404).json({ error: 'einsatz oder keine personen zu dem einsatz gefunden' });
        }

        res.json(existingRows);
    } catch (error) {
        console.error('fehler beim abrufen von personen:', error);
        res.status(500).json({ error: 'fehler beim abrufen von personen' });
    }
});

router.post('/:einsatzId', async (req, res) => {
    try {
        const einsatzId = Number(req.params.einsatzId);

        if (!Number.isInteger(einsatzId) || einsatzId <= 0) {
            return res.status(400).json({ error: 'Ungültige einsatzId in der URL' });
        }

        const { interne_kennung, vorname, nachname } = req.body ?? {};

        if (!interne_kennung || !String(interne_kennung).trim()) {
            return res.status(400).json({ error: 'interne_kennung ist erforderlich' });
        }

        if (!vorname || !String(vorname).trim()) {
            return res.status(400).json({ error: 'vorname ist erforderlich' });
        }

        if (!nachname || !String(nachname).trim()) {
            return res.status(400).json({ error: 'nachname ist erforderlich' });
        }

        const [einsatzRows] = await pool.execute(
            'SELECT einsatz_id FROM betreuungseinsatz WHERE einsatz_id = ?',
            [einsatzId]
        );

        if (einsatzRows.length === 0) {
            return res.status(404).json({ error: 'Zugehöriger Betreuungseinsatz nicht gefunden' });
        }

        const [result] = await pool.execute(
            `INSERT INTO betroffene_person
                (einsatz_id, interne_kennung, vorname, nachname, erstellt_am)
            VALUES (?, ?, ?, ?, NOW())`,
            [
                einsatzId,
                String(interne_kennung).trim(),
                String(vorname).trim(),
                String(nachname).trim(),
            ]
        );
        const [createdRows] = await pool.execute(
            `SELECT person_id, einsatz_id, interne_kennung, vorname, nachname, erstellt_am
            FROM betroffene_person
            WHERE person_id = ?`,
            [result.insertId]
        );

        res.status(201).json(createdRows[0]);
    } catch (error) {
        console.error('Fehler beim Anlegen der betroffenen Person:', error);

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(404).json({ error: 'Referenzierter Einsatz existiert nicht' });
        }

        res.status(500).json({ error: 'Fehler beim Anlegen der betroffenen Person' });
    }
});

export default router;
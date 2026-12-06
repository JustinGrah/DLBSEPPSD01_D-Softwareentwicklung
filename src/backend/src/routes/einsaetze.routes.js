import {Router} from 'express';
import pool from '../config/database.js';

const router = Router();

// GET /api/einsaetze => Alle  Einsätze
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT einsatz_id, bezeichnung, beginn, ende
            FROM betreuungseinsatz
            ORDER BY beginn DESC`
        );
        res.json(rows);
    } catch (error) {
        console.error('Fehler beim Laden aller Einsätze:', error);
        res.status(500).json({ error: 'Fehler beim Laden der Einsätze' });
    }
});

// GET /api/einsaetze/aktiv => Alle aktiven Einsätze
router.get('/aktiv', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT einsatz_id, bezeichnung, beginn, ende
            FROM betreuungseinsatz
            WHERE (ende IS NULL or ende >= NOW())
            ORDER BY beginn DESC`
        );
        res.json(rows);
    } catch (error) {
        console.error('Fehler beim Laden aller Einsätze:', error);
        res.status(500).json({ error: 'Fehler beim Laden der Einsätze' });
    }
});


// POST /api/einsaetze => Erstellen eines Einsatz
router.post('/', async (req, res) => {
    try {
        const {bezeichnung, beginn, ende = null} = req.body;        
        // Prüfung ob alle Pflichtangaben übergeben wurden
        if (!bezeichnung || !String(bezeichnung).trim()) {
          return res.status(400).json({ error: 'bezeichnung ist erforderlich' });
        }       
        if (!beginn) {
          return res.status(400).json({ error: 'beginn ist erforderlich' });
        }       
        const startDate = new Date(beginn);
        if (Number.isNaN(startDate.getTime())) {
          return res.status(400).json({ error: 'beginn ist kein gültiges Datum' });
        }       
        let endDate = null;
        if (ende) {
          endDate = new Date(ende);
          if (Number.isNaN(endDate.getTime())) {
            return res.status(400).json({ error: 'ende ist kein gültiges Datum' });
          }
          if (endDate < startDate) {
            return res.status(400).json({ error: 'ende darf nicht vor beginn liegen' });
          }
        }       

        // 3. Datensatz per Prepared Statement in MariaDB speichern
        const [result] = await pool.execute(
          'INSERT INTO betreuungseinsatz (bezeichnung, beginn, ende) VALUES (?, ?, ?)',
          [String(bezeichnung).trim(), startDate, endDate]
        );      

        // 4. Neu angelegten Einsatz mit seiner erzeugten einsatz_id zurückgeben
        const [createdRows] = await pool.execute(
          'SELECT einsatz_id, bezeichnung, beginn, ende FROM betreuungseinsatz WHERE einsatz_id = ?',
          [result.insertId]
        );      
        res.status(201).json(createdRows[0]);
    } catch (error) {   
        console.error('Fehler beim Anlegen des Einsatzes:', error);
        res.status(500).json({ error: 'Datenbankfehler beim Speichern des Einsatzes' });
    }
});

router.put('/:einsatzId/beenden', async (req, res) => {
    try {
        const einsatzId = Number(req.params.einsatzId);

        if (!Number.isInteger(einsatzId) || einsatzId <= 0) {
        return res.status(400).json({ error: 'ungültige einsatz_id' });
        }

        const [existingRows] = await pool.execute(
            'SELECT einsatz_id, bezeichnung, beginn, ende FROM betreuungseinsatz WHERE einsatz_id = ?',
            [einsatzId]
        );

        if (existingRows.length === 0) {
            return res.status(404).json({ error: 'einsatz nicht gefunden' });
        }

        const einsatz = existingRows[0];

        if (einsatz.ende !== null) {
            return res.status(409).json({
                error: 'Einsatz ist bereits beendet und kann nicht erneut beendet werden',
                ende: einsatz.ende,
            });
        }

        const endDate = req.body?.ende ? new Date(req.body.ende) : new Date();

        if (Number.isNaN(endDate.getTime())) {
        return res.status(400).json({ error: 'ende ist kein gültiges Datum' });
        }

        const startDate = new Date(einsatz.beginn);

        if (endDate < startDate) {
            return res.status(400).json({ error: 'ende darf nicht vor beginn liegen' });
        }

        await pool.execute(
            'UPDATE betreuungseinsatz SET ende = ? WHERE einsatz_id = ?',
            [endDate, einsatzId]
        );

        const [updatedRows] = await pool.execute(
            'SELECT einsatz_id, bezeichnung, beginn, ende FROM betreuungseinsatz WHERE einsatz_id = ?',
            [einsatzId]
        );

        res.json(updatedRows[0]);
    } catch (error) {
        console.error('Fehler beim Beenden des Einsatzes:', error);
        res.status(500).json({ error: 'fehler beim Beenden des Einsatzes' });
    }
});

export default router;
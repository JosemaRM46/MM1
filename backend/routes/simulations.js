// routes/simulations.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { mm1Metrics } = require('../utils/calculations');

// Crear una nueva simulación y guardarla en la BD
router.post('/', async (req, res) => {
  try {
    // Extraer y convertir los datos del cuerpo
    const { nombre, lambda, mu, cs, cq } = req.body;

    // Validación básica
    if (!nombre || lambda == null || mu == null || cs == null || cq == null) {
      return res.status(400).json({ error: 'Faltan parámetros' });
    }

    if (!(Number(mu) > Number(lambda))) {
      return res.status(400).json({ error: 'Debe cumplirse mu > lambda' });
    }

    // Calcular métricas usando la función del utils
    const metrics = mm1Metrics(Number(lambda), Number(mu), Number(cs), Number(cq));

    // Insertar en la base de datos
    const [result] = await pool.execute(
      `INSERT INTO simulaciones 
       (nombre, lambda, mu, cs, cq, rho, ls, lq, ws, wq, ctq, cs_total, cts, p1, p3)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombre,
        lambda,
        mu,
        cs,
        cq,
        metrics.rho,
        metrics.ls,
        metrics.lq,
        metrics.ws,
        metrics.wq,
        metrics.ctq,
        metrics.cs_total,
        metrics.cts,
        metrics.p1,
        metrics.p3
      ]
    );

    const insertedId = result.insertId;

    // Respuesta exitosa
    res.status(201).json({ id: insertedId, ...metrics });

  } catch (err) {
    console.error('Error al crear simulación:', err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Obtener todas las simulaciones (historial)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT * FROM simulaciones ORDER BY fecha DESC`);
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener historial:', err);
    res.status(500).json({ error: 'Error al consultar la BD' });
  }
});

// Obtener una simulación por id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT * FROM simulaciones WHERE id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener simulación por ID:', err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Endpoint para comparar dos escenarios por id
router.post('/compare', async (req, res) => {
  try {
    const { idA, idB } = req.body;
    if (!idA || !idB) return res.status(400).json({ error: 'Se requieren idA e idB' });

    const [rows] = await pool.execute(`SELECT * FROM simulaciones WHERE id IN (?, ?)`, [idA, idB]);
    res.json(rows);
  } catch (err) {
    console.error('Error al comparar simulaciones:', err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

module.exports = router;
// routes/pdf.js — PDF profesional con tablas centradas y alineadas
const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const pool = require('../db');
const path = require('path');

function formatNumber(value, decimals = 4) {
  if (value == null) return 'N/A';
  return Number(value).toFixed(decimals);
}

// === PDF Individual ===
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || isNaN(id)) return res.status(400).send('ID inválido');

    const [rows] = await pool.execute(`SELECT * FROM simulaciones WHERE id = ?`, [id]);
    if (!rows.length) return res.status(404).send('No encontrado');
    const sim = rows[0];

    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    doc.registerFont('DejaVu', path.join(__dirname, '../fonts/DejaVuSans.ttf'));
    doc.font('DejaVu');

    res.setHeader('Content-disposition', `attachment; filename=simulacion_${id}.pdf`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);

    // Título
    doc.fontSize(20).text(`Simulación: ${sim.nombre}`, { align: 'center', underline: true });
    doc.moveDown(1);

    doc.fontSize(12).text(`Fecha: ${new Date(sim.fecha).toLocaleString()}`, { align: 'center' });
    doc.moveDown(1);

    // Datos en tabla
    const table = [
      ['Parámetro', 'Valor'],
      ['λ (lambda)', sim.lambda],
      ['μ (mu)', sim.mu],
      ['Cs', sim.cs],
      ['Cq', sim.cq],
      ['ρ', formatNumber(sim.rho)],
      ['Ls', formatNumber(sim.ls)],
      ['Lq', formatNumber(sim.lq)],
      ['Ws', formatNumber(sim.ws)],
      ['Wq', formatNumber(sim.wq)],
      ['CTQ', formatNumber(sim.ctq, 2)],
      ['CS total', formatNumber(sim.cs_total, 2)],
      ['CTS', formatNumber(sim.cts, 2)],
      ['P1', formatNumber(sim.p1)],
      ['P3', formatNumber(sim.p3)],
    ];

    // Dibujar tabla
    const startX = 100;
    const startY = doc.y;
    const col1Width = 200;
    const col2Width = 150;
    const rowHeight = 25;

    table.forEach((row, i) => {
      const y = startY + i * rowHeight;
      // Fondo alterno
      if (i % 2 === 0) doc.rect(startX, y, col1Width + col2Width, rowHeight).fill('#f0f0f0').fillColor('black');

      // Texto centrado
      doc.text(row[0], startX, y + 7, { width: col1Width, align: 'center' });
      doc.text(row[1], startX + col1Width, y + 7, { width: col2Width, align: 'center' });

      // Líneas de borde
      doc.rect(startX, y, col1Width + col2Width, rowHeight).stroke();
    });

    doc.end();
  } catch (err) {
    console.error('Error generando PDF individual:', err);
    res.status(500).send('Error generando PDF');
  }
});

// === PDF Comparación ===
router.post('/comparacion', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length !== 2) return res.status(400).json({ error: 'Enviar dos ids como [1, 2]' });

    const [rows] = await pool.execute(`SELECT * FROM simulaciones WHERE id IN (?, ?)`, ids);
    if (rows.length < 2) return res.status(404).json({ error: 'No se encuentran ambas simulaciones' });
    const [simA, simB] = rows;

    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    doc.registerFont('DejaVu', path.join(__dirname, '../fonts/DejaVuSans.ttf'));
    doc.font('DejaVu');

    res.setHeader('Content-disposition', `attachment; filename=comparacion_${ids[0]}_vs_${ids[1]}.pdf`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);

    // Título
    doc.fontSize(18).text(`Comparación: ${simA.nombre} vs ${simB.nombre}`, { align: 'center', underline: true });
    doc.moveDown(1);

    // Tabla comparativa
const params = [
  'lambda', 'mu', 'cs', 'cq', 'rho', 'ls', 'lq', 'ws', 'wq', 'ctq', 'cs_total', 'cts', 'p1', 'p3'
];
const labels = [
  'λ (lambda)', 'μ (mu)', 'Cs', 'Cq', 'ρ', 'Ls', 'Lq', 'Ws', 'Wq', 'CTQ', 'CS total', 'CTS', 'P1', 'P3'
];

const startX = 50;
let y = doc.y;
const colWidths = [(doc.page.width - 100) / 3, (doc.page.width - 100) / 3, (doc.page.width - 100) / 3];
const rowHeight = 25;

// Encabezado
doc.fontSize(12);
const header = ['Parámetro', simA.nombre, simB.nombre];
header.forEach((txt, i) => {
  doc.text(txt, startX + colWidths.slice(0, i).reduce((a,b)=>a+b,0), y + 7, { width: colWidths[i], align: 'center' });
});
// Dibujar bordes del encabezado
for (let i = 0; i < 3; i++) {
  doc.rect(startX + colWidths.slice(0,i).reduce((a,b)=>a+b,0), y, colWidths[i], rowHeight).stroke();
}
y += rowHeight;

// Filas
params.forEach((p, i) => {
  // Fondo alterno
  if (i % 2 === 0) doc.rect(startX, y, colWidths.reduce((a,b)=>a+b,0), rowHeight).fill('#f0f0f0').fillColor('black');

  const valA = formatNumber(simA[p]);
  const valB = formatNumber(simB[p]);
  const row = [labels[i], valA, valB];

  row.forEach((txt, j) => {
    doc.text(txt, startX + colWidths.slice(0,j).reduce((a,b)=>a+b,0), y + 7, { width: colWidths[j], align: 'center' });
    doc.rect(startX + colWidths.slice(0,j).reduce((a,b)=>a+b,0), y, colWidths[j], rowHeight).stroke(); // borde celda
  });

  y += rowHeight;
});


    doc.end();
  } catch (err) {
    console.error('Error generando PDF de comparación:', err);
    res.status(500).send('Error generando PDF de comparación');
  }
});

module.exports = router;
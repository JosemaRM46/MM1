// server.js — servidor principal
const express = require('express');
const cors = require('cors');
require('dotenv').config();


const app = express();
app.use(cors());
app.use(express.json());


const simulationsRouter = require('./routes/simulations');
const pdfRouter = require('./routes/pdf');


app.use('/api/simulations', simulationsRouter);
app.use('/api/pdf', pdfRouter);


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend escuchando en puerto ${PORT}`));
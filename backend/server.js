// server.js
require('dotenv').config(); // Cargar variables de entorno

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// Middleware para parsear JSON en las peticiones
app.use(express.json());

// Importar rutas
const paymentRoutes = require('./src/routes/paymentRoutes');

// Usar las rutas
app.use('/api', paymentRoutes);

// Endpoint de prueba
app.get('/', (req, res) => {
  res.send('API de pagos funcionando!');
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
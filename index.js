/**
 * CrystalTone - Local prototype server
 * Serves the 3D Sonic Crystallography prototype for local preview.
 * Run: npm install && npm start
 * Open: http://localhost:3000
 */

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Static files from current directory (for any assets)
app.use(express.static(__dirname, {
  index: false,
  extensions: ['html']
}));

// Root: serve the main prototype
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Legacy route: also serve the original filename
app.get('/sonic-crystallography', (req, res) => {
  res.sendFile(path.join(__dirname, 'sonic-crystallography-3d.html'));
});

// Avoid 404 when browser requests favicon (page already has inline favicon in HTML)
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log('');
  console.log('  CrystalTone - Prototype preview');
  console.log('  See Your Sound, Heal Your Frequency');
  console.log('');
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log('');
  console.log('  Press Ctrl+C to stop');
  console.log('');
});

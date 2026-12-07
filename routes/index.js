var express = require('express');
var router = express.Router();
const ALLOWED_ORIGINS = new Set([
  'http://localhost:27227',   // Vite/Tauri dev server (adjust port if needed)
  'http://127.0.0.1:27227',
  'tauri://localhost',       // Tauri production on Linux & macOS
  'http://tauri.localhost',  // Tauri production on Windows
  'https://tauri.localhost', // Tauri production on Windows (if useHttpsScheme: true)
]);
/* GET home page. */
router.get('/', function(req, res, next) {
    res.render("index", {title:"Overlays"})
});

module.exports = router;

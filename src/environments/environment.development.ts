export const environment = {
  production: false,

  // Backend Laravel
  URL_BACKEND: 'http://localhost:8000',
  URL_SERVICIOS: 'http://localhost:8000/api',
  URL_FRONTEND: 'http://localhost:4200',

  // Reverb (WebSocket sin SSL)
  reverbKey: 'app-key',              // mismo que REVERB_APP_KEY
  reverbHost: 'localhost',   // dominio del backend
  reverbPort: 8080,                  // puerto donde corre Reverb
  reverbSecure: false                   // indica que debe usar WSS
};

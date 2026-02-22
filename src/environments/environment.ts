export const environment = {
  production: false,

  // Backend Laravel
  URL_BACKEND: 'https://prosaludsocial.site',
  URL_SERVICIOS: 'https://prosaludsocial.site/api',
  URL_FRONTEND: 'https://www.prosaludsocial.site/',

  // Reverb (WebSocket sin SSL)
  reverbKey: 'app-key',              // mismo que REVERB_APP_KEY
  reverbHost: 'prosaludsocial.site',   // dominio del backend
  reverbPort: 8080,                  // puerto donde corre Reverb
  reverbSecure: true                   // indica que debe usar WSS
};

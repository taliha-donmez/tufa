// Yerel geliştirmede (localhost) kendi sunucuna, canlı yayında (Vercel/Render) Render sunucusuna bağlanır.
window.TUFA_SERVER_URL =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? ''
    : 'https://tufa.onrender.com';

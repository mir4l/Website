/* ================================================
   SNOWTOP — ZENTRALE EINSTELLUNGEN
   Alles, was sich bis zum Launch noch ändert, steht hier.
   ================================================ */
window.APP_CONFIG = {
  // App-Name (erscheint auf der Seite, im Tab-Titel, in Buttons).
  name: 'Snowtop',

  // App-Store-Link. Leer lassen = Button zeigt "Bald im Mac App Store".
  // Beispiel: 'https://apps.apple.com/app/snowtop/id1234567890'
  appStoreUrl: '',

  // Preis — PLATZHALTER, noch nicht final.
  price: { de: '1,99 €', en: '€1.99' },

  // Support-Kontakt — vom User einzutragen (z. B. eine E-Mail-Adresse).
  // Leer lassen = Seite zeigt "Kontakt folgt in Kürze".
  supportEmail: '',

  // Hero-Video (z. B. TikTok-Clip als MP4/WebM, relativ zu diesem Ordner,
  // etwa 'assets/hero.mp4'). Leer lassen = illustrierte Desktop-Vorschau.
  heroVideo: '',
  heroPoster: '',

  // Hochformat-Clips (TikTok/Shorts) direkt unter dem Hero.
  // Leer lassen = Platzhalter-Karten. Sobald hier Clips stehen, ersetzen sie die Platzhalter.
  // Beispiel:
  // { src: 'assets/clips/schneemann.mp4', poster: 'assets/clips/schneemann.jpg',
  //   caption: { de: 'Mein erster Schneemann', en: 'Building my first snowman' } },
  shorts: [
  ],
};

/* URL-PFAD: Der Pfad (givu.top/snowtop) ist der Name dieses Ordners.
   Zum Umbenennen: Ordner "snowtop" umbenennen und den Link in der
   Navigation von /index.html (Eintrag "Snowtop") anpassen. Alle Links
   innerhalb dieses Ordners sind relativ und funktionieren weiter. */

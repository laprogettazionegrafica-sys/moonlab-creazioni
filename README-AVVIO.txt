MOONLAB CREAZIONI — STRUTTURA STATICA + BUILD TAILWIND CLI

1. Compilazione locale su Mac (richiede Node.js):
   npm install
   npm run build

2. Verifica sintassi JavaScript:
   node --check assets/js/config.js assets/js/ui.js assets/js/catalog.js assets/js/customizer.js assets/js/cart.js assets/js/wheel.js scripts/build.js

3. Impostazioni Netlify consigliate:
   - Build command: npm run build
   - Publish directory: .

4. Segnaposto TODO rimanenti da completare quando pronti:
   - Email di contatto in assets/js/config.js, privacy.html, termini.html e scripts/build.js
   - File font .woff2 in assets/fonts/
   - Foto prodotti mancanti in img/ e immagine social img/og-share.jpg (1200x630)
   - Composizione materiali in data/products.json

(function (window) {
  "use strict";

  /*
   * Unica fonte di configurazione per contatti, social, SEO, ruota e dati attività.
   * Tutti i campi presenti in MOONLAB_CONFIG devono essere usati da build.js e dagli script client.
   * Nota: la ruota sconti lato client non può impedire la manipolazione del browser;
   * il regolamento va verificato con un commercialista prima della pubblicazione.
   */
  const MOONLAB_CONFIG = {
    siteName: "MoonLab Creazioni",
    siteUrl: "https://moonlabcreazioni.it", // TODO: confermare URL canonico definitivo
    themeColor: "#FAF8F5",
    defaultOgImage: "/img/og-share.jpg", // TODO: creare immagine 1200x630 reale in /img/og-share.jpg
    announcementText: "Consegne artigianali su richiesta — tempi indicativi di consegna 48–72 ore lavorative dalla spedizione.",
    whatsapp: {
      number: "393513137973",
      display: "+39 351 313 7973",
      baseUrl: "https://wa.me/393513137973",
      defaultMessage: "Ciao MoonLab Creazioni! Vorrei informazioni su una creazione personalizzata."
    },
    social: {
      instagramUrl: "https://www.instagram.com/moonlab.creazioni/",
      instagramHandle: "@moonlab.creazioni",
      tiktokUrl: "https://www.tiktok.com/@moonlabofficial",
      tiktokHandle: "@moonlabofficial",
      ebayUrl: "https://www.ebay.it/usr/moonlab_creazioni",
      ebayLabel: "Negozio eBay"
    },
    business: {
      legalName: "MoonLab Creazioni — Venditore privato",
      vatNumber: "Non applicabile (venditore privato senza Partita IVA)",
      address: "Recale (CE), Italia",
      email: "<!-- TODO: inserire email di contatto -->",
      pec: "Non applicabile (venditore privato)",
      shippingInfo: "Tempi indicativi di consegna 48–72 ore lavorative dalla spedizione; costi e dettagli vengono confermati su WhatsApp.",
      paymentInfo: "Tutte le informazioni sulle modalità di pagamento vengono fornite direttamente su WhatsApp prima della conferma dell'ordine.",
      returnsInfo: "Articoli personalizzati su richiesta: non è previsto il reso per ripensamento dopo l'approvazione della bozza. Dettagli su eventuali difetti o danni da trasporto forniti su WhatsApp."
    },
    vinylColors: [
      { name: "Oro Lucido", hex: "#C5A059" },
      { name: "Bianco Puro", hex: "#FFFFFF" },
      { name: "Nero Opaco", hex: "#2C2926" },
      { name: "Rosa Cipria", hex: "#E4A8B8" },
      { name: "Argento", hex: "#B5B8BC" },
      { name: "Sabbia Caldo", hex: "#D6C4AE" },
      { name: "Rosso Velluto", hex: "#9B2226" }
    ],
    wheel: {
      storageKey: "moonlab_wheel_reward_v1",
      validityDays: 7,
      segments: [
        {
          id: "discount-5",
          label: "Sconto 5%",
          line1: "Sconto",
          line2: "5%",
          detail: "Riduzione del 5% sul totale degli articoli personalizzati dell'ordine.",
          weight: 38,
          bg: "#FAF8F5",
          text: "#2C2926"
        },
        {
          id: "b3g2-cheapest",
          label: "Prendi 3 Paghi 2 (il meno caro)",
          line1: "Prendi 3",
          line2: "Paghi 2*",
          detail: "Su almeno 3 articoli personalizzati nello stesso ordine, il meno caro è gratuito.",
          weight: 17,
          bg: "#E6DDD0",
          text: "#2C2926"
        },
        {
          id: "discount-15",
          label: "Sconto 15%",
          line1: "Sconto",
          line2: "15%",
          detail: "Riduzione del 15% sul totale degli articoli personalizzati dell'ordine.",
          weight: 7,
          bg: "#C5A059",
          text: "#2C2926"
        },
        {
          id: "discount-10",
          label: "Sconto 10%",
          line1: "Sconto",
          line2: "10%",
          detail: "Riduzione del 10% sul totale degli articoli personalizzati dell'ordine.",
          weight: 27,
          bg: "#F3EFEA",
          text: "#2C2926"
        },
        {
          id: "shipping-30",
          label: "Sconto 30% sulla Spedizione",
          line1: "Spedizione",
          line2: "-30%",
          detail: "Riduzione del 30% applicata solo alle spese di spedizione.",
          weight: 6,
          bg: "#DFC388",
          text: "#2C2926"
        },
        {
          id: "fixed-3euro",
          label: "Sconto di 3€",
          line1: "Sconto",
          line2: "3€",
          detail: "Detrazione fissa di 3,00 € su ordine minimo di 15,00 € (spedizione esclusa).",
          weight: 5,
          bg: "#FFFFFF",
          text: "#2C2926"
        }
      ]
    }
  };

  window.MOONLAB_CONFIG = MOONLAB_CONFIG;
})(window);

/*
 * ============================================================================
 *  Benny’s Bakery Crabbehof — centrale configuratie
 * ============================================================================
 *  Alle bedrijfsgegevens die nog bevestigd moeten worden staan HIER, op één
 *  plek. De website toont een gegeven pas als:
 *    1. `waarde` is ingevuld, én
 *    2. `goedgekeurd: true` staat (door Benny’s gecontroleerd).
 *
 *  Contactknoppen (bellen, WhatsApp, e-mail) verschijnen alleen bij
 *  `goedgekeurd: true` — zet dat pas aan als de bestemming is getest.
 *
 *  LET OP: dit bestand is openbaar (het draait in de browser). Zet hier NOOIT
 *  webhook-URL’s, API-sleutels of andere geheimen in. Die horen in de
 *  omgevingsvariabelen van de server (zie /api/aanvraag.js en README.md).
 *
 *  Gebruik geen contactgegevens van NAVOZA als gegevens van Benny’s.
 * ============================================================================
 */
window.BENNYS_CONFIG = {
  bedrijf: {
    naam: "Benny’s Bakery Crabbehof",
    wijk: "Crabbehof",
    plaats: "Dordrecht",

    // Voorbeeld: { straat: "Straatnaam 1", postcode: "1234 AB", plaats: "Dordrecht" }
    // Bron: Google-bedrijfsprofiel (overgenomen 14-11-2026), goedgekeurd door de eigenaar.
    adres: { waarde: { straat: "Van Oldenbarneveltplein 68", postcode: "3317 ES", plaats: "Dordrecht" }, goedgekeurd: true },

    // Voorbeeld: "+31 78 000 0000" (zoals getoond) — link wordt automatisch gemaakt
    telefoon: { waarde: "078 645 5751", goedgekeurd: true },

    // Internationaal formaat zonder + of spaties, bijv. "31600000000"
    whatsapp: { waarde: "31685091092", goedgekeurd: true },

    email: { waarde: "info@bennysbakery.nl", goedgekeurd: true },

    // Bron: Google-bedrijfsprofiel van Benny’s Bakery (overgenomen 14-11-2026).
    // Maandag gesloten bevestigd door de eigenaar. Tijden in 24-uursnotatie.
    // Het reserveringsformulier weigert gesloten dagen en tijden buiten deze uren.
    openingstijden: {
      waarde: [
        { dag: "Maandag", gesloten: true },
        { dag: "Dinsdag", open: "09:00", sluit: "20:00" },
        { dag: "Woensdag", open: "09:00", sluit: "20:00" },
        { dag: "Donderdag", open: "09:00", sluit: "20:00" },
        { dag: "Vrijdag", open: "09:00", sluit: "22:00" },
        { dag: "Zaterdag", open: "10:00", sluit: "22:00" },
        { dag: "Zondag", open: "10:00", sluit: "22:00" }
      ],
      goedgekeurd: true
    },

    // Korte routetekst, bijv. over parkeren en openbaar vervoer (alleen bevestigde info)
    route: { waarde: "Benny’s zit in Winkelcentrum Crabbehof.", goedgekeurd: true },

    // Exacte Google Maps-link naar de vestiging. Zolang deze ontbreekt, toont de
    // site een zoeklink op bedrijfsnaam + wijk (duidelijk als zoeklink gemarkeerd).
    kaartLink: { waarde: "https://maps.google.com/?cid=2840863219706917967", goedgekeurd: true }
  },

  /*
   * Menukaart. Structuur per categorie:
   * {
   *   naam: "Broodjes",
   *   toelichting: "optioneel",
   *   items: [
   *     { naam: "…", beschrijving: "…", prijs: 0.00, kenmerken: ["vegetarisch"] }
   *   ]
   * }
   * `kenmerken` (dieet) worden alleen getoond als `dieetinfoGoedgekeurd: true`.
   */
  menukaart: {
    // Menukaart-PDF "nieuwe menukaart" van Benny’s, verwerkt 14-12-2026. Prijzen in euro.
    goedgekeurd: true,
    bijgewerktOp: "2026-12-14",
    categorieen: [
        {
            "naam": "Ontbijt",
            "toelichting": "Extra's: msemmen +1, honing +1, amlou +1, yoghurt bekertje +1. Kipfilet bij de uitsmijter +1,50.",
            "items": [
                {
                    "naam": "Açaí bowl",
                    "beschrijving": "Blauwe bessen, krokante granola, kokossnippers, chiazaad, gecondenseerde melk en pure pindakaas. Tot 17:00.",
                    "prijs": 15
                },
                {
                    "naam": "Healthy bowl",
                    "beschrijving": "Romige yoghurt, blauwe bessen, krokante granola, geroosterde walnoten, chiazaad en honing. Tot 17:00.",
                    "prijs": 15
                },
                {
                    "naam": "Ontbijt Benny’s",
                    "beschrijving": "Twee spiegeleieren, pure olijfolie, kaas, worst, La vache qui rit, jus d’orange en Marokkaanse muntthee. Tot 14:00.",
                    "prijs": 15
                },
                {
                    "naam": "Uitsmijter",
                    "beschrijving": "2 sneden zuurdesem, 2 spiegeleieren, jonge kaas en rucola. Tot 14:00.",
                    "prijs": 15
                }
            ]
        },
        {
            "naam": "Msemmen",
            "items": [
                {
                    "naam": "Msemmen Benny’s",
                    "beschrijving": "Vers gebakken hartige msemmen met gegrilde kip en Benny’s huisgemaakte saus.",
                    "prijs": 15
                },
                {
                    "naam": "Msemmen tonijn",
                    "beschrijving": "Vers gebakken hartige msemmen met huisgemaakte tonijnsalade en sla.",
                    "prijs": 15
                },
                {
                    "naam": "Msemmen grillworst",
                    "beschrijving": "Vers gebakken hartige msemmen met grillworst, sla en saus.",
                    "prijs": 15
                }
            ]
        },
        {
            "naam": "Bot bot",
            "toelichting": "Marokkaans panbrood.",
            "items": [
                {
                    "naam": "Bot bot Benny’s",
                    "beschrijving": "Gevuld met gegrilde kip en Benny’s huisgemaakte saus.",
                    "prijs": 15
                },
                {
                    "naam": "Bot bot tonijn",
                    "beschrijving": "Met huisgemaakte tonijnsalade en sla.",
                    "prijs": 15
                },
                {
                    "naam": "Bot bot grillworst",
                    "beschrijving": "Gevuld met grillworst, sla en signature saus.",
                    "prijs": 15
                }
            ]
        },
        {
            "naam": "Sandwiches",
            "toelichting": "Maak er een menu van voor +5,50: inclusief friet, sausje naar keuze en een frisdrank.",
            "items": [
                {
                    "naam": "Tonijn deluxe",
                    "beschrijving": "Baguette met huisgemaakte tonijnsalade, sla, komkommer, tomaat en Zaanse mayo.",
                    "prijs": 15
                },
                {
                    "naam": "Grillworst",
                    "beschrijving": "Baguette met grillworst, sla en saus.",
                    "prijs": 15
                },
                {
                    "naam": "Filet americain",
                    "beschrijving": "Baguette met filet americain, komkommer en rucola.",
                    "prijs": 15
                },
                {
                    "naam": "Benny’s broodje",
                    "beschrijving": "Malse kippendij in Benny’s huisgemaakte saus, sla en tomaat.",
                    "prijs": 15
                },
                {
                    "naam": "Tuna melt",
                    "beschrijving": "Schiacciata met huisgemaakte tonijnsalade, gesmolten kaas, rucola en cherrytomaat.",
                    "prijs": 15
                }
            ]
        },
        {
            "naam": "Specials",
            "items": [
                {
                    "naam": "Benny’s truffel chicken",
                    "beschrijving": "Flatbread met gegrilde kip, gebakken champignons, rucola, Parmezaanse kaas en truffelmayonaise.",
                    "prijs": 15
                },
                {
                    "naam": "Benny’s rustiek",
                    "beschrijving": "Malse gegrilde kip met gebakken champignons en signature saus, afgetopt met rucola.",
                    "prijs": 15
                },
                {
                    "naam": "Benny’s spicy kip",
                    "beschrijving": "Mals gegrilde kip in huisgemaakte spicy saus.",
                    "prijs": 15
                }
            ]
        },
        {
            "naam": "Loaded fries en sides",
            "items": [
                {
                    "naam": "Truffel en Parmezaan (vega)",
                    "beschrijving": "Krokante verse friet met romige truffelmayonaise en geraspte Parmezaanse kaas.",
                    "prijs": 15
                },
                {
                    "naam": "Benny’s loaded",
                    "beschrijving": "Gemarineerde kipdijfilet, huisgemaakte saus, kaassaus, lente-ui en gebakken ui.",
                    "prijs": 15
                },
                {
                    "naam": "Crispy chicken",
                    "beschrijving": "Crispy chicken met kaassaus, lente-ui en gebakken ui.",
                    "prijs": 15
                },
                {
                    "naam": "Friet",
                    "beschrijving": "Krokant gebakken en goudgeel geserveerd.",
                    "prijs": 4.5
                }
            ]
        },
        {
            "naam": "Mojito’s",
            "toelichting": "Zonder alcohol. Extra Red Bull +1.",
            "items": [
                {
                    "naam": "Classic mojito passion",
                    "beschrijving": "Passievrucht, limoen, verse munt en Sprite.",
                    "prijs": 8.5
                },
                {
                    "naam": "Blue lagoon mojito",
                    "beschrijving": "Blue curaçao, limoen, verse munt en Sprite.",
                    "prijs": 8.5
                },
                {
                    "naam": "Berry bliss mojito",
                    "beschrijving": "Aardbeisiroop, limoen, munt en Sprite.",
                    "prijs": 6
                }
            ]
        },
        {
            "naam": "Matcha en iced coffee",
            "toelichting": "Melk naar keuze: kokos, haver, vanille of volle melk. Extra’s +1: Monin puree of siroop, scoop matcha, drizzle, slagroom (koffie).",
            "items": [
                {
                    "naam": "Iced matcha klein",
                    "beschrijving": "Puree: aardbei of mango. Siroop: vanille of white chocolate.",
                    "prijs": 6
                },
                {
                    "naam": "Iced matcha groot",
                    "beschrijving": "Puree: aardbei of mango. Siroop: vanille of white chocolate.",
                    "prijs": 8
                },
                {
                    "naam": "Iced coffee klein",
                    "beschrijving": "Siroop: karamel, vanille of white chocolate.",
                    "prijs": 6
                },
                {
                    "naam": "Iced coffee groot",
                    "beschrijving": "Siroop: karamel, vanille of white chocolate.",
                    "prijs": 8
                }
            ]
        },
        {
            "naam": "Shakes en frisdrank",
            "items": [
                {
                    "naam": "Avocado shake",
                    "beschrijving": "",
                    "prijs": 5
                },
                {
                    "naam": "Aardbei shake",
                    "beschrijving": "",
                    "prijs": 5
                },
                {
                    "naam": "Frisdrank",
                    "beschrijving": "Coca Cola Zero, Sprite, Red Bull (original of zero), Spa blauw, Capri Sun, Oasis, Hawai, Chocomel, Fuze Tea Peach, Poms, appelsap.",
                    "prijs": 2.5
                }
            ]
        },
        {
            "naam": "Warme dranken",
            "items": [
                {
                    "naam": "Marokkaanse muntthee",
                    "beschrijving": "",
                    "prijs": 2.5
                },
                {
                    "naam": "Pickwick thee",
                    "beschrijving": "",
                    "prijs": 2
                },
                {
                    "naam": "Espresso",
                    "beschrijving": "",
                    "prijs": 3
                },
                {
                    "naam": "Koffie",
                    "beschrijving": "",
                    "prijs": 3
                },
                {
                    "naam": "Cappuccino",
                    "beschrijving": "",
                    "prijs": 3.5
                },
                {
                    "naam": "Latte macchiato",
                    "beschrijving": "",
                    "prijs": 4
                }
            ]
        }
    ],
    dieetinfoGoedgekeurd: false,
    allergenenInfo: { waarde: "Heb je een allergie? Vraag het gerust aan ons personeel.", goedgekeurd: true }
  },

  /*
   * Bedrijfslunchkaart (zakelijke bestellingen). Prijzen komen uit de opzet van
   * de familie. `telt: true` = telt mee voor de korting- en bezorgdrempel.
   * Staffelkorting: korting op de bedragen van de categorieën met `telt: true`.
   * Vanaf `kortingOpTotaalVanaf` broodjes geldt de korting op het hele bedrag.
   * Gratis bezorging vanaf `gratisBezorgdAantal` broodjes OF `gratisBezorgdBedrag`
   * euro bestelwaarde (menukaartwaarde vóór korting).
   */
  bedrijfslunch: {
    goedgekeurd: true,
    categorieen: [
        {
            "naam": "Belegde broodjes",
            "telt": true,
            "items": [
                {
                    "naam": "Tonijn deluxe",
                    "beschrijving": "Huisgemaakte tonijnsalade, sla, komkommer, tomaat en Zaanse mayo.",
                    "prijs": 8.5
                },
                {
                    "naam": "Broodje Benny’s",
                    "beschrijving": "Kippendij in huisgemaakte saus, sla en tomaat.",
                    "prijs": 9.5
                },
                {
                    "naam": "Grillworst",
                    "beschrijving": "Baguette met grillworst, sla en saus.",
                    "prijs": 7
                },
                {
                    "naam": "Filet americain",
                    "beschrijving": "Baguette met filet americain, komkommer en rucola.",
                    "prijs": 7.5
                },
                {
                    "naam": "Benny’s truffelkip",
                    "beschrijving": "Gegrilde kip, gebakken champignons, rucola, Parmezaanse kaas en truffelmayonaise.",
                    "prijs": 13
                },
                {
                    "naam": "Benny’s rustiek kip",
                    "beschrijving": "Gegrilde kip, gebakken champignons, signature saus en rucola.",
                    "prijs": 11.5
                },
                {
                    "naam": "Benny’s gezond",
                    "beschrijving": "Sla, tomaat, komkommer, ei en lichte dressing.",
                    "prijs": 7.5
                },
                {
                    "naam": "Kipfilet",
                    "beschrijving": "Baguette met kipfilet, sla, tomaat en saus.",
                    "prijs": 8
                }
            ]
        },
        {
            "naam": "Opgerolde msemmen",
            "telt": true,
            "items": [
                {
                    "naam": "Msemmen Benny’s",
                    "beschrijving": "Gegrilde kip en huisgemaakte saus.",
                    "prijs": 13
                },
                {
                    "naam": "Msemmen tonijn",
                    "beschrijving": "Huisgemaakte tonijnsalade en sla.",
                    "prijs": 14
                },
                {
                    "naam": "Msemmen grillworst",
                    "beschrijving": "Grillworst, sla en saus.",
                    "prijs": 12
                }
            ]
        },
        {
            "naam": "Bot bot",
            "toelichting": "Marokkaans panbrood.",
            "telt": true,
            "items": [
                {
                    "naam": "Bot bot Benny’s",
                    "beschrijving": "Gegrilde kip en huisgemaakte saus.",
                    "prijs": 7.5
                },
                {
                    "naam": "Bot bot tonijn",
                    "beschrijving": "Huisgemaakte tonijnsalade en sla.",
                    "prijs": 8.5
                },
                {
                    "naam": "Bot bot grillworst",
                    "beschrijving": "Grillworst, sla en signature saus.",
                    "prijs": 7
                }
            ]
        },
        {
            "naam": "Koude dranken",
            "telt": false,
            "items": [
                {
                    "naam": "Avocadoshake",
                    "beschrijving": "Romige shake op basis van avocado.",
                    "prijs": 5
                },
                {
                    "naam": "Iced coffee klein",
                    "beschrijving": "Melk naar keuze: kokos, haver, vanille of vol.",
                    "prijs": 5.5
                },
                {
                    "naam": "Iced coffee groot",
                    "beschrijving": "Melk naar keuze: kokos, haver, vanille of vol.",
                    "prijs": 7
                },
                {
                    "naam": "Iced matcha klein",
                    "beschrijving": "Met aardbei- of mangopuree, of vanille- of white chocolate-siroop.",
                    "prijs": 6
                },
                {
                    "naam": "Iced matcha groot",
                    "beschrijving": "Met aardbei- of mangopuree, of vanille- of white chocolate-siroop.",
                    "prijs": 8
                }
            ]
        }
    ],
    korting: [ { vanaf: 10, pct: 5 }, { vanaf: 20, pct: 8 }, { vanaf: 50, pct: 10 } ],
    kortingOpTotaalVanaf: 50,
    gratisBezorgdAantal: 50,
    gratisBezorgdBedrag: 150
  },

  catering: {
    // Besproken werkgebied (bevestigd in de briefing). Exacte grenzen nog niet.
    werkgebied: ["Drechtsteden", "Moerdijk", "Lage Zwaluwe"],
    bezorgvoorwaarden: { waarde: null, goedgekeurd: false }, // tekst
    bezorgkosten: { waarde: null, goedgekeurd: false },      // tekst
    minimumbestelling: { waarde: null, goedgekeurd: false }, // tekst
    doorlooptijd: { waarde: null, goedgekeurd: false },      // tekst, bijv. "Vraag minimaal … van tevoren aan"
    afhaalinformatie: { waarde: null, goedgekeurd: false }   // tekst
  },

  reserveren: {
    // Grootste groep die via het formulier kan aanvragen. Leeg = geen grens tonen.
    maxGroepOnline: { waarde: null, goedgekeurd: false },
    groepsbeleid: { waarde: null, goedgekeurd: false },        // tekst
    wijzigenAnnuleren: { waarde: null, goedgekeurd: false },   // tekst
    // Alleen invullen als er een betrouwbare live beschikbaarheidsbron is aangesloten.
    // Tot die tijd vraagt het formulier een gewenste tijd.
    beschikbaarheidEndpoint: null
  },

  /*
   * Koppeling met je eigen systemen (catering-automatisering, WhatsApp
   * Business, reserveringssysteem). Dit is het ENIGE aansluitpunt.
   *  - "demo": formulieren maken alleen een overzicht om te kopiëren. Er wordt
   *    NIETS verzonden en NIETS in de browser opgeslagen.
   *  - "live": de knop “Verstuur aanvraag” verschijnt en post JSON naar
   *    `endpoint`: { type: "catering" | "reservering", data: {...} } met een
   *    header Idempotency-Key. Verwacht antwoord bij succes: { ok: true,
   *    referentie?: "..." }. Bij een fout: { ok: false, fout: "uitleg" }.
   *    Gebruik een eigen serverroute/proxy die geheime sleutels bewaart —
   *    nooit een webhook-URL met geheim rechtstreeks in dit bestand.
   */
  koppeling: {
    modus: "demo",
    endpoint: "/api/aanvraag",
    timeoutMs: 15000
  }
};

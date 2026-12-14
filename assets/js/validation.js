/*
 * Gedeelde validatie voor de browser én de server (/api/aanvraag.js).
 * Geen afhankelijkheden. Alle datum/tijd-logica in Nederlandse lokale tijd
 * (Europe/Amsterdam), ongeacht de tijdzone van het apparaat of de server.
 */
(function (root) {
  "use strict";

  var TZ = "Europe/Amsterdam";
  var MAX = { kort: 120, middel: 300, lang: 1500 };

  /** Huidige datum en tijd in Amsterdam als { date: "YYYY-MM-DD", time: "HH:MM" } */
  function amsterdamNow(at) {
    var d = at || new Date();
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(d);
    var p = {};
    parts.forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + "-" + p.month + "-" + p.day, time: p.hour + ":" + p.minute };
  }

  function isDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  function isTime(s) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254; }
  function isPhone(s) {
    if (!/^[+\d][\d\s().-]*$/.test(s)) return false;
    var digits = s.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }
  function str(v) { return typeof v === "string" ? v.trim() : ""; }
  function int(v) {
    var s = String(v == null ? "" : v).trim();
    return /^\d+$/.test(s) ? parseInt(s, 10) : NaN;
  }

  /** Datum + tijd mogen niet in het verleden liggen (Amsterdamse tijd). */
  function checkDateTime(errors, datum, tijd, now, opts) {
    var dateField = opts.dateField, timeField = opts.timeField;
    if (!datum) {
      if (opts.dateRequired) errors[dateField] = "Kies een datum.";
    } else if (!isDate(datum)) {
      errors[dateField] = "Vul een geldige datum in.";
    } else if (datum < now.date) {
      errors[dateField] = "Deze datum ligt in het verleden. Kies vandaag of later.";
    }
    if (!tijd) {
      if (opts.timeRequired) errors[timeField] = "Vul een gewenste tijd in.";
    } else if (!isTime(tijd)) {
      errors[timeField] = "Vul een geldige tijd in, bijvoorbeeld 12:30.";
    } else if (datum === now.date && tijd <= now.time && !errors[dateField]) {
      errors[timeField] = "Dit tijdstip is vandaag al voorbij. Kies een later tijdstip.";
    }
  }

  function checkContact(errors, d) {
    if (str(d.naam).length < 2) errors.naam = "Vul je naam in.";
    else if (str(d.naam).length > MAX.kort) errors.naam = "Je naam is te lang.";
    var email = str(d.email);
    if (email && !isEmail(email)) errors.email = "Dit e-mailadres lijkt niet te kloppen. Controleer het even.";
    var tel = str(d.telefoon);
    if (tel && !isPhone(tel)) errors.telefoon = "Dit telefoonnummer lijkt niet te kloppen. Laat het leeg of vul het opnieuw in.";
  }

  function checkLength(errors, d, fields, max) {
    fields.forEach(function (f) {
      if (str(d[f]).length > max) errors[f] = "Deze tekst is te lang (maximaal " + max + " tekens).";
    });
  }

  /**
   * Tafelreservering
   * @param {object} d   formuliergegevens
   * @param {object} ctx { now?: amsterdamNow(), maxGroep?: number|null }
   */
  function validateReservering(d, ctx) {
    ctx = ctx || {};
    var now = ctx.now || amsterdamNow();
    var e = {};
    var personen = int(d.personen);
    if (isNaN(personen) || personen < 1) e.personen = "Vul het aantal personen in (minimaal 1).";
    else if (ctx.maxGroep && personen > ctx.maxGroep) {
      e.personen = "Voor groepen groter dan " + ctx.maxGroep + " personen kun je het beste rechtstreeks contact opnemen met Benny’s.";
    }
    checkDateTime(e, str(d.datum), str(d.tijd), now, {
      dateField: "datum", timeField: "tijd", dateRequired: true, timeRequired: true
    });
    checkOpeningstijden(e, str(d.datum), str(d.tijd), ctx.openingstijden);
    checkContact(e, d);
    checkLength(e, d, ["opmerkingen"], MAX.lang);
    return e;
  }

  var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

  /** Gesloten dag of tijd buiten openingstijden → fout (alleen als bevestigde uren zijn meegegeven). */
  function checkOpeningstijden(errors, datum, tijd, uren) {
    if (!Array.isArray(uren) || !uren.length || errors.datum || !isDate(datum)) return;
    var dagNaam = DAGEN[new Date(Date.UTC(+datum.slice(0, 4), +datum.slice(5, 7) - 1, +datum.slice(8, 10))).getUTCDay()];
    var r = uren.filter(function (x) { return x && String(x.dag).toLowerCase() === dagNaam; })[0];
    if (!r) return;
    if (r.gesloten) { errors.datum = "Op " + dagNaam + " is Benny’s gesloten. Kies een andere dag."; return; }
    if (errors.tijd || !isTime(tijd) || !r.open || !r.sluit) return;
    var minutes = function (value) {
      return Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
    };
    var latest = minutes(r.sluit) - 90;
    if (tijd < r.open || minutes(tijd) > latest) {
      var latestTime = String(Math.floor(latest / 60)).padStart(2, "0") + "." + String(latest % 60).padStart(2, "0");
      errors.tijd = "Op " + dagNaam + " kun je reserveren van " + r.open.replace(":", ".") + " tot " + latestTime + " uur. Je tafel is 90 minuten gereserveerd.";
    }
  }

  /** Catering en bedrijfslunch */
  function validateCatering(d, ctx) {
    ctx = ctx || {};
    var now = ctx.now || amsterdamNow();
    var e = {};
    if (["catering", "bedrijfslunch"].indexOf(str(d.dienst)) < 0) e.dienst = "Kies catering of bedrijfslunch.";
    if (["particulier", "zakelijk"].indexOf(str(d.klanttype)) < 0) e.klanttype = "Geef aan of je particulier of zakelijk aanvraagt.";
    if (str(d.klanttype) === "zakelijk" && !str(d.bedrijfsnaam)) e.bedrijfsnaam = "Vul de naam van je bedrijf in.";
    checkContact(e, d);
    var personen = int(d.personen);
    if (isNaN(personen) || personen < 1) e.personen = "Vul het aantal personen in (minimaal 1).";
    if (!str(d.locatie)) e.locatie = "Vul de plaats of locatie in.";
    if (["bezorgen", "afhalen", "overleg"].indexOf(str(d.uitvoering)) < 0) e.uitvoering = "Kies bezorgen, afhalen of nog te bespreken.";

    var geenDatum = d.geenDatum === true || d.geenDatum === "ja";
    if (!geenDatum) {
      checkDateTime(e, str(d.datum), str(d.tijd), now, {
        dateField: "datum", timeField: "tijd", dateRequired: true, timeRequired: true
      });
    }
    checkLength(e, d, ["bedrijfsnaam", "locatie", "gelegenheid"], MAX.middel);
    checkLength(e, d, ["bezorgadres", "menuvoorkeur", "dieetwensen", "allergenen", "opmerkingen"], MAX.lang);
    return e;
  }

  var api = {
    TZ: TZ,
    amsterdamNow: amsterdamNow,
    isDate: isDate, isTime: isTime, isEmail: isEmail, isPhone: isPhone,
    validateReservering: validateReservering,
    validateCatering: validateCatering
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BennysValidation = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

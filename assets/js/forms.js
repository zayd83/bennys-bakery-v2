/*
 * Formulierlogica voor tafel reserveren en catering/bedrijfslunch.
 *
 * Demo-modus (standaard): validatie → overzicht → kopiëren. Er wordt niets
 * verzonden en niets in de browser opgeslagen (geen localStorage/cookies).
 *
 * Live-modus (config.koppeling.modus = "live"): extra knop “Verstuur aanvraag”
 * die POST naar een eigen serverroute (/api/aanvraag). Die route bewaart de
 * geheime Make-webhook in een omgevingsvariabele. Dubbel klikken leidt niet
 * tot een dubbele aanvraag: de knop wordt geblokkeerd en elke aanvraag krijgt
 * een vaste Idempotency-Key die bij opnieuw proberen gelijk blijft.
 */
(function () {
  "use strict";
  var V = window.BennysValidation;
  var C = window.BENNYS_CONFIG || {};
  var S = window.BennysSite || { ok: function () { return null; } };
  var K = C.koppeling || { modus: "demo" };
  var LIVE = K.modus === "live" && !!K.endpoint;

  var LABELS = {
    dienst: { catering: "Catering", bedrijfslunch: "Bedrijfslunch" },
    klanttype: { particulier: "Particulier", zakelijk: "Zakelijk" },
    uitvoering: { bezorgen: "Bezorgen", afhalen: "Afhalen bij Benny’s", overleg: "Nog te bespreken" }
  };

  var DEFS = {
    reservering: {
      titel: "Tafelreservering",
      validate: V.validateReservering,
      ctx: function () {
        var max = S.ok(C.reserveren && C.reserveren.maxGroepOnline);
        return { maxGroep: max ? +max : null, openingstijden: S.ok(C.bedrijf && C.bedrijf.openingstijden) };
      },
      velden: [
        ["personen", "Aantal personen"],
        ["datum", "Datum"],
        ["tijd", "Gewenste tijd"],
        ["naam", "Naam"],
        ["email", "E-mail"],
        ["telefoon", "Telefoon"],
        ["opmerkingen", "Opmerkingen"]
      ],
      voet: "Dit is een aanvraag. De tafel staat pas vast na bevestiging door Benny’s.",
      succes: "Je aanvraag is ontvangen. Benny’s laat je weten of de tafel beschikbaar is. Je tafel staat pas vast na die bevestiging."
    },
    catering: {
      titel: "Aanvraag catering / bedrijfslunch",
      validate: V.validateCatering,
      ctx: function () { return {}; },
      velden: [
        ["dienst", "Dienst"],
        ["klanttype", "Klanttype"],
        ["bedrijfsnaam", "Bedrijf"],
        ["naam", "Naam"],
        ["email", "E-mail"],
        ["telefoon", "Telefoon"],
        ["personen", "Aantal personen"],
        ["locatie", "Plaats / locatie"],
        ["uitvoering", "Uitvoering"],
        ["bezorgadres", "Bezorgadres"],
        ["datum", "Voorkeursdatum"],
        ["tijd", "Gewenste tijd"],
        ["gelegenheid", "Gelegenheid"],
        ["menuvoorkeur", "Menuvoorkeur"],
        ["dieetwensen", "Dieetwensen"],
        ["allergenen", "Allergenen"],
        ["opmerkingen", "Opmerkingen"]
      ],
      voet: "Dit is een aanvraag, geen bestelling. Benny’s stemt menu en uitvoering met je af en stuurt daarna een offerte. Dieet- en allergenenvragen worden per aanvraag beoordeeld.",
      succes: "Je aanvraag is ontvangen. Benny’s neemt contact met je op om menu en uitvoering af te stemmen. Daarna ontvang je een offerte om te beoordelen."
    }
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  function formatDatum(iso) {
    if (!V.isDate(iso)) return iso;
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), 12));
    return d.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }

  function init(form) {
    var type = form.getAttribute("data-form");
    var def = DEFS[type];
    if (!def) return;

    var review = document.getElementById(form.getAttribute("data-review"));
    var summaryBox = $("[data-error-summary]", form);
    var steps = $$("[data-step]", form);
    var current = 0;
    var attempted = false;
    var state = { data: null, text: "", key: null, lastSig: null, sending: false, sent: false };

    /* --- Datum: minimum = vandaag in Nederland --- */
    function refreshMin() {
      var today = V.amsterdamNow().date;
      $$("input[type='date']", form).forEach(function (i) { i.min = today; });
    }
    refreshMin();
    form.addEventListener("focusin", function (e) { if (e.target.type === "date") refreshMin(); });

    /* --- Voorinvullen dienst via ?dienst= (alleen vaste waarden, geen persoonsgegevens) --- */
    try {
      var q = new URLSearchParams(location.search).get("dienst");
      if (q && LABELS.dienst[q]) {
        var r = $("input[name='dienst'][value='" + q + "']", form);
        if (r) r.checked = true;
      }
    } catch (e) { /* oude browser: niets voorinvullen */ }

    /* --- Voorwaardelijke velden --- */
    function evalCond(cond) {
      var neg = cond.indexOf("!=") > -1;
      var parts = cond.split(neg ? "!=" : "=");
      var val = valueOf(parts[0]);
      return neg ? val !== parts[1] : val === parts[1];
    }
    function valueOf(name) {
      var els = form.elements[name];
      if (!els) return "";
      if (els.length && els[0] && els[0].type === "radio") {
        var c = $$("input[name='" + name + "']:checked", form)[0];
        return c ? c.value : "";
      }
      if (els.type === "checkbox") return els.checked ? els.value : "";
      return els.value;
    }
    function applyConditions() {
      $$("[data-show-if]", form).forEach(function (w) {
        var show = evalCond(w.getAttribute("data-show-if"));
        w.hidden = !show;
        $$("input, textarea, select", w).forEach(function (i) { i.disabled = !show; });
        if (!show) $$("[data-field]", w).concat(w.matches("[data-field]") ? [w] : []).forEach(function (f) { setError(f.getAttribute("data-field"), null); });
      });
    }
    form.addEventListener("change", applyConditions);
    applyConditions();

    /* --- Gegevens verzamelen --- */
    function collect() {
      var d = {};
      Array.prototype.forEach.call(form.elements, function (i) {
        if (!i.name || i.disabled || i.name === "website") return;
        if (i.type === "radio") { if (i.checked) d[i.name] = i.value; else if (!(i.name in d)) d[i.name] = ""; }
        else if (i.type === "checkbox") d[i.name] = i.checked ? i.value : "";
        else d[i.name] = i.value.trim();
      });
      return d;
    }

    /* --- Fouten tonen --- */
    function fieldWrap(name) { return $("[data-field='" + name + "']", form); }
    function setError(name, msg) {
      var w = fieldWrap(name);
      if (!w) return;
      var box = $(".error-msg", w);
      var targets = w.tagName === "FIELDSET" ? [w] : $$("input, textarea, select", w);
      if (box) box.textContent = msg || "";
      targets.forEach(function (t) {
        if (msg) t.setAttribute("aria-invalid", "true"); else t.removeAttribute("aria-invalid");
      });
    }
    function firstFocusable(name) {
      var w = fieldWrap(name);
      if (!w) return null;
      return $("input:checked", w) || $("input:not([type='hidden']), textarea, select", w);
    }
    function showErrors(errors, scopeNames) {
      var names = def.velden.map(function (v) { return v[0]; });
      var shown = [];
      names.forEach(function (n) {
        if (scopeNames && scopeNames.indexOf(n) < 0) return;
        var w = fieldWrap(n);
        if (!w || w.closest("[hidden]")) { return; }
        setError(n, errors[n] || null);
        if (errors[n]) shown.push(n);
      });
      if (!summaryBox) return shown;
      if (!shown.length) { summaryBox.hidden = true; summaryBox.innerHTML = ""; return shown; }
      summaryBox.innerHTML = "";
      var h = document.createElement("h3");
      h.textContent = shown.length === 1 ? "Er is nog 1 punt om aan te vullen" : "Er zijn nog " + shown.length + " punten om aan te vullen";
      var ul = document.createElement("ul");
      shown.forEach(function (n) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        var target = firstFocusable(n);
        a.href = "#" + (target ? target.id : "");
        a.textContent = errors[n];
        a.addEventListener("click", function (e) { e.preventDefault(); if (target) target.focus(); });
        li.appendChild(a); ul.appendChild(li);
      });
      var div = document.createElement("div");
      div.appendChild(h); div.appendChild(ul);
      summaryBox.appendChild(div);
      summaryBox.hidden = false;
      summaryBox.focus();
      return shown;
    }
    function namesIn(container) {
      return $$("[data-field]", container).map(function (w) { return w.getAttribute("data-field"); });
    }

    // Na een eerste poging: fouten direct bijwerken tijdens het typen
    function liveCheck(e) {
      if (!attempted || !e.target.name) return;
      var errs = def.validate(collect(), def.ctx());
      $$("[data-field]", form).forEach(function (w) {
        if (w.closest("[hidden]")) return;
        var n = w.getAttribute("data-field");
        var box = $(".error-msg", w);
        var hasErr = !!(box && box.textContent);
        // Bestaande fout: bijwerken of wissen. Nieuwe fout: pas tonen na ‘change’ (niet tijdens typen).
        if (hasErr) setError(n, errs[n] || null);
        else if (e.type === "change" && n === e.target.name && errs[n]) setError(n, errs[n]);
      });
      if (summaryBox && !summaryBox.hidden) {
        var stillOpen = $$(".error-msg", form).some(function (b) { return b.textContent; });
        if (!stillOpen) summaryBox.hidden = true;
      }
    }
    form.addEventListener("input", liveCheck);
    form.addEventListener("change", liveCheck);

    /* --- Stappen (alleen tafelformulier) --- */
    var progress = $$("[data-progress] li", form.parentNode);
    function showStep(i, focus) {
      current = i;
      steps.forEach(function (s, idx) { s.hidden = idx !== i; });
      progress.forEach(function (li, idx) {
        if (idx === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
        li.classList.toggle("is-done", idx < i);
      });
      if (focus) {
        var h = $("[data-step-heading]", steps[i]);
        if (h) h.focus();
      }
    }
    if (steps.length) {
      showStep(0, false);
      $$("[data-next]", form).forEach(function (b) {
        b.addEventListener("click", function () {
          attempted = true;
          var errs = def.validate(collect(), def.ctx());
          var shown = showErrors(errs, namesIn(steps[current]));
          if (!shown.length) { if (summaryBox) summaryBox.hidden = true; showStep(current + 1, true); }
        });
      });
      $$("[data-prev]", form).forEach(function (b) {
        b.addEventListener("click", function () { showStep(current - 1, true); });
      });
    }

    /* --- Controleren → overzicht --- */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      attempted = true;
      var data = collect();
      if (form.elements.website && form.elements.website.value) return; // spamval
      var errs = def.validate(data, def.ctx());
      var scope = null;
      // Bij stappen: spring naar de eerste stap met een fout
      if (steps.length) {
        for (var i = 0; i < steps.length; i++) {
          var n = namesIn(steps[i]);
          if (n.some(function (x) { return errs[x]; })) { showStep(i, false); scope = n; break; }
        }
      }
      var shown = showErrors(errs, scope);
      if (shown.length) return;
      renderReview(data);
    });

    function rows(data) {
      var out = [];
      def.velden.forEach(function (v) {
        var key = v[0], label = v[1], val = data[key];
        if (key === "datum" && data.geenDatum) { out.push([label, "Nog geen definitieve datum (oriënterende aanvraag)"]); return; }
        if (key === "tijd" && data.geenDatum) return;
        if (val == null || val === "") return;
        if (LABELS[key]) val = LABELS[key][val] || val;
        if (key === "datum") val = formatDatum(val);
        if (key === "tijd") val = val.replace(":", ".") + " uur";
        out.push([label, val]);
      });
      return out;
    }

    function renderReview(data) {
      var r = rows(data);
      var now = V.amsterdamNow();
      var stamp = now.date.split("-").reverse().join("-") + " " + now.time;
      var sig = JSON.stringify(data);
      if (sig !== state.lastSig) { state.key = uuid(); state.lastSig = sig; state.sent = false; }
      state.data = data;

      var lines = [
        def.titel.toUpperCase() + " - Benny’s Bakery Crabbehof",
        "Status: aanvraag, nog niet bevestigd door Benny’s",
        "----------------------------------------"
      ];
      r.forEach(function (x) { lines.push(x[0] + ": " + x[1]); });
      lines.push("----------------------------------------");
      lines.push(def.voet);
      lines.push("Opgesteld op " + stamp + " (Nederlandse tijd)");
      state.text = lines.join("\n");


      var receipt = $("[data-receipt]", review);
      receipt.innerHTML = "";
      var head = document.createElement("div"); head.className = "receipt-head";
      var strong = document.createElement("strong"); strong.textContent = "Benny’s Bakery Crabbehof";
      var span = document.createElement("span"); span.textContent = def.titel + " · nog niet bevestigd";
      head.appendChild(strong); head.appendChild(span);
      var dl = document.createElement("dl");
      r.forEach(function (x) {
        var dt = document.createElement("dt"); dt.textContent = x[0];
        var dd = document.createElement("dd"); dd.textContent = x[1];
        dl.appendChild(dt); dl.appendChild(dd);
      });
      var foot = document.createElement("div"); foot.className = "receipt-foot";
      foot.textContent = "Opgesteld op " + stamp + " (Nederlandse tijd)";
      receipt.appendChild(head); receipt.appendChild(dl); receipt.appendChild(foot);

      setStatus("", "");
      var fb = $("[data-copy-fallback]", review); if (fb) { fb.hidden = true; fb.value = ""; }
      var sendBtn = $("[data-send]", review);
      if (sendBtn) { sendBtn.hidden = !LIVE; sendBtn.disabled = state.sent; resetSendLabel(sendBtn); }
      var waNr = (C && C.bedrijf && window.BennysSite) ? window.BennysSite.ok(C.bedrijf.whatsapp) : null;
      var waBtn = $("[data-wa]", review);
      if (waBtn) waBtn.hidden = !waNr;
      $$("[data-demo-only]", review).forEach(function (n) { n.hidden = LIVE || !!waNr; });
      $$("[data-live-only]", review).forEach(function (n) { n.hidden = !LIVE; });
      var res = $("[data-result]", review); if (res) { res.hidden = true; res.innerHTML = ""; }

      form.hidden = true;
      $$("[data-progress]", form.parentNode).forEach(function (p) { p.hidden = true; });
      review.hidden = false;
      var h = $("[data-review-heading]", review);
      h.focus();
      h.scrollIntoView({ block: "start" });
    }

    /* --- Overzicht-acties --- */
    function setStatus(msg, kind) {
      var s = $("[data-status]", review);
      s.className = "status" + (kind ? " status--" + kind : "");
      s.textContent = msg;
    }

    $("[data-edit]", review).addEventListener("click", function () {
      review.hidden = true;
      form.hidden = false;
      $$("[data-progress]", form.parentNode).forEach(function (p) { p.hidden = false; });
      if (steps.length) showStep(0, false);
      var first = $("input:not([type='hidden']):not([disabled]), textarea", form);
      if (first) first.focus();
    });

    $("[data-copy]", review).addEventListener("click", function () {
      var text = state.text;
      function done() { setStatus("Aanvraag gekopieerd" + (LIVE ? "." : ". Let op: in deze demo is er nog niets naar Benny’s verstuurd."), "ok"); }
      function fallback() {
        var ta = $("[data-copy-fallback]", review);
        ta.value = text; ta.hidden = false; ta.focus(); ta.select();
        var okCopy = false;
        try { okCopy = document.execCommand("copy"); } catch (e) { okCopy = false; }
        if (okCopy) { ta.hidden = true; $("[data-copy]", review).focus(); done(); }
        else setStatus("Kopiëren lukte niet automatisch. Selecteer de tekst hieronder en kopieer die zelf.", "error");
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
    });

    var waButton = $("[data-wa]", review);
    if (waButton) waButton.addEventListener("click", function () {
      var nr = window.BennysSite && C.bedrijf ? window.BennysSite.ok(C.bedrijf.whatsapp) : null;
      if (!nr) return;
      var t = ["Hoi Benny’s, ik wil graag een tafel reserveren.", ""];
      rows(state.data).forEach(function (x) { t.push(x[0] + ": " + x[1]); });
      window.open("https://wa.me/" + String(nr).replace(/\D/g, "") + "?text=" + encodeURIComponent(t.join("\n")), "_blank", "noopener");
      setStatus("WhatsApp is geopend met je aanvraag. Verstuur het bericht daar. Je tafel staat pas vast als Benny’s bevestigt.", "ok");
    });

    var sendBtn = $("[data-send]", review);
    function resetSendLabel(b) { b.textContent = state.sent ? "Aanvraag verstuurd" : "Verstuur aanvraag"; b.removeAttribute("aria-busy"); }
    if (sendBtn) sendBtn.addEventListener("click", function () {
      if (!LIVE || state.sending || state.sent) return; // blokkeert dubbel klikken
      state.sending = true;
      sendBtn.disabled = true;
      sendBtn.setAttribute("aria-busy", "true");
      sendBtn.textContent = "Bezig met versturen…";
      setStatus("", "");
      var res = $("[data-result]", review);
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, K.timeoutMs || 15000);

      fetch(K.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": state.key },
        body: JSON.stringify({ type: type, data: state.data, website: "" }),
        signal: ctrl ? ctrl.signal : undefined,
        credentials: "same-origin"
      }).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) { return { r: r, j: j }; });
      }).then(function (x) {
        // Alleen bij een expliciete bevestiging van opslag tonen we “ontvangen”.
        if (!(x.r.ok && x.j && x.j.ok === true)) {
          var err = new Error((x.j && x.j.fout) || "");
          err.fields = x.j && x.j.velden;
          throw err;
        }
        state.sent = true;
        res.innerHTML = "";
        var n = document.createElement("div"); n.className = "notice notice--ok"; n.setAttribute("role", "status");
        var p = document.createElement("p"); p.textContent = def.succes;
        n.appendChild(p);
        if (x.j.referentie) {
          var p2 = document.createElement("p"); p2.textContent = "Referentie van je aanvraag: " + x.j.referentie;
          n.appendChild(p2);
        }
        res.appendChild(n); res.hidden = false;
        $("[data-edit]", review).hidden = true;
        n.setAttribute("tabindex", "-1"); n.focus();
      }).catch(function (err) {
        var msg = err && err.name === "AbortError"
          ? "Het versturen duurde te lang. Je aanvraag is mogelijk niet aangekomen."
          : "Het versturen is niet gelukt." + (err && err.message ? " (" + err.message + ")" : "");
        res.innerHTML = "";
        var n = document.createElement("div"); n.className = "notice notice--error"; n.setAttribute("role", "alert");
        var p = document.createElement("p"); p.textContent = msg;
        var p2 = document.createElement("p"); p2.textContent = "Je gegevens staan nog klaar. Probeer het opnieuw, of kopieer het overzicht en neem zelf contact op met Benny’s.";
        n.appendChild(p); n.appendChild(p2); res.appendChild(n); res.hidden = false;
      }).then(function () {
        clearTimeout(timer);
        state.sending = false;
        sendBtn.disabled = state.sent;
        resetSendLabel(sendBtn);
      });
    });
  }

  $$("form[data-form]").forEach(init);
})();

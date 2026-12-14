/*
 * Bedrijfslunch bestellen + catering op maat. Alles loopt via WhatsApp:
 * de bezoeker stelt samen, wij bouwen het bericht, WhatsApp opent met de
 * tekst klaar. De bestelling ligt pas vast na bevestiging door Benny’s.
 */
(function () {
  "use strict";
  var C = window.BENNYS_CONFIG || {};
  var S = window.BennysSite || { ok: function () { return null; } };
  var BL = C.bedrijfslunch;
  var nr = S.ok(C.bedrijf && C.bedrijf.whatsapp);
  var fmt = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function wa(text) { return "https://wa.me/" + String(nr).replace(/\D/g, "") + "?text=" + encodeURIComponent(text); }
  function status(node, msg, kind) { node.textContent = msg || ""; node.className = "status" + (kind ? " status--" + kind : ""); }

  /* ---------- Bedrijfslunch samenstellen ---------- */
  var list = $("#bl-lijst");
  if (list && BL && BL.goedgekeurd) {
    var rows = [];
    BL.categorieen.forEach(function (c, ci) {
      var h = el("h3", "bl-cat", c.naam);
      list.appendChild(h);
      if (c.toelichting) list.appendChild(el("p", "sub-note", c.toelichting));
      c.items.forEach(function (it, ii) {
        var id = "bl-q-" + ci + "-" + ii;
        var row = el("div", "bl-row");
        var info = el("div", "bl-info");
        info.appendChild(el("strong", null, it.naam));
        if (it.beschrijving) info.appendChild(el("span", null, it.beschrijving));
        var price = el("span", "bl-price", fmt.format(it.prijs));
        var q = el("div", "qty");
        var minus = el("button", "qty-btn", "−"); minus.type = "button"; minus.setAttribute("aria-label", "Minder " + it.naam);
        var out = el("output", "qty-val", "0"); out.id = id; out.setAttribute("aria-live", "polite");
        var plus = el("button", "qty-btn", "+"); plus.type = "button"; plus.setAttribute("aria-label", "Meer " + it.naam);
        q.appendChild(minus); q.appendChild(out); q.appendChild(plus);
        row.appendChild(info); row.appendChild(price); row.appendChild(q);
        list.appendChild(row);
        var r = { naam: it.naam, prijs: it.prijs, telt: c.telt === true, n: 0, out: out };
        rows.push(r);
        function set(v) { r.n = Math.max(0, Math.min(999, v)); out.textContent = r.n; row.classList.toggle("is-active", r.n > 0); calc(); }
        minus.addEventListener("click", function () { set(r.n - 1); });
        plus.addEventListener("click", function () { set(r.n + 1); });
      });
    });

    var state = {};
    var modeInputs = document.querySelectorAll("input[name='bl-modus']");
    function mode() { return $("input[name='bl-modus']:checked").value; }

    function calc() {
      var chosen = rows.filter(function (r) { return r.n > 0; });
      var count = 0, foodSum = 0, all = 0;
      chosen.forEach(function (r) { all += r.n * r.prijs; if (r.telt) { count += r.n; foodSum += r.n * r.prijs; } });
      var pct = 0;
      (BL.korting || []).forEach(function (t) { if (count >= t.vanaf) pct = t.pct; });
      var base = count >= (BL.kortingOpTotaalVanaf || 1e9) ? all : foodSum;
      var disc = Math.round(base * pct) / 100;
      var total = all - disc;
      var gratis = count >= BL.gratisBezorgdAantal || all >= BL.gratisBezorgdBedrag;
      state = { chosen: chosen, count: count, pct: pct, disc: disc, total: total, all: all, gratis: gratis };

      var lines = $("#bl-regels");
      lines.innerHTML = "";
      if (!chosen.length) lines.appendChild(el("p", "sub-note", "Nog niets gekozen. Kies links je broodjes en drankjes."));
      chosen.forEach(function (r) {
        var l = el("div", "sum-line");
        l.appendChild(el("span", null, r.n + " × " + r.naam));
        l.appendChild(el("span", null, fmt.format(r.n * r.prijs)));
        lines.appendChild(l);
      });
      $("#bl-korting").hidden = !pct;
      $("#bl-korting-tekst").textContent = pct ? "Korting " + pct + "% (" + count + " broodjes)" : "";
      $("#bl-korting-bedrag").textContent = pct ? "−" + fmt.format(disc) : "";
      $("#bl-totaal").textContent = fmt.format(total);

      var next = null;
      (BL.korting || []).forEach(function (t) { if (!next && count < t.vanaf) next = t; });
      var hint = next ? "Nog " + (next.vanaf - count) + " broodje" + (next.vanaf - count > 1 ? "s" : "") + " voor " + next.pct + "% korting." : (count ? "Je zit op de hoogste korting." : "Korting vanaf " + BL.korting[0].vanaf + " broodjes.");
      $("#bl-hint").textContent = hint;
      var top = BL.korting[BL.korting.length - 1].vanaf;
      $("#bl-balk").style.width = Math.min(100, count / top * 100) + "%";

      var del = mode() === "bezorgen";
      $("#bl-adres-wrap").hidden = !del;
      var info = $("#bl-bezorg");
      if (!del) info.textContent = "Afhalen bij Benny’s in Crabbehof. Het moment spreken we samen af.";
      else if (gratis) info.textContent = "Bezorging is gratis bij deze bestelling.";
      else {
        var restBedrag = Math.max(0, BL.gratisBezorgdBedrag - all);
        info.textContent = "Gratis bezorging vanaf " + BL.gratisBezorgdAantal + " broodjes of " + fmt.format(BL.gratisBezorgdBedrag).replace(",00", "") + " (nog " + fmt.format(restBedrag) + "). Bezorgkosten daaronder noemt Benny’s je in WhatsApp voordat je akkoord geeft.";
      }
    }
    Array.prototype.forEach.call(modeInputs, function (i) { i.addEventListener("change", calc); });
    calc();

    var msgBox = $("#bl-status");
    $("#bl-verstuur").addEventListener("click", function () {
      if (!state.chosen.length) { status(msgBox, "Kies eerst iets uit de bedrijfslunchkaart.", "error"); return; }
      var naam = $("#bl-naam").value.trim();
      if (naam.length < 2) { status(msgBox, "Vul je naam in.", "error"); $("#bl-naam").focus(); return; }
      var del = mode() === "bezorgen";
      var adres = $("#bl-adres").value.trim();
      if (del && !adres) { status(msgBox, "Vul het bezorgadres in, of kies afhalen.", "error"); $("#bl-adres").focus(); return; }
      var t = ["Hoi Benny’s, ik wil graag een bedrijfslunch bestellen.", ""];
      state.chosen.forEach(function (r) { t.push(r.n + "x " + r.naam); });
      t.push("");
      t.push("Indicatie: " + fmt.format(state.total) + (state.pct ? " (incl. " + state.pct + "% korting)" : ""));
      t.push(del ? "Bezorgen: " + adres + (state.gratis ? " (gratis)" : "") : "Afhalen bij Benny’s");
      var dt = $("#bl-datum").value.trim();
      t.push("Gewenste datum en tijd: " + (dt || "nog niet bekend"));
      t.push("");
      t.push("Naam: " + naam);
      var co = $("#bl-bedrijf").value.trim(); if (co) t.push("Bedrijf: " + co);
      var nt = $("#bl-opm").value.trim(); if (nt) t.push("Opmerking: " + nt);
      status(msgBox, "WhatsApp wordt geopend met je bestelling. Verstuur het bericht daar. De bestelling ligt pas vast als Benny’s bevestigt.", "ok");
      window.open(wa(t.join("\n")), "_blank", "noopener");
    });
  }

  /* ---------- Catering op maat ---------- */
  var f = $("#maat-verstuur");
  if (f && nr) {
    var box = $("#maat-status");
    f.addEventListener("click", function () {
      var naam = $("#maat-naam").value.trim(), pers = $("#maat-personen").value.trim(), plaats = $("#maat-plaats").value.trim();
      if (naam.length < 2 || !pers || !plaats) { status(box, "Vul minimaal je naam, het aantal personen en de plaats in.", "error"); return; }
      var t = ["Hoi Benny’s, ik wil graag een aanvraag doen voor: " + $("#maat-soort").value + ".", "",
        "Aantal personen: " + pers, "Plaats: " + plaats, "Gewenste datum: " + ($("#maat-datum").value.trim() || "nog niet bekend")];
      var w = $("#maat-wensen").value.trim(); if (w) t.push("Wensen: " + w);
      t.push("", "Naam: " + naam);
      status(box, "WhatsApp wordt geopend. Verstuur het bericht daar.", "ok");
      window.open(wa(t.join("\n")), "_blank", "noopener");
    });
  }
})();

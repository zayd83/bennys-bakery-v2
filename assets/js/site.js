/*
 * Algemene sitelogica: navigatie en het tonen van bevestigde gegevens uit
 * config.js. Niets wordt getoond zolang het niet is ingevuld én goedgekeurd.
 */
(function () {
  "use strict";
  var C = window.BENNYS_CONFIG || {};
  var B = C.bedrijf || {};
  document.documentElement.classList.remove("js-off");

  /** Geeft de waarde terug als die is ingevuld én goedgekeurd, anders null. */
  function ok(entry) {
    if (!entry || entry.goedgekeurd !== true) return null;
    var v = entry.waarde;
    if (v == null) return null;
    if (typeof v === "string" && !v.trim()) return null;
    if (Array.isArray(v) && !v.length) return null;
    return v;
  }
  window.BennysSite = { ok: ok };

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* ---------- Navigatie ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
  }

  /* ---------- Bedrijfsgegevens ---------- */
  var adres = ok(B.adres);
  var uren = ok(B.openingstijden);
  var telefoon = ok(B.telefoon);
  var whatsapp = ok(B.whatsapp);
  var email = ok(B.email);
  var route = ok(B.route);
  var kaart = ok(B.kaartLink);

  function adresNode() {
    var a = el("address");
    a.appendChild(document.createTextNode(adres.straat || ""));
    a.appendChild(el("br"));
    a.appendChild(document.createTextNode([adres.postcode, adres.plaats].filter(Boolean).join(" ")));
    return a;
  }
  function urenTabel() {
    var t = el("table", { class: "hours" });
    var cap = el("caption", { class: "sr-only", text: "Openingstijden" });
    t.appendChild(cap);
    var tb = el("tbody");
    uren.forEach(function (r) {
      var tijden = r.gesloten ? "Gesloten" : (r.tijden || (r.open && r.sluit ? r.open.replace(":", ".") + " – " + r.sluit.replace(":", ".") : ""));
      tb.appendChild(el("tr", null, [el("th", { scope: "row", text: r.dag }), el("td", { text: tijden })]));
    });
    t.appendChild(tb);
    return t;
  }
  function contactKnoppen(variant) {
    var row = el("div", { class: "btn-row" });
    var cls = "btn btn--small " + (variant || "btn--ghost");
    if (telefoon) row.appendChild(el("a", { class: cls, href: "tel:" + telefoon.replace(/[^\d+]/g, ""), text: "Bel " + telefoon }));
    if (whatsapp) row.appendChild(el("a", { class: cls, href: "https://wa.me/" + String(whatsapp).replace(/\D/g, ""), rel: "noopener", text: "WhatsApp" }));
    if (email) row.appendChild(el("a", { class: cls, href: "mailto:" + email, text: email }));
    return row.childNodes.length ? row : null;
  }
  function fill(sel, node) {
    each(sel, function (target) {
      if (!node) return;
      target.innerHTML = "";
      target.appendChild(node.cloneNode(true));
      var wrap = target.closest("[data-when-confirmed]");
      if (wrap) wrap.hidden = false;
    });
  }

  fill("[data-slot='adres']", adres ? adresNode() : null);
  fill("[data-slot='openingstijden']", uren ? urenTabel() : null);

  // Compacte regel, bijv. "ma gesloten · di–do 09.00–20.00 · vr 09.00–22.00"
  function urenKort() {
    var groepen = [];
    uren.forEach(function (r) {
      var t = r.gesloten ? "gesloten" : (r.open && r.sluit ? r.open.replace(":", ".") + "–" + r.sluit.replace(":", ".") : (r.tijden || ""));
      var kort = String(r.dag).slice(0, 2).toLowerCase();
      var last = groepen[groepen.length - 1];
      if (last && last.t === t) last.tot = kort; else groepen.push({ van: kort, tot: null, t: t });
    });
    return groepen.map(function (g) { return (g.tot ? g.van + "–" + g.tot : g.van) + " " + g.t; }).join(" · ");
  }
  fill("[data-slot='uren-kort']", uren ? el("span", { text: "Openingstijden: " + urenKort() + "." }) : null);
  fill("[data-slot='route']", route ? el("p", { text: route }) : null);
  fill("[data-slot='contact']", contactKnoppen());
  fill("[data-slot='contact-light']", contactKnoppen("btn--light"));

  // Praktische sectie op home: tonen zodra de openingstijden bevestigd zijn
  each("[data-requires='openingstijden']", function (s) { s.hidden = !uren; });
  // Elementen die verborgen moeten worden zodra iets wél bevestigd is
  each("[data-unless]", function (n) {
    var key = n.getAttribute("data-unless");
    var map = { adres: adres, openingstijden: uren, contact: telefoon || whatsapp || email, route: route, kaart: kaart };
    if (map[key]) n.hidden = true;
  });

  // Kaartlink: bevestigde link of zoeklink
  each("[data-slot='kaartlink']", function (a) {
    if (kaart) {
      a.href = kaart;
      a.textContent = "Open in Google Maps";
    } else {
      var q = encodeURIComponent((B.naam || "Benny’s Bakery Crabbehof") + " " + (B.plaats || "Dordrecht"));
      a.href = "https://www.google.com/maps/search/?api=1&query=" + q;
    }
  });

  // Footer-contact
  each("[data-slot='footer-contact']", function (ul) {
    var items = [];
    if (telefoon) items.push(el("li", null, [el("a", { href: "tel:" + telefoon.replace(/[^\d+]/g, ""), text: telefoon })]));
    if (whatsapp) items.push(el("li", null, [el("a", { href: "https://wa.me/" + String(whatsapp).replace(/\D/g, ""), rel: "noopener", text: "WhatsApp" })]));
    if (email) items.push(el("li", null, [el("a", { href: "mailto:" + email, text: email })]));
    if (adres) items.push(el("li", { text: [adres.straat, [adres.postcode, adres.plaats].filter(Boolean).join(" ")].filter(Boolean).join(", ") }));
    if (items.length) { ul.innerHTML = ""; items.forEach(function (i) { ul.appendChild(i); }); }
  });

  // Werkgebied (catering)
  each("[data-slot='werkgebied']", function (ul) {
    var w = (C.catering && C.catering.werkgebied) || [];
    ul.innerHTML = "";
    w.forEach(function (p) { ul.appendChild(el("li", { class: "chip", text: p })); });
  });

  // Losse tekstvoorwaarden (catering/reserveren): data-text="catering.bezorgkosten"
  each("[data-text]", function (n) {
    var path = n.getAttribute("data-text").split(".");
    var entry = path.reduce(function (o, k) { return o ? o[k] : null; }, C);
    var v = ok(entry);
    if (v) {
      n.textContent = v;
      n.hidden = false;
      var wrap = n.closest("[data-when-confirmed]");
      if (wrap) wrap.hidden = false;
      var alt = n.getAttribute("data-replaces");
      if (alt) each(alt, function (x) { x.hidden = true; });
    }
  });

  /* ---------- Menukaart ---------- */
  var menuRoot = document.querySelector("[data-slot='menukaart']");
  if (menuRoot) {
    var M = C.menukaart || {};
    var cats = (M.goedgekeurd === true && Array.isArray(M.categorieen)) ? M.categorieen.filter(function (c) { return c && c.naam && c.items && c.items.length; }) : [];
    if (cats.length) {
      var empty = document.querySelector("[data-slot='menu-leeg']");
      if (empty) empty.hidden = true;
      var fmt = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
      var navList = el("ul");
      cats.forEach(function (c, i) {
        var id = "cat-" + (i + 1);
        navList.appendChild(el("li", null, [el("a", { href: "#" + id, text: c.naam })]));
        var sec = el("section", { class: "menu-cat", id: id, "aria-labelledby": id + "-h" });
        sec.appendChild(el("h2", { id: id + "-h", text: c.naam }));
        if (c.toelichting) sec.appendChild(el("p", { class: "lead", text: c.toelichting }));
        var ul = el("ul", { class: "menu-items" });
        c.items.forEach(function (it) {
          var li = el("li", { class: "menu-item" });
          li.appendChild(el("h3", { text: it.naam }));
          li.appendChild(el("span", { class: "price", text: typeof it.prijs === "number" ? fmt.format(it.prijs) : "" }));
          if (it.beschrijving) li.appendChild(el("p", { text: it.beschrijving }));
          if (M.dieetinfoGoedgekeurd === true && it.kenmerken && it.kenmerken.length) {
            var tags = el("div", { class: "tags", "aria-label": "Kenmerken" });
            it.kenmerken.forEach(function (k) { tags.appendChild(el("span", { text: k })); });
            li.appendChild(tags);
          }
          ul.appendChild(li);
        });
        sec.appendChild(ul);
        menuRoot.appendChild(sec);
      });
      if (cats.length > 1) {
        var nav2 = el("nav", { class: "menu-nav", "aria-label": "Menucategorieën" }, [navList]);
        menuRoot.insertBefore(nav2, menuRoot.firstChild);
      }
      if (M.bijgewerktOp) {
        var d = new Date(M.bijgewerktOp + "T12:00:00Z");
        menuRoot.appendChild(el("p", { class: "sub-note", text: "Menukaart bijgewerkt op " + d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) + "." }));
      }
    }
    var allerg = ok(M.allergenenInfo);
    var allergNode = document.querySelector("[data-slot='allergenen']");
    if (allergNode && allerg) { allergNode.querySelector("p").textContent = allerg; allergNode.hidden = false; }
  }

  /* ---------- Bedrijfsgegevens voor zoekmachines (schema.org), uit config ---------- */
  if (adres && !document.getElementById("ld-bedrijf")) {
    var dagEn = { maandag: "Monday", dinsdag: "Tuesday", woensdag: "Wednesday", donderdag: "Thursday", vrijdag: "Friday", zaterdag: "Saturday", zondag: "Sunday" };
    var ld = {
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: B.naam,
      url: location.origin + "/",
      address: { "@type": "PostalAddress", streetAddress: adres.straat, postalCode: adres.postcode, addressLocality: adres.plaats, addressCountry: "NL" },
      areaServed: (C.catering && C.catering.werkgebied) || undefined
    };
    if (telefoon) ld.telephone = telefoon;
    if (email) ld.email = email;
    if (kaart) ld.hasMap = kaart;
    if (uren) {
      ld.openingHoursSpecification = uren.filter(function (r) { return !r.gesloten && r.open && r.sluit; }).map(function (r) {
        return { "@type": "OpeningHoursSpecification", dayOfWeek: dagEn[String(r.dag).toLowerCase()], opens: r.open, closes: r.sluit };
      });
    }
    var s = el("script", { type: "application/ld+json", id: "ld-bedrijf" });
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  // Jaartal footer
  each("[data-slot='jaar']", function (n) { n.textContent = new Date().getFullYear(); });
})();

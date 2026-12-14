/*
 * Menupagina: tabs (lunchroom / bedrijfslunch) en de bedrijfslunchkaart.
 * De lunchroomkaart zelf wordt door site.js uit config.js getekend.
 */
(function () {
  "use strict";
  var C = window.BENNYS_CONFIG || {};
  var BL = C.bedrijfslunch;
  var root = document.querySelector("[data-slot='bedrijfskaart']");
  var fmt = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  if (root && BL && BL.goedgekeurd && Array.isArray(BL.categorieen)) {
    BL.categorieen.forEach(function (c, i) {
      var id = "bl-" + (i + 1);
      var sec = el("section", "menu-cat");
      sec.id = id;
      sec.setAttribute("aria-labelledby", id + "-h");
      var h = el("h2", null, c.naam); h.id = id + "-h"; sec.appendChild(h);
      if (c.toelichting) sec.appendChild(el("p", "lead", c.toelichting));
      var ul = el("ul", "menu-items");
      c.items.forEach(function (it) {
        var li = el("li", "menu-item");
        li.appendChild(el("h3", null, it.naam));
        li.appendChild(el("span", "price", fmt.format(it.prijs)));
        if (it.beschrijving) li.appendChild(el("p", null, it.beschrijving));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      root.appendChild(sec);
    });
    var k = el("div", "notice");
    var p = el("p");
    var parts = (BL.korting || []).map(function (t) { return "vanaf " + t.vanaf + " broodjes " + t.pct + "% korting"; });
    p.innerHTML = "<strong>Zakelijke voordelen.</strong> Staffelkorting: " + parts.join(", ") + ". Gratis bezorging vanaf " + BL.gratisBezorgdAantal + " broodjes of " + fmt.format(BL.gratisBezorgdBedrag).replace(",00", "") + " bestelwaarde.";
    k.appendChild(p);
    root.insertBefore(k, root.firstChild);
  }

  // Tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role='tab'][data-kaart]"));
  if (!tabs.length) return;
  function show(name, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-kaart") === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
      if (on && focus) t.focus();
    });
    try { history.replaceState(null, "", name === "bedrijf" ? "#bedrijfslunch" : "#lunchroom"); } catch (e) {}
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.getAttribute("data-kaart")); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        show(n.getAttribute("data-kaart"), true);
      }
    });
  });
  show(location.hash === "#bedrijfslunch" ? "bedrijf" : "lunchroom");
})();

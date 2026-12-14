// Freezer stash calculator for site/guides/breast-milk-stash-calculator.md.
// Runs entirely in the browser: nothing is stored or sent anywhere.
(function () {
  var form = document.getElementById("stash");
  var out = document.getElementById("stash-result");
  if (!form || !out) return;

  var ML_PER_OZ = 29.5735;
  // A default stays a round number in the other unit (25 oz ↔ 750 mL, KellyMom's average).
  var DEFAULTS = { oz: { daily: 25, bag: 3 }, ml: { daily: 750, bag: 90 } };
  var unit = form.elements.unit;
  var current = unit.value;
  var nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

  function value(name) {
    var v = parseFloat(form.elements[name].value);
    return isFinite(v) && v > 0 ? v : 0;
  }

  function amount(v) {
    if (unit.value === "ml") {
      var step = v < 100 ? 5 : 10;
      var ml = Math.round(v / step) * step;
      return ml === 0 && v > 0 ? "under 5 mL" : nf.format(ml) + " mL";
    }
    var oz = Math.round(v * 10) / 10;
    return oz === 0 && v > 0 ? "under 0.1 oz" : nf.format(oz) + " oz";
  }

  function plural(n, word) {
    return nf.format(n) + " " + word + (n === 1 ? "" : "s");
  }

  function update() {
    var hours = Math.min(value("hours"), 24);
    var daily = value("daily");
    var days = value("days");
    var bag = value("bag");
    var left = Math.floor(value("left"));
    if (!hours || !daily || !days) {
      out.innerHTML = "<p>Enter the hours you're away, how much your baby drinks in a day and how many workdays to cover.</p>";
      return;
    }
    var perDay = hours * daily / 24;
    var stash = perDay * days;
    var lines = [
      "<p>While you're away, your baby will drink about <strong>" + amount(perDay) + "</strong> each workday.</p>",
      "<p>Aim for a freezer stash of about <strong>" + amount(stash) + "</strong>" +
        (bag ? ": <strong>" + plural(Math.ceil(stash / bag), "bag") + "</strong> of " + amount(bag) : "") + ".</p>"
    ];
    if (left) {
      lines.push("<p>To build it in " + plural(left, "day") + ", freeze about <strong>" + amount(stash / left) +
        "</strong> a day on top of what your baby drinks.</p>");
    }
    if (left > 180) {
      lines.push("<p class=\"hint\">That's more than 6 months away. The CDC says frozen milk is best used within 6 months " +
        "(up to 12 is acceptable), so there's no need to start yet.</p>");
    }
    out.innerHTML = lines.join("");
  }

  function setUnit(to) {
    if (to === current) return;
    ["daily", "bag"].forEach(function (name) {
      var el = form.elements[name];
      var v = parseFloat(el.value);
      if (!isFinite(v)) return;
      if (v === DEFAULTS[current][name]) el.value = DEFAULTS[to][name];
      else el.value = to === "ml" ? Math.round(v * ML_PER_OZ / 5) * 5 : Math.round(v / ML_PER_OZ * 10) / 10;
    });
    Array.prototype.forEach.call(form.querySelectorAll(".unit"), function (el) {
      el.textContent = to === "ml" ? "mL" : "oz";
    });
    unit.value = to;
    current = to;
  }

  unit.addEventListener("change", function () {
    setUnit(unit.value === "ml" ? "ml" : "oz");
    update();
  });
  form.addEventListener("input", update);
  form.addEventListener("submit", function (event) { event.preventDefault(); });

  // The page defaults to ounces; most of the world outside the US measures milk in millilitres.
  var lang = navigator.language || "en-US";
  if (!/^en(-US)?$/i.test(lang)) {
    current = "oz";
    setUnit("ml");
  }
  update();
})();

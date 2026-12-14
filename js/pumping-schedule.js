// Pumping schedule maker for site/guides/exclusive-pumping-schedule.md.
// Runs entirely in the browser: nothing is stored or sent anywhere.
(function () {
  var form = document.getElementById("schedule");
  var list = document.getElementById("schedule-list");
  var summary = document.getElementById("schedule-summary");
  if (!form || !list || !summary) return;

  function duration(minutes) {
    var rounded = Math.round(minutes / 5) * 5;
    var h = Math.floor(rounded / 60);
    var m = rounded % 60;
    return [h ? h + " h" : "", m ? m + " min" : ""].filter(Boolean).join(" ");
  }

  function clock(minutes) {
    var date = new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function update() {
    var sessions = parseInt(form.elements.sessions.value, 10) || 8;
    var parts = (form.elements.start.value || "06:00").split(":");
    var start = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    if (!isFinite(start)) start = 6 * 60;
    var night = (parseInt(form.elements.night.value, 10) || 0) * 60;

    var even = 24 * 60 / sessions;
    // One longer stretch at night (before the first session of the day); the rest share the remaining time.
    var stretched = night > even;
    var gap = stretched ? (24 * 60 - night) / (sessions - 1) : even;

    var items = [];
    for (var i = 0; i < sessions; i++) {
      var t = (Math.round((start + i * gap) / 5) * 5) % (24 * 60);
      items.push("<li>" + clock(t) + "</li>");
    }
    list.innerHTML = items.join("");

    var text = sessions + " sessions, ";
    if (stretched) {
      text += "about every " + duration(gap) + ", with one " + duration(night) + " stretch before the first session of the day.";
    } else {
      text += "every " + duration(gap) + " around the clock.";
      if (night) text += " With " + sessions + " sessions, every gap is already " + duration(even) + ", so none needs to be longer.";
    }
    summary.textContent = text;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  update();
})();

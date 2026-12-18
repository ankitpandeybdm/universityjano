/* UniversityJano shared lead helper. Sends every lead to the Google Sheet (window.LEAD_WEBHOOK_URL, set in the site header).
   Falls back to a pre-filled WhatsApp message when the endpoint is empty or the request fails. */
(function () {
  "use strict";
  var WA = "919599128500", DONE_KEY = "uj_lead_done_until";
  function phoneOk(v) {
    v = String(v || "").replace(/[\s\-()]/g, "");
    if (/^(\+?91|0)\d{10}$/.test(v)) v = v.replace(/^(\+?91|0)/, "");
    return /^[6-9]\d{9}$/.test(v) ? v : null;
  }
  function utm(d) {
    try { var u = new URLSearchParams(location.search); ["utm_source", "utm_medium", "utm_campaign", "gclid"].forEach(function (k) { if (u.get(k)) d[k] = u.get(k); }); } catch (e) {}
    return d;
  }
  function markDone(days) { try { localStorage.setItem(DONE_KEY, String(Date.now() + days * 864e5)); } catch (e) {} }
  function isDone() { try { return Date.now() < (parseInt(localStorage.getItem(DONE_KEY), 10) || 0); } catch (e) { return false; } }
  function send(d, ok, fail) {
    d.page = d.page || location.href; utm(d);
    var ep = window.LEAD_WEBHOOK_URL;
    if (!ep) { fail(); return; }
    fetch(ep, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(ok, fail);
  }
  function waMsg(d) { return "Hi, I want counselling.\nName: " + d.name + "\nPhone: " + d.phone + (d.programme ? "\nInterested in: " + d.programme : "") + "\nPage: " + d.page; }
  function thanks(d) {
    if (d.contact_pref === "whatsapp") return "Thanks " + d.name + "! We will not call you. We will send one WhatsApp message to " + d.phone + " and then wait for you.";
    return "Thanks " + d.name + "! A counsellor will call you once on " + d.phone + (d.call_time ? " (" + d.call_time + ")" : "") + ". After that, only if you ask.";
  }
  /* attach(form, {source}) : validates fields name, phone, consent (+ optional programme, qualification, email, website honeypot) */
  function attach(form, opt) {
    var msg = form.querySelector(".uj-lead-msg"), btn = form.querySelector("button[type=submit]");
    function bad(el, on) { var w = el.closest(".uj-fl") || el.parentNode; w.classList.toggle("uj-bad", on); return !on; }
    [].forEach.call(form.querySelectorAll("input,select"), function (el) { el.addEventListener("input", function () { var w = el.closest(".uj-fl"); if (w) w.classList.remove("uj-bad"); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements.website && form.elements.website.value) return;
      var n = form.elements.name, p = form.elements.phone, c = form.elements.consent, v = true;
      v = bad(n, n.value.trim().length < 2) && v;
      var ph = phoneOk(p.value); v = bad(p, !ph) && v;
      ["programme", "qualification"].forEach(function (k) { var el = form.elements[k]; if (el && el.required) v = bad(el, !el.value) && v; });
      if (!c.checked) { v = false; msg.className = "uj-lead-msg uj-err"; msg.textContent = "Please tick the consent box so we can contact you once, the way you chose."; }
      if (!v) return;
      var d = { source: opt.source, name: n.value.trim(), phone: ph };
      ["qualification", "programme", "email", "city", "call_time", "contact_pref"].forEach(function (k) { if (form.elements[k] && form.elements[k].value) d[k] = form.elements[k].value.trim(); });
      d.do_not_call = d.contact_pref === "whatsapp" ? "Yes" : "";
      d.page = location.href;
      btn.disabled = true;
      function done(t) { msg.className = "uj-lead-msg uj-okmsg"; msg.textContent = t; btn.disabled = false; form.reset(); markDone(30); if (opt.onDone) opt.onDone(d); }
      send(d, function () { done(thanks(d)); }, function () {
        btn.disabled = false; window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(waMsg(d)), "_blank");
        done("Please send the pre-filled WhatsApp message so our counsellor can reach you.");
      });
    });
  }
  window.UJLead = { attach: attach, phoneOk: phoneOk, isDone: isDone, markDone: markDone };
})();

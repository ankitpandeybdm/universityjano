/* UniversityJano lead popup. Shows once per visit, never over the loan popup, and goes quiet after a lead is submitted. */
(function () {
  "use strict";
  /* ============ EDIT THESE ============ */
  var DELAY_MS = 25000;            // show after this many ms on the page
  var EXIT_INTENT = true;          // desktop: also show when the mouse leaves through the top of the window (after 8 s)
  var COOLDOWN_HOURS = 24;         // after it is closed, stay quiet for this long
  var SKIP_PATHS = ["/loan-eligibility-checker.html", "/loan-eligibility-checker", "/online-mba-manipal-university-jaipur.html"];
  var KEY = "uj_lead_popup_until";
  /* ==================================== */
  var path = location.pathname.replace(/\/index\.html$/, "/");
  if (SKIP_PATHS.indexOf(path) !== -1) return;
  function until() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
  function snooze(h) { try { localStorage.setItem(KEY, String(Date.now() + h * 36e5)); } catch (e) {} }
  var shown = false, tries = 0, t0 = Date.now();
  function ready() { return !shown && Date.now() >= until() && !(window.UJLead && UJLead.isDone()); }
  if (!window.UJLead || !ready()) return;
  var css = ".ujlp-back{position:fixed;inset:0;background:rgba(8,16,40,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:1rem}" +
    ".ujlp-box{position:relative;background:#fff;color:#0f172a;border-radius:20px;max-width:440px;width:100%;padding:1.6rem;box-shadow:0 30px 70px rgba(8,16,40,.5);line-height:1.5;max-height:94vh;overflow:auto;font-family:inherit}" +
    ".ujlp-x{position:absolute;top:.6rem;right:.8rem;border:0;background:none;font-size:1.7rem;line-height:1;cursor:pointer;color:#64748b}" +
    ".ujlp-tag{display:inline-block;background:#fef3c7;color:#92400e;font-weight:800;font-size:.7rem;letter-spacing:.08em;padding:.25rem .6rem;border-radius:999px}" +
    ".ujlp-box h2{margin:.6rem 0 .3rem;font-size:1.35rem;line-height:1.25;color:#0b1b3d}.ujlp-box p.s{margin:0 0 1rem;color:#475569;font-size:.92rem}" +
    ".ujlp-box .uj-fl{margin-bottom:.7rem}.ujlp-box label.l{display:block;font-size:.8rem;font-weight:600;margin-bottom:.2rem}" +
    ".ujlp-box input:not([type=checkbox]),.ujlp-box select{width:100%;padding:.65rem .75rem;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:#0f172a}" +
    ".ujlp-box .uj-bad input,.ujlp-box .uj-bad select{border-color:#dc2626}.ujlp-c{display:flex;gap:.5rem;font-size:.8rem;color:#475569;margin:.2rem 0 .9rem}.ujlp-c input{margin-top:.2rem}" +
    ".ujlp-go{width:100%;background:#f97316;color:#fff;border:0;border-radius:10px;padding:.8rem;font-weight:700;font-size:1rem;cursor:pointer}.ujlp-go:disabled{opacity:.6}" +
    ".ujlp-box .uj-lead-msg{margin-top:.7rem;font-weight:600;font-size:.9rem}.ujlp-box .uj-okmsg{color:#166534}.ujlp-box .uj-err{color:#b91c1c}.ujlp-hp{position:absolute;left:-9999px;height:0;overflow:hidden}" +
    "@media(max-width:560px){.ujlp-back{align-items:flex-end;padding:0}.ujlp-box{border-radius:20px 20px 0 0;max-width:none}}";
  var html = '<div class="ujlp-box" role="dialog" aria-modal="true" aria-labelledby="ujlp-h"><button class="ujlp-x" type="button" aria-label="Close">&times;</button>' +
    '<span class="ujlp-tag">FREE COUNSELLING</span><h2 id="ujlp-h">Get the exact fee, discounts and best university for you</h2>' +
    '<p class="s">Share your details and a counsellor will call you. No brokerage, no pressure.</p>' +
    '<form novalidate><div class="uj-fl"><label class="l" for="ujlp-n">Full name</label><input id="ujlp-n" name="name" autocomplete="name"></div>' +
    '<div class="uj-fl"><label class="l" for="ujlp-p">Mobile number</label><input id="ujlp-p" name="phone" inputmode="numeric" autocomplete="tel" placeholder="10-digit number"></div>' +
    '<div class="uj-fl"><label class="l" for="ujlp-c">Course you are interested in</label><select id="ujlp-c" name="programme" required><option value="">Select</option><option>Online MBA</option><option>Online MCA</option><option>Online BBA</option><option>Online BCA</option><option>Online BCom</option><option>Online MCom</option><option>Online BA / MA</option><option>Not sure yet</option></select></div>' +
    '<div class="ujlp-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
    '<label class="ujlp-c"><input type="checkbox" name="consent"><span>I agree that UniversityJano may call or WhatsApp me about this enquiry (see <a href="/privacy-policy.html">privacy policy</a>).</span></label>' +
    '<button class="ujlp-go" type="submit">Request free callback</button><div class="uj-lead-msg" role="status"></div></form></div>';
  function show() {
    if (!ready()) return;
    if (document.querySelector(".ujep-back")) { if (++tries < 4) setTimeout(show, 10000); return; }   // the loan popup is open: wait
    var a = document.activeElement; if (a && a.closest && a.closest("form") && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) { if (++tries < 6) setTimeout(show, 10000); return; }
    shown = true;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var back = document.createElement("div"); back.className = "ujlp-back"; back.innerHTML = html; document.body.appendChild(back);
    var prev = document.activeElement;
    function close() { snooze(COOLDOWN_HOURS); back.remove(); document.removeEventListener("keydown", key); if (prev && prev.focus) try { prev.focus(); } catch (e) {} }
    function key(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", key);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    back.querySelector(".ujlp-x").addEventListener("click", close);
    UJLead.attach(back.querySelector("form"), { source: "popup", onDone: function () { snooze(24 * 30); setTimeout(function () { if (back.parentNode) back.remove(); }, 3500); } });
    setTimeout(function () { try { back.querySelector("#ujlp-n").focus(); } catch (e) {} }, 100);
  }
  setTimeout(show, DELAY_MS);
  if (EXIT_INTENT && window.matchMedia && matchMedia("(hover:hover)").matches) {
    document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 8000) show(); });
  }
})();

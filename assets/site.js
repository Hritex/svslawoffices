/* SVS Law Offices — shared behaviour for every page:
   1) Bar Council disclaimer, shown on every visit (see REMEMBER below)
   2) mobile menu  3) footer year
   Load in <head>:  <script src="assets/site.js"></script> */
(function () {
  'use strict';

  // How the disclaimer is remembered:
  //   'never'   -> shown on EVERY page load, nothing is stored   (current setting)
  //   'session' -> shown once per browser tab; asked again in a new tab/visit
  var REMEMBER = 'session';
  var KEY  = 'svs_disclaimer_v1';
  var root = document.documentElement;

  function accepted() {
    if (REMEMBER !== 'session') return false;
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function remember() {
    if (REMEMBER !== 'session') return;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }

  // Runs immediately (script is in <head>) so the page never flashes before the modal.
  if (!accepted()) root.classList.add('disc-pending');

  var HTML =
    '<div class="box">' +
      '<div id="active-disc">' +
        '<div class="logo"><b>SVS</b><span>Law<br>Offices</span></div>' +
        '<h2 id="disc-title">Disclaimer &amp; Confirmation</h2>' +
        '<p>As per the rules of the Bar Council of India, law firms are not permitted to solicit work or advertise. By clicking on the &ldquo;I Agree&rdquo; button below, the user acknowledges the following:</p>' +
        '<ul>' +
          '<li>There has been no advertisement, personal communication, solicitation, invitation or inducement of any sort whatsoever from us or any of our members to solicit any work through this website;</li>' +
          '<li>The user wishes to gain more information about us for his/her own information and use;</li>' +
          '<li>The information about us is provided to the user only on his/her specific request, and any information obtained or material downloaded from this website is completely at the user&rsquo;s own volition, and any transmission, receipt or use of this site would not create any lawyer-client relationship.</li>' +
        '</ul>' +
        '<p>The information provided under this website is solely available at your request for informational purposes only and should not be interpreted as soliciting or advertisement. SVS Law Offices is not liable for any consequence of any action taken by the user relying on material / information provided under this website. In cases where the user requires any assistance, he/she must seek independent legal advice.</p>' +
        '<div class="actions">' +
          '<button type="button" class="btn" id="agree">I Agree</button>' +
          '<button type="button" class="btn btn-ghost" id="disagree">I Disagree</button>' +
        '</div>' +
      '</div>' +
      '<div id="decline-msg">' +
        '<h2>Access Not Granted</h2>' +
        '<p>You have chosen not to proceed. To view this website, you must accept the terms of the disclaimer.</p>' +
        '<div class="actions" style="justify-content:center">' +
          '<button type="button" class="btn" id="reconsider">Return to Disclaimer</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  function openDisclaimer() {
    if (document.getElementById('disclaimer')) return;
    var lastFocus = document.activeElement;
    var m = document.createElement('div');
    m.id = 'disclaimer';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'disc-title');
    m.innerHTML = HTML;
    document.body.appendChild(m);
    document.body.classList.add('locked');

    var active = m.querySelector('#active-disc');
    var declined = m.querySelector('#decline-msg');
    function show(main) {
      active.style.display = main ? 'block' : 'none';
      declined.style.display = main ? 'none' : 'block';
      m.querySelector(main ? '#agree' : '#reconsider').focus();
    }
    function trap(e) { // keep keyboard focus inside the dialog
      if (e.key !== 'Tab') return;
      var f = [].filter.call(m.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    m.querySelector('#agree').onclick = function () {
      remember();
      document.removeEventListener('keydown', trap);
      m.remove();
      document.body.classList.remove('locked');
      root.classList.remove('disc-pending');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    m.querySelector('#disagree').onclick = function () { show(false); };
    m.querySelector('#reconsider').onclick = function () { show(true); };
    document.addEventListener('keydown', trap);
    m.querySelector('#agree').focus();
  }

  function init() {
    if (root.classList.contains('disc-pending')) openDisclaimer();

    // "View Disclaimer" links/buttons anywhere on the page
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-open-disclaimer]')) openDisclaimer();
    });

    // Footer year
    var y = document.getElementById('yr');
    if (y) y.textContent = new Date().getFullYear();

    // Mobile menu
    var btn = document.querySelector('.menu-btn');
    var nav = document.querySelector('header nav');
    if (btn && nav) {
      function setOpen(open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? 'Close' : 'Menu';
      }
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
      window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
    }
  }

  // Back/forward button can restore a cached page: show the disclaimer again.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && !accepted()) { root.classList.add('disc-pending'); openDisclaimer(); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

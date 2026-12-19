/* Brookfield Web: page behaviour (navigation, enquiry form, mobile CTA). */
(function () {
  'use strict';

  /* --- Header: shadow on scroll, mobile menu ------------------------------ */
  var header = document.querySelector('[data-header]');
  var nav = document.getElementById('site-nav');
  var toggle = document.querySelector('[data-nav-toggle]');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    if (header) header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Close menu' : 'Menu';
    toggle.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-burger');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
  }

  /* --- Pricing buttons preselect the plan in the enquiry form ------------- */
  var planSelect = document.getElementById('f-plan');
  document.querySelectorAll('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!planSelect) return;
      var want = a.getAttribute('data-plan');
      Array.prototype.forEach.call(planSelect.options, function (o) { if (o.text === want) planSelect.value = o.value; });
    });
  });

  /* --- Enquiry form ------------------------------------------------------- */
  // If data-endpoint is set (e.g. your own API or a form service), the form POSTs JSON there.
  // Without one, it opens the visitor's email app with the enquiry filled in. Nothing is faked.
  var form = document.querySelector('[data-enquiry]');
  if (form) {
    var errorBox = form.querySelector('[data-form-error]');
    var done = form.querySelector('[data-form-done]');
    var emailLink = document.querySelector('[data-contact-email]');
    var to = emailLink ? emailLink.textContent.trim() : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var required = form.querySelectorAll('[required]');
      var firstBad = null;
      required.forEach(function (f) {
        var bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.setAttribute('aria-invalid', String(bad));
        if (bad && !firstBad) firstBad = f;
      });
      if (firstBad) {
        errorBox.hidden = false;
        errorBox.textContent = 'Please add your name, business name and a valid email address so we can reply.';
        firstBad.focus();
        return;
      }
      errorBox.hidden = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
      var endpoint = form.getAttribute('data-endpoint');

      if (endpoint) {
        var btn = form.querySelector('[type="submit"]');
        btn.disabled = true; btn.textContent = 'Sending…';
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); showDone(true); form.reset(); })
          .catch(function () {
            errorBox.hidden = false;
            errorBox.textContent = 'Sorry, that didn’t send. Please email us at ' + to + ' instead.';
          })
          .finally(function () { btn.disabled = false; btn.textContent = 'Get your website started'; });
        return;
      }

      var body = [
        'Name: ' + data.name,
        'Business: ' + data.business,
        'Type of business: ' + data.type,
        'Plan: ' + data.plan,
        'Email: ' + data.email,
        'Phone: ' + (data.phone || '-'),
        '',
        data.message || ''
      ].join('\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Website enquiry: ' + data.business) + '&body=' + encodeURIComponent(body);
      showDone(false);
    });

    function showDone(sent) {
      done.hidden = false;
      done.innerHTML = sent
        ? '<strong>Thanks, we’ve got your enquiry.</strong>We’ll be in touch soon.'
        : '<strong>Your email app should now open with your enquiry filled in.</strong>Just press send. If nothing opened, email us at <a href="mailto:' + to + '">' + to + '</a>.';
      done.focus();
    }
  }

  /* --- Mobile sticky CTA: visible between the hero and the enquiry form ---- */
  var mobileCta = document.querySelector('[data-mobile-cta]');
  var heroEl = document.querySelector('.hero');
  var startEl = document.getElementById('start');
  if (mobileCta && heroEl && startEl && 'IntersectionObserver' in window) {
    mobileCta.hidden = false;
    // Hidden while the hero or the enquiry form is on screen.
    var heroVisible = true, startVisible = false;
    var update = function () {
      var show = !heroVisible && !startVisible;
      mobileCta.classList.toggle('is-visible', show);
      mobileCta.setAttribute('aria-hidden', String(!show));
      mobileCta.querySelector('a').tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; update(); }).observe(heroEl);
    new IntersectionObserver(function (es) { startVisible = es[0].isIntersecting; update(); }).observe(startEl);
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

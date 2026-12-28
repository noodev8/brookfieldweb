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

  /* --- Enquiry form ------------------------------------------------------- */
  // POSTs to data-endpoint (api/enquiry.js). If that fails, the visitor gets a link that opens
  // their email app with the enquiry already written, so it isn't lost.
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
      var btn = form.querySelector('[type="submit"]');
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      done.hidden = true;
      fetch(form.getAttribute('data-endpoint'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (reply) {
          if (!reply.ok) throw new Error('not sent');
          form.reset();
          done.hidden = false;
          done.innerHTML = '<strong>Thanks, we’ve got your enquiry.</strong>We’ll be in touch soon.';
          done.focus();
        })
        .catch(function () {
          var link = document.createElement('a');
          link.href = mailtoFor(data);
          link.textContent = 'Send it by email instead';
          errorBox.textContent = 'Sorry, that didn’t send. ';
          errorBox.append(link, ' (it’s already written for you), or write to ' + to + '.');
          errorBox.hidden = false;
        })
        .finally(function () { btn.disabled = false; btn.textContent = label; });
    });

    function mailtoFor(data) {
      var body = [
        'Name: ' + data.name,
        'Business: ' + data.business,
        'Type of business: ' + data.type,
        'Current website: ' + data.website,
        'Email: ' + data.email,
        'Phone: ' + (data.phone || '-'),
        '',
        data.message || ''
      ].join('\n');
      return 'mailto:' + to + '?subject=' + encodeURIComponent('Website enquiry: ' + data.business) + '&body=' + encodeURIComponent(body);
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

  /* --- Example video: plays silently while on screen, with a pause button ---
     With reduced motion it waits for the button. */
  var example = document.querySelector('[data-example-video]');
  var exampleToggle = document.querySelector('[data-example-toggle]');
  if (example && exampleToggle) {
    var stopped = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playExample = function () { var p = example.play(); if (p) p.catch(function () {}); };
    example.addEventListener('play', function () { exampleToggle.textContent = 'Pause'; });
    example.addEventListener('pause', function () { exampleToggle.textContent = 'Play'; });
    exampleToggle.addEventListener('click', function () {
      stopped = !example.paused;
      if (stopped) example.pause(); else playExample();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) example.pause();
        else if (!stopped) playExample();
      }, { threshold: 0.4 }).observe(example);
    }
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

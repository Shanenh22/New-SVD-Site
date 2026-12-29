/* Formulario de contacto (ES) — externalizado de es/contacto.html (v6).
 * Redirige a gracias.html tras enviar, para conversion tracking por URL. */
(function() {
  'use strict';
  var form    = document.getElementById('contact-form');
  var success = document.getElementById('form-success');
  var submit  = document.getElementById('form-submit-btn');
  var serviceEl = document.getElementById('service');
  var messageWrap = document.getElementById('message-wrap');
  var messageEl = document.getElementById('message');
  var msgOptional = document.getElementById('message-optional');
  var msgRequiredStar = document.getElementById('message-required-star');
  if (!form) return;

  // Show/hide message field requirement based on "Otro" selection
  if (serviceEl) {
    serviceEl.addEventListener('change', function() {
  var isOther = this.value === 'other'; showErr('message', false);
      if (isOther) {
        msgOptional.style.display = 'none';
        msgRequiredStar.style.display = 'inline';
        messageEl.setAttribute('required', '');
        messageEl.placeholder = 'Por favor describa su consulta...';
      } else {
        msgOptional.style.display = '';
        msgRequiredStar.style.display = 'none';
        messageEl.removeAttribute('required');
        messageEl.placeholder = '¿Algo más sobre su cita? No incluya información médica.';
      }
    });
  }

  function showErr(id, show) {
    var el    = document.getElementById(id + '-err');
    var input = document.getElementById(id);
    if (el) { el.style.display = show ? 'flex' : 'none'; el.setAttribute('aria-live', 'assertive'); }
    if (input) { input.setAttribute('aria-invalid', show ? 'true' : 'false'); if (show) input.setAttribute('aria-describedby', id + '-err'); else input.removeAttribute('aria-describedby'); show ? input.classList.add('form-field-error') : input.classList.remove('form-field-error'); }
  }

  function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  function validatePhone(v) { return v.replace(/\D/g,'').length >= 10; }

  function setLoading(loading) {
    if (submit) {
      submit.disabled = loading;
      submit.innerHTML = loading
        ? '<span class="spinner" aria-hidden="true"></span> Enviando...'
        : '<svg class="svgi" aria-hidden="true" focusable="false"><use href="../images/icons-sprite.svg#i-send"/></svg> Enviar solicitud';
    }
  }

  function showSuccess() {
    form.style.display = 'none';
    setLoading(false);
    success.style.display = 'block';
            setTimeout(function(){ window.location.href='gracias.html'; }, 1200);
    success.style.opacity = '0';
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        success.style.opacity = '1';
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function showError(msg) {
    var el = document.getElementById('form-server-error');
    if (el) {
      el.querySelector('span').textContent = msg || 'Algo salió mal. Por favor llámenos al (972) 852-2222.';
      el.style.display = 'flex';
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); el.tabIndex = -1; el.focus({ preventScroll: true });
    }
  }

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var isOther = serviceEl && serviceEl.value === 'other';
    var fields = {
      fname:   { el: document.getElementById('fname'),   req: function(v){ return !!v.trim(); } },
      lname:   { el: document.getElementById('lname'),   req: function(v){ return !!v.trim(); } },
      phone:   { el: document.getElementById('phone'),   req: validatePhone },
      email:   { el: document.getElementById('email'),   req: validateEmail },
      service: { el: serviceEl,                          req: function(v){ return !!v; } },
      message: { el: messageEl,                          req: function(v){ return !isOther || !!v.trim(); } }
    };

    var valid = true;
    var firstBad = null;
    Object.keys(fields).forEach(function(id) {
      var val = fields[id].el ? fields[id].el.value : '';
      var ok  = fields[id].req(val);
      showErr(id, !ok);
      if (!ok && !firstBad) firstBad = fields[id].el;
      if (!ok) valid = false;
    });

    if (!valid) { if (firstBad) firstBad.focus(); return; }

    setLoading(true);
    var errEl = document.getElementById('form-server-error');
    if (errEl) errEl.style.display = 'none';

    var _fd = new FormData(form);
    var _p = {};
    _fd.forEach(function (v, k) { _p[k] = v; });
    _p.name = ((_p.first_name || '') + ' ' + (_p.last_name || '')).trim();
    _p.page = window.location.href;
    _p.language = 'es';
    var _endpoint = (window.SITE_CONFIG && window.SITE_CONFIG.CONTACT_API_URL)
                    || form.getAttribute('action');

    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(_endpoint, {
      signal: ctl ? ctl.signal : undefined,
      method: 'POST',
      body: JSON.stringify(_p),
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      clearTimeout(timer);
      if (data.success) {
        showSuccess();
        if (window.gtag) gtag('event', 'generate_lead', { event_category: 'conversion', event_label: 'es_contact_form', value: 1 });
      } else {
        setLoading(false);
        showError(null);
      }
    })
    .catch(function() {
      clearTimeout(timer);
      setLoading(false);
      showError('No pudimos confirmar el envío de su solicitud. Llame al (972) 852-2222 antes de enviarla otra vez.');
    });
  });

  ['fname','lname','phone','email','service','message'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', function() { showErr(id, false); });
  });
})();


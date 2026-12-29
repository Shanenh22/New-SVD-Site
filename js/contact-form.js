/* Contact / appointment form handler — externalized from contact.html (June 2026 v5, CSP prep).
 * Submits to Web3Forms via fetch; shows accessible inline + summary errors.
 * Sets inline style.display directly, which intentionally overrides the
 * .is-hidden utility class used for initial hidden state. */
(function() {
          'use strict';

          var form    = document.getElementById('contact-form');
          var success = document.getElementById('form-success');
          var submit  = document.getElementById('cta-form-submit');
          if (!form) return;

          function showErr(id, show) {
            var el    = document.getElementById(id + '-err');
            var input = document.getElementById(id);
            if (el) {
              el.style.display = show ? 'flex' : 'none';
              el.setAttribute('aria-live', 'assertive');
            }
            if (input) { input.setAttribute('aria-invalid', show ? 'true' : 'false'); if (show) input.setAttribute('aria-describedby', id + '-err'); else input.removeAttribute('aria-describedby');
              if (show) input.classList.add('form-field-error');
              else      input.classList.remove('form-field-error');
            }
          }

          function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
          function validatePhone(v) { return v.replace(/\D/g, '').length >= 10; }

          function setLoading(loading) {
            if (submit) {
              submit.disabled = loading;
              submit.innerHTML = loading
                ? '<span class="spinner" aria-hidden="true"></span> Sending…'
                : '<svg class="svgi" aria-hidden="true" focusable="false"><use href="images/icons-sprite.svg#i-send"/></svg> Send appointment request';
            }
          }

          function showSuccess(data) {
            // Hide the form (overrides its inline display:flex)
            form.style.display = 'none';
            // Stop the spinner
            setLoading(false);
            // Show the success div — it lives OUTSIDE the form so hiding the form
            // doesn't affect it. Use display:block then rAF for the fade-in.
            success.style.display = 'block';
            /* v6: redirect to a dedicated confirmation URL for clean,
               URL-based GA4 conversion tracking (page_view of /thank-you.html). */
            setTimeout(function () {
              window.location.href = (location.pathname.indexOf('/es/') !== -1) ? 'gracias.html' : 'thank-you.html';
            }, 1200);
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
              el.textContent = msg || 'Something went wrong. Please call us at (972) 852-2222.';
              el.style.display = 'flex';
              el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); el.tabIndex = -1; el.focus({ preventScroll: true });
            }
          }

          form.addEventListener('submit', function(e) {
            e.preventDefault();

            var fields = {
              fname:   { el: document.getElementById('fname'),   req: function(v){ return !!v.trim(); } },
              lname:   { el: document.getElementById('lname'),   req: function(v){ return !!v.trim(); } },
              phone:   { el: document.getElementById('phone'),   req: validatePhone },
              email:   { el: document.getElementById('email'),   req: validateEmail },
              service: { el: document.getElementById('service'), req: function(v){ return !!v; } }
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

            var msgEl = document.getElementById('message'), msgErr = document.getElementById('message-error');
            var needMsg = fields.service.el && fields.service.el.value === 'other' && msgEl && !msgEl.value.trim();
            if (msgErr) { msgErr.textContent = needMsg ? 'Please tell us how we can help.' : ''; msgErr.hidden = !needMsg; }
            if (msgEl) msgEl.setAttribute('aria-invalid', needMsg ? 'true' : 'false');
            if (needMsg) { valid = false; if (!firstBad) firstBad = msgEl; }

            if (!valid) {
              if (firstBad) firstBad.focus();
              return;
            }

            setLoading(true);
            document.getElementById('form-server-error') &&
              (document.getElementById('form-server-error').style.display = 'none');

            var formData = new FormData(form);
            /* Serialize to JSON for the AWS endpoint. Falls back to the form's
               action attribute if SITE_CONFIG.CONTACT_API_URL is not set. */
            var payload = {};
            formData.forEach(function (v, k) { payload[k] = v; });
            payload.name = ((payload.first_name || '') + ' ' + (payload.last_name || '')).trim();
            payload.page = window.location.href;
            payload.language = 'en';
            var endpoint = (window.SITE_CONFIG && window.SITE_CONFIG.CONTACT_API_URL)
                           || form.getAttribute('action');

            var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(endpoint, {
      signal: ctl ? ctl.signal : undefined,
              method: 'POST',
              body: JSON.stringify(payload),
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
            })
            .then(function(res) { return res.json(); })
            .then(function(data) {
      clearTimeout(timer);
              if (data.success) {
                form.dataset.successHandled = 'true';
                showSuccess({ fname: document.getElementById('fname').value.trim() });
                /* Fire conversion analytics via the shared hook in analytics.js
                   (Plausible "Form Success" + GA4 form_submission_success). */
                if (typeof window.svdFormSuccess === 'function') {
                  window.svdFormSuccess();
                }
              } else {
                setLoading(false);
                showError(null);
              }
            })
            .catch(function() {
      clearTimeout(timer);
              setLoading(false);
              showError('We couldn’t confirm your request was sent. Please call (972) 852-2222 before sending it again.');
            });
          });

          Object.keys({ fname:1, lname:1, phone:1, email:1, service:1 }).forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('input', function() { showErr(id, false); });
          });

          /* "Other" needs a message: keep the label and the error in step. */
          var svcEl = document.getElementById('service'), mEl = document.getElementById('message'),
              mErr = document.getElementById('message-error'), mOpt = document.getElementById('message-optional');
          function clearMsg() {
            if (mErr) { mErr.hidden = true; mErr.textContent = ''; }
            if (mEl) mEl.setAttribute('aria-invalid', 'false');
          }
          if (mEl) mEl.addEventListener('input', clearMsg);
          if (svcEl) svcEl.addEventListener('change', function () {
            clearMsg();
            if (mOpt) mOpt.textContent = svcEl.value === 'other' ? '(required)' : '(optional)';
          });
        })();
        

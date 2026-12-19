// "Book a demo" form: posts to the demo-request Edge Function.
// The form's data-* attributes hold the endpoint and messages per language.
(function () {
  var form = document.getElementById('demo-form');
  var status = document.getElementById('status');
  var button = form.querySelector('button');

  function fail(text, field) {
    status.textContent = text;
    status.className = 'bad';
    var el = field && form.elements[field];
    if (el) {
      el.setAttribute('aria-invalid', 'true');
      el.focus();
    }
  }

  form.addEventListener('input', function (e) {
    e.target.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = '';
    status.textContent = form.dataset.sending;
    button.disabled = true;
    var f = form.elements;
    fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: f.namedItem('name').value,
        company: f.namedItem('company').value,
        phone: f.namedItem('phone').value,
        city: f.namedItem('city').value,
        team_size: f.namedItem('team_size').value,
        message: f.namedItem('message').value,
        website: f.namedItem('website').value,
        consent: f.namedItem('consent').checked,
        lang: document.documentElement.lang.slice(0, 2),
      }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (res.ok) {
            var done = document.getElementById('done');
            form.style.display = 'none';
            done.hidden = false;
            done.focus();
          } else if (body.error === 'invalid') {
            fail(form.dataset[body.field] || form.dataset.check, body.field);
          } else {
            fail(res.status === 429 ? form.dataset.busy : form.dataset.failed);
          }
        });
      })
      .catch(function () { fail(form.dataset.failed); })
      .finally(function () { button.disabled = false; });
  });
})();

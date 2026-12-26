// CloudFront Function: svd-redirects (runtime cloudfront-js-2.0, event type: viewer request)
// 1. Sends every non-www address to the same page on www.
// 2. Redirects retired URLs that Google still crawls.
// 3. Gives the Spanish home page one address, so its links never break.
var HOST = 'www.springvalleydentistry.com';
var MOVED = {
  '/default.aspx': '/',
  '/es': '/es/index.html',
  '/es/': '/es/index.html',
  '/ask-a-question.html': '/contact.html',
  '/blog-invisalign-vs-braces.html': '/invisalign-vs-braces-dallas.html',
  '/blog-toothbrush-toothpaste.html': '/dental-cleanings-exams.html',
  '/blog-dental-implants.html': '/dental-implants.html',
  '/blog-signs-gum-disease.html': '/gum-disease-treatment.html',
  '/blog-gum-health.html': '/gum-disease-treatment.html',
  '/retainers-maintenance.html': '/invisalign.html',
  '/wisdom-teeth-removal.html': '/tooth-extractions.html',
  '/informacion-paciente.html': '/es/informacion-paciente.html',
  '/aviso-hipaa.html': '/es/aviso-hipaa.html'
};

function query(qs) {
  var out = [];
  for (var k in qs) {
    var items = qs[k].multiValue || [qs[k]];
    for (var i = 0; i < items.length; i++) out.push(items[i].value === '' ? k : k + '=' + items[i].value);
  }
  return out.length ? '?' + out.join('&') : '';
}

function handler(event) {
  var req = event.request;
  var host = req.headers.host ? req.headers.host.value.toLowerCase() : HOST;
  var target = MOVED[req.uri.toLowerCase()];
  if (host === 'springvalleydentistry.com' || target) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: 'https://' + HOST + (target || req.uri) + query(req.querystring) } }
    };
  }
  return req;
}

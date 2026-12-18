'use strict';

// Keep website-only services out of the portable file.
const canonical = document.querySelector('link[rel="canonical"]');
const siteRoot = canonical.href;
function updateCanonical() {
  const lang = matchLanguage(new URLSearchParams(location.search).get('lang'));
  canonical.href = lang ? siteRoot + '?lang=' + lang : siteRoot;
}
updateCanonical();
document.getElementById('language').addEventListener('change', updateCanonical);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));
}

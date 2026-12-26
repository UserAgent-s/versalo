// Optional GA4. Returned as a string so the page can inline it only when PUBLIC_GA_ID is set.
// No personal data is ever sent: the only custom event is generate_lead with the plan name.
export const gaScript = (id: string) => `
var GA_ID = ${JSON.stringify(id)};
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
window.gtag = gtag;

// Consent mode v2, advanced: ads storage is always denied. Analytics cookies are denied by
// default in the EEA, UK and Switzerland (cookieless pings only) until the visitor allows them.
var saved = null;
try { saved = localStorage.getItem('analytics_consent'); } catch (e) {}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
  region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'],
});
if (saved) gtag('consent', 'update', { analytics_storage: saved });
gtag('js', new Date());
gtag('config', GA_ID);

var state = document.getElementById('consent-state');
var toggle = document.getElementById('consent-toggle');
function render() {
  if (!state || !toggle) return;
  state.textContent = saved === 'granted' ? 'Analytics cookies are allowed.' : saved === 'denied' ? 'Analytics cookies are off.' : 'In Europe it sets no cookies unless you allow them.';
  toggle.textContent = saved === 'granted' ? 'Turn off' : 'Allow analytics cookies';
}
if (toggle) toggle.addEventListener('click', function () {
  saved = saved === 'granted' ? 'denied' : 'granted';
  try { localStorage.setItem('analytics_consent', saved); } catch (e) {}
  gtag('consent', 'update', { analytics_storage: saved });
  render();
});
render();

// Load the library only after the page has rendered and the browser is idle,
// so analytics never competes with the headline for the first paint.
function loadGa() {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
}
function whenIdle() { (window.requestIdleCallback || function (cb) { setTimeout(cb, 1); })(loadGa); }
if (document.readyState === 'complete') whenIdle();
else window.addEventListener('load', whenIdle);
`;

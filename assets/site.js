const form = document.querySelector('#contact-form');
const phoneInput = document.querySelector('#contact-phone');
const phoneAssets = new URL('./intl-tel-input/', import.meta.url);
let phone;
let loadingPhone;

function appendAsset(element) {
  return new Promise((resolve, reject) => {
    element.addEventListener('load', resolve, {once: true});
    element.addEventListener('error', reject, {once: true});
    document.head.append(element);
  });
}

function preparePhone() {
  if (loadingPhone) return;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('css/intlTelInput.min.css', phoneAssets);
  const script = document.createElement('script');
  script.src = new URL('js/intlTelInputWithUtils.min.js', phoneAssets);
  loadingPhone = Promise.all([
    import('./intl-tel-input/js/locale/es.js'),
    appendAsset(style),
    appendAsset(script),
  ]).then(([{default: spanish}]) => {
    phone = window.intlTelInput?.(phoneInput, {
      initialCountry: 'ar',
      countryOrder: ['ar'],
      countryNameLocale: 'es-AR',
      uiTranslations: {...spanish, searchPlaceholder: 'Buscar país o código'},
      separateDialCode: true,
      dropdownParent: document.body,
    });
  }).catch(() => {
    // The native telephone field and email submission remain available.
  });
}

form.addEventListener('focusin', preparePhone, {once: true});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    preparePhone();
  }, {rootMargin: '400px 0px'});
  observer.observe(form);
} else preparePhone();

function phoneForMessage() {
  const entered = phoneInput.value.trim();
  if (!entered) return '';
  if (phone?.isValidNumber()) return phone.getNumber('INTERNATIONAL');
  if (entered.startsWith('+')) return entered;
  const dialCode = phone?.getSelectedCountry()?.dialCode || '54';
  return '+' + dialCode + ' ' + entered;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const number = phoneForMessage();
  const lines = ['Nombre: ' + data.get('nombre'), 'Email: ' + data.get('email')];
  if (number) lines.push('Teléfono: ' + number);
  lines.push('', data.get('mensaje'));
  location.href = 'mailto:info@prsminerales.com.ar?subject=Consulta%20a%20PRS%20Minerales&body='
    + encodeURIComponent(lines.join('\n'));
});

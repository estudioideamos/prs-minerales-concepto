import spanish from './intl-tel-input/js/locale/es.js';

const form = document.querySelector('#contact-form');
const phoneInput = document.querySelector('#contact-phone');
const phone = window.intlTelInput?.(phoneInput, {
  initialCountry: 'ar',
  countryOrder: ['ar'],
  countryNameLocale: 'es-AR',
  uiTranslations: {...spanish, searchPlaceholder: 'Buscar país o código'},
  separateDialCode: true,
  dropdownParent: document.body,
});

function phoneForMessage() {
  const entered = phoneInput.value.trim();
  if (!entered) return '';
  if (phone?.isValidNumber()) return phone.getNumber('INTERNATIONAL');
  if (entered.startsWith('+')) return entered;
  const dialCode = phone?.getSelectedCountry()?.dialCode;
  return dialCode ? '+' + dialCode + ' ' + entered : entered;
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

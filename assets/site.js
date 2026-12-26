document.querySelector('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const body = ['Nombre: ' + data.get('nombre'), 'Email: ' + data.get('email'),
    'Teléfono: ' + data.get('telefono'), '', data.get('mensaje')].join('\n');
  location.href = 'mailto:info@prsminerales.com.ar?subject=Consulta%20a%20PRS%20Minerales&body=' + encodeURIComponent(body);
});

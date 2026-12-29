const rotina = document.getElementById('rotina');
const contato = document.getElementById('iniciar-conversa');
function prepararConversa() {
  const exemplo = rotina.selectedOptions[0].textContent.trim();
  contato.dataset.assunto = rotina.value;
  const mensagem = 'Olá! Vim pelo site da Axxis e gostaria de agendar uma demonstração. Quero ver como ' + exemplo + '.';
  contato.href = 'https://wa.me/5551996558394?text=' + encodeURIComponent(mensagem);
}
if (rotina && contato) {
  rotina.addEventListener('change', prepararConversa);
  window.addEventListener('pageshow', prepararConversa);
  prepararConversa();
}

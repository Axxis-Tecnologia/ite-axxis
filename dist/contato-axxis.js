// A intenção de contato é distinta da conversa recebida no CRM.
document.addEventListener('click', function (event) {
  const link = event.target.closest('a[href^="https://wa.me/5551996558394"]');
  if (!link || typeof window.gtag !== 'function') return;
  const area = link.closest('aside,section,footer,header,main');
  window.gtag('event', 'whatsapp_click', {
    pagina: location.pathname,
    posicao: area ? area.id || area.classList[0] || area.tagName.toLowerCase() : 'flutuante',
    assunto: link.dataset.assunto || 'geral'
  });
});

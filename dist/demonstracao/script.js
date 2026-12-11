const form=document.querySelector('#lead-form');
form?.addEventListener('submit',event=>{
  event.preventDefault();
  if(!form.checkValidity()){
    form.reportValidity();
    return;
  }
  const data=new FormData(form);
  const message=[
    'Olá, vim pelo novo site da Axxis e gostaria de uma demonstração do VarejOnline.',
    '',
    'Nome: '+String(data.get('nome')).trim(),
    'E-mail: '+String(data.get('email')).trim(),
    'WhatsApp: '+String(data.get('whatsapp')).trim()
  ].join('\n');
  window.open('https://wa.me/5551996558394?text='+encodeURIComponent(message),'_blank','noopener');
});

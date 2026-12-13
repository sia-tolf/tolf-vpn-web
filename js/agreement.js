(()=>{
 const box=document.getElementById('acceptAgreement'),words=document.getElementById('agreementWords');
 const copy={en:['I accept the ','user agreement'],ru:['Я принимаю ','пользовательское соглашение'],lv:['Es piekrītu ','lietotāja līgumam']};
 function render(){
  const lang=document.documentElement.lang;
  const [before,label]=copy[lang]||copy.en;
  const link=document.createElement('a');
  link.href='/'+(lang==='en'?'en':'lv')+'/terms.html';link.target='_blank';link.rel='noopener';link.textContent=label;
  words.replaceChildren(before,link);
 }
 render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

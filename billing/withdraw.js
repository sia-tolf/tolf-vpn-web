(()=>{
const langs={
 ru:['Отказаться от договора','Выберите покупку и подтвердите отказ. Мы отправим подтверждение на указанный адрес. Сумму возврата определим отдельно. Можно также направить заявление на support@tolf.is.','Пользовательское соглашение','Загрузка…','Войти в TOLF','Оплаченных заказов нет.','Имя и фамилия','Электронная почта для подтверждения','Подтвердить отказ','Получено заявление об отказе от договора покупки пакета TOLF.','Скачать подтверждение','Не удалось получить ответ. Обновите страницу или напишите в поддержку.','Заявление принято, письмо не отправлено. Сохраните подтверждение.','Заявления об отказе','Заявлений нет.','Скачать сведения о покупке','ГБ'],
 en:['Withdraw from contract','Choose your purchase and confirm withdrawal. We will email a receipt. The refund amount will be assessed separately. You can also send notice to support@tolf.is.','User agreement','Loading…','Sign in to TOLF','No paid orders.','Full name','Email for confirmation','Confirm withdrawal','Notice of withdrawal from the TOLF package contract received.','Download receipt','No response. Reload this page or contact support.','Notice received. Email could not be sent. Save the receipt.','Withdrawal notices','No notices.','Download purchase details','GB'],
 lv:['Atteikties no līguma','Izvēlieties pirkumu un apstipriniet atteikumu. Apstiprinājumu nosūtīsim uz norādīto e-pastu. Atmaksas summu aprēķināsim atsevišķi. Varat arī rakstīt uz support@tolf.is.','Lietotāja līgums','Ielādē…','Pieteikties TOLF','Nav apmaksātu pasūtījumu.','Vārds un uzvārds','E-pasts apstiprinājumam','Apstiprināt atteikumu','Saņemts atteikums no līguma par TOLF datu pakas iegādi.','Lejupielādēt apstiprinājumu','Nav atbildes. Pārlādējiet lapu vai sazinieties ar atbalsta dienestu.','Atteikums saņemts. E-pasts nav nosūtīts. Saglabājiet apstiprinājumu.','Atteikuma paziņojumi','Nav paziņojumu.','Lejupielādēt pirkuma informāciju','GB']
};
const q=new URLSearchParams(location.search),lang=Object.hasOwn(langs,q.get('lang'))?q.get('lang'):'en',t=langs[lang],admin=q.has('admin');
const $=s=>document.querySelector(s),list=$('#list');
document.documentElement.lang=lang;
document.title=$('h1').textContent=t[admin?13:0];
$('#back').href=(admin?'/admin/':'/billing/')+'?lang='+lang;
$('#note').textContent=admin?'':t[1];
$('#terms').href='/'+(lang==='en'?'en':'lv')+'/terms.html';$('#terms').textContent=t[2];
if(admin)document.querySelectorAll('nav div a').forEach(a=>a.href+='&admin=1');
function add(parent,tag,text){const el=document.createElement(tag);if(text)el.textContent=text;parent.append(el);return el;}
function file(box,caption,name,body){
 const link=add(box,'a',caption);link.download='TOLF-'+name+'.txt';
 link.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
}
function receipt(box,r){
 const body=[t[9],r.reference,r.consumer,r.email,r.received,r.receipt,'SIA Tolf · support@tolf.is'].join('\n');
 add(box,'pre',body);file(box,t[10],r.receipt,body);
 if(!r.queued)add(box,'p',t[12]);
}
const api='https://api.tolf.is/'+(admin?'admin':'billing')+'/withdrawals';
async function request(data){
 const r=await fetch(api,{credentials:'include',cache:'no-store',...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
 if(!r.ok)throw Error(String(r.status));return r.json();
}
function render(o){
 const box=add(list,'section');
 if(!admin){
  const summary=o.gb+' '+t[16]+' · '+(o.cents/100).toFixed(2)+' EUR · '+new Date(o.created*1000).toLocaleString(lang);
  add(box,'h2',summary);add(box,'small',o.reference);
  const pdf=o.version==='2026-12-13'?'https://vpn.tolf.is/legal/'+o.version+'/TOLF-Agreement-2026-12-13.pdf?v=lv-en':'';
  file(box,t[15],o.reference,['SIA Tolf · 40203551237',summary,o.reference,pdf,'support@tolf.is'].join('\n'));
 }
 if(o.receipt)return receipt(box,o);
 const form=add(box,'form');
 function input(caption,type,max){const field=add(add(form,'label',caption),'input');field.type=type;field.maxLength=max;field.required=true;return field;}
 const name=input(t[6],'text',150),email=input(t[7],'email',254);
 const button=add(form,'button',t[8]),status=add(form,'p');
 form.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;button.disabled=true;status.textContent=t[3];
  try{
   const r=await request({reference:o.reference,name:name.value.trim(),email:email.value.trim(),language:lang,confirm:true});
   form.remove();receipt(box,r);
  }catch{status.textContent=t[11];button.disabled=false;}
 };
}
list.textContent=t[3];
request().then(rows=>{list.textContent=rows.length?'':t[admin?14:5];rows.forEach(render);}).catch(e=>{
 list.textContent='';
 if(e.message==='401')add(list,'a',t[4]).href='/auth/?mode=signin&next=billing&lang='+lang;
 else list.textContent=t[11];
});
window.addEventListener('pagehide',()=>list.replaceChildren());
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
})();

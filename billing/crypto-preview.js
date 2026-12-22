/* Administrator-only crypto checkout preview; no order, transfer, or billing writes. */
(() => {
 "use strict";
 const methods=document.getElementById("paymentMethods");
 if(!methods)return;
 const copy={
  ru:{title:"USDC / EURC",mode:"Тест · только администратор",heading:"Оплата криптовалютой",token:"Валюта",network:"Сеть",package:"Объём трафика",price:"Стоимость пакета",amount:"Сумма перевода",rate:"Курс USDC/EUR ещё не подключён",eurNote:"Предварительно по номиналу EURC",invalid:"Укажите корректный объём трафика",confirm:"Подтверждение",evm:"12 блоков, затем проверка финальности",sol:"Финальность Solana по двум RPC",note:"Предпросмотр. Заказ не создаётся, реквизиты и QR-код для перевода не выдаются, трафик не начисляется.",close:"Вернуться к обычной оплате",registry:"Реестр проверок"},
  en:{title:"USDC / EURC",mode:"Test · administrator only",heading:"Pay with stablecoins",token:"Token",network:"Network",package:"Traffic volume",price:"Package price",amount:"Transfer amount",rate:"USDC/EUR conversion is not connected yet",eurNote:"Indicative EURC face value",invalid:"Enter a valid traffic volume",confirm:"Confirmation",evm:"12 blocks, followed by finality verification",sol:"Solana finality verified by two RPCs",note:"Preview. No order is created, no transfer address or QR is issued, and traffic is not credited.",close:"Return to regular payment",registry:"Payment verification registry"},
  lv:{title:"USDC / EURC",mode:"Tests · tikai administratoram",heading:"Maksājums ar stabilajām kriptovalūtām",token:"Valūta",network:"Tīkls",package:"Datu apjoms",price:"Pakas cena",amount:"Pārskaitījuma summa",rate:"USDC/EUR kurss vēl nav pieslēgts",eurNote:"Provizoriska EURC nominālvērtība",invalid:"Norādiet derīgu datu apjomu",confirm:"Apstiprinājums",evm:"12 bloki, pēc tam galīguma pārbaude",sol:"Solana galīgums pārbaudīts divos RPC",note:"Priekšskatījums. Pasūtījums netiek izveidots, maksājuma adrese un QR kods netiek izdoti, dati netiek ieskaitīti.",close:"Atgriezties pie parastās apmaksas",registry:"Maksājumu pārbaužu reģistrs"}
 };
 const currentLang=()=>Object.hasOwn(copy,document.documentElement.lang)?document.documentElement.lang:"en";
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const button=el("button","payment-option crypto-preview-option");
 button.id="cryptoPreviewOption";button.type="button";button.hidden=true;button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls","cryptoPreviewPanel");
 const marker=el("span","crypto-choice-marker");marker.setAttribute("aria-hidden","true");const caption=el("span","crypto-option-caption");const title=el("strong");const mode=el("small");caption.append(title,mode);button.append(marker,caption);
 const panel=el("section","billing-card crypto-preview-panel");panel.id="cryptoPreviewPanel";panel.hidden=true;panel.setAttribute("aria-labelledby","cryptoPreviewHeading");
 const heading=el("h2");heading.id="cryptoPreviewHeading";const note=el("p","crypto-preview-note");
 const inputs=el("div","crypto-preview-inputs");
 const tokenLabel=el("label"),tokenHeading=el("span"),token=el("select");token.id="cryptoPreviewToken";
 for(const n of ["USDC","EURC"]){const o=el("option",null,n);o.value=n;token.append(o);}
 tokenLabel.append(tokenHeading,token);
 const netLabel=el("label"),netHeading=el("span"),network=el("select");network.id="cryptoPreviewNetwork";
 for(const n of ["Ethereum","Solana","Base"]){const o=el("option",null,n);o.value=n;network.append(o);}
 netLabel.append(netHeading,network);inputs.append(tokenLabel,netLabel);
 const dl=el("dl","crypto-preview-details");
 const fields={};for(const key of ["package","price","amount","confirm"]){const row=el("div"),k=el("dt"),v=el("dd");row.append(k,v);dl.append(row);fields[key]={k,v};}
 const rateNote=el("p","muted crypto-preview-rate");const actions=el("div","crypto-preview-actions");const close=el("button","billing-secondary secondary");close.type="button";
 const registry=el("a");registry.href="https://api.tolf.is/admin/crypto-payments/";actions.append(close,registry);
 panel.append(heading,note,inputs,dl,rateNote,actions);methods.append(button,panel);
 let allowed=false,open=false,seq=0;
 function setOpen(n){
  open=!!n&&allowed&&!methods.hidden&&!window.TolfBillingVolume?.isTrial();
  panel.hidden=!open;button.setAttribute("aria-expanded",String(open));document.documentElement.classList.toggle("crypto-preview-active",open);render();
 }
 function render(){
  const lang=currentLang(),t=copy[lang];title.textContent=t.title;mode.textContent=t.mode;heading.textContent=t.heading;note.textContent=t.note;tokenHeading.textContent=t.token;netHeading.textContent=t.network;close.textContent=t.close;registry.textContent=t.registry;
  for(const key of Object.keys(fields))fields[key].k.textContent=t[key];
  const volume=window.TolfBillingVolume?.getVolume();
  const valid=Number.isInteger(volume)&&window.TolfBillingVolume?.isValid()&&typeof window.TolfPricingCurve?.quote==="function";
  const cents=valid?window.TolfPricingCurve.quote(volume).cents:null;
  fields.package.v.textContent=valid?volume+" "+(lang==="ru"?"ГБ":"GB"):t.invalid;
  const euro=cents===null?null:new Intl.NumberFormat(lang,{style:"currency",currency:"EUR"}).format(cents/100);
  fields.price.v.textContent=euro||"—";
  fields.amount.v.textContent=cents!==null&&token.value==="EURC"?new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(cents/100)+" EURC":"—";
  rateNote.textContent=token.value==="EURC"?t.eurNote:t.rate;
  fields.confirm.v.textContent=network.value==="Solana"?t.sol:t.evm;
  button.hidden=!allowed;
 }
 async function verifyAdmin(){
  const own=++seq;allowed=false;button.hidden=true;setOpen(false);
  try{
   const r=await fetch("https://api.tolf.is/admin/me",{credentials:"include",cache:"no-store",headers:{Accept:"application/json"}});
   if(!r.ok||own!==seq)return;
   const me=await r.json();if(own!==seq)return;
   allowed=me.isAdmin===true;render();
  }catch{/* Fail closed. Ordinary checkout stays untouched. */}
 }
 button.addEventListener("click",()=>setOpen(!open));close.addEventListener("click",()=>setOpen(false));
 methods.addEventListener("click",e=>{if(e.target.closest('label.payment-option')||e.target.closest('#bankInvoiceButton'))setOpen(false);});
 token.addEventListener("change",render);network.addEventListener("change",render);
 window.addEventListener("tolf:billing-render",()=>{if(methods.hidden||window.TolfBillingVolume?.isTrial())setOpen(false);else render();});
 new MutationObserver(()=>{if(methods.hidden&&open)setOpen(false);}).observe(methods,{attributes:true,attributeFilter:["hidden"]});
 window.addEventListener("pageshow",e=>{if(e.persisted)verifyAdmin();});
 render();verifyAdmin();
})();
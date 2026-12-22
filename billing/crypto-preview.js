/* Administrator-only test stablecoin checkout. No production billing or traffic credits. */
(() => {
 "use strict";
 const methods=document.getElementById("paymentMethods");if(!methods)return;
 const copy={
  ru:{title:"USDC / EURC",mode:"Тест · только администратор",heading:"Оплата криптовалютой",token:"Валюта",network:"Сеть",package:"Объём трафика",price:"Стоимость пакета",amount:"Сумма перевода",rate:"Курс USDC/EUR ещё не подключён",eurNote:"Предварительно по номиналу EURC",invalid:"Укажите корректный объём трафика",confirm:"Подтверждение",evm:"12 блоков, затем проверка финальности",sol:"Финальность Solana по двум RPC",note:"Предпросмотр. Заказ не создаётся, реквизиты и QR-код для перевода не выдаются, трафик не начисляется.",close:"Вернуться к обычной оплате",registry:"Реестр проверок"},
  en:{title:"USDC / EURC",mode:"Test · administrator only",heading:"Pay with stablecoins",token:"Token",network:"Network",package:"Traffic volume",price:"Package price",amount:"Transfer amount",rate:"USDC/EUR conversion is not connected yet",eurNote:"Indicative EURC face value",invalid:"Enter a valid traffic volume",confirm:"Confirmation",evm:"12 blocks, followed by finality verification",sol:"Solana finality verified by two RPCs",note:"Preview. No order is created, no transfer address or QR is issued, and traffic is not credited.",close:"Return to regular payment",registry:"Payment verification registry"},
  lv:{title:"USDC / EURC",mode:"Tests · tikai administratoram",heading:"Maksājums ar stabilajām kriptovalūtām",token:"Valūta",network:"Tīkls",package:"Datu apjoms",price:"Pakas cena",amount:"Pārskaitījuma summa",rate:"USDC/EUR kurss vēl nav pieslēgts",eurNote:"Provizoriska EURC nominālvērtība",invalid:"Norādiet derīgu datu apjomu",confirm:"Apstiprinājums",evm:"12 bloki, pēc tam galīguma pārbaude",sol:"Solana galīgums pārbaudīts divos RPC",note:"Priekšskatījums. Pasūtījums netiek izveidots, maksājuma adrese un QR kods netiek izdoti, dati netiek ieskaitīti.",close:"Atgriezties pie parastās apmaksas",registry:"Maksājumu pārbaužu reģistrs"}
 };

 Object.assign(copy.ru,{heading:"Оплата криптовалютой",note:"Тестовый платёж администратора. Перевод реальный, но трафик не будет начислен.",pay:"Оплатить",creating:"Получаем реквизиты…",rate:"Курс будет зафиксирован при создании платежа",amount:"Точная сумма",address:"Адрес получателя",expires:"Оплатить до",reference:"Номер тестового платежа",source:"Курс (EUR за токен)",qr:"QR-код платежа",scan:"Проверьте сеть, токен, адрес и сумму в кошельке перед отправкой. Если кошелёк не поддерживает QR, скопируйте реквизиты вручную.",copy:"Копировать",copied:"Скопировано",hash:"Хеш или подпись отправленной транзакции",verify:"Проверить платёж",sending:"Проверяем…",expired:"Срок платежа истёк. Не переводите по этим реквизитам.",newOrder:"Создать новый платёж",failure:"Не удалось выполнить запрос. Повторите попытку.",waiting:"Ожидает подтверждений",review:"Требует ручного рассмотрения. Автозачисление выключено.",final:"Финализирован по двум RPC",detected:"Обнаружен",confirming:"Ожидается финальность",flagged:"Обнаружено совпадение / блокировка",invalidTx:"Несоответствие перевода",queued:"Проверка поставлена в очередь",rateError:"Курс временно недоступен. Платёж не создан.",duplicate:"Этот перевод уже зарегистрирован.",badHash:"Проверьте хеш или подпись транзакции.",incomplete:"Санкционный контроль неполный.",currency:"Ожидает расчёта"});
 Object.assign(copy.en,{heading:"Pay with stablecoins",note:"Administrator test payment. Funds sent are real, but traffic will not be credited.",pay:"Pay",creating:"Preparing payment…",rate:"The rate will be fixed when you create the payment",amount:"Exact amount",address:"Recipient address",expires:"Pay before",reference:"Test payment reference",source:"Rate (EUR per token)",qr:"Payment QR code",scan:"Verify the network, token, address and amount in your wallet before sending. If QR is unsupported, copy the details manually.",copy:"Copy",copied:"Copied",hash:"Transaction hash or signature after sending",verify:"Verify payment",sending:"Checking…",expired:"Payment expired. Do not send using these details.",newOrder:"Create new payment",failure:"Request failed. Please try again.",waiting:"Waiting for confirmations",review:"Manual review required. Automatic credit is disabled.",final:"Finalized by both RPCs",detected:"Detected",confirming:"Waiting for finality",flagged:"Match / freeze detected",invalidTx:"Transfer mismatch",queued:"Verification queued",rateError:"Exchange rate unavailable. No payment created.",duplicate:"This transaction is already registered.",badHash:"Check the transaction hash or signature.",incomplete:"Sanctions screening is incomplete.",currency:"Calculated at checkout"});
 Object.assign(copy.lv,{heading:"Maksājums ar stabilajām kriptovalūtām",note:"Administratora testa maksājums. Pārskaitījums ir reāls, bet dati netiks ieskaitīti.",pay:"Apmaksāt",creating:"Sagatavojam rekvizītus…",rate:"Kurss tiks fiksēts, izveidojot maksājumu",amount:"Precīza summa",address:"Saņēmēja adrese",expires:"Apmaksāt līdz",reference:"Testa maksājuma numurs",source:"Kurss (EUR par tokenu)",qr:"Maksājuma QR kods",scan:"Pirms pārskaitījuma pārbaudiet tīklu, tokenu, adresi un summu. Ja QR nav atbalstīts, kopējiet rekvizītus manuāli.",copy:"Kopēt",copied:"Nokopēts",hash:"Darījuma identifikators vai paraksts",verify:"Pārbaudīt maksājumu",sending:"Pārbaudām…",expired:"Maksājuma termiņš beidzies. Nepārskaitiet uz šiem rekvizītiem.",newOrder:"Izveidot jaunu maksājumu",failure:"Pieprasījums neizdevās. Mēģiniet vēlreiz.",waiting:"Gaida apstiprinājumus",review:"Nepieciešama manuāla pārbaude. Automātiskā ieskaitīšana atspējota.",final:"Galīgums apstiprināts abos RPC",detected:"Konstatēts",confirming:"Gaida galīgumu",flagged:"Konstatēta atbilstība / bloķēšana",invalidTx:"Pārskaitījums neatbilst",queued:"Pārbaude rindā",rateError:"Kurss nav pieejams. Maksājums nav izveidots.",duplicate:"Darījums jau reģistrēts.",badHash:"Pārbaudiet darījuma identifikatoru vai parakstu.",incomplete:"Sankciju pārbaude ir nepilnīga.",currency:"Aprēķinās apmaksas brīdī"});
 Object.assign(copy.ru,{amount:"Сумма к оплате",rate:"Официальный курс ЕЦБ",source:"Курс",currency:"Расчёт суммы…",validity:"Оплатите в течение 24 часов.",rateError:"Курс ЕЦБ временно недоступен. Выберите EURC или повторите попытку."});
 Object.assign(copy.en,{amount:"Amount to pay",rate:"ECB reference rate",source:"Exchange rate",currency:"Calculating amount…",validity:"Pay within 24 hours.",rateError:"ECB rate unavailable. Select EURC or try again."});
 Object.assign(copy.lv,{amount:"Maksājamā summa",rate:"ECB atsauces kurss",source:"Valūtas kurss",currency:"Aprēķina summu…",validity:"Apmaksājiet 24 stundu laikā.",rateError:"ECB kurss nav pieejams. Izvēlieties EURC vai mēģiniet vēlreiz."});
 const lang=()=>Object.hasOwn(copy,document.documentElement.lang)?document.documentElement.lang:"en",t=()=>copy[lang()];
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const fmt=c=>new Intl.NumberFormat(lang(),{style:"currency",currency:"EUR"}).format(c/100);
 const api="https://api.tolf.is/admin/",path="crypto-checkout";
 const button=el("button","payment-option crypto-preview-option");button.id="cryptoPreviewOption";button.type="button";button.hidden=true;button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls","cryptoPreviewPanel");
 const marker=el("span","crypto-choice-marker");marker.setAttribute("aria-hidden","true");const caption=el("span","crypto-option-caption"),title=el("strong"),mode=el("small");caption.append(title,mode);button.append(marker,caption);
 const panel=el("section","billing-card crypto-preview-panel");panel.id="cryptoPreviewPanel";panel.hidden=true;panel.setAttribute("aria-labelledby","cryptoPreviewHeading");
 const heading=el("h2");heading.id="cryptoPreviewHeading";const note=el("p","crypto-preview-note");
 const inputs=el("div","crypto-preview-inputs");
 const tokenLabel=el("label"),tokenHeading=el("span"),token=el("select");token.id="cryptoPreviewToken";
 for(const n of ["USDC","EURC"]){const o=el("option",null,n);o.value=n;token.append(o);}
 tokenLabel.append(tokenHeading,token);
 const netLabel=el("label"),netHeading=el("span"),network=el("select");network.id="cryptoPreviewNetwork";
 for(const n of ["Ethereum","Solana","Base"]){const o=el("option",null,n);o.value=n;network.append(o);}
 netLabel.append(netHeading,network);inputs.append(tokenLabel,netLabel);
 const dl=el("dl","crypto-preview-details"), fields={};for(const key of ["package","price","amount","confirm"]){const row=el("div"),k=el("dt"),v=el("dd");row.append(k,v);dl.append(row);fields[key]={k,v};}
 const rateNote=el("p","muted crypto-preview-rate");const pay=el("button","billing-primary primary crypto-pay-button");pay.id="cryptoPayButton";pay.type="button";
 const notice=el("p","muted crypto-payment-status");notice.setAttribute("role","status");
 const details=el("div","crypto-payment-details");details.hidden=true;
 const invoice=el("dl","crypto-preview-details"), orderFields={};for(const key of ["reference","source","expires"]){const row=el("div"),k=el("dt"),v=el("dd");row.append(k,v);invoice.append(row);orderFields[key]={k,v};}
 const sendBox=el("div","crypto-send-box"), qr=el("img","crypto-payment-qr");qr.alt="Payment QR";qr.width=220;qr.height=220;
 const copyFields=el("div","crypto-payment-copyfields");
 const addressLabel=el("div","crypto-recipient"),addressName=el("span","crypto-recipient-label"),addressLine=el("div","crypto-copy-line"),addressValue=el("span","crypto-recipient-address"),addressButton=el("button","billing-secondary secondary");
 addressButton.type="button";addressLine.append(addressValue,addressButton);addressLabel.append(addressName,addressLine);copyFields.append(addressLabel);
 addressButton.addEventListener("click",async()=>{if(!order)return;try{await navigator.clipboard.writeText(order.recipient);notice.textContent=t().copied;}catch{const sel=window.getSelection();if(sel){const range=document.createRange();range.selectNodeContents(addressValue);sel.removeAllRanges();sel.addRange(range);try{if(document.execCommand("copy")){notice.textContent=t().copied;sel.removeAllRanges();}}catch{}}}});
 const scan=el("p","muted crypto-preview-note");sendBox.append(qr,copyFields,scan);
 const hashLabel=el("label","crypto-hash-label"),hashName=el("span"),hash=el("input");hash.type="text";hash.maxLength=88;hash.autocomplete="off";hash.spellcheck=false;hashLabel.append(hashName,hash);
 const verify=el("button","billing-primary primary");verify.type="button";const fresh=el("button","billing-secondary secondary");fresh.type="button";const status=el("p","crypto-payment-status");status.setAttribute("role","status");
 const registry=el("a");registry.href=api+"crypto-payments/";registry.className="crypto-registry-link";
 details.append(invoice,sendBox,hashLabel,verify,fresh,status,registry);
 panel.append(heading,note,inputs,dl,rateNote,pay,notice,details);methods.append(button,panel);
 let allowed=false,open=false,seq=0,order=null,busy=false,rid=null,signature=null,polling=false,fx=null,fxLoading=false;
 const volume=()=>window.TolfBillingVolume?.getVolume();
 const valid=()=>Number.isInteger(volume())&&window.TolfBillingVolume?.isValid()&&typeof window.TolfPricingCurve?.quote==="function";
 const selection=()=>[volume(),token.value,network.value].join(":");
 const storageKey="tolf-admin-test-crypto-order";
 function tokenAmount(cents){if(cents===null)return null;if(token.value==="EURC")return (cents/100).toFixed(2);if(!fx||!/^\d+\.\d+$/.test(fx.USDC))return null;const [whole,frac]=fx.USDC.split(".");const scale=10n**BigInt(frac.length),integer=BigInt(whole+frac);const rounded=(BigInt(cents)*integer+scale/2n)/scale;return (Number(rounded)/100).toFixed(2);}
 async function loadRate(){if(fxLoading||!allowed)return;fxLoading=true;try{fx=await request("crypto-checkout-rate");}catch{fx=null;}finally{fxLoading=false;render();}}
 function showRate(o){if(o.rate_source==="ECB")return "1 EUR = "+o.rate+" USD · ECB · "+o.rate_date;if(o.rate_source==="EUR nominal")return "1 EUR = 1 EURC";return "1 "+o.token+" = "+o.rate+" EUR · Kraken";}

 function save(ref){try{if(ref)sessionStorage.setItem(storageKey,ref);else sessionStorage.removeItem(storageKey);}catch{}}
 function stored(){try{return sessionStorage.getItem(storageKey);}catch{return null;}}
 async function request(url,body){const opts={credentials:"include",cache:"no-store",headers:{Accept:"application/json"}};if(body!==undefined){opts.method="POST";opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(body);}const r=await fetch(api+url,opts);const j=await r.json();if(!r.ok)throw Error(typeof j.detail==="string"?j.detail:"request_failed");return j;}
 function error(e){let s=e.message;notice.textContent=s==="exchange_rate_unavailable"?t().rateError:s==="invalid_transaction"?t().badHash:s==="transaction_already_registered"?t().duplicate:t().failure;}
 function setOpen(n){open=!!n&&allowed&&!methods.hidden&&!window.TolfBillingVolume?.isTrial();panel.hidden=!open;button.setAttribute("aria-expanded",String(open));document.documentElement.classList.toggle("crypto-preview-active",open);render();}
 function reset(){order=null;rid=null;signature=null;hash.value="";notice.textContent="";save(null);render();}
 function render(){
  const x=t();title.textContent=x.title;mode.textContent=x.mode;heading.textContent=x.heading;note.textContent=x.note;tokenHeading.textContent=x.token;netHeading.textContent=x.network;registry.textContent=x.registry;
  for(const key of Object.keys(fields))fields[key].k.textContent=x[key];
  const cents=valid()?window.TolfPricingCurve.quote(volume()).cents:null;
  fields.package.v.textContent=cents!==null?volume()+" "+(lang()==="ru"?"ГБ":"GB"):x.invalid;fields.price.v.textContent=cents!==null?fmt(cents):"—";
  const preview=tokenAmount(cents);
  fields.amount.v.textContent=order?order.amount+" "+order.token:preview!==null?preview+" "+token.value:fxLoading?x.currency:x.rateError;
  fields.confirm.v.textContent=network.value==="Solana"?x.sol:x.evm;
  rateNote.textContent=fx&&token.value==="USDC"?"1 EUR = "+fx.USDC+" USD · ECB · "+fx.date:"";rateNote.hidden=!!order||token.value==="EURC"||!fx;
  pay.textContent=busy&&!order?x.creating:x.pay+(preview!==null?" "+preview+" "+token.value:"");pay.hidden=!!order;pay.disabled=busy||cents===null||preview===null;
  button.hidden=!allowed;methods.classList.toggle("crypto-methods-visible",allowed);token.disabled=busy;network.disabled=busy;details.hidden=!order;
  if(!order)return;
  for(const key of Object.keys(orderFields))orderFields[key].k.textContent=x[key];
  orderFields.reference.v.textContent=order.reference;orderFields.source.v.textContent=showRate(order);
  orderFields.expires.v.textContent=new Intl.DateTimeFormat(lang(),{dateStyle:"short",timeStyle:"short",timeZone:"Europe/Riga"}).format(new Date(order.expires*1000))+" (Riga)";
  const expired=order.expired||Date.now()>=order.expires*1000;
  sendBox.hidden=expired||order.submitted;
  if(!sendBox.hidden&&typeof order.qr==="string"&&order.qr.startsWith("data:image/png;base64,"))qr.src=order.qr;else qr.removeAttribute("src");
  qr.alt=x.qr;addressName.textContent=x.address+" · "+order.network;addressValue.textContent=order.recipient;addressButton.textContent=x.copy;scan.textContent=x.scan;
  hashName.textContent=x.hash;hashLabel.hidden=!!order.submitted;verify.hidden=!!order.submitted;verify.textContent=busy?x.sending:x.verify;verify.disabled=busy||!hash.value.trim();fresh.hidden=!((expired||order.rate_source==="Kraken")&&!order.submitted);fresh.textContent=x.newOrder;
  let r=order.result||{},line="";
  if(order.submitted){line=r.technical_status==="confirmed_finalized"?x.final:r.technical_status==="confirmed_waiting_finality"?x.confirming:r.technical_status==="detected"?x.detected:r.status==="invalid"?x.invalidTx:order.queued?x.queued:x.waiting;if(r.payment?.confirmations!=null)line+=" · "+r.payment.confirmations+(order.network==="Solana"?"":" / 12");if(r.status==="flagged")line+=" · "+x.flagged;else if(["manual_review","review"].includes(r.status))line+=" · "+x.review;if(r.screening_status==="no_direct_matches_incomplete"||r.screening_status==="incomplete")line+=" "+x.incomplete;}
  else if(expired)line=x.expired;status.textContent=line;
 }
 function changed(){if(order&&selection()!==[order.gb,order.token,order.network].join(":")){reset();return;}if(signature!==selection()){rid=null;signature=null;}render();}
 async function verifyAdmin(){const own=++seq;allowed=false;button.hidden=true;setOpen(false);try{const me=await request("me");if(own!==seq)return;allowed=me.isAdmin===true;render();if(!allowed)return;loadRate();const ref=stored();if(ref){try{const data=await request(path+"/"+encodeURIComponent(ref));if(own!==seq)return;if(data.gb===volume()&&!data.expired){token.value=data.token;network.value=data.network;order=data;setOpen(true);}else if(data.submitted&&data.gb===volume()){token.value=data.token;network.value=data.network;order=data;setOpen(true);}else save(null);}catch{save(null);}}}catch{}}
 button.addEventListener("click",()=>{setOpen(true);loadRate();});methods.addEventListener("click",e=>{if(e.target.closest('label.payment-option')||e.target.closest('#bankInvoiceButton'))setOpen(false);});
 token.addEventListener("change",()=>{changed();if(token.value==="USDC"&&!fx)loadRate();});network.addEventListener("change",changed);hash.addEventListener("input",render);fresh.addEventListener("click",reset);
 pay.addEventListener("click",async()=>{if(!allowed||busy||order||!valid()||(token.value==="USDC"&&!fx))return;const sig=selection();if(rid===null||signature!==sig){rid=crypto.randomUUID();signature=sig;}busy=true;notice.textContent="";render();try{const result=await request(path,{package:String(volume()),network:network.value,token:token.value,requestId:rid});if(sig!==selection())return;order=result;save(order.reference);}catch(e){error(e);}finally{busy=false;render();}});
 verify.addEventListener("click",async()=>{if(!allowed||busy||!order||order.submitted||!hash.value.trim())return;const ref=order.reference;busy=true;notice.textContent="";render();try{const result=await request(path+"/"+encodeURIComponent(ref)+"/submit",{tx:hash.value.trim()});if(order?.reference===ref)order=result;}catch(e){error(e);}finally{busy=false;render();}});
 window.addEventListener("tolf:billing-render",()=>{if(methods.hidden||window.TolfBillingVolume?.isTrial())setOpen(false);else changed();});
 new MutationObserver(()=>{if(methods.hidden&&open)setOpen(false);}).observe(methods,{attributes:true,attributeFilter:["hidden"]});
 window.addEventListener("pageshow",e=>{if(e.persisted&&!allowed)verifyAdmin();});
 setInterval(()=>{if(allowed&&open&&!order&&!document.hidden)loadRate();},300000);
 setInterval(async()=>{if(!open||!order)return;render();if(!order.submitted||!order.queued||polling||busy||document.hidden)return;let ref=order.reference;polling=true;try{const r=await request(path+"/"+encodeURIComponent(ref));if(order?.reference===ref)order=r;render();}catch{}finally{polling=false;}},5000);
 render();verifyAdmin();
})();
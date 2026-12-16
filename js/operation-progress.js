// User-initiated operations only. Background polling never opens a dialog.
(()=>{
 const labels={
  ru:{route:'Применяем изменения маршрутизации',billing:'Загружаем данные о трафике и оплате…',file:'Готовим файл настройки',access:'Настраиваем доступ',link:'Создание ссылки…',revoke:'Отзываем доступ',check:'Уточняем статус отзыва',cert:'Готовим сертификат',settings:'Сохраняем настройки',load:'Загружаем настройки',wait:'Дождитесь ответа сервера. Повторно нажимать не нужно.',long:'Сервер пока не ответил. Продолжаем ждать.',hide:'Скрыть окно без отмены операции'},
  en:{route:'Applying routing changes',billing:'Loading traffic and payment details…',file:'Preparing setup file',access:'Setting up access',link:'Creating link…',revoke:'Revoking access',check:'Checking revocation status',cert:'Preparing certificate',settings:'Saving settings',load:'Loading settings',wait:'Please wait for the server to respond. No need to click again.',long:'Still waiting for the server to respond.',hide:'Hide without cancelling'},
  lv:{route:'Piemērojam maršrutēšanas izmaiņas',billing:'Ielādējam datus par datplūsmu un maksājumiem…',file:'Gatavojam iestatīšanas failu',access:'Iestatām piekļuvi',link:'Veidojam saiti…',revoke:'Atsaucam piekļuvi',check:'Pārbaudām atsaukšanas statusu',cert:'Gatavojam sertifikātu',settings:'Saglabājam iestatījumus',load:'Ielādējam iestatījumus',wait:'Lūdzu, uzgaidiet servera atbildi. Nav jāspiež vēlreiz.',long:'Joprojām gaidām servera atbildi.',hide:'Paslēpt, neatceļot darbību'}
 };
 const tasks=new Set();
 let panel,title,note,elapsed,hide,clock;
 function update(){
  const item=[...tasks].at(-1);
  if(!item){
   clearInterval(clock);clock=null;
   if(panel){panel.close?.();panel.remove();panel=null;}
   return;
  }
  const text=labels[document.documentElement.lang]||labels.en;
  const seconds=Math.floor((Date.now()-item.start)/1000);
  title.textContent=text[item.kind]||text.settings;
  note.textContent=item.detail||(seconds>=12?text.long:text.wait);
  elapsed.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  hide.hidden=seconds<(item.kind==='billing'?12:90);hide.textContent=text.hide;
 }
 function show(){
  if(panel||!tasks.size)return;
  panel=document.createElement('dialog');panel.id='tolfOperation';
  panel.setAttribute('aria-labelledby','tolfOperationTitle');
  panel.setAttribute('aria-describedby','tolfOperationNote');
  panel.innerHTML='<div class="tolf-wait-ring" aria-hidden="true"></div><strong id="tolfOperationTitle" role="status"></strong><p id="tolfOperationNote"></p><span aria-hidden="true"></span><button type="button" hidden></button>';
  title=panel.querySelector('strong');note=panel.querySelector('p');elapsed=panel.querySelector('span');hide=panel.querySelector('button');
  panel.addEventListener('cancel',e=>e.preventDefault());
  hide.onclick=()=>{panel.close?.();panel.remove();clearInterval(clock);clock=null;panel=null;};
  document.body.appendChild(panel);update();
  if(panel.showModal)panel.showModal();else panel.setAttribute('open','');
  clock=setInterval(update,1000);
 }
 window.tolfProgress=(kind,start=Date.now())=>{
  const item={kind,start};
  tasks.add(item);
  let delay;
  if(kind==='route'){
   if(panel)update();else show();
  }else delay=setTimeout(show,Math.max(0,180-(Date.now()-start)));
  const finish=()=>{clearTimeout(delay);tasks.delete(item);if(panel)update();};
  finish.detail=value=>{item.detail=value;if(panel)update();};
  finish.stage=next=>{item.kind=next;if(panel)update();};
  return finish;
 };
 window.addEventListener('pagehide',()=>{tasks.clear();update();});
})();

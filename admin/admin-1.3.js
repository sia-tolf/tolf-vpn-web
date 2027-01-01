'use strict';
(() => {
const copy = {
 en:{visits:'Visits',bankTransfers:'Bank transfers',title:'Administration',subtitle:'TOLF Network Suite',back:'Back to My VPN',signIn:'Sign in with Passkey',users:'Accounts',registry:'VPN registry',audit:'Activity log',refresh:'Refresh',inventoryNote:'This page shows records from the account database. Live VPN sessions and connection controls are not connected yet.',searchLabel:'Account number, VPN username or Windows device',search:'Search',previous:'Previous',next:'Next',close:'Close',loading:'Loading…',unavailable:'Administration is not available yet.',denied:'Administrator access has not been granted to this account.',accountNumber:'Your account number',auth:'Sign in on the main page, then return here.',error:'Could not load data. Try refreshing.',empty:'No records found.',account:'Account',created:'Created',vpn:'VPN access record',devices:'Windows devices',keys:'Passkeys',open:'Details',administrator:'Administrator',protected:'Protected user',none:'None',node:'Node',source:'Source',linked:'Account link',unlinked:'Not linked',provisioned:'VPN access record',yes:'Present',no:'Absent',when:'Time',actor:'Actor',action:'Action',target:'Account ID',grant:'Administrator granted',revoke:'Administrator revoked',root:'Server console',total:'Total',of:'of',accountId:'Account ID',deviceState:'Device record',active:'Configured',provisioning:'Preparing',deleting:'Deletion pending',deleted:'Deleted',riga:'Riga',moscow:'Moscow',unknown:'Unknown',names:'Passkey names'},
 ru:{visits:'Посещения',bankTransfers:'Банк',title:'Администрирование',subtitle:'TOLF Network Suite',back:'Вернуться в «Мой VPN»',signIn:'Войти с Passkey',users:'Личные кабинеты',registry:'Реестр VPN',audit:'Действия',refresh:'Обновить',inventoryNote:'Здесь показаны записи базы личных кабинетов. Данные о текущих VPN-сеансах и управление соединениями ещё не подключены.',searchLabel:'Номер личного кабинета, имя пользователя VPN или устройство Windows',search:'Найти',previous:'Назад',next:'Далее',close:'Закрыть',loading:'Загрузка…',unavailable:'Администрирование пока недоступно.',denied:'Этому личному кабинету ещё не предоставлены права администратора.',accountNumber:'Номер вашего личного кабинета',auth:'Войдите на основной странице, затем вернитесь сюда.',error:'Не удалось загрузить данные. Попробуйте обновить.',empty:'Записей не найдено.',account:'Личный кабинет',created:'Создан',vpn:'Запись доступа VPN',devices:'Устройства Windows',keys:'Passkeys',open:'Подробнее',administrator:'Администратор',protected:'Защищённый пользователь',none:'Нет',node:'Узел',source:'Источник',linked:'Связь с личным кабинетом',unlinked:'Не привязан',provisioned:'Запись доступа VPN',yes:'Есть',no:'Нет',when:'Время',actor:'Кто выполнил',action:'Действие',target:'ID личного кабинета',grant:'Назначен администратор',revoke:'Сняты права администратора',root:'Консоль сервера',total:'Всего',of:'из',accountId:'ID личного кабинета',deviceState:'Запись устройства',active:'Настроено',provisioning:'Подготовка',deleting:'Удаление ожидает завершения',deleted:'Удалено',riga:'Рига',moscow:'Москва',unknown:'Неизвестно',names:'Названия Passkey'},
 lv:{visits:'Apmeklējumi',bankTransfers:'Bankas pārskaitījumi',title:'Administrēšana',subtitle:'TOLF Network Suite',back:'Atgriezties pie mana VPN',signIn:'Pierakstīties ar Passkey',users:'Konti',registry:'VPN reģistrs',audit:'Darbību žurnāls',refresh:'Atjaunināt',inventoryNote:'Šeit redzami kontu datubāzes ieraksti. Pašreizējās VPN sesijas un savienojumu vadība vēl nav pievienota.',searchLabel:'Konta numurs, VPN lietotājvārds vai Windows ierīce',search:'Meklēt',previous:'Atpakaļ',next:'Tālāk',close:'Aizvērt',loading:'Ielāde…',unavailable:'Administrēšana vēl nav pieejama.',denied:'Šim kontam vēl nav piešķirtas administratora tiesības.',accountNumber:'Jūsu konta numurs',auth:'Pierakstieties galvenajā lapā un atgriezieties šeit.',error:'Neizdevās ielādēt datus. Mēģiniet atjaunināt.',empty:'Ieraksti nav atrasti.',account:'Konts',created:'Izveidots',vpn:'VPN piekļuves ieraksts',devices:'Windows ierīces',keys:'Passkeys',open:'Informācija',administrator:'Administrators',protected:'Aizsargāts lietotājs',none:'Nav',node:'Mezgls',source:'Avots',linked:'Saite ar kontu',unlinked:'Nav piesaistīts',provisioned:'VPN piekļuves ieraksts',yes:'Ir',no:'Nav',when:'Laiks',actor:'Izpildītājs',action:'Darbība',target:'Konta ID',grant:'Piešķirtas administratora tiesības',revoke:'Atceltas administratora tiesības',root:'Servera konsole',total:'Kopā',of:'no',accountId:'Konta ID',deviceState:'Ierīces ieraksts',active:'Iestatīta',provisioning:'Sagatavošana',deleting:'Dzēšana nav pabeigta',deleted:'Dzēsta',riga:'Rīga',moscow:'Maskava',unknown:'Nezināms',names:'Passkey nosaukumi'}
};
Object.assign(copy.en,{sessions:'VPN sessions',inventoryNote:'Account and VPN access records. Current connections are shown in VPN sessions.',nodeError:'Could not query this node. Session count is unknown.',noSessions:'No sessions at the time of this check.',checked:'Checked',peer:'Peer identity',addresses:'Client addresses',duration:'Duration',traffic:'Traffic',received:'Received',sent:'Sent',unmatched:'No unique registry match',sessionState:'State',ESTABLISHED:'Established',CONNECTING:'Connecting',REKEYING:'Rekeying',DELETING:'Disconnecting',trafficNote:'Traffic counters cover the current CHILD SAs; they may reset on rekey. This is not lifetime usage.',backendPending:'Update the London API to display sessions.',pollBusy:'A session check is already running. Try Refresh shortly.'});
Object.assign(copy.ru,{sessions:'VPN-сеансы',inventoryNote:'Здесь показаны личные кабинеты и записи доступа VPN. Текущие подключения — на вкладке «VPN-сеансы».',nodeError:'Не удалось опросить узел. Количество сеансов неизвестно.',noSessions:'На момент проверки сеансов нет.',checked:'Проверено',peer:'Идентификатор клиента',addresses:'Адреса клиента',duration:'Длительность',traffic:'Трафик',received:'Принято',sent:'Отправлено',unmatched:'Нет однозначного совпадения в реестре',sessionState:'Состояние',ESTABLISHED:'Установлено',CONNECTING:'Подключение',REKEYING:'Обновление ключей',DELETING:'Отключение',trafficNote:'Счётчики относятся к текущим CHILD SA и могут сбрасываться при обновлении ключей. Это не трафик за всё время.',backendPending:'Для отображения сеансов обновите API на Лондоне.',pollBusy:'Опрос сеансов уже выполняется. Чуть позже нажмите «Обновить».'});
Object.assign(copy.lv,{sessions:'VPN sesijas',inventoryNote:'Konti un VPN piekļuves ieraksti. Pašreizējie savienojumi redzami cilnē “VPN sesijas”.',nodeError:'Neizdevās pārbaudīt mezglu. Sesiju skaits nav zināms.',noSessions:'Pārbaudes brīdī sesiju nav.',checked:'Pārbaudīts',peer:'Klienta identifikators',addresses:'Klienta adreses',duration:'Ilgums',traffic:'Datu apjoms',received:'Saņemts',sent:'Nosūtīts',unmatched:'Nav viennozīmīgas atbilstības reģistrā',sessionState:'Stāvoklis',ESTABLISHED:'Izveidota',CONNECTING:'Savienojas',REKEYING:'Atslēgu atjaunināšana',DELETING:'Atvienojas',trafficNote:'Skaitītāji attiecas uz pašreizējām CHILD SA un var atiestatīties, atjauninot atslēgas. Tas nav kopējais vēsturiskais datu apjoms.',backendPending:'Lai parādītu sesijas, atjauniniet Londonas API.',pollBusy:'Sesiju pārbaude jau notiek. Drīzumā nospiediet “Atjaunināt”.'});
Object.assign(copy.en,{cpuUsage:'CPU',memoryUsage:'Memory',diskUsage:'Disk',resourcesChecked:'Resource sample',resourcesUnavailable:'Resource usage is unavailable.'});
Object.assign(copy.en,{trafficTab:'Traffic',trafficPeriod:'Period',period24h:'24 hours',period7d:'7 days',periodmonth:'Current month',period30d:'30 days',onlineNow:'Connected now',notConnected:'Not connected',anyconnect:'AnyConnect',ikev2:'IKEv2',totalTraffic:'Total',trafficSessions:'Sessions'});
Object.assign(copy.ru,{trafficTab:'Трафик',trafficPeriod:'Период',period24h:'24 часа',period7d:'7 дней',periodmonth:'Текущий месяц',period30d:'30 дней',onlineNow:'Подключён сейчас',notConnected:'Не подключён',anyconnect:'AnyConnect',ikev2:'IKEv2',totalTraffic:'Всего',trafficSessions:'Сеансы'});
Object.assign(copy.lv,{trafficTab:'Datu apjoms',trafficPeriod:'Periods',period24h:'24 stundas',period7d:'7 dienas',periodmonth:'Šis mēnesis',period30d:'30 dienas',onlineNow:'Savienots tagad',notConnected:'Nav savienots',anyconnect:'AnyConnect',ikev2:'IKEv2',totalTraffic:'Kopā',trafficSessions:'Sesijas'});
Object.assign(copy.ru,{cpuUsage:'Процессор',memoryUsage:'Память',diskUsage:'Диск',resourcesChecked:'Нагрузка измерена',resourcesUnavailable:'Не удалось получить показатели нагрузки.'});
Object.assign(copy.lv,{cpuUsage:'Procesors',memoryUsage:'Atmiņa',diskUsage:'Disks',resourcesChecked:'Resursi izmērīti',resourcesUnavailable:'Neizdevās iegūt resursu rādītājus.'});
Object.assign(copy.ru,{target:'Объект',disconnectTest:'Отключить Test',confirmDisconnect:'Отключить VPN-сеанс Test №26? Доступ сохранится: iPhone сможет подключиться снова.',disconnected:'Сеанс Test отключён.',reconnected:'Сеанс Test отключён. Устройство уже подключилось снова.',disconnectUnknown:'Результат отключения не подтверждён. Обновите список сеансов; команда автоматически не повторяется.',disconnectStale:'Сеанс изменился или уже завершён. Обновите список.',controlUnavailable:'Не удалось подготовить отключение. Соединение не изменено.', 'session.disconnect.requested':'Запрошено отключение сеанса', 'session.disconnect.ok':'Сеанс отключён', 'session.disconnect.stale':'Отключение отклонено: сеанс изменился', 'session.disconnect.unknown':'Результат отключения неизвестен'});
Object.assign(copy.en,{target:'Target',disconnectTest:'Disconnect Test',confirmDisconnect:'Disconnect the VPN session for Test #26? Access will remain enabled: the iPhone may reconnect.',disconnected:'Test session disconnected.',reconnected:'Test session disconnected. The device has already reconnected.',disconnectUnknown:'Disconnection was not confirmed. Refresh the session list; the command is not retried automatically.',disconnectStale:'The session has changed or ended. Refresh the list.',controlUnavailable:'Could not prepare disconnection. The connection was not changed.', 'session.disconnect.requested':'Session disconnection requested', 'session.disconnect.ok':'Session disconnected', 'session.disconnect.stale':'Disconnection rejected: session changed', 'session.disconnect.unknown':'Disconnection outcome unknown'});
Object.assign(copy.lv,{target:'Mērķis',disconnectTest:'Atvienot Test',confirmDisconnect:'Atvienot Test #26 VPN sesiju? Piekļuve saglabāsies: iPhone varēs izveidot savienojumu atkārtoti.',disconnected:'Test sesija atvienota.',reconnected:'Test sesija atvienota. Ierīce jau ir izveidojusi jaunu savienojumu.',disconnectUnknown:'Atvienošana nav apstiprināta. Atjauniniet sesiju sarakstu; komanda netiek automātiski atkārtota.',disconnectStale:'Sesija ir mainījusies vai beigusies. Atjauniniet sarakstu.',controlUnavailable:'Neizdevās sagatavot atvienošanu. Savienojums nav mainīts.', 'session.disconnect.requested':'Pieprasīta sesijas atvienošana', 'session.disconnect.ok':'Sesija atvienota', 'session.disconnect.stale':'Atvienošana noraidīta: sesija mainījusies', 'session.disconnect.unknown':'Atvienošanas rezultāts nav zināms'});
async function postControl(path,body){
 const r=await fetch('https://api.tolf.is/admin/'+path,{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});
 if(!r.ok){const error=new Error('control');error.status=r.status;throw error;}return r.json();
}
let controlBusy=false,testControl=false;
async function disconnectTest(nodeName,id,button){
 if(controlBusy||!allowed)return;
 controlBusy=true;button.disabled=true;const own=epoch;let sent=false;
 try{
  const prepared=await postControl('disconnect/prepare',{node:nodeName,id});
  if(own!==epoch||!allowed)return;
  if(!window.confirm(t('confirmDisconnect')+'\n'+t(nodeName)+' · #'+id))return;
  if(own!==epoch||!allowed)return;
  sent=true;
  const result=await postControl('disconnect',{ticket:prepared.ticket});
  if(own!==epoch||!allowed)return;
  await load();
  if(allowed)$('status').textContent=t(result.status==='ok'?(result.reconnected?'reconnected':'disconnected'):result.status==='stale'?'disconnectStale':'disconnectUnknown');
 }catch(e){
  if(own!==epoch||!allowed)return;
  if(e.status===401||e.status===403)fail(e);
  else $('status').textContent=t(sent?'disconnectUnknown':e.status===409?'disconnectStale':'controlUnavailable');
 }finally{controlBusy=false;button.disabled=false;}
}

Object.assign(copy.ru,{accessTitle:'Доступ Test №26',accessActive:'Разрешён на Риге и Москве',accessSuspended:'Приостановлен на Риге и Москве',accessSuspending:'Приостановка не завершена',accessResuming:'Возобновление не завершено',accessUnavailable:'Не удалось проверить состояние доступа.',suspendAccess:'Приостановить доступ',resumeAccess:'Возобновить доступ',finishSuspend:'Завершить приостановку',confirmSuspend:'Приостановить доступ Test №26 на Риге и Москве? Его VPN отключится, повторное подключение будет запрещено до возобновления доступа.',confirmResume:'Возобновить доступ Test №26 на Риге и Москве? Пароль и профиль останутся прежними.',accessDone:'Изменение доступа выполнено.',accessUnknown:'Операция не подтверждена. Обновите состояние перед следующим действием.',accessStale:'Состояние уже изменилось. Проверьте обновлённые данные.',accessNote:'Действие относится только к Test №26. Личный кабинет, пароль и профиль сохраняются.'});
Object.assign(copy.en,{accessTitle:'Test #26 access',accessActive:'Enabled on Riga and Moscow',accessSuspended:'Suspended on Riga and Moscow',accessSuspending:'Suspension incomplete',accessResuming:'Resumption incomplete',accessUnavailable:'Could not check access status.',suspendAccess:'Suspend access',resumeAccess:'Resume access',finishSuspend:'Complete suspension',confirmSuspend:'Suspend Test #26 on Riga and Moscow? Its VPN will disconnect and reconnection will be denied until access is resumed.',confirmResume:'Resume Test #26 on Riga and Moscow? The password and profile will stay the same.',accessDone:'Access change completed.',accessUnknown:'The operation was not confirmed. Refresh the status before taking another action.',accessStale:'The state has already changed. Review the updated status.',accessNote:'Only Test #26 is affected. The account, password and profile are preserved.'});
Object.assign(copy.lv,{accessTitle:'Test #26 piekļuve',accessActive:'Atļauta Rīgā un Maskavā',accessSuspended:'Apturēta Rīgā un Maskavā',accessSuspending:'Apturēšana nav pabeigta',accessResuming:'Atjaunošana nav pabeigta',accessUnavailable:'Neizdevās pārbaudīt piekļuves stāvokli.',suspendAccess:'Apturēt piekļuvi',resumeAccess:'Atjaunot piekļuvi',finishSuspend:'Pabeigt apturēšanu',confirmSuspend:'Apturēt Test #26 piekļuvi Rīgā un Maskavā? VPN tiks atvienots, un atkārtots savienojums būs liegts līdz piekļuves atjaunošanai.',confirmResume:'Atjaunot Test #26 piekļuvi Rīgā un Maskavā? Parole un profils paliks nemainīgi.',accessDone:'Piekļuves izmaiņas pabeigtas.',accessUnknown:'Darbība nav apstiprināta. Pirms nākamās darbības atjauniniet stāvokli.',accessStale:'Stāvoklis jau ir mainījies. Pārskatiet atjauninātos datus.',accessNote:'Darbība attiecas tikai uz Test #26. Konts, parole un profils tiek saglabāti.'});
for(const locale of ['ru','en','lv'])for(const action of ['suspend','resume']){
 const names={ru:{suspend:'Приостановка доступа',resume:'Возобновление доступа',requested:'запрошено',ok:'выполнено',unknown:'результат неизвестен',stale:'состояние изменилось'},en:{suspend:'Access suspension',resume:'Access resumption',requested:'requested',ok:'completed',unknown:'outcome unknown',stale:'state changed'},lv:{suspend:'Piekļuves apturēšana',resume:'Piekļuves atjaunošana',requested:'pieprasīta',ok:'pabeigta',unknown:'rezultāts nav zināms',stale:'stāvoklis mainījies'}}[locale];
 for(const outcome of ['requested','ok','unknown','stale'])copy[locale]['access.'+action+'.'+outcome]=names[action]+' — '+names[outcome];
}
let testAccess=false;
async function accessPanel(target){
 const own=epoch;
 const section=node('section',undefined,'admin-access');section.append(node('h2',t('accessTitle')));
 const status=node('p',t('loading')),actions=node('div',undefined,'admin-access-actions');section.append(status,actions,node('p',t('accessNote'),'admin-muted'));target.append(section);
 try{
  const state=await api('test-access');if(own!==epoch||!allowed)return;
  if(state.status!=='ok'){status.textContent=t('accessUnavailable');return;}
  status.textContent=t({active:'accessActive',suspended:'accessSuspended',suspending:'accessSuspending',resuming:'accessResuming'}[state.state]||'accessUnavailable');
  for(const action of state.state==='active'?['suspend']:state.state==='suspended'?['resume']:['suspend','resume']){
   const button=node('button',t(action==='resume'?'resumeAccess':state.state==='active'?'suspendAccess':'finishSuspend'),action==='suspend'?'admin-access-suspend':'secondary');button.type='button';
   button.addEventListener('click',async()=>{
    if(controlBusy||own!==epoch||!allowed)return;
    if(!window.confirm(t(action==='suspend'?'confirmSuspend':'confirmResume')))return;
    controlBusy=true;actions.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=t('loading');
    try{
     const result=await postControl('test-access',{action,revision:state.revision});
     if(own!==epoch||!allowed)return;
     await load();if(allowed)$('status').textContent=t(result.status==='ok'?'accessDone':result.status==='stale'?'accessStale':'accessUnknown');
    }catch(e){if(own===epoch&&allowed){if(e.status===401||e.status===403)fail(e);else status.textContent=t('accessUnknown');}}
    finally{controlBusy=false;}
   });actions.append(button);
  }
 }catch(e){if(own===epoch&&allowed){if(e.status===401||e.status===403)fail(e);else status.textContent=t('accessUnavailable');}}
}

Object.assign(copy.ru,{"trialAccount":"Пробная регистрация","trialPaid":"Пробный · есть оплата","trialDate":"Пробная регистрация оформлена","accountKind":"Тип личного кабинета","allAccounts":"Все личные кабинеты","trialOnly":"Пробные регистрации","deleteAccount":"Удалить пользователя","deleteWarning":"Будут удалены вход в личный кабинет, Passkey и пароль, отозван VPN-доступ на устройствах. История платежей сохраняется.","deleteNumber":"Для подтверждения введите номер личного кабинета","deleteConfirm":"Удалить личный кабинет","deleteWorking":"Удаляем…","deleteDone":"Личный кабинет удалён.","deletePending":"Личный кабинет удалён. Отзыв VPN-доступа на серверах ещё завершается автоматически.","deleteUnknown":"Результат запроса пока неизвестен. Проверьте состояние удаления.","deleteCheck":"Проверить удаление","deleteRunning":"Удаление выполняется. Проверьте состояние через несколько секунд.","deleteFailed":"Удаление не завершено. Часть доступа могла быть отозвана. Повторите удаление.","deleteRetry":"Повторить удаление","deleteBlocked":"Удаление недоступно. Личный кабинет защищён, принадлежит администратору или его данные изменились.","deleteProtected":"Удаление администратора или защищённого личного кабинета здесь недоступно.","account.delete.requested":"Запрошено удаление личного кабинета","account.delete.completed":"Личный кабинет удалён","account.delete.failed":"Удаление личного кабинета не завершено"});
Object.assign(copy.en,{"trialAccount":"Trial registration","trialPaid":"Trial · paid traffic","trialDate":"Trial registered","accountKind":"Account type","allAccounts":"All accounts","trialOnly":"Trial registrations","deleteAccount":"Delete user","deleteWarning":"Sign-in credentials, Passkeys and the account password will be removed; device VPN access will be revoked. Payment history is retained.","deleteNumber":"To confirm, enter the account number","deleteConfirm":"Delete account","deleteWorking":"Deleting…","deleteDone":"Account deleted.","deletePending":"Account deleted. VPN revocation on the servers is still completing automatically.","deleteUnknown":"The request outcome is not yet known. Check deletion status.","deleteCheck":"Check deletion","deleteRunning":"Deletion is running. Check again in a few seconds.","deleteFailed":"Deletion is incomplete. Some access may already be revoked. Retry deletion.","deleteRetry":"Retry deletion","deleteBlocked":"Deletion is unavailable: the account is protected, is an administrator, or its details have changed.","deleteProtected":"Administrator and protected accounts cannot be deleted here.","account.delete.requested":"Account deletion requested","account.delete.completed":"Account deleted","account.delete.failed":"Account deletion incomplete"});
Object.assign(copy.lv,{"trialAccount":"Izmēģinājuma reģistrācija","trialPaid":"Izmēģinājums · apmaksāti dati","trialDate":"Izmēģinājuma reģistrācijas datums","accountKind":"Konta veids","allAccounts":"Visi konti","trialOnly":"Izmēģinājuma reģistrācijas","deleteAccount":"Dzēst lietotāju","deleteWarning":"Tiks dzēsti piekļuves dati, Passkey un konta parole, un atsaukta ierīču VPN piekļuve. Maksājumu vēsture saglabājas.","deleteNumber":"Apstiprināšanai ievadiet konta numuru","deleteConfirm":"Dzēst kontu","deleteWorking":"Dzēšana…","deleteDone":"Konts dzēsts.","deletePending":"Konts dzēsts. VPN piekļuves atsaukšana serveros vēl tiek pabeigta automātiski.","deleteUnknown":"Pieprasījuma rezultāts vēl nav zināms. Pārbaudiet dzēšanas statusu.","deleteCheck":"Pārbaudīt dzēšanu","deleteRunning":"Notiek dzēšana. Pārbaudiet vēlreiz pēc dažām sekundēm.","deleteFailed":"Dzēšana nav pabeigta. Daļa piekļuves jau var būt atsaukta. Atkārtojiet dzēšanu.","deleteRetry":"Atkārtot dzēšanu","deleteBlocked":"Dzēšana nav pieejama: konts ir aizsargāts, ir administrators vai tā dati ir mainījušies.","deleteProtected":"Administratoru un aizsargātus kontus šeit nevar dzēst.","account.delete.requested":"Pieprasīta konta dzēšana","account.delete.completed":"Konts dzēsts","account.delete.failed":"Konta dzēšana nav pabeigta"});

Object.assign(copy.ru,{paymentsTab:'Оплаты',paymentsTitle:'Подтверждённые оплаты',paymentToday:'Сегодня',paymentMonth:'Этот месяц',paymentAll:'Всё время',paymentCount:'оплат',paymentPackage:'Пакет трафика',paymentAmount:'Сумма',paymentMethod:'Способ оплаты',paymentState:'Статус',paymentReference:'Заказ / счёт',paymentPaid:'Оплачено',paymentRefunded:'Возврат',paymentPartial:'Частичный возврат',paymentCard:'Карта · Montonio',paymentBank:'Банковский платёж · Montonio',paymentTransfer:'Банковский перевод',paymentNote:'Итоги включают подтверждённые оплаты с зачисленным пакетом трафика. Возвращённые платежи исключены из итогов и показаны в списке. Даты и периоды по времени Риги.',paymentEmpty:'За этот период подтверждённых оплат нет.',paymentUpdated:'Обновлено'});
Object.assign(copy.en,{paymentsTab:'Payments',paymentsTitle:'Confirmed payments',paymentToday:'Today',paymentMonth:'This month',paymentAll:'All time',paymentCount:'payments',paymentPackage:'Traffic package',paymentAmount:'Amount',paymentMethod:'Payment method',paymentState:'Status',paymentReference:'Order / invoice',paymentPaid:'Paid',paymentRefunded:'Refunded',paymentPartial:'Partially refunded',paymentCard:'Card · Montonio',paymentBank:'Bank payment · Montonio',paymentTransfer:'Bank transfer',paymentNote:'Totals include confirmed payments with credited traffic. Refunded payments are excluded from totals and remain in the list. Dates and periods use Riga time.',paymentEmpty:'No confirmed payments for this period.',paymentUpdated:'Updated'});
Object.assign(copy.lv,{paymentsTab:'Maksājumi',paymentsTitle:'Apstiprinātie maksājumi',paymentToday:'Šodien',paymentMonth:'Šomēnes',paymentAll:'Viss periods',paymentCount:'maksājumi',paymentPackage:'Datu pakete',paymentAmount:'Summa',paymentMethod:'Maksājuma veids',paymentState:'Statuss',paymentReference:'Pasūtījums / rēķins',paymentPaid:'Apmaksāts',paymentRefunded:'Atmaksāts',paymentPartial:'Daļēji atmaksāts',paymentCard:'Karte · Montonio',paymentBank:'Bankas maksājums · Montonio',paymentTransfer:'Bankas pārskaitījums',paymentNote:'Kopsummās ietverti apstiprinātie maksājumi ar piešķirtu datu paketi. Atmaksātie maksājumi nav iekļauti kopsummās, bet paliek sarakstā. Datumi un periodi ir pēc Rīgas laika.',paymentEmpty:'Šajā periodā nav apstiprinātu maksājumu.',paymentUpdated:'Atjaunināts'});
let paymentPeriod='all';
function showPayments(data){
 const target=$('results'),locale=lang==='ru'?'ru-RU':lang==='lv'?'lv-LV':'en-GB';
 const money=cents=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(cents/100);
 const when=value=>new Date(value).toLocaleString(locale,{timeZone:'Europe/Riga'});
 const heading=node('div',undefined,'admin-payment-heading'),refresh=node('button',t('refresh'),'secondary');
 refresh.type='button';refresh.onclick=()=>load();heading.append(node('h2',t('paymentsTitle')),refresh);
 target.append(heading,node('p',t('paymentNote'),'admin-note'));
 const cards=node('div',undefined,'admin-payment-summary');
 for(const [period,label] of [['today','paymentToday'],['month','paymentMonth'],['all','paymentAll']]){
  const summary=data.summary[period],button=node('button',undefined,'admin-payment-total');button.type='button';
  button.dataset.paymentPeriod=period;button.setAttribute('aria-pressed',String(period===paymentPeriod));
  button.append(node('span',t(label)),node('strong',money(summary.amountCents)),node('span',summary.count+' '+t('paymentCount')+' · '+summary.packageGb+' GB'));
  button.onclick=()=>{paymentPeriod=period;offset=0;load();};cards.append(button);
 }
 target.append(cards,node('p',t('paymentUpdated')+': '+when(data.updatedAt)+' (Riga)','admin-muted'));
 if(!data.total){target.append(node('p',t('paymentEmpty')));return;}
 const body=table(['when','account','nickname','paymentAmount','paymentPackage','paymentMethod','paymentState','paymentReference']);
 body.closest('table').classList.add('admin-payments-table');
 for(const payment of data.payments){
  const row=node('tr'),account=node('td',payment.accountNumber==null?payment.accountId:'#'+payment.accountNumber);
  account.title=payment.accountId;account.className='admin-id';
  const reference=node('td',payment.reference,'admin-id');
  if(payment.invoiceNumber)reference.append(node('div',payment.invoiceNumber));
  row.append(node('td',when(payment.confirmedAt)),account,node('td',payment.nickname||'−'),
   node('td',money(payment.amountCents)),node('td',payment.packageGb+' GB'),
   node('td',t(({card:'paymentCard',paymentInitiation:'paymentBank',bankTransfer:'paymentTransfer'})[payment.method]||'paymentBank')),
   node('td',t(({PAID:'paymentPaid',REFUNDED:'paymentRefunded',PARTIALLY_REFUNDED:'paymentPartial'})[payment.status])),reference);
  body.append(row);
 }
 total=data.total;$('pageLabel').textContent=(offset+1)+'–'+Math.min(offset+50,total)+' '+t('of')+' '+total;
 $('pagination').hidden=false;$('previous').hidden=false;$('next').hidden=false;
 $('previous').disabled=offset===0;$('next').disabled=offset+50>=total;
}

Object.assign(copy.ru,{registrationIp:'IP при регистрации',registrationMethod:'Способ регистрации',registrationNotSaved:'Не сохранён',registrationIpUnavailable:'Адрес недоступен',registrationTelegramIp:'Telegram не передаёт IP пользователя',registrationPassword:'Логин и пароль',registrationPasskey:'Passkey',registrationTelegram:'Telegram'});
Object.assign(copy.en,{registrationIp:'Registration IP',registrationMethod:'Registration method',registrationNotSaved:'Not recorded',registrationIpUnavailable:'Address unavailable',registrationTelegramIp:'Telegram does not provide the user IP',registrationPassword:'Username and password',registrationPasskey:'Passkey',registrationTelegram:'Telegram'});
Object.assign(copy.lv,{registrationIp:'IP reģistrācijas brīdī',registrationMethod:'Reģistrācijas veids',registrationNotSaved:'Nav saglabāta',registrationIpUnavailable:'Adrese nav pieejama',registrationTelegramIp:'Telegram nenodod lietotāja IP adresi',registrationPassword:'Lietotājvārds un parole',registrationPasskey:'Passkey',registrationTelegram:'Telegram'});

const $ = id => document.getElementById(id);
let lang;
try { lang=localStorage.getItem('tolfLanguage'); } catch {}
if(!copy[lang])lang=navigator.language.toLowerCase().startsWith('ru')?'ru':navigator.language.toLowerCase().startsWith('lv')?'lv':'en';
Object.assign(copy.ru,{protocol:'Тип соединения',protocolUnavailable:'Не удалось получить сеансы протокола',us:'Нью-Йорк',trafficNote:'Счётчики относятся к текущему сеансу. Счётчики IKEv2 могут сбрасываться при обновлении ключей. Суммарный расход — на вкладке «Трафик».'});
Object.assign(copy.en,{protocol:'Connection type',protocolUnavailable:'Could not retrieve sessions for protocol',us:'New York',trafficNote:'Counters cover the current session. IKEv2 counters may reset on rekey. Combined usage is shown in Traffic.'});
Object.assign(copy.lv,{protocol:'Savienojuma veids',protocolUnavailable:'Neizdevās iegūt protokola sesijas',us:'Ņujorka',trafficNote:'Skaitītāji attiecas uz pašreizējo sesiju. IKEv2 skaitītāji var atiestatīties, atjauninot atslēgas. Kopējais patēriņš redzams sadaļā Datu apjoms.'});
let tab='traffic',offset=0,total=0,epoch=0,detailEpoch=0,allowed=false,hiddenSince=0,trafficPeriod='24h';
const initialQuery=new URL(location.href).searchParams;
if(initialQuery.get('tab')==='payments')tab='payments';
Object.assign(copy.ru,{flagYes:'Да',flagNo:'Нет',created:'Дата регистрации',searchLabel:'Номер, никнейм, ID, имя VPN или устройство Windows'});
Object.assign(copy.en,{flagYes:'Yes',flagNo:'No',created:'Registered',searchLabel:'Number, nickname, ID, VPN username or Windows device'});
Object.assign(copy.lv,{flagYes:'Jā',flagNo:'Nē',created:'Reģistrācijas datums',searchLabel:'Numurs, segvārds, ID, VPN lietotājvārds vai Windows ierīce'});
if($('accountKindFilter'))$('accountKindFilter').value=initialQuery.get('trial')==='only'?'only':'all';
const t=key=>copy[lang][key]||copy.en[key]||key;
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);if(cls)el.className=cls;return el;};
const date=value=>{const d=new Date(value);return Number.isNaN(d.valueOf())?'—':d.toLocaleString(lang==='ru'?'ru-RU':lang==='lv'?'lv-LV':'en-GB');};
async function api(path) {
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 try{
  const r=await fetch('https://api.tolf.is/admin/'+path,{credentials:'include',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
  if(!r.ok){const e=new Error('request');e.status=r.status;throw e;}return await r.json();
 }finally{clearTimeout(timer);}
}
function clearResults(){
 $('vpn-diagnostics')?.vpnProbeDispose?.();
 vpnProbePinned=null;
 const form=$('searchForm');
 form.hidden=true;
 if(form.closest?.('#results'))$('status').before(form);
 form.onsubmit=$('search').oninput=$('accountKindFilter').onchange=null;
 $('results').replaceChildren();
}
function clearData(){stopSessionRefresh();$('identityFields').replaceChildren();epoch++;detailEpoch++;clearResults();$('detailContent').replaceChildren();$('detail').hidden=true;$('status').textContent='';}
function gate(message){allowed=false;clearData();$('workspace').hidden=true;$('gate').hidden=false;$('gateMessage').textContent=message;}
function fail(e){if(e.status===401)gate(t('auth'));else if(e.status===403)gate(t('denied'));else $('status').textContent=t(e.status===429?'pollBusy':e.status===404&&tab==='sessions'?'backendPending':'error');}
function language(){document.documentElement.lang=lang;if($('bankPaymentsAdminLink'))$('bankPaymentsAdminLink').href='bank-payments.html?lang='+lang;if($('visitsAdminLink'))$('visitsAdminLink').href='visits.html?lang='+lang;document.title='TOLF — '+t('title');document.querySelectorAll('[data-text]').forEach(el=>el.textContent=t(el.dataset.text));document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));}
function table(headers, target=$('results')){const wrapper=node('div',undefined,'admin-table-wrap'),table=node('table',undefined,'admin-table'),head=node('thead'),row=node('tr');headers.forEach(k=>row.append(node('th',t(k))));head.append(row);const body=node('tbody');table.append(head,body);wrapper.append(table);target.append(wrapper);return body;}

Object.assign(copy.ru,{limitsTab:'Лимиты',commonPolicy:'Общие настройки',userPolicy:'Настройки пользователя',quotaGB:'Трафик за месяц, ГБ',downloadMbps:'Скачивание, Мбит/с',uploadMbps:'Отправка, Мбит/с',maxConnections:'Одновременные подключения',exceededAction:'При исчерпании пакета',reducedDownloadMbps:'Скачивание после исчерпания, Мбит/с',reducedUploadMbps:'Отправка после исчерпания, Мбит/с',periodTimezone:'Часовой пояс расчётного месяца',warn:'Предупреждение',reduce:'Снижение скорости',block:'Блокировка',unlimited:'Без ограничений',savePolicy:'Сохранить настройки',policyChanged:'Настройки изменились. Обновите страницу.',inheritPolicy:'Использовать общие настройки',inherited:'Общие настройки',individual:'Индивидуальные настройки',remaining:'Осталось',usedMonth:'Использовано за месяц',monthEnd:'Следующее обновление пакета',editPolicy:'Настроить',extraGB:'Дополнительный пакет, ГБ',addExtra:'Добавить пакет',extraSaved:'Дополнительный пакет сохранён.',invalidNumber:'Проверьте введённые значения.',policyStatus:'Состояние пакета',within:'В пределах пакета',warning80:'Использовано 80%',warning95:'Использовано 95%',exceeded:'Пакет исчерпан'});
Object.assign(copy.en,{limitsTab:'Limits',commonPolicy:'Default settings',userPolicy:'User settings',quotaGB:'Monthly traffic, GB',downloadMbps:'Download, Mbps',uploadMbps:'Upload, Mbps',maxConnections:'Concurrent connections',exceededAction:'When quota is exhausted',reducedDownloadMbps:'Download after quota, Mbps',reducedUploadMbps:'Upload after quota, Mbps',periodTimezone:'Billing month timezone',warn:'Warning',reduce:'Reduce speed',block:'Block',unlimited:'Unlimited',savePolicy:'Save settings',policyChanged:'Settings have changed. Refresh the page.',inheritPolicy:'Use default settings',inherited:'Default settings',individual:'Individual settings',remaining:'Remaining',usedMonth:'Used this month',monthEnd:'Next quota renewal',editPolicy:'Configure',extraGB:'Additional package, GB',addExtra:'Add package',extraSaved:'Additional package saved.',invalidNumber:'Check the entered values.',policyStatus:'Quota status',within:'Within quota',warning80:'80% used',warning95:'95% used',exceeded:'Quota exhausted'});
Object.assign(copy.lv,{limitsTab:'Limiti',commonPolicy:'Kopējie iestatījumi',userPolicy:'Lietotāja iestatījumi',quotaGB:'Datu apjoms mēnesī, GB',downloadMbps:'Lejupielāde, Mbit/s',uploadMbps:'Augšupielāde, Mbit/s',maxConnections:'Vienlaicīgie savienojumi',exceededAction:'Kad datu apjoms ir iztērēts',reducedDownloadMbps:'Lejupielāde pēc limita, Mbit/s',reducedUploadMbps:'Augšupielāde pēc limita, Mbit/s',periodTimezone:'Norēķinu mēneša laika josla',warn:'Brīdinājums',reduce:'Samazināt ātrumu',block:'Bloķēt',unlimited:'Bez ierobežojumiem',savePolicy:'Saglabāt iestatījumus',policyChanged:'Iestatījumi ir mainījušies. Atjauniniet lapu.',inheritPolicy:'Izmantot kopējos iestatījumus',inherited:'Kopējie iestatījumi',individual:'Individuālie iestatījumi',remaining:'Atlikums',usedMonth:'Izmantots šomēnes',monthEnd:'Nākamā datu apjoma atjaunošana',editPolicy:'Iestatīt',extraGB:'Papildu datu apjoms, GB',addExtra:'Pievienot datu apjomu',extraSaved:'Papildu datu apjoms saglabāts.',invalidNumber:'Pārbaudiet ievadītās vērtības.',policyStatus:'Datu apjoma stāvoklis',within:'Limita ietvaros',warning80:'Izmantoti 80%',warning95:'Izmantoti 95%',exceeded:'Datu apjoms iztērēts'});

Object.assign(copy.ru,{"freeVpnOff":"Выключен","freeVpn": "Бесплатный VPN", "freeVpnNote": "Пробный и оплаченный трафик не расходуются. При включении подставляются 50 Мбит/с в каждом направлении и 10 подключений без месячной квоты. Значения можно изменить.", "limitsNote": "На каждом сервере скорость делится между подключениями одного личного кабинета. Лимит подключений общий для всех серверов.", "policySaved": "Настройки сохранены.", "freeVpnApplied": "Лимиты применены на всех серверах", "freeVpnPending": "Ожидается подтверждение серверов", "needRate": "Укажите скорость после исчерпания квоты хотя бы в одном направлении.", "quotaReached": "Квота исчерпана", "accessBlocked": "Доступ заблокирован", "rateReduced": "Скорость снижена"});
Object.assign(copy.en,{"freeVpnOff":"Off","freeVpn": "Free VPN", "freeVpnNote": "Trial and paid balances are preserved. Enabling this sets 50 Mbps each way, 10 connections and no monthly quota. These values are editable.", "limitsNote": "Connections share the account speed on each server. The connection limit applies across all servers.", "policySaved": "Settings saved.", "freeVpnApplied": "Limits applied on all servers", "freeVpnPending": "Awaiting server confirmation", "needRate": "Specify at least one speed after quota exhaustion.", "quotaReached": "Quota exhausted", "accessBlocked": "Access blocked", "rateReduced": "Speed reduced"});
Object.assign(copy.lv,{"freeVpnOff":"Izslēgts","freeVpn": "Bezmaksas VPN", "freeVpnNote": "Izmēģinājuma un apmaksātais atlikums netiek tērēts. Ieslēdzot tiek iestatīti 50 Mbit/s katrā virzienā un 10 savienojumi bez mēneša kvotas. Vērtības var mainīt.", "limitsNote": "Konta savienojumi katrā serverī dala ātrumu. Savienojumu skaita ierobežojums ir kopīgs visiem serveriem.", "policySaved": "Iestatījumi saglabāti.", "freeVpnApplied": "Ierobežojumi piemēroti visos serveros", "freeVpnPending": "Gaida serveru apstiprinājumu", "needRate": "Norādiet ātrumu pēc kvotas izlietošanas vismaz vienā virzienā.", "quotaReached": "Kvota izlietota", "accessBlocked": "Piekļuve bloķēta", "rateReduced": "Ātrums samazināts"});
function readPolicyNumber(value,scale=1,integer=false){
 if(value.trim()==='')return null;
 const n=Number(value);if(!Number.isFinite(n)||n<=0||(integer&&!Number.isInteger(n)))throw new Error('invalidNumber');
 const result=scale===1?n:Math.round(n*scale);
 if(scale!==1&&!Number.isSafeInteger(result))throw new Error('invalidNumber');
 return result;
}
Object.assign(copy.ru,{petersburgNode:'Санкт-Петербург',unconfirmedNodes:'Нет подтверждения от узлов:',syncRetries:'Синхронизация повторится автоматически.'});
Object.assign(copy.en,{petersburgNode:'Saint Petersburg',unconfirmedNodes:'Awaiting confirmation from:',syncRetries:'Synchronization will retry automatically.'});
Object.assign(copy.lv,{petersburgNode:'Sanktpēterburga',unconfirmedNodes:'Vēl nav apstiprinājuma no mezgliem:',syncRetries:'Sinhronizācija tiks atkārtota automātiski.'});
function policyForm(view,target,number=null,refresh=load,isOpen=()=>true){
 const own=epoch;const form=node('form',undefined,'admin-policy-form'),grid=node('div',undefined,'admin-policy-grid'),fields={};
 const title=node('h2',number===null?t('commonPolicy'):t('userPolicy')+' #'+number);
 form.append(title,node('p',t('limitsNote'),'admin-muted'),grid);
 if(number!==null){
  const label=node('label',t('freeVpn'),'admin-policy-free'),input=node('input');input.type='checkbox';input.name='freeVpn';input.checked=view.policy.freeVpn===true;fields.freeVpn=input;label.append(input);grid.append(label);
  form.append(node('p',t('freeVpnNote'),'admin-muted'));
  const state=view.freeVpnApplication;
  const confirmation=node('p',t(state?.state==='applied'?'freeVpnApplied':'freeVpnPending'),'admin-policy-message');
  const pendingNote=node('p',undefined,'admin-muted');
  pendingNote.hidden=true;
  form.append(confirmation,pendingNote);
  if(state?.state==='pending'){
   let tries=0;
   async function confirm(){
    if(!isOpen()||!form.isConnected||!allowed)return;
    try{
     const result=await api('traffic-policy/confirmation/'+number);
     if(!isOpen()||!form.isConnected||!allowed)return;
     if(result.revision!==view.revision){confirmation.textContent=t('policyChanged');return;}
     if(result.state==='applied'){
      confirmation.textContent=t('freeVpnApplied');
      pendingNote.hidden=true;
      return;
     }
    }catch(error){if(error.status===401||error.status===403){fail(error);return;}}
    if(++tries<12)setTimeout(confirm,5000);
   }
   setTimeout(confirm,5000);
  }
  if(view.state==='exceeded'){
   const action=view.desiredAction;
   const note=node('p',t('quotaReached')+(state?.state==='applied'&&action!=='none'?' · '+t(action==='block'?'accessBlocked':'rateReduced'):''),'admin-policy-message');
   note.setAttribute('role','alert');form.append(note);
  }
  if(state?.nodes){
   const pending=Object.entries(state.nodes).filter(([,status])=>!status.applied);
   if(pending.length){
    const names=pending.map(([name])=>name==='spb'?t('petersburgNode'):t(name));
    pendingNote.textContent=t('unconfirmedNodes')+' '+names.join(', ')+'. '+t('syncRetries');pendingNote.hidden=false;
   }
  }
 }

 for(const key of ['quotaGB','downloadMbps','uploadMbps','maxConnections','reducedDownloadMbps','reducedUploadMbps']){
  const label=node('label',t(key)),input=node('input');input.type='number';input.min=key==='maxConnections'?'1':'0.001';input.step=key==='maxConnections'?'1':'any';input.placeholder=key==='maxConnections'?'10':t('unlimited');input.name=key;input.inputMode='decimal';
  const v=key==='quotaGB'?view.policy.quotaBytes:view.policy[key];input.value=v==null?'':String(key==='quotaGB'?v/1e9:v);fields[key]=input;label.append(input);grid.append(label);
 }
 for(const key of ['exceededAction','periodTimezone']){
  const label=node('label',t(key)),select=node('select');
  const options=key==='exceededAction'?['warn','reduce','block']:[...new Set(['UTC','Europe/Riga','Asia/Yekaterinburg',view.policy.periodTimezone])];
  for(const value of options){const option=node('option',key==='exceededAction'?t(value):value);option.value=value;select.append(option);}select.value=view.policy[key];fields[key]=select;label.append(select);grid.append(label);
 }
 if(fields.freeVpn){
  let previous=null;
  fields.freeVpn.addEventListener('change',()=>{
   const preset={downloadMbps:'50',uploadMbps:'50',maxConnections:'10',quotaGB:'',reducedDownloadMbps:'',reducedUploadMbps:'',exceededAction:'warn'};
   if(fields.freeVpn.checked){
    previous=Object.fromEntries(Object.keys(preset).map(k=>[k,fields[k].value]));
    for(const [k,v] of Object.entries(preset))fields[k].value=v;
   }else if(previous){
    for(const [k,v] of Object.entries(previous))fields[k].value=v;
    previous=null;
   }
  });
 }
 const message=node('p',undefined,'admin-policy-message');message.setAttribute('role','status');
 const actions=node('div',undefined,'admin-policy-actions'),save=node('button',t('savePolicy'),'primary');save.type='submit';actions.append(save);form.append(actions,message);target.append(form);
 const path=number===null?'traffic-policy/default':'traffic-policy/users/'+number;
 async function storePolicy(policy){
  if(own!==epoch||!allowed||!isOpen())return;
  actions.querySelectorAll('button').forEach(b=>b.disabled=true);message.textContent=t('loading');
  try{await postControl(path,{revision:view.revision,policy});if(own!==epoch||!allowed||!isOpen())return;await refresh();if(allowed&&isOpen())$('status').textContent=t('policySaved');}
  catch(e){if(own===epoch&&allowed&&isOpen()){if(e.status===401||e.status===403)fail(e);else message.textContent=t(e.status===409?'policyChanged':'error');}}
  finally{actions.querySelectorAll('button').forEach(b=>b.disabled=false);}
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();let p;
  try{p={quotaBytes:readPolicyNumber(fields.quotaGB.value,1e9),exceededAction:fields.exceededAction.value,periodTimezone:fields.periodTimezone.value};
   for(const k of ['downloadMbps','uploadMbps','maxConnections','reducedDownloadMbps','reducedUploadMbps'])p[k]=readPolicyNumber(fields[k].value,1,k==='maxConnections');
   if(p.quotaBytes&&p.exceededAction==='reduce'&&!p.reducedDownloadMbps&&!p.reducedUploadMbps){
    message.textContent=t('needRate');fields.reducedDownloadMbps.focus();return;
   }
   if(number!==null)p.freeVpn=fields.freeVpn.checked;
  }catch{message.textContent=t('invalidNumber');return;}storePolicy(p);
 });
 if(number!==null){
  const inherit=node('button',t('inheritPolicy'),'secondary');inherit.type='button';inherit.addEventListener('click',()=>storePolicy(null));actions.append(inherit);
  form.append(node('p',t('usedMonth')+': '+bytes(view.usedBytes)+' · '+t('remaining')+': '+(view.remainingBytes==null?t('unlimited'):bytes(view.remainingBytes)),'admin-muted'),node('p',t('monthEnd')+': '+date(view.periodEnd),'admin-muted'));
  const extra=node('div',undefined,'admin-policy-extra'),label=node('label',t('extraGB')),input=node('input');input.type='number';input.min='0.001';input.step='any';input.inputMode='decimal';label.append(input);
  const button=node('button',t('addExtra'),'secondary');button.type='button';extra.append(label,button);form.append(extra);let requestId=crypto.randomUUID();
  button.addEventListener('click',async()=>{if(own!==epoch||!allowed||!isOpen())return;let amount;try{amount=readPolicyNumber(input.value,1e9);if(amount===null)throw Error();}catch{message.textContent=t('invalidNumber');return;}
   button.disabled=true;try{await postControl('traffic-policy/users/'+number+'/extra',{requestId,bytes:amount});if(own!==epoch||!allowed||!isOpen())return;requestId=crypto.randomUUID();await refresh();if(allowed&&isOpen())$('status').textContent=t('extraSaved');}
   catch(e){if(own===epoch&&allowed&&isOpen()){if(e.status===401||e.status===403)fail(e);else message.textContent=t(e.status===409?'policyChanged':'error');}}finally{button.disabled=false;}
  });
 }
}
function showPolicies(data){
 const section=node('section',undefined,'admin-policy-section');$('results').append(section);policyForm(data.default,section);
 const editor=node('section',undefined,'admin-policy-section');editor.hidden=true;
 const body=table(['account','usedMonth','remaining','freeVpn','policyStatus','editPolicy']);
 for(const u of data.users){
  const row=node('tr'),action=node('td'),button=node('button',t('editPolicy'),'secondary');button.type='button';
  button.addEventListener('click',()=>{editor.replaceChildren();editor.hidden=false;policyForm(u,editor,u.number);editor.scrollIntoView({block:'nearest'});});
  if(!u.unrestricted)action.append(button);row.append(node('td','#'+u.number),node('td',bytes(u.usedBytes)),node('td',u.remainingBytes==null?t('unlimited'):bytes(u.remainingBytes)),node('td',t(u.unrestricted?'unlimited':u.policy.freeVpn?(u.freeVpnApplication?.state==='applied'?'freeVpnApplied':'freeVpnPending'):'freeVpnOff')),node('td',t(u.state)),action);body.append(row);
 }$('results').append(editor);
}

Object.assign(copy.ru,{trafficWindow:'Период учёта',connectionUnknown:'Статус подключения неизвестен'});
Object.assign(copy.en,{trafficWindow:'Usage period',connectionUnknown:'Connection status unknown'});
Object.assign(copy.lv,{trafficWindow:'Uzskaites periods',connectionUnknown:'Savienojuma statuss nav zināms'});
Object.assign(copy.ru,{nickname:'Nickname',addNickname:'Добавить имя',saveNickname:'Сохранить',cancelNickname:'Отмена',nicknameError:'Не удалось сохранить имя.'});
Object.assign(copy.en,{nickname:'Nickname',addNickname:'Add name',saveNickname:'Save',cancelNickname:'Cancel',nicknameError:'Could not save the name.'});
Object.assign(copy.lv,{nickname:'Segvārds',addNickname:'Pievienot vārdu',saveNickname:'Saglabāt',cancelNickname:'Atcelt',nicknameError:'Vārdu neizdevās saglabāt.'});

Object.assign(copy.ru,{copyTrafficId:'Скопировать полный идентификатор',trafficIdCopied:'Скопировано',manualTrafficCopy:'Скопируйте идентификатор'});
Object.assign(copy.en,{copyTrafficId:'Copy full identifier',trafficIdCopied:'Copied',manualTrafficCopy:'Copy the identifier'});
Object.assign(copy.lv,{copyTrafficId:'Kopēt pilnu identifikatoru',trafficIdCopied:'Nokopēts',manualTrafficCopy:'Kopējiet identifikatoru'});

function trafficAccountCell(user){
 const cell=node('td',user.number==null?'—':'#'+user.number,'traffic-account');
 const id=user.username||user.userId;
 if(!id)return cell;
 const short=id.length>12?id.slice(0,4)+'…'+id.slice(-4):id;
 const button=node('button',short+' ⧉','traffic-copy');
 button.type='button';
 button.title=t('copyTrafficId');
 button.setAttribute('aria-label',button.title+' #'+user.number);
 button.addEventListener('click',async()=>{
  try{
   await navigator.clipboard.writeText(id);
   button.textContent=short+' ✓';
   button.title=t('trafficIdCopied');
   setTimeout(()=>{button.textContent=short+' ⧉';button.title=t('copyTrafficId');},1800);
  }catch{window.prompt(t('manualTrafficCopy'),id);}
 });
 cell.append(button);
 return cell;
}

Object.assign(copy.ru,{siteLogin:'Логин для входа',serviceUsername:'Служебное имя VPN',configureUser:'Конфигурировать',nicknameSaved:'Имя сохранено.'});
Object.assign(copy.en,{siteLogin:'Sign-in username',serviceUsername:'VPN username',configureUser:'Configure',nicknameSaved:'Name saved.'});
Object.assign(copy.lv,{siteLogin:'Pieteikšanās lietotājvārds',serviceUsername:'VPN lietotājvārds',configureUser:'Konfigurēt',nicknameSaved:'Vārds saglabāts.'});

function closeDetail(){
 detailEpoch++;
 $('detail').hidden=true;
 $('identityFields').replaceChildren();
 $('detailContent').replaceChildren();
 $('closeDetail').onclick=closeDetail;
}

function identityField(key,value){
 const row=node('div',undefined,'identity-field');
 const editable=typeof value!=='string';
 const label=node(editable?'label':'span',t(key)+':');
 if(editable)label.htmlFor=value.id;
 row.append(label,editable?value:node('span',value));
 return row;
}

function trafficSettings(selection,content,own){
 const {user,name}=selection;
 const input=node('input'),message=node('span');
 input.id='trafficNickname';
 input.maxLength=80;
 input.value=user.nickname||'';
 message.setAttribute('role','status');
 const nickname=identityField('nickname',input);
 nickname.append(message);
 $('identityFields').prepend(nickname);
 const limits=node('section',undefined,'admin-policy-section');
 content.append(limits);
 const current=()=>own===detailEpoch&&allowed;
 const close=$('closeDetail');
 close.onclick=async()=>{
  if(!current()||input.disabled)return;
  if(input.value.trim()===(user.nickname||'')){closeDetail();return;}
  input.disabled=close.disabled=true;
  message.textContent='';
  try{
   const result=await postControl('traffic/users/'+user.number+'/nickname',{nickname:input.value});
   user.nickname=result.nickname;
   applyTrafficNickname(user,name);
   name.closest('tr').setAttribute('aria-label',t('configureUser')+' #'+user.number+' '+user.nickname);
   name.dispatchEvent(new Event('nicknamechange',{bubbles:true}));
   if(current())closeDetail();
  }catch(error){
   if(current()){
    input.disabled=false;
    message.textContent=t('nicknameError');
    input.focus();
   }
  }finally{if(current()||close.onclick===closeDetail)close.disabled=false;}
 };
 async function refreshLimits(){
  if(!current())return;
  limits.textContent=t('loading');
  try{
   const data=await api('traffic-policy');
   if(!current())return;
   const view=data.users.find(item=>item.number===user.number);
   applyTrafficNickname(user,name,view);
   limits.replaceChildren();
   if(view&&!view.unrestricted)policyForm(view,limits,user.number,refreshLimits,current);
   else limits.textContent=t('limitsTab')+' — '+t(view?'unlimited':'unavailable');
  }catch(error){
   if(!current())return;
   if(error.status===401||error.status===403)fail(error);
   else limits.textContent=t('limitsTab')+' — '+t('error');
  }
 }
 refreshLimits();
}

function trafficSettingsTitle(user){
 return t('account')+' #'+user.number;
}

let hideZeroTraffic=true;
copy.ru.hideZeroTraffic='Скрывать пользователей с нулевым трафиком';
copy.en.hideZeroTraffic='Hide users with zero traffic';
copy.lv.hideZeroTraffic='Slēpt lietotājus bez datu patēriņa';

for(const locale of ['ru','en','lv']){
 const labels=copy[locale];
 labels.trafficUnit=locale==='ru'?'ГБ':'GB';
 for(const key of ['anyconnect','ikev2','totalTraffic']){
  labels[key+'GB']=(labels[key]||copy.en[key])+', '+labels.trafficUnit;
 }
}
function trafficGB(value){
 if(!Number.isFinite(value)||value<=0)return '—';
 return (value/1e9).toLocaleString(lang,{minimumFractionDigits:3,maximumFractionDigits:3});
}
function trafficTotalCell(value){
 const cell=node('td');
 const formatted=trafficGB(value);
 const parts=formatted.match(/^(.+)([.,]\d{3})$/);
 if(parts)cell.append(node('strong',parts[1]),parts[2]);
 else cell.textContent=formatted;
 return cell;
}
function applyTrafficNickname(user,name,view){
 if(view)user.adminFreeVpn=!view.unrestricted&&view.policy?.freeVpn===true;
 name.textContent=user.nickname||'—';
 name.title=user.nickname||'';
 name.classList.toggle('traffic-free-vpn',Boolean(user.nickname)&&user.adminFreeVpn===true);
}
async function matchingAccounts(q,trial){
 const ids=new Set();
 const query=new URLSearchParams({q,trial,limit:'50'});
 let offset=0;
 while(allowed){
  query.set('offset',String(offset));
  const page=await api('users?'+query);
  for(const user of page.users)ids.add(user.id);
  offset+=page.users.length;
  if(!page.users.length||offset>=page.total)break;
 }
 return ids;
}

function showTraffic(data){
 const range=node('p',undefined,'admin-muted');
 $('results').append(range);
 const controls=node('div',undefined,'admin-traffic-controls');
 const periods=node('div',undefined,'admin-tabs traffic-period-switch');
 periods.setAttribute('role','group');
 periods.setAttribute('aria-label',t('trafficPeriod'));
 for(const value of ['month','30d','7d','24h']){
  const button=node('button',t('period'+value));
  button.type='button';
  button.dataset.period=value;
  button.addEventListener('click',()=>changePeriod(value));
  periods.append(button);
 }
 controls.append(node('span',t('trafficPeriod'),'admin-muted'),periods);
 const label=node('label',undefined,'traffic-zero-filter');
 const checkbox=node('input');
 checkbox.type='checkbox';
 checkbox.checked=hideZeroTraffic;
 label.append(checkbox,node('span',t('hideZeroTraffic')));
 const summary=node('div',undefined,'traffic-summary');
 const total=node('div',undefined,'traffic-list-total');
 summary.append(label,total);
 controls.append(summary);
 const amount=node('strong');
 total.append(node('span',t('totalTraffic')+':'),amount);
 const form=$('searchForm'),search=$('search'),kind=$('accountKindFilter');
 search.placeholder=t('searchLabel');
 kind.setAttribute('aria-label',t('allAccounts')+' / '+t('trialOnly'));
 $('results').append(controls,form);
 form.hidden=false;
 const body=table(['account','nickname','onlineNow','anyconnectGB','ikev2GB','totalTrafficGB']);
 body.closest('table').classList.add('traffic-table');
 const trialInfo=node('p',undefined,'admin-muted');
 trialInfo.setAttribute('role','status');
 trialInfo.hidden=true;
 const feedback=node('p',undefined,'admin-muted');
 feedback.setAttribute('role','status');
 form.after(trialInfo,feedback);
 let revision=0,active=false,query='',matches=null,pending=false,filterError=false;
 let trialCounts=data.trialSummary;
 const trialLabels={
  ru:['Действующих пробных регистраций','Исчерпано'],
  en:['Active trial registrations','Exhausted'],
  lv:['Aktīvas izmēģinājuma reģistrācijas','Izlietotas']
 };
 function applyRows(){
  const only=kind.value==='only';
  trialInfo.hidden=!only;
  if(only){
   const labels=trialLabels[lang]||trialLabels.en;
   trialInfo.textContent=trialCounts&&Number.isInteger(trialCounts.activeTrialAccounts)&&Number.isInteger(trialCounts.exhaustedTrialAccounts)
    ?labels[0]+': '+trialCounts.activeTrialAccounts+'. '+labels[1]+': '+trialCounts.exhaustedTrialAccounts
    :t('error');
  }
  let sum=0,count=0;
  for(const row of body.rows){
   const u=row.trafficUser;
   const found=!query||matches.has(u.userId)||(u.nickname||'').toLowerCase().includes(query);
   row.hidden=pending||!found||u.hideExhaustedTrial===true||(only&&u.trialState!=='active')||(checkbox.checked&&row.hasAttribute('data-zero'));
   if(!row.hidden){sum+=Number(u.traffic?.totalBytes||0);count++;}
  }
  amount.textContent=sum===0?'—':trafficGB(sum)+' '+t('trafficUnit');
  feedback.textContent=filterError?t('error'):pending?t('loading'):count?'':t('empty');
  feedback.hidden=!feedback.textContent;
 }
 async function filter(){
  const own=++revision,q=search.value.trim().replace(/^#(?=[0-9]+$)/,'');
  const only=kind.value==='only';
  filterError=false;
  pending=Boolean(q||only);
  checkbox.checked=pending?false:hideZeroTraffic;
  active=pending;
  applyRows();
  try{
   const ids=q?await matchingAccounts(q,'all'):null;
   if(own!==revision||!body.isConnected||!allowed)return;
   query=q.toLowerCase();
   matches=ids;
   pending=false;
   applyRows();
  }catch(error){
   if(own!==revision||!body.isConnected)return;
   if([401,403].includes(error.status))fail(error);
   else {filterError=true;applyRows();}
  }
 }
 form.onsubmit=e=>{e.preventDefault();filter();};
 kind.onchange=filter;
 search.oninput=()=>{if(!search.value)filter();};
 checkbox.addEventListener('change',()=>{
  if(!active)hideZeroTraffic=checkbox.checked;
  applyRows();
 });
 body.addEventListener('nicknamechange',applyRows);
 function selectPeriod(value){
  for(const button of periods.children)button.setAttribute('aria-pressed',String(button.dataset.period===value));
 }
 async function changePeriod(value){
  if(!allowed||tab!=='traffic'||!periods.isConnected||value===periods.querySelector('[aria-pressed=true]').dataset.period)return;
  const own=++epoch;
  selectPeriod(value);
  const pending=value!==trafficPeriod;
  body.setAttribute('aria-busy',String(pending));
  $('status').textContent=pending?t('loading'):'';
  if(!pending)return;
  try{
   const next=await api('vpn-status?period='+encodeURIComponent(value));
   if(own!==epoch||!allowed)return;
   trialCounts=next.trialSummary;
   updateTraffic(next,body,range);
   applyRows();
   trafficPeriod=value;
   $('status').textContent='';
  }catch(e){
   if(own!==epoch)return;
   selectPeriod(trafficPeriod);
   fail(e);
  }finally{
   if(own===epoch)body.setAttribute('aria-busy','false');
  }
 }
 selectPeriod(trafficPeriod);
 updateTraffic(data,body,range);
 if(search.value||kind.value==='only')filter();else applyRows();
}

function updateTraffic(data,body,range){
 const rows=document.createDocumentFragment();
 const users=[...(data.users||[])].sort((a,b)=>Number(b.traffic?.totalBytes||0)-Number(a.traffic?.totalBytes||0)||Number(a.number||999999)-Number(b.number||999999));
 const names=new Map();
 for(const u of users){
  const row=node('tr'),account=trafficAccountCell(u);
  const cell=node('td',undefined,'traffic-nickname'),line=node('div',undefined,'traffic-name-line');
  const name=node('strong');
  names.set(u,name);
  applyTrafficNickname(u,name);
  line.append(name);
  cell.append(line);
  row.trafficUser=u;
  row.className='traffic-user-row';
  if(u.number===9||u.number===16)row.classList.add('traffic-service-row');
  if(Number(u.traffic?.totalBytes||0)===0){
   row.dataset.zero='';
   row.hidden=hideZeroTraffic;
  }
  row.tabIndex=0;
  row.setAttribute('aria-label',t('configureUser')+' #'+u.number+' '+(u.nickname||''));
  function openSettings(){detail(u.userId,{user:u,name});}
  row.addEventListener('click',event=>{if(!event.target.closest('button'))openSettings();});
  row.addEventListener('keydown',event=>{
   if(event.target===row&&(event.key==='Enter'||event.key===' ')){
    event.preventDefault();
    openSettings();
   }
  });
  const ac=Boolean(u.connections?.anyconnect),ike=Boolean(u.connections?.ikev2);
  const onlineCell=node('td');
  if(ac||ike){
   const dot=node('span',undefined,'traffic-dot traffic-online');
   dot.setAttribute('aria-hidden','true');
   const protocol=ac&&ike?t('anyconnect')+' + '+t('ikev2'):t(ac?'anyconnect':'ikev2');
   onlineCell.append(dot,protocol);
  }else if(!u.connections||u.connections.anyconnectComplete===false||u.connections.ikev2Complete===false){
   onlineCell.textContent=t('connectionUnknown');
  }else{
   const dot=node('span',undefined,'traffic-dot traffic-offline');
   dot.setAttribute('role','img');
   dot.title=t('notConnected');
   dot.setAttribute('aria-label',dot.title);
   onlineCell.append(dot);
  }
  if(ac&&u.connections?.anyconnectNodes?.length)onlineCell.append(node('small',u.connections.anyconnectNodes.map(n=>t(n)).join(', ')));
  if(ike&&u.connections?.ikev2Nodes?.length)onlineCell.append(node('small',u.connections.ikev2Nodes.map(n=>t(n)).join(', ')));
  const acSessions=Number(u.traffic?.anyconnectSessions||0);
  const ikeSessions=Number(u.traffic?.ikev2Sessions||0);
  const acCell=node('td',trafficGB(Number(u.traffic?.anyconnectBytes||0)));
  const ikeCell=node('td',trafficGB(Number(u.traffic?.ikev2Bytes||0)));
  const totalCell=trafficTotalCell(Number(u.traffic?.totalBytes||0));
  for(const [target,count] of [[acCell,acSessions],[ikeCell,ikeSessions],[totalCell,acSessions+ikeSessions]]){
   target.append(node('small',t('trafficSessions')+': '+count));
  }
  row.append(account,cell,onlineCell,acCell,ikeCell,totalCell);
  rows.append(row);
 }
 const windowText=t('trafficWindow')+': '+date(data.from)+' — '+date(data.observedAt);
 body.replaceChildren(rows);
 range.textContent=windowText;
 if(!names.size)return;
 const reportEpoch=epoch;
 api('traffic-policy').then(data=>{
  if(reportEpoch!==epoch||!allowed)return;
  const policies=new Map(data.users.map(view=>[view.number,view]));
  for(const [user,name] of names){
   if(user.adminFreeVpn===undefined)applyTrafficNickname(user,name,policies.get(user.number));
  }
 }).catch(error=>{
  if(reportEpoch===epoch&&allowed)fail(error);
 });
}
function showRegistry(data){const body=table(['account','vpn','linked','provisioned','source']);for(const u of data.records){const row=node('tr');row.append(node('td','#'+u.number),node('td',u.username||'—'),node('td',u.accountId||t('unlinked'),'admin-id'),node('td',u.provisioned?t('yes'):t('no')),node('td',u.source||'—'));body.append(row);}}
function showAudit(data){const body=table(['when','actor','action','target']);for(const e of data.events){const row=node('tr');row.append(node('td',date(e.createdAt)),node('td',e.actor==='root'?t('root'):e.actor),node('td',e.action==='admin.grant'?t('grant'):e.action==='admin.revoke'?t('revoke'):t(e.action)),node('td',e.target,'admin-id'));body.append(row);}}
function duration(value){if(value==null)return '—';const n=Math.floor(value);return String(Math.floor(n/3600)).padStart(2,'0')+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function bytes(value){if(!Number.isFinite(value)||value<0)return '—';const units=['B','KiB','MiB','GiB','TiB'];let n=value,i=0;while(n>=1024&&i<units.length-1){n/=1024;i++;}return n.toLocaleString(lang,{maximumFractionDigits:i?1:0})+' '+units[i];}
Object.assign(copy.en,{cpuNow:'Now',cpu15m:'Last 15 minutes',cpuCollecting:'Collecting'});
Object.assign(copy.ru,{cpuNow:'Сейчас',cpu15m:'За 15 минут',cpuCollecting:'Сбор'});
Object.assign(copy.lv,{cpuNow:'Tagad',cpu15m:'Pēdējās 15 minūtēs',cpuCollecting:'Apkopo'});
Object.assign(copy.ru,{servers:'Серверы',london:'Лондон',serverName:'Сервер',cpuCurrent:'CPU за 5 с',cpuSteal:'CPU Steal',cpuMean:'CPU за 15 мин',sessionCount:'Сеансы'});
Object.assign(copy.en,{servers:'Servers',london:'London',serverName:'Server',cpuCurrent:'CPU 5 s',cpuSteal:'CPU Steal',cpuMean:'CPU 15 min avg',sessionCount:'Sessions'});
Object.assign(copy.lv,{servers:'Serveri',london:'Londona',serverName:'Serveris',cpuCurrent:'CPU 5 s',cpuSteal:'CPU Steal',cpuMean:'CPU vidēji 15 min',sessionCount:'Sesijas'});
function serverName(node){
 return t(node.toLowerCase()==='spb'?'petersburgNode':node);
}
function showServerSummary(data,target){
 target.append(node('h2',t('servers'),'server-summary-title'));
 const rows=table(['serverName','cpuCurrent','cpuSteal','cpuMean','memoryUsage','diskUsage','resourcesChecked','sessionCount'],target);
 rows.closest('table').classList.add('server-summary');
 function capacity(used,total){
  if(!Number.isFinite(used)||!Number.isFinite(total)||total<=0||used<0||used>total)return node('td','—');
  const cell=node('td'),meter=node('button',undefined,'server-capacity');
  const percent=Math.round(100*used/total)+'%';
  const details=Math.round(used/1e6)+' / '+Math.round(total/1e6)+(lang==='ru'?' МБ':' MB');
  meter.type='button';
  meter.style.setProperty('--used',percent);
  meter.setAttribute('aria-label',percent+', '+details);
  const fill=node('span',percent,'capacity-fill');
  fill.setAttribute('aria-hidden','true');
  meter.append(node('span',percent),fill,node('span',details,'capacity-details'));
  meter.addEventListener('click',()=>meter.focus({preventScroll:true}));
  meter.addEventListener('keydown',event=>{
   if(event.key==='Escape'){meter.blur();meter.classList.add('dismissed');}
  });
  for(const name of ['focus','pointerenter'])meter.addEventListener(name,()=>meter.classList.remove('dismissed'));
  cell.append(meter);
  return cell;
 }
 for(const result of [...data.nodes,data.control||{node:'london'}]){
  const m=result.metrics,row=node('tr'),server=node('td');
  row.dataset.node=result.node;
  server.append(node('strong',serverName(result.node)));
  row.append(server);
  if(m?.status==='ok'){
   row.append(node('td',m.cpuPercent+'%'),
    node('td',Number.isInteger(m.cpuStealPercent)?m.cpuStealPercent+'%':'—'),
    node('td',Number.isInteger(m.cpu15mPercent)?m.cpu15mPercent+'%':t('cpuCollecting')),
    capacity(m.memoryUsedBytes,m.memoryTotalBytes),capacity(m.diskUsedBytes,m.diskTotalBytes),
    node('td',date(m.observedAt)));
  }else{
   const error=node('td',t('resourcesUnavailable'),'admin-node-error');
   error.colSpan=6;
   row.append(error);
  }
  const sessions=node('td');
  if(result.node==='london')sessions.textContent='—';
  else if(result.status!=='ok')sessions.append(node('span',t('nodeError'),'admin-node-error'));
  else{
   sessions.append(node('strong',String(result.sessions.length)),node('small',date(result.observedAt)));
   for(const item of result.protocolStatus||[]){
    if(item.status!=='ok')sessions.append(node('small',t('protocolUnavailable')+': '+item.protocol,'admin-node-error'));
   }
  }
  row.append(sessions);
  rows.append(row);
 }
}
Object.assign(copy.ru,{vpnProbeTitle:'Проверка работы VPN',vpnProbeStart:'Проверить VPN',vpnProbeQueued:'Ожидание запуска',vpnProbeRunning:'Выполняется',vpnProbeFinished:'Проверка завершена',vpnProbeInterrupted:'Проверка прервана',vpnProbeIdle:'Готово к проверке',vpnProbeOk:'Работает',vpnProbeFail:'Ошибка',vpnProbeWaiting:'Ожидание',vpnProbeConnect:'Подключение',vpnProbeDNS:'DNS',vpnProbeApple:'Тест Fallback',vpnProbeNote:'Из Лондона: реальные тестовые соединения на всех четырёх узлах. Передаётся 256 КиБ и 64 КиБ; это не измерение максимальной скорости. Значение проверки Apple и полной передачи данных могут различаться.',vpnProbeStartError:'Не удалось запустить проверку',vpnProbeRefreshError:'Не удалось получить результаты',vpnProbeDTLSUnknown:'DTLS не подтверждён',vpnProbeUnit:'Мбит/с',vpnProbeMs:'мс',vpnProbeError_connect_failed:'Не удалось подключиться',vpnProbeError_connect_timeout:'Тайм-аут подключения',vpnProbeError_dns_failed:'DNS не отвечает',vpnProbeError_download_failed:'Не удалось скачать данные',vpnProbeError_upload_failed:'Не удалось отправить данные',vpnProbeError_tunnel_data_failed:'Трафик через туннель не прошёл',vpnProbeError_tunnel_or_dns_failed:'Туннель или DNS не отвечает',vpnProbeError_ipsec_traffic_unconfirmed:'Передача через IPsec не подтверждена',vpnProbeError_client_config_failed:'Ошибка тестового клиента',vpnProbeError_client_start_failed:'Ошибка запуска тестового клиента',vpnProbeError_internal_error:'Ошибка теста',vpnProbeError_isolation_failed:'Ошибка изоляции теста',vpnProbeError_timeout:'Тайм-аут теста'});
Object.assign(copy.en,{vpnProbeTitle:'VPN connectivity test',vpnProbeStart:'Test VPN',vpnProbeQueued:'Queued',vpnProbeRunning:'Running',vpnProbeFinished:'Test completed',vpnProbeInterrupted:'Test interrupted',vpnProbeIdle:'Ready to test',vpnProbeOk:'Working',vpnProbeFail:'Failed',vpnProbeWaiting:'Pending',vpnProbeConnect:'Connect',vpnProbeDNS:'DNS',vpnProbeApple:'Fallback test',vpnProbeNote:'From London: real VPN connections to all four nodes. Transfers 256 KiB down and 64 KiB up; not a maximum speed test. Apple check and full data transfer can differ.',vpnProbeStartError:'Could not start test',vpnProbeRefreshError:'Could not fetch results',vpnProbeDTLSUnknown:'DTLS not confirmed',vpnProbeUnit:'Mbps',vpnProbeMs:'ms',vpnProbeError_connect_failed:'Connection failed',vpnProbeError_connect_timeout:'Connection timeout',vpnProbeError_dns_failed:'DNS failed',vpnProbeError_download_failed:'Download failed',vpnProbeError_upload_failed:'Upload failed',vpnProbeError_tunnel_data_failed:'Tunnel did not pass traffic',vpnProbeError_tunnel_or_dns_failed:'Tunnel or DNS failed',vpnProbeError_ipsec_traffic_unconfirmed:'IPsec data transfer not confirmed',vpnProbeError_client_config_failed:'Test client configuration failed',vpnProbeError_client_start_failed:'Test client failed to start',vpnProbeError_internal_error:'Test error',vpnProbeError_isolation_failed:'Test isolation failed',vpnProbeError_timeout:'Test timed out'});
Object.assign(copy.lv,{vpnProbeTitle:'VPN darbības pārbaude',vpnProbeStart:'Pārbaudīt VPN',vpnProbeQueued:'Gaida palaišanu',vpnProbeRunning:'Notiek pārbaude',vpnProbeFinished:'Pārbaude pabeigta',vpnProbeInterrupted:'Pārbaude pārtraukta',vpnProbeIdle:'Gatavs pārbaudei',vpnProbeOk:'Darbojas',vpnProbeFail:'Kļūda',vpnProbeWaiting:'Gaida',vpnProbeConnect:'Savienojums',vpnProbeDNS:'DNS',vpnProbeApple:'Rezerves maršruta pārbaude',vpnProbeNote:'No Londonas: īsti VPN savienojumi ar visiem četriem mezgliem. 256 KiB lejupielāde un 64 KiB augšupielāde; netiek mērīts maksimālais ātrums. Apple pārbaudes un datu pārraides rezultāti var atšķirties.',vpnProbeStartError:'Neizdevās sākt pārbaudi',vpnProbeRefreshError:'Neizdevās iegūt rezultātus',vpnProbeDTLSUnknown:'DTLS nav apstiprināts',vpnProbeUnit:'Mbit/s',vpnProbeMs:'ms'});
Object.assign(copy.ru,{vpnProbeNote:'Проверка на штатных профилях TOLF. AnyConnect: Shadowrocket (пароль) и Cisco (сертификат); WireGuard: выданная конфигурация Clash; IKEv2: параметры действующего Android-профиля. Клиенты Linux, а не физический телефон. Проверяется 256 КиБ загрузки и 64 КиБ отправки, не максимальная скорость. Проверка Apple не заменяет проверку передачи данных.',vpnProbeApple:'HTTPS Apple',vpnProbeUnknown:'не подтверждено',vpnProbeError_profile_delivery_failed:'Не удалось получить штатный профиль',vpnProbeError_vpn_route_unconfirmed:'Передача через выбранный VPN не подтверждена',vpnProbeError_dns_not_advertised:'DNS не указан в профиле или ответе сервера',vpnProbeError_proxy_selection_failed:'Не удалось выбрать узел в профиле Clash',vpnProbeProfileMtu:'MTU профиля',vpnProbeTunnelMtu:'MTU туннеля',vpnProbeAppleRouteUnknown:'Маршрут Apple через VPN не подтверждён'});
Object.assign(copy.en,{vpnProbeNote:'Probe using standard TOLF profiles. AnyConnect: Shadowrocket (password) and Cisco (certificate); WireGuard: issued Clash configuration; IKEv2: current Android profile parameters. Linux clients, not a physical phone. Transfers 256 KiB down and 64 KiB up, not a maximum speed test. Apple check does not replace the data-transfer test.',vpnProbeApple:'Apple HTTPS',vpnProbeUnknown:'not confirmed',vpnProbeError_profile_delivery_failed:'Could not obtain issued profile',vpnProbeError_vpn_route_unconfirmed:'Data through selected VPN not confirmed',vpnProbeError_dns_not_advertised:'No DNS in profile or gateway response',vpnProbeError_proxy_selection_failed:'Could not select node in Clash profile',vpnProbeProfileMtu:'Profile MTU',vpnProbeTunnelMtu:'Tunnel MTU',vpnProbeAppleRouteUnknown:'Apple route through VPN not confirmed'});
Object.assign(copy.lv,{vpnProbeNote:'Pārbaude ar standarta TOLF profiliem. AnyConnect: Shadowrocket (parole) un Cisco (sertifikāts); WireGuard: izsniegtā Clash konfigurācija; IKEv2: aktīvā Android profila parametri. Linux klienti, nevis fizisks tālrunis. 256 KiB lejupielāde un 64 KiB augšupielāde; netiek mērīts maksimālais ātrums. Apple pārbaude neaizstāj datu pārraides pārbaudi.',vpnProbeApple:'Apple HTTPS',vpnProbeUnknown:'nav apstiprināts',vpnProbeError_profile_delivery_failed:'Neizdevās iegūt izsniegto profilu',vpnProbeError_vpn_route_unconfirmed:'Datu pārraide caur izvēlēto VPN nav apstiprināta',vpnProbeError_dns_not_advertised:'DNS nav norādīts profilā vai vārtejas atbildē',vpnProbeError_proxy_selection_failed:'Neizdevās izvēlēties Clash mezglu',vpnProbeProfileMtu:'Profila MTU',vpnProbeTunnelMtu:'Tuneļa MTU',vpnProbeAppleRouteUnknown:'Apple maršruts caur VPN nav apstiprināts'});
Object.assign(copy.ru,{vpnProbeObfuscated:'с обфускацией',vpnProbeStandard:'без обфускации',vpnProbeDetails:'Подробности проверки',vpnProbeHint:'Наведите на точку или нажмите её, чтобы увидеть подробности соединения.',vpnProbeTransport:'Транспорт',vpnProbeDown:'Загружено',vpnProbeUp:'Отправлено',vpnProbeElapsed:'Длительность проверки',vpnProbeChecked:'Время проверки',vpnProbeNotRun:'Ещё не проверено'});
Object.assign(copy.en,{vpnProbeObfuscated:'obfuscated',vpnProbeStandard:'standard',vpnProbeDetails:'Connection test details',vpnProbeHint:'Hover over or tap a dot to see connection details.',vpnProbeTransport:'Transport',vpnProbeDown:'Downloaded',vpnProbeUp:'Uploaded',vpnProbeElapsed:'Test duration',vpnProbeChecked:'Test time',vpnProbeNotRun:'Not tested yet'});
Object.assign(copy.lv,{vpnProbeObfuscated:'ar maskēšanu',vpnProbeStandard:'bez maskēšanas',vpnProbeDetails:'Savienojuma pārbaudes informācija',vpnProbeHint:'Novietojiet rādītāju uz punkta vai pieskarieties tam, lai skatītu savienojuma informāciju.',vpnProbeTransport:'Transports',vpnProbeDown:'Lejupielādēts',vpnProbeUp:'Augšupielādēts',vpnProbeElapsed:'Pārbaudes ilgums',vpnProbeChecked:'Pārbaudes laiks',vpnProbeNotRun:'Vēl nav pārbaudīts'});
Object.assign(copy.ru,{vpnProbeSchedule:'Автоматически каждый час. При ошибке повтор через 2 минуты.',vpnProbeRetryWait:'Повторная проверка в',vpnProbeRetrying:'Повторная проверка ошибок',vpnProbeAttempts:'Попытки подключения',vpnProbeAttempt:'Попытка',vpnProbeRecovered:'Первоначальная ошибка не повторилась'});
Object.assign(copy.en,{vpnProbeSchedule:'Automatically every hour. Failed checks repeat after 2 minutes.',vpnProbeRetryWait:'Failed checks will repeat at',vpnProbeRetrying:'Rechecking failed connections',vpnProbeAttempts:'Connection attempts',vpnProbeAttempt:'Attempt',vpnProbeRecovered:'The initial error did not recur'});
Object.assign(copy.lv,{vpnProbeSchedule:'Automātiski katru stundu. Kļūdas gadījumā atkārtoti pēc 2 minūtēm.',vpnProbeRetryWait:'Atkārtota pārbaude',vpnProbeRetrying:'Atkārtota kļūdaino savienojumu pārbaude',vpnProbeAttempts:'Savienojuma mēģinājumi',vpnProbeAttempt:'Mēģinājums',vpnProbeRecovered:'Sākotnējā kļūda neatkārtojās'});
Object.assign(copy.ru,{vpnProbeSource:'Проверять из',london:'Лондон',vpnProbeLocal:'Проверка Москвы с самого московского сервера не подтверждает доступность этого узла извне.',vpnProbeMoscowSchedule:'Автоматически каждый час, через 5 минут после Лондона. При ошибке повтор через 2 минуты.',vpnProbeError_probe_unreachable:'Московский тестовый клиент недоступен',vpnProbeError_probe_timeout:'Тайм-аут московского тестового клиента',vpnProbeError_probe_invalid_response:'Некорректный ответ тестового клиента'});
Object.assign(copy.en,{vpnProbeSource:'Test from',london:'London',vpnProbeLocal:'Testing Moscow from the Moscow server does not confirm external reachability of this node.',vpnProbeMoscowSchedule:'Every hour, 5 minutes after London. Failed checks repeat after 2 minutes.'});
Object.assign(copy.lv,{vpnProbeSource:'Pārbaudīt no',london:'Londona',vpnProbeLocal:'Maskavas pārbaude no paša Maskavas servera neapstiprina mezgla pieejamību no ārpuses.',vpnProbeMoscowSchedule:'Katru stundu, 5 minūtes pēc Londonas. Kļūdas gadījumā atkārtoti pēc 2 minūtēm.'});
let vpnProbeSource='london';
const vpnProbeReports=new Map();
let vpnProbePoll, vpnProbeBusy=false, vpnProbePinned=null;
const vpnProbeColumns=[
 {variant:'shadow',protocol:'AnyConnect',label:'Shadowrocket'},
 {variant:'certificate',protocol:'AnyConnect',label:'Cisco'},
 {variant:'ike',protocol:'IKEv2',label:'IKEv2'},
 {variant:'wg',protocol:'WireGuard',label:'WireGuard',detail:'vpnProbeObfuscated'},
 {variant:'wg_standard',protocol:'WireGuard',label:'WireGuard',detail:'vpnProbeStandard'}
];
function vpnProbeMatrix(data,box){
 const body=table(['serverName',...vpnProbeColumns.map(c=>c.label)],box);
 const matrix=body.closest('table');matrix.classList.add('vpn-probe-matrix');
 matrix.querySelectorAll('thead th').forEach((th,i)=>{
  th.scope='col';
  if(i&&vpnProbeColumns[i-1].detail)th.append(node('span',t(vpnProbeColumns[i-1].detail),'vpn-probe-column-detail'));
 });
 const panel=node('section',undefined,'vpn-probe-details');panel.id='vpn-probe-details';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','vpn-probe-details-title');
 box.append(panel);
 let anchor=null,closeTimer,suppressFocus=false;
 const cells=new Map();
 function position(){
  if(!anchor?.isConnected||panel.hidden)return;
  const rect=anchor.getBoundingClientRect(),width=panel.offsetWidth,height=panel.offsetHeight;
  panel.style.left=Math.max(8,Math.min(innerWidth-width-8,rect.left+rect.width/2-width/2))+'px';
  const top=rect.bottom+8+height>innerHeight-8&&rect.top>height+8?rect.top-height-8:rect.bottom+8;
  panel.style.top=Math.max(8,Math.min(innerHeight-height-8,top))+'px';
 }
 function close(restoreFocus=false){
  clearTimeout(closeTimer);vpnProbePinned=null;
  if(anchor){anchor.setAttribute('aria-expanded','false');
   if(restoreFocus&&anchor.isConnected){suppressFocus=true;anchor.focus({preventScroll:true});suppressFocus=false;}
  }
  panel.hidden=true;anchor=null;
 }
 function later(){
  clearTimeout(closeTimer);
  if(!vpnProbePinned)closeTimer=setTimeout(()=>{if(box.isConnected)close();},160);
 }
 function show(button,pin=false){
  clearTimeout(closeTimer);
  const key=button.dataset.probeKey;
  if(vpnProbePinned&&vpnProbePinned!==key&&!pin)return;
  if(pin)vpnProbePinned=key;
  if(anchor&&anchor!==button)anchor.setAttribute('aria-expanded','false');
  anchor=button;button.setAttribute('aria-expanded','true');
  const {city,column,result}=cells.get(key);
  const heading=node('div',undefined,'vpn-probe-details-heading');
  const title=node('h3',serverName(city)+' · '+column.label+(column.detail?' '+t(column.detail):''));title.id='vpn-probe-details-title';
  const dismiss=node('button','×','vpn-probe-close');dismiss.type='button';dismiss.setAttribute('aria-label',t('close'));
  dismiss.addEventListener('click',()=>close(true));heading.append(title,dismiss);
  const status=node('p',t(result.status==='ok'?'vpnProbeOk':'vpnProbeFail'),result.status==='ok'?'vpn-probe-ok':'admin-node-error');
  panel.replaceChildren(heading,status);
  if(result.error){const key='vpnProbeError_'+result.error;panel.append(node('p',t(key)===key?t('vpnProbeFail')+' ('+result.error+')':t(key),'admin-node-error'));}
  const fields=node('dl');
  function field(key,value){if(value!==undefined&&value!==null)fields.append(node('dt',t(key)),node('dd',value));}
  function ms(value){return Number.isFinite(value)?value.toLocaleString(lang)+' '+t('vpnProbeMs'):undefined;}
  field('protocol',column.protocol);
  field('vpnProbeSource',t(vpnProbeSource));
  if(vpnProbeSource==='moscow'&&city==='moscow')panel.append(node('p',t('vpnProbeLocal'),'admin-muted'));
  field('vpnProbeConnect',ms(result.connectMs));
  if(result.transport)field('vpnProbeTransport',result.transport==='TCP/DTLS not confirmed'?t('vpnProbeDTLSUnknown'):result.transport);
  if(Number.isFinite(result.tunMtu))field('vpnProbeTunnelMtu',result.tunMtu);
  if(Number.isFinite(result.profileMtu))field('vpnProbeProfileMtu',result.profileMtu);
  if(result.connectMs!==undefined||result.dns)field('vpnProbeDNS',t(result.dns===null?'vpnProbeUnknown':result.dns?'vpnProbeOk':'vpnProbeFail'));
  if(result.fallbackHttp!==undefined)field('vpnProbeApple',t(result.fallbackHttp?'vpnProbeOk':'vpnProbeFail'));
  if(Number.isFinite(result.latencyMs))field('HTTP TTFB',ms(result.latencyMs));
  if(Number.isFinite(result.downloadBytes))field('vpnProbeDown',bytes(result.downloadBytes)+(Number.isFinite(result.downloadMbps)?' · '+result.downloadMbps.toLocaleString(lang)+' '+t('vpnProbeUnit'):''));
  if(Number.isFinite(result.uploadBytes))field('vpnProbeUp',bytes(result.uploadBytes)+(Number.isFinite(result.uploadMbps)?' · '+result.uploadMbps.toLocaleString(lang)+' '+t('vpnProbeUnit'):''));
  field('vpnProbeElapsed',ms(result.elapsedMs));
  if(result.finishedAt)field('vpnProbeChecked',date(result.finishedAt));
  panel.append(fields);
  if(result.fallbackViaVpn===false)panel.append(node('p',t('vpnProbeAppleRouteUnknown'),'admin-muted'));
  if(Array.isArray(result.attempts)&&result.attempts.length>1){
   if(result.retryRecovered)panel.append(node('p',t('vpnProbeRecovered'),'vpn-probe-ok'));
   panel.append(node('h4',t('vpnProbeAttempts')));
   const attempts=node('ol',undefined,'vpn-probe-attempts');
   result.attempts.forEach((attempt,index)=>{
    const item=node('li');item.append(node('strong',t('vpnProbeAttempt')+' '+(index+1)+' · '+t(attempt.status==='ok'?'vpnProbeOk':'vpnProbeFail')));
    if(attempt.finishedAt)item.append(node('small',date(attempt.finishedAt)));
    if(attempt.error){const key='vpnProbeError_'+attempt.error;item.append(node('small',t(key)===key?t('vpnProbeFail')+' ('+attempt.error+')':t(key)));}
    attempts.append(item);
   });
   panel.append(attempts);
  }
  panel.hidden=false;position();requestAnimationFrame(position);
 }
 panel.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
 panel.addEventListener('pointerleave',later);
 panel.addEventListener('focusin',()=>clearTimeout(closeTimer));
 box.vpnProbeClose=close;
 box.vpnProbePosition=position;
 box.vpnProbeDispose=()=>clearTimeout(closeTimer);
 for(const city of ['moscow','spb','riga','us']){
  const row=node('tr'),name=node('th',serverName(city));name.scope='row';row.append(name);
  for(const column of vpnProbeColumns){
   const cell=node('td'),parent=(data.results||[]).find(x=>x.node===city&&x.protocol===column.protocol);
   // A missing variant is unknown, never a successful or failed connection.
   const result=Array.isArray(parent?.variants)?parent.variants.find(x=>x.variant===column.variant):parent&&(column.variant==='ike'||parent.variant===column.variant)?parent:null;
   if(!result||!['ok','failed'].includes(result.status)){
    cell.append(node('span',t('vpnProbeNotRun'),'vpn-probe-sr-only'));row.append(cell);continue;
   }
   const key=city+':'+column.variant,button=node('button',undefined,'vpn-probe-dot '+(result.status==='ok'?'is-ok':'is-failed'));
   button.type='button';button.dataset.probeKey=key;
   button.setAttribute('aria-label',serverName(city)+' · '+column.label+(column.detail?' '+t(column.detail):'')+' · '+t(result.status==='ok'?'vpnProbeOk':'vpnProbeFail'));
   button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
   const dot=node('span');dot.setAttribute('aria-hidden','true');button.append(dot);
   cells.set(key,{city,column,result,button});
   button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&matchMedia('(hover: hover)').matches)show(button);});
   button.addEventListener('pointerleave',later);
   button.addEventListener('focus',()=>{if(!suppressFocus)show(button);});
   button.addEventListener('blur',later);
   button.addEventListener('click',()=>{if(vpnProbePinned===key)close();else show(button,true);});
   cell.append(button);row.append(cell);
  }
  body.append(row);
 }
 if(vpnProbePinned){
  const selected=cells.get(vpnProbePinned);
  if(selected)show(selected.button,true);else vpnProbePinned=null;
 }
}
document.addEventListener('pointerdown',event=>{
 if(!event.target.closest?.('.vpn-probe-dot,.vpn-probe-details'))$('vpn-diagnostics')?.vpnProbeClose?.();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('vpn-probe-details')&&!$('vpn-probe-details').hidden){event.preventDefault();$('vpn-diagnostics')?.vpnProbeClose?.(true);}
});
window.addEventListener('resize',()=> $('vpn-diagnostics')?.vpnProbePosition?.());
document.addEventListener('scroll',()=> $('vpn-diagnostics')?.vpnProbePosition?.(),true);
const vpnProbeStates={idle:'vpnProbeIdle',queued:'vpnProbeQueued',running:'vpnProbeRunning',finished:'vpnProbeFinished',interrupted:'vpnProbeInterrupted'};
function vpnProbeActive(){return allowed&&tab==='sessions';}
function showVpnProbe(data,target){
 if(!data)return;
 if(data.bySource){for(const [source,report] of Object.entries(data.bySource))vpnProbeReports.set(source,report);}
 else vpnProbeReports.set(data.source||'london',data);
 data=vpnProbeReports.get(vpnProbeSource)||{state:'idle',results:[],source:vpnProbeSource};
 const source=vpnProbeSource;
 const box=node('section',undefined,'vpn-probe');box.id='vpn-diagnostics';
 const busy=data.state==='queued'||data.state==='running';
 const heading=node('h2',t('vpnProbeTitle'));
 const action=node('button',t('vpnProbeStart'),'secondary');action.type='button';action.disabled=busy||vpnProbeBusy;
 const progress=data.phase==='retry_wait'?t('vpnProbeRetryWait')+' '+date(data.retryAt):data.phase==='retrying'?t('vpnProbeRetrying')+' · '+(data.retryCompleted||0)+' / '+data.retryTotal:t(vpnProbeStates[data.state]||'vpnProbeIdle')+(busy?' · '+(data.results?.length||0)+' / '+(data.total||12):data.finishedAt?' · '+date(data.finishedAt):'');
 const status=node('p',progress,'admin-muted');
 status.setAttribute('role','status');
 const controls=node('div',undefined,'vpn-probe-controls');
 const label=node('label',t('vpnProbeSource'));label.htmlFor='vpn-probe-source';
 const select=node('select');select.id='vpn-probe-source';select.disabled=vpnProbeBusy;
 for(const source of ['london','moscow']){const option=node('option',t(source));option.value=source;select.append(option);}
 select.value=source;
 select.addEventListener('change',async()=>{
  vpnProbeSource=select.value;vpnProbePinned=null;
  refreshVpnProbe(vpnProbeReports.get(vpnProbeSource)||{source:vpnProbeSource,state:'idle',results:[]});
  const selected=vpnProbeSource;
  try{const report=await api('vpn-diagnostics?source='+selected);if(vpnProbeActive())refreshVpnProbe(report);}
  catch(e){if(vpnProbeActive()&&vpnProbeSource===selected)$('vpn-diagnostics').querySelector('[role=status]').textContent=t('vpnProbeRefreshError');}
 });
 controls.append(label,select,action);
 box.append(heading,controls,status,node('p',t(source==='moscow'?'vpnProbeMoscowSchedule':'vpnProbeSchedule'),'admin-muted vpn-probe-schedule'));
 if(source==='moscow')box.append(node('p',t('vpnProbeLocal'),'admin-muted vpn-probe-local'));
 action.addEventListener('click',async()=>{
  if(vpnProbeBusy||!vpnProbeActive())return;
  vpnProbeBusy=true;action.disabled=true;select.disabled=true;
  try{
   const report=await postControl('vpn-diagnostics',{source});
   if(vpnProbeActive()){vpnProbeBusy=false;refreshVpnProbe(report);}
  }catch(e){if(vpnProbeActive()){status.textContent=t('vpnProbeStartError');action.disabled=false;}}
  finally{vpnProbeBusy=false;select.disabled=false;}
 });
 box.append(node('p',t('vpnProbeHint'),'admin-muted vpn-probe-hint'));
 vpnProbeMatrix(data,box);
 box.append(node('p',t('vpnProbeNote'),'admin-muted'));
 target.append(box);
 clearTimeout(vpnProbePoll);
 if(busy)vpnProbePoll=setTimeout(async()=>{
  if(!vpnProbeActive())return;
  try{const next=await api('vpn-diagnostics?source='+source);if(vpnProbeActive())refreshVpnProbe(next);}
  catch(e){if(vpnProbeActive()){const el=$('vpn-diagnostics');if(el)el.querySelector('[role=status]').textContent=t('vpnProbeRefreshError');}}
 },3000);
}
function refreshVpnProbe(report){
 const source=report.source||'london';vpnProbeReports.set(source,report);
 if(source!==vpnProbeSource)return;
 const old=$('vpn-diagnostics');if(!old)return;
 old.vpnProbeDispose?.();
 const f=document.createDocumentFragment();showVpnProbe(report,f);old.replaceWith(f);
}
function showSessions(data){
 const target=document.createDocumentFragment();
 showServerSummary(data,target);
 showVpnProbe(data.vpnDiagnostics,target);
 const clients=node('section',undefined,'session-list');
 let body;
 for(const result of data.nodes){
  if(result.status!=='ok'||!result.sessions.length)continue;
  const city=serverName(result.node);
  if(!body){
   clients.append(node('h2',t('sessions')));
   body=table(['account','protocol','nickname','addresses','sessionState','duration','traffic'],clients);
   body.closest('table').querySelectorAll('th')[1].textContent=t('protocol')+' / '+t('node');
  }
  for(const session of result.sessions){
   const row=node('tr');const match=session.account;
   const account=node('td',match?(match.number==null?match.accountId:'#'+match.number):t('unmatched'));
   if(match?.accountId){
    row.className='session-account-row';
    row.tabIndex=0;
    row.setAttribute('aria-label',t('open')+' '+account.textContent);
    row.addEventListener('click',event=>{
     if(!event.target.closest('button,a,input,select,textarea'))detail(match.accountId);
    });
    row.addEventListener('keydown',event=>{
     if(event.target===row&&(event.key==='Enter'||event.key===' ')){
      event.preventDefault();
      detail(match.accountId);
     }
    });
   }
   const stateCell=node('td');
   if(session.state==='ESTABLISHED'){
    const dot=node('span',undefined,'session-established');
    dot.title=t('ESTABLISHED');
    dot.setAttribute('role','img');
    dot.setAttribute('aria-label',dot.title);
    stateCell.append(dot);
   }else stateCell.textContent=t(session.state||'unknown');
   if((session.protocol||'IKEv2')==='IKEv2'&&testControl&&match?.number===26&&match.accountId==='0888048c-ac6e-44d2-8aed-9857aa31e9ed'&&session.identity==='user_0888048cac6e44d28aed9857aa31e9ed'&&session.state==='ESTABLISHED'){
    const button=node('button',t('disconnectTest'),'admin-disconnect');button.type='button';button.addEventListener('click',()=>disconnectTest(result.node,session.id,button));account.append(button);
   }
   const peer=node('td',match?.nickname||session.identity||'—');peer.append(node('small','#'+session.id));
   const addresses=node('td',session.remoteHost||'—');addresses.append(node('small',session.virtualAddresses.join(', ')));
   const traffic=node('td',t('received')+': '+bytes(session.bytesIn));traffic.append(node('small',t('sent')+': '+bytes(session.bytesOut)));
   const protocol=node('td',session.protocol||'IKEv2');
   protocol.append(node('small',city));
   row.append(account,protocol,peer,addresses,stateCell,node('td',duration(session.establishedSeconds)),traffic);body.append(row);
  }
 }
 if(body)target.append(clients,node('p',t('trafficNote'),'admin-muted'));
 const results=$('results');
 const scrolls=Array.from(results.querySelectorAll('.admin-table-wrap'),el=>el.scrollLeft);
 results.replaceChildren(target);
 results.querySelectorAll('.admin-table-wrap').forEach((el,i)=>el.scrollLeft=scrolls[i]||0);
}
let sessionRefreshTimer;
function stopSessionRefresh(){
 clearInterval(sessionRefreshTimer);
 clearTimeout(vpnProbePoll);
}
function startSessionRefresh(own){
 let pending=false;
 const active=()=>own===epoch&&allowed&&tab==='sessions'&&!document.hidden;
 sessionRefreshTimer=setInterval(async()=>{
  if(pending||!active())return;
  pending=true;
  try{
   const data=await api('sessions');
   if(!active())return;
   const list=document.querySelector('.session-list');
   if(list&&(list.contains(document.activeElement)||list.querySelector('button:disabled'))){
    const summary=document.createDocumentFragment();
    showServerSummary(data,summary);
    const current=document.querySelector('table.server-summary');
    if(current)current.replaceChildren(...summary.querySelector('table.server-summary').childNodes);
   }else showSessions(data);
   if($('detail').hidden)$('status').textContent='';
  }catch(error){
   if(active())fail(error);
  }finally{pending=false;}
 },30000);
}
Object.assign(copy.ru,{
 tgTitle:'Источники запусков TOLF VPN Bot',tgSince:'Учёт с',tgSource:'Источник',tgStarts:'Запуски',tgRegs:'Регистрации',tgPaid:'Оплатили',tgTotal:'Всего',
 tg_site:'Сайт TOLF',tg_ads:'Telegram Ads',tg_ref:'Рекомендации',tg_channel:'Тематические каналы',tg_direct:'Без метки',
 tgCopy:'Скопировать ссылку',tgCopied:'Скопировано',
 tgNote:'Каждый пользователь учитывается один раз по первому запуску за время наблюдения. Регистрации и оплаты относятся только к новым личным кабинетам, созданным через бота. Повторные покупки считаются один раз. Возвраты исключены.',
 tgLinks:'Для каждого размещения используйте ссылку с меткой нужного источника. Запуски по обычной ссылке и с неизвестной меткой попадают в строку «Без метки».'
});
Object.assign(copy.en,{
 tgTitle:'TOLF VPN Bot acquisition sources',tgSince:'Tracking since',tgSource:'Source',tgStarts:'Starts',tgRegs:'Registrations',tgPaid:'Paying users',tgTotal:'Total',
 tg_site:'TOLF website',tg_ads:'Telegram Ads',tg_ref:'Referrals',tg_channel:'Thematic channels',tg_direct:'Untagged',
 tgCopy:'Copy link',tgCopied:'Copied',
 tgNote:'Each user counts once under their first recorded start. Registrations and paying users include only new accounts created in the bot. Repeat purchases count once. Refunds are excluded.',
 tgLinks:'Use the tagged link for each source. Starts with missing or unknown tags appear under Untagged.'
});
Object.assign(copy.lv,{
 tgTitle:'TOLF VPN Bot lietotāju piesaistes avoti',tgSince:'Uzskaite no',tgSource:'Avots',tgStarts:'Palaišanas',tgRegs:'Reģistrācijas',tgPaid:'Maksātāji',tgTotal:'Kopā',
 tg_site:'TOLF vietne',tg_ads:'Telegram Ads',tg_ref:'Ieteikumi',tg_channel:'Tematiskie kanāli',tg_direct:'Bez atzīmes',
 tgCopy:'Kopēt saiti',tgCopied:'Nokopēts',
 tgNote:'Katru lietotāju uzskaita vienreiz pēc pirmās reģistrētās palaišanas. Reģistrācijas un maksātājus skaita tikai jaunajiem botā izveidotajiem kontiem. Atkārtotus pirkumus skaita vienreiz. Atmaksātos pirkumus neieskaita.',
 tgLinks:'Katram avotam izmantojiet atbilstošo saiti. Palaišanas bez atzīmes vai ar nezināmu atzīmi tiek rādītas rindā “Bez atzīmes”.'
});
function showTelegramStats(data){
 const target=$('results');
 target.append(node('h2',t('tgTitle'),'server-summary-title'),node('p',t('tgSince')+' '+date(data.since*1000),'admin-muted'));
 const body=table(['tgSource','tgStarts','tgRegs','tgPaid']);
 body.closest('table').classList.add('tg-stats');
 const keys=['starts','registrations','payers'];
 const totals=[0,0,0];
 for(const item of data.rows){
  const row=node('tr'),cell=node('td'),source=node('div',undefined,'tg-source');
  const label=t('tg_'+item.source);
  source.append(node('span',label));
  if(item.source!=='direct'){
   const url='https://t.me/tolfVPNbot?start='+encodeURIComponent(item.source);
   const button=node('button',t('tgCopy'));
   button.type='button';
   button.title=url;
   button.setAttribute('aria-label',t('tgCopy')+' · '+label);
   button.onclick=async()=>{
    try{
     await navigator.clipboard.writeText(url);
     button.textContent=t('tgCopied');
     setTimeout(()=>button.textContent=t('tgCopy'),1800);
    }catch{
     const input=node('input');
     input.readOnly=true;
     input.value=url;
     input.setAttribute('aria-label',label);
     button.replaceWith(input);
     input.select();
    }
   };
   source.append(button);
  }
  cell.append(source);
  row.append(cell);
  keys.forEach((key,i)=>{
   totals[i]+=item[key];
   row.append(node('td',item[key].toLocaleString(lang)));
  });
  body.append(row);
 }
 const total=node('tr');
 total.append(node('td',t('tgTotal')),...totals.map(n=>node('td',n.toLocaleString(lang))));
 body.append(total);
 if(data.referrals){
  const {registered,paid,gb}=data.referrals;
  const labels={
   ru:['Личные приглашения','Начислено','ГБ','Общая ссылка «Рекомендации» учитывает источник. Бонус 5 ГБ даёт личная ссылка из кабинета или команды /invite.'],
   en:['Personal invitations','Awarded','GB','The general referral link tracks the source. Personal links from My Account or /invite earn a 5 GB reward.'],
   lv:['Personīgie ielūgumi','Piešķirts','GB','Kopīgā ieteikumu saite uzskaita avotu. 5 GB bonusu piešķir par personīgo saiti no konta vai komandas /invite.']
  }[lang];
  target.append(node('h3',labels[0]),node('p',[t('tgRegs')+' '+registered,t('tgPaid')+' '+paid,labels[1]+' '+gb+' '+labels[2]].join(' · ')),node('p',labels[3],'admin-muted'));
 }
 target.append(node('p',t('tgNote'),'admin-muted'),node('p',t('tgLinks'),'admin-muted'));
}
async function load(){if(!allowed)return;stopSessionRefresh();const own=++epoch;
 if(tab==='sessions')startSessionRefresh(own);
 detailEpoch++;$('detail').hidden=true;$('detailContent').replaceChildren();clearResults();$('status').textContent=t('loading');$('pagination').hidden=true;$('inventoryNote').hidden=tab==='traffic'||tab==='sessions'||tab==='telegram-stats'||tab==='payments';$('inventoryNote').textContent=$('inventoryNote').hidden?'':t(tab==='limits'?'limitsNote':'inventoryNote');document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===tab)));
 try{const query=new URLSearchParams({offset:String(offset),limit:'50'});const path=tab==='payments'?'payments?'+new URLSearchParams({period:paymentPeriod,offset:String(offset),limit:'50'}):tab==='limits'?'traffic-policy':tab==='traffic'?'vpn-status?period='+encodeURIComponent(trafficPeriod):tab+(['audit','sessions','telegram-stats'].includes(tab)?'':'?'+query);const data=await api(path);if(own!==epoch||!allowed)return;$('status').textContent='';if(tab==='payments'){showPayments(data);return;}if(tab==='telegram-stats'){showTelegramStats(data);return;}if(tab==='sessions'){showSessions(data);return;}if(tab==='traffic'){showTraffic(data);return;}if(tab==='limits'){showPolicies(data);return;}total=tab==='audit'?data.events.length:data.total;if(!total){$('results').append(node('p',t('empty')));return;}if(tab==='registry')showRegistry(data);else showAudit(data);$('pageLabel').textContent=tab==='audit'?t('total')+': '+total:(offset+1)+'–'+Math.min(offset+50,total)+' '+t('of')+' '+total;$('pagination').hidden=false;$('previous').hidden=tab==='audit';$('next').hidden=tab==='audit';$('previous').disabled=offset===0;$('next').disabled=offset+50>=total;
 }catch(e){if(own===epoch)fail(e);}}

function accountActions(u,content,own){
 if(u.trialRegistration&&!u.trialRegistration.exhausted)content.prepend(node('p',t(u.trialRegistration.hasPaidTraffic?'trialPaid':'trialAccount')+' · '+date(u.trialRegistration.registeredAt),'admin-trial-badge'));
 if(!u.deletion)return;
 if(!u.deletion.allowed){content.append(node('p',t('deleteProtected'),'admin-muted'));return;}
 const box=node('section',undefined,'admin-delete-box'),message=node('span');message.setAttribute('role','status');
 const label=node('label',t('deleteNumber')+' #'+u.number),input=node('input');input.type='text';input.inputMode='numeric';input.autocomplete='off';input.setAttribute('aria-label',t('deleteNumber'));label.append(input);
 const button=node('button',t('deleteConfirm')+' #'+u.number,'admin-delete-button');button.type='button';button.disabled=true;
 const clock=node('span');clock.setAttribute('role','timer');clock.style.fontVariantNumeric='tabular-nums';
 clock.style.fontWeight='600';clock.style.marginInlineStart='0.7em';
 const progress=node('p');progress.append(message,clock);
 box.append(node('h3',t('deleteAccount')),node('p',t('deleteWarning')),label,button,progress);content.append(box);
 const requestId=crypto.randomUUID();let sent=false,busy=false,started=null,ticker,poll,misses=0;
 const current=()=>own===detailEpoch&&allowed;
 const enable=()=>{button.disabled=busy||input.value.trim()!==String(u.number);input.disabled=busy||sent;};
 input.addEventListener('input',enable);
 function stop(){
  clearInterval(ticker);clearTimeout(poll);started=null;clock.textContent='';
 }
 function tick(){
  if(!current()){stop();return;}
  const elapsed=Math.max(0,Math.floor((Date.now()-started)/1000));
  clock.textContent=[Math.floor(elapsed/60),elapsed%60].map(n=>String(n).padStart(2,'0')).join(':');
 }
 function checkLater(){
  button.textContent=t('deleteCheck');
  poll=setTimeout(()=>run(true),3000);
 }
 async function run(automatic=false){
  if(!current()||busy||input.value.trim()!==String(u.number)||automatic&&!sent)return;
  clearTimeout(poll);
  busy=true;
  if(started===null){
   started=Date.now();misses=0;tick();ticker=setInterval(tick,1000);
  }
  enable();
  const checking=sent;
  if(!automatic)message.textContent=t('deleteWorking');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
  try{
   let result;
   if(sent)result=await api('account-deletions/'+requestId);
   else{
    sent=true;
    const response=await fetch('https://api.tolf.is/admin/users/'+encodeURIComponent(u.id)+'/delete',{method:'POST',credentials:'include',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId,confirm:'DELETE',number:u.number})});
    if(!response.ok){const error=new Error();error.status=response.status;throw error;}
    result=await response.json();
   }
   if(!current())return;
   if(result.deleted){
    tick();const duration=clock.textContent;stop();
    if(total===offset+1&&offset)offset=Math.max(0,offset-50);
    const refresh=load(),refreshEpoch=epoch;await refresh;
    if(allowed&&epoch===refreshEpoch)$('status').textContent=t(result.vpnRevocationPending?'deletePending':'deleteDone')+' · '+duration;
   }else if(result.status==='failed'){
    stop();sent=false;message.textContent=t('deleteFailed');button.textContent=t('deleteRetry');
   }else{
    misses=0;message.textContent=t('deleteWorking');checkLater();
   }
  }catch(e){
   if(!current())return;
   if(e.status===401||e.status===403){stop();fail(e);return;}
   if(e.status===400||e.status===409){stop();sent=false;message.textContent=t('deleteBlocked');button.textContent=t('deleteConfirm');}
   else if(e.status===502&&!checking){stop();sent=false;message.textContent=t('deleteFailed');button.textContent=t('deleteRetry');}
   else if(e.status===404){stop();sent=false;message.textContent=t('deleteUnknown');button.textContent=t('deleteRetry');}
   else{
    message.textContent=t('deleteUnknown');button.textContent=t('deleteCheck');
    if(++misses<4)checkLater();else stop();
   }
  }finally{clearTimeout(timer);busy=false;if(current())enable();else stop();}
 }
 button.addEventListener('click',()=>run());
}

async function detail(id,selection=null){
 const own=++detailEpoch,content=$('detailContent'),panel=$('detail');
 const identity=$('identityFields');
 $('closeDetail').onclick=closeDetail;
 $('closeDetail').disabled=false;
 identity.replaceChildren();
 $('accountIdentity').classList.toggle('admin-policy-section',Boolean(selection));
 content.replaceChildren();
 panel.hidden=!selection;
 if(selection){
  $('detailTitle').textContent=trafficSettingsTitle(selection.user);
  const user=selection.user;
  identity.append(identityField('serviceUsername',user.username||'—'),
                  identityField('accountId',id||'—'));
  trafficSettings(selection,content,own);
  panel.scrollIntoView({block:'start'});
  if(!id)return;
 }
 try{
  const u=await api('users/'+encodeURIComponent(id));
  if(own!==detailEpoch||!allowed)return;
  if(!selection)$('detailTitle').textContent=t('account')+' '+(u.number==null?u.id:'#'+u.number);
  if(selection&&u.siteLogin)identity.lastElementChild.before(identityField('siteLogin',u.siteLogin));
  if(!selection)identity.append(identityField('accountId',u.id));
  identity.append(identityField('names',u.passkeyNames.filter(Boolean).join(', ')||t('none')));
  const access=(u.access||[]).map(a=>a.username+' ('+t(a.server)+')');
  identity.append(identityField('created',u.createdAt?date(u.createdAt):'—'),
                  identityField('keys',String(u.passkeys??u.passkeyNames.length)),
                  identityField('devices',String(u.windowsDevices??u.devices.length)),
                  identityField('administrator',t(u.isAdmin?'flagYes':'flagNo')),
                  identityField('protected',t(u.protected?'flagYes':'flagNo')));
  const registration=u.registration;
  const ip=registration?.ip||t(registration?.ipState==='telegram'?'registrationTelegramIp':registration?.ipState==='unavailable'?'registrationIpUnavailable':'registrationNotSaved');
  identity.append(identityField('registrationIp',ip));
  if(registration?.method)identity.append(identityField('registrationMethod',t(({password:'registrationPassword',passkey:'registrationPasskey',telegram:'registrationTelegram'})[registration.method]||'registrationNotSaved')));
  if(access.length)identity.append(identityField('vpn',access.join(', ')));
  renderAccountDetails(u,content,own);
  panel.hidden=false;
  if(!selection)panel.scrollIntoView({block:'nearest'});
 }catch(e){if(own===detailEpoch)fail(e);}
}
function renderAccountDetails(u,content,own){
 content.append(node('h3',t('devices')));if(!u.devices.length)content.append(node('p',t('none')));for(const d of u.devices){const box=node('div',undefined,'admin-device');box.append(node('strong',d.name),node('p',t(d.server)+' · '+(d.username||'—')),node('p',t('deviceState')+': '+t(d.state),'admin-muted'));content.append(box);}accountActions(u,content,own);if(testAccess&&u.id==='0888048c-ac6e-44d2-8aed-9857aa31e9ed')accessPanel(content);
}
async function start(){const own=++epoch;try{const me=await api('me');if(own!==epoch)return;if(!me.isAdmin){gate(t('denied')+(me.number==null?'':' '+t('accountNumber')+': '+me.number+'.'));return;}allowed=true;testAccess=me.features?.testAccess===true;testControl=me.features?.testDisconnect===true;const hasSessions=me.features?.sessions===true;$('sessionsTab').hidden=!hasSessions;if(tab==='sessions'&&!hasSessions)tab='traffic';$('gate').hidden=true;$('workspace').hidden=false;await load();}catch(e){if(own!==epoch)return;gate(e.status===401?t('auth'):e.status===404||e.status===503?t('unavailable'):t('error'));}}
document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>{lang=el.dataset.lang;try{localStorage.setItem('tolfLanguage',lang);}catch{}language();clearData();start();}));
document.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>{tab=el.dataset.tab;offset=0;load();}));
$('previous').addEventListener('click',()=>{offset=Math.max(0,offset-50);load();});$('next').addEventListener('click',()=>{offset+=50;load();});$('closeDetail').onclick=closeDetail;
// Revalidate the session after returning from another tab, including sign-out elsewhere.
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenSince=Date.now();clearData();}else if(hiddenSince){hiddenSince=0;start();}});
window.addEventListener('pageshow',e=>{if(e.persisted){clearData();start();}});
language();$('gateMessage').textContent=t('loading');start();
})();



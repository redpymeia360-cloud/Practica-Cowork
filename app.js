const STORAGE_KEY = 'redcowork-smart-ia-demo-v1';
const statusLabels = {new:'Nuevo',contacted:'Contactado',qualified:'Calificado',won:'Cerrado',confirmed:'Confirmada',pending:'Pendiente',cancelled:'Cancelada',inside:'Dentro',outside:'Finalizada',expected:'Esperada'};
const viewMeta = {dashboard:['Resumen operativo','Dashboard'],leads:['Gestión comercial','CRM de oportunidades'],reservations:['Agenda de espacios','Reservas'],visitors:['Control de acceso','Visitas'],events:['Comunidad RedCowork','Eventos y capacitaciones'],assistant:['Atención automatizada','Asistente IA demo'],settings:['Administración local','Datos del demo']};
const seed = {
  leads:[
    {id:'l1',name:'Daniela Soto',company:'DS Marketing',email:'daniela@demo.cl',phone:'+56 9 6111 2233',interest:'Oficina privada',status:'qualified',source:'Web',notes:'Solicita oficina para equipo de 4 personas.',createdAt:'2026-06-10T10:30:00'},
    {id:'l2',name:'Felipe Araya',company:'Nexo Legal',email:'felipe@demo.cl',phone:'+56 9 7233 8944',interest:'Sala de reuniones',status:'contacted',source:'WhatsApp',notes:'Reunión semanal durante tres meses.',createdAt:'2026-06-11T13:10:00'},
    {id:'l3',name:'Camila Rojas',company:'Impulsa Pyme',email:'camila@demo.cl',phone:'+56 9 7123 4567',interest:'Evento o capacitación',status:'new',source:'Evento',notes:'Interesada en taller de IA.',createdAt:'2026-06-12T09:15:00'},
    {id:'l4',name:'Matías Leiva',company:'ML Studio',email:'matias@demo.cl',phone:'+56 9 8455 1122',interest:'Escritorio flexible',status:'won',source:'Referido',notes:'Membresía aprobada.',createdAt:'2026-06-08T17:40:00'}
  ],
  reservations:[
    {id:'r1',client:'DS Marketing',space:'Oficina 4 personas',date:'2026-06-15',start:'09:00',end:'13:00',status:'confirmed',notes:'Visita técnica previa.'},
    {id:'r2',client:'Nexo Legal',space:'Sala Andes',date:'2026-06-13',start:'11:00',end:'12:30',status:'confirmed',notes:'Reunión de equipo.'},
    {id:'r3',client:'Impulsa Pyme',space:'Sala Pacífico',date:'2026-06-18',start:'18:00',end:'20:00',status:'pending',notes:'Taller para emprendedores.'}
  ],
  visitors:[
    {id:'v1',name:'Andrea Morales',company:'AM Consultores',host:'Administración',reason:'Conocer planes',status:'inside',time:'10:15'},
    {id:'v2',name:'Rodrigo Pérez',company:'TechFix',host:'Operaciones',reason:'Mantención de red',status:'outside',time:'08:30'},
    {id:'v3',name:'Paula Díaz',company:'Independiente',host:'Comunidad',reason:'Evento de networking',status:'expected',time:'18:00'}
  ],
  events:[
    {id:'e1',title:'IA práctica para emprendedores',type:'Taller',date:'2026-06-20',time:'18:30',capacity:30,registered:18,description:'Herramientas de IA para ventas, productividad y atención.'},
    {id:'e2',title:'Networking RedCowork',type:'Networking',date:'2026-06-27',time:'19:00',capacity:45,registered:31,description:'Conexiones entre pymes, profesionales y potenciales socios.'},
    {id:'e3',title:'Ciberseguridad para pequeñas empresas',type:'Charla',date:'2026-07-04',time:'10:30',capacity:35,registered:12,description:'Buenas prácticas, phishing y protección de información.'}
  ],
  activities:[
    {icon:'◇',title:'Nuevo prospecto',detail:'Camila Rojas · Evento o capacitación',time:'Hoy 09:15'},
    {icon:'⌁',title:'Check-in registrado',detail:'Andrea Morales · Administración',time:'Hoy 10:15'},
    {icon:'▦',title:'Reserva confirmada',detail:'Nexo Legal · Sala Andes',time:'Ayer 13:10'},
    {icon:'✦',title:'Evento actualizado',detail:'IA práctica para emprendedores',time:'10 jun'}
  ],
  chats:[{sender:'bot',text:'Hola. Soy el asistente demo de RedCowork. Puedo ayudarte con planes, reservas, visitas y eventos.'}]
};
let db = loadData();
let currentReservationFilter = 'all';

function loadData(){
  try { const stored = localStorage.getItem(STORAGE_KEY); return stored ? JSON.parse(stored) : structuredClone(seed); }
  catch { return structuredClone(seed); }
}
function saveData(message='Cambios guardados'){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(db));
  renderAll(); showToast(message);
}
function uid(prefix){ return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`; }
function esc(value=''){ return String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function formatDate(value){ if(!value) return ''; return new Intl.DateTimeFormat('es-CL',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(`${value}T12:00:00`)); }
function showToast(text){ const el=document.getElementById('toast'); el.textContent=text; el.classList.add('show'); clearTimeout(showToast.t); showToast.t=setTimeout(()=>el.classList.remove('show'),2400); }
function statusBadge(status){ return `<span class="status-badge status-${status}">${statusLabels[status]||esc(status)}</span>`; }
function empty(text){ return `<div class="empty-state">${esc(text)}</div>`; }

function switchView(view){
  document.querySelectorAll('.app-view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(v=>v.classList.toggle('active',v.dataset.view===view));
  document.getElementById(`view-${view}`).classList.add('active');
  document.getElementById('viewEyebrow').textContent=viewMeta[view][0];
  document.getElementById('viewTitle').textContent=viewMeta[view][1];
  document.getElementById('sidebar').classList.remove('open');
}

document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>switchView(btn.dataset.view)));
document.querySelector('.mobile-sidebar').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));

document.querySelectorAll('[data-open-modal]').forEach(btn=>btn.addEventListener('click',()=>openModal(btn.dataset.openModal)));
function openModal(id){
  const modal=document.getElementById(id);
  if(id==='leadModal'){document.getElementById('leadForm').reset();document.getElementById('leadId').value='';document.getElementById('leadModalTitle').textContent='Nuevo prospecto';}
  if(id==='reservationModal'){document.getElementById('reservationForm').reset();document.getElementById('reservationId').value='';document.getElementById('reservationModalTitle').textContent='Nueva reserva';document.getElementById('reservationDate').value=new Date().toISOString().slice(0,10);}
  if(id==='visitorModal'){document.getElementById('visitorForm').reset();document.getElementById('visitorId').value='';document.getElementById('visitorModalTitle').textContent='Registrar visita';document.getElementById('visitorTime').value=new Date().toTimeString().slice(0,5);}
  if(id==='eventModal'){document.getElementById('eventForm').reset();document.getElementById('eventId').value='';document.getElementById('eventModalTitle').textContent='Crear evento';document.getElementById('eventDate').value=new Date().toISOString().slice(0,10);document.getElementById('eventRegistered').value=0;}
  modal.showModal();
}

document.getElementById('leadForm').addEventListener('submit',e=>{
  if(e.submitter?.value==='cancel')return;
  e.preventDefault();
  const data={id:document.getElementById('leadId').value||uid('l'),name:document.getElementById('leadName').value.trim(),company:document.getElementById('leadCompany').value.trim(),email:document.getElementById('leadEmail').value.trim(),phone:document.getElementById('leadPhone').value.trim(),interest:document.getElementById('leadInterest').value,status:document.getElementById('leadStatus').value,source:document.getElementById('leadSource').value,notes:document.getElementById('leadNotes').value.trim(),createdAt:new Date().toISOString()};
  upsert('leads',data); document.getElementById('leadModal').close(); saveData('Prospecto guardado');
});

document.getElementById('reservationForm').addEventListener('submit',e=>{
  if(e.submitter?.value==='cancel')return;
  e.preventDefault();
  const data={id:document.getElementById('reservationId').value||uid('r'),client:document.getElementById('reservationClient').value.trim(),space:document.getElementById('reservationSpace').value,date:document.getElementById('reservationDate').value,start:document.getElementById('reservationStart').value,end:document.getElementById('reservationEnd').value,status:document.getElementById('reservationStatus').value,notes:document.getElementById('reservationNotes').value.trim()};
  upsert('reservations',data); document.getElementById('reservationModal').close(); saveData('Reserva guardada');
});

document.getElementById('visitorForm').addEventListener('submit',e=>{
  if(e.submitter?.value==='cancel')return;
  e.preventDefault();
  const data={id:document.getElementById('visitorId').value||uid('v'),name:document.getElementById('visitorName').value.trim(),company:document.getElementById('visitorCompany').value.trim(),host:document.getElementById('visitorHost').value.trim(),reason:document.getElementById('visitorReason').value.trim(),status:document.getElementById('visitorStatus').value,time:document.getElementById('visitorTime').value};
  upsert('visitors',data); document.getElementById('visitorModal').close(); saveData('Visita guardada');
});

document.getElementById('eventForm').addEventListener('submit',e=>{
  if(e.submitter?.value==='cancel')return;
  e.preventDefault();
  const data={id:document.getElementById('eventId').value||uid('e'),title:document.getElementById('eventTitle').value.trim(),type:document.getElementById('eventType').value,date:document.getElementById('eventDate').value,time:document.getElementById('eventTime').value,capacity:Number(document.getElementById('eventCapacity').value),registered:Number(document.getElementById('eventRegistered').value),description:document.getElementById('eventDescription').value.trim()};
  upsert('events',data); document.getElementById('eventModal').close(); saveData('Evento guardado');
});
function upsert(collection,data){ const i=db[collection].findIndex(x=>x.id===data.id); if(i>=0)db[collection][i]=data;else db[collection].unshift(data); }

function renderDashboard(){
  document.getElementById('metricLeads').textContent=db.leads.length;
  document.getElementById('metricLeadsDetail').textContent=`${db.leads.filter(l=>l.status==='new').length} nuevos`;
  document.getElementById('metricReservations').textContent=db.reservations.filter(r=>r.status!=='cancelled').length;
  document.getElementById('metricVisitors').textContent=db.visitors.filter(v=>v.status==='inside').length;
  document.getElementById('metricEvents').textContent=db.events.length;
  document.getElementById('recentActivity').innerHTML=db.activities.length?db.activities.map(a=>`<div class="activity-item"><span class="activity-icon">${esc(a.icon)}</span><div><strong>${esc(a.title)}</strong><span>${esc(a.detail)}</span></div><time>${esc(a.time)}</time></div>`).join(''):empty('Sin actividad reciente');
  const funnel=['new','contacted','qualified','won'].map(s=>({s,count:db.leads.filter(l=>l.status===s).length})); const max=Math.max(1,...funnel.map(x=>x.count));
  document.getElementById('funnelChart').innerHTML=funnel.map(x=>`<div class="bar-row"><span>${statusLabels[x.s]}</span><div class="bar-track"><div class="bar-fill" style="width:${(x.count/max)*100}%"></div></div><strong>${x.count}</strong></div>`).join('');
  const upcoming=[...db.reservations].filter(r=>r.status!=='cancelled').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  document.getElementById('upcomingReservations').innerHTML=upcoming.length?upcoming.map(r=>`<div class="compact-item"><strong>${esc(r.space)}</strong><span>${esc(r.client)} · ${formatDate(r.date)} · ${esc(r.start)}</span></div>`).join(''):empty('No hay reservas activas');
}
function renderLeads(filter=''){
  const term=filter.toLowerCase(); const rows=db.leads.filter(l=>[l.name,l.company,l.interest].some(v=>v.toLowerCase().includes(term)));
  document.getElementById('leadsTable').innerHTML=rows.length?rows.map(l=>`<tr><td><strong>${esc(l.name)}</strong><small>${esc(l.email)} · ${esc(l.phone)}</small></td><td>${esc(l.company)}</td><td>${esc(l.interest)}</td><td>${statusBadge(l.status)}</td><td>${esc(l.source)}</td><td><div class="table-actions"><button class="action-btn" onclick="editLead('${l.id}')">Editar</button><button class="action-btn danger" onclick="removeItem('leads','${l.id}')">Eliminar</button></div></td></tr>`).join(''):`<tr><td colspan="6">${empty('No se encontraron prospectos')}</td></tr>`;
}
function renderReservations(){
  const rows=db.reservations.filter(r=>currentReservationFilter==='all'||r.status===currentReservationFilter);
  document.getElementById('reservationCards').innerHTML=rows.length?rows.map(r=>`<article class="record-card"><div>${statusBadge(r.status)}<h3>${esc(r.space)}</h3><p>${esc(r.client)}</p></div><div class="record-meta"><span><strong>Fecha</strong><br>${formatDate(r.date)}</span><span><strong>Horario</strong><br>${esc(r.start)}–${esc(r.end)}</span></div><p>${esc(r.notes||'Sin notas')}</p><div class="card-actions"><button class="action-btn" onclick="editReservation('${r.id}')">Editar</button><button class="action-btn danger" onclick="removeItem('reservations','${r.id}')">Eliminar</button></div></article>`).join(''):empty('No hay reservas para este filtro');
}
function renderVisitors(){
  document.getElementById('insideCount').textContent=db.visitors.filter(v=>v.status==='inside').length;
  document.getElementById('visitorsTable').innerHTML=db.visitors.length?db.visitors.map(v=>`<tr><td><strong>${esc(v.name)}</strong><small>Ingreso ${esc(v.time)}</small></td><td>${esc(v.company)}</td><td>${esc(v.host)}</td><td>${esc(v.reason)}</td><td>${statusBadge(v.status)}</td><td><div class="table-actions"><button class="action-btn" onclick="toggleVisitor('${v.id}')">${v.status==='inside'?'Check-out':'Check-in'}</button><button class="action-btn" onclick="showPass('${v.id}')">Pase</button><button class="action-btn" onclick="editVisitor('${v.id}')">Editar</button><button class="action-btn danger" onclick="removeItem('visitors','${v.id}')">Eliminar</button></div></td></tr>`).join(''):`<tr><td colspan="6">${empty('No hay visitas registradas')}</td></tr>`;
}
function renderEvents(){
  document.getElementById('eventCards').innerHTML=db.events.length?db.events.map(e=>{const pct=Math.min(100,Math.round(e.registered/e.capacity*100));return `<article class="record-card"><div><span class="status-badge status-confirmed">${esc(e.type)}</span><h3>${esc(e.title)}</h3><p>${esc(e.description)}</p></div><div class="record-meta"><span><strong>Fecha</strong><br>${formatDate(e.date)} · ${esc(e.time)}</span><span><strong>Inscritos</strong><br>${e.registered}/${e.capacity} (${pct}%)</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><div class="card-actions"><button class="action-btn" onclick="registerEvent('${e.id}')">+ Inscrito</button><button class="action-btn" onclick="editEvent('${e.id}')">Editar</button><button class="action-btn danger" onclick="removeItem('events','${e.id}')">Eliminar</button></div></article>`}).join(''):empty('No hay eventos publicados');
}
function renderChat(){ document.getElementById('chatMessages').innerHTML=db.chats.map(c=>`<div class="chat-bubble ${c.sender}">${esc(c.text)}</div>`).join(''); const box=document.getElementById('chatMessages'); box.scrollTop=box.scrollHeight; }
function renderAll(){renderDashboard();renderLeads(document.getElementById('leadSearch')?.value||'');renderReservations();renderVisitors();renderEvents();renderChat();}

document.getElementById('leadSearch').addEventListener('input',e=>renderLeads(e.target.value));
document.querySelectorAll('#reservationFilters .chip').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('#reservationFilters .chip').forEach(b=>b.classList.remove('active'));btn.classList.add('active');currentReservationFilter=btn.dataset.filter;renderReservations();}));

window.editLead=id=>{const l=db.leads.find(x=>x.id===id);openModal('leadModal');document.getElementById('leadModalTitle').textContent='Editar prospecto';Object.entries({leadId:l.id,leadName:l.name,leadCompany:l.company,leadEmail:l.email,leadPhone:l.phone,leadInterest:l.interest,leadStatus:l.status,leadSource:l.source,leadNotes:l.notes}).forEach(([k,v])=>document.getElementById(k).value=v||'');};
window.editReservation=id=>{const r=db.reservations.find(x=>x.id===id);openModal('reservationModal');document.getElementById('reservationModalTitle').textContent='Editar reserva';Object.entries({reservationId:r.id,reservationClient:r.client,reservationSpace:r.space,reservationDate:r.date,reservationStart:r.start,reservationEnd:r.end,reservationStatus:r.status,reservationNotes:r.notes}).forEach(([k,v])=>document.getElementById(k).value=v||'');};
window.editVisitor=id=>{const v=db.visitors.find(x=>x.id===id);openModal('visitorModal');document.getElementById('visitorModalTitle').textContent='Editar visita';Object.entries({visitorId:v.id,visitorName:v.name,visitorCompany:v.company,visitorHost:v.host,visitorReason:v.reason,visitorStatus:v.status,visitorTime:v.time}).forEach(([k,val])=>document.getElementById(k).value=val||'');};
window.editEvent=id=>{const e=db.events.find(x=>x.id===id);openModal('eventModal');document.getElementById('eventModalTitle').textContent='Editar evento';Object.entries({eventId:e.id,eventTitle:e.title,eventType:e.type,eventDate:e.date,eventTime:e.time,eventCapacity:e.capacity,eventRegistered:e.registered,eventDescription:e.description}).forEach(([k,v])=>document.getElementById(k).value=v??'');};
window.removeItem=(collection,id)=>{if(!confirm('¿Eliminar este registro?'))return;db[collection]=db[collection].filter(x=>x.id!==id);saveData('Registro eliminado');};
window.toggleVisitor=id=>{const v=db.visitors.find(x=>x.id===id);v.status=v.status==='inside'?'outside':'inside';saveData(v.status==='inside'?'Check-in registrado':'Check-out registrado');};
window.registerEvent=id=>{const e=db.events.find(x=>x.id===id);if(e.registered>=e.capacity)return showToast('El evento ya está completo');e.registered++;saveData('Inscripción agregada');};
window.showPass=id=>{const v=db.visitors.find(x=>x.id===id);document.getElementById('passName').textContent=v.name;document.getElementById('passDetails').textContent=`${v.company} · Anfitrión: ${v.host} · ${statusLabels[v.status]}`;const qr=document.getElementById('fakeQr');qr.innerHTML='';const seedCode=[...id+v.name].reduce((a,c)=>a+c.charCodeAt(0),0);for(let i=0;i<81;i++){const s=document.createElement('span');if(((i*13+seedCode)%7)<3)s.classList.add('off');qr.appendChild(s);}document.getElementById('passModal').showModal();};

document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();sendChat(document.getElementById('chatInput').value);document.getElementById('chatInput').value='';});
document.querySelectorAll('[data-chat-prompt]').forEach(b=>b.addEventListener('click',()=>sendChat(b.dataset.chatPrompt)));
function sendChat(text){if(!text.trim())return;db.chats.push({sender:'user',text:text.trim()});renderChat();setTimeout(()=>{db.chats.push({sender:'bot',text:assistantReply(text)});localStorage.setItem(STORAGE_KEY,JSON.stringify(db));renderChat();},350);}
function assistantReply(text){const t=text.toLowerCase();if(t.includes('plan')||t.includes('precio'))return 'Tenemos planes de escritorio flexible, oficina privada y salas por hora. En una integración real, el bot consultaría precios y disponibilidad desde Azure SQL.';if(t.includes('reserv'))return 'Puedes registrar una reserva desde el módulo Reservas. Para producción, conectaremos calendario, disponibilidad y confirmación por correo o WhatsApp.';if(t.includes('visita')||t.includes('conocer'))return 'Podemos agendar una visita y registrar tus datos en el CRM. En esta demo puedes probar el módulo Visitas.';if(t.includes('evento')||t.includes('curso')){const next=db.events[0];return next?`El próximo evento destacado es “${next.title}”, el ${formatDate(next.date)} a las ${next.time}.`:'Por ahora no hay eventos publicados.';}return 'Puedo ayudarte con planes, reservas, visitas, eventos y servicios del cowork. Esta es una simulación local sin API externa.';}

document.getElementById('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='redcowork-demo-respaldo.json';a.click();URL.revokeObjectURL(a.href);showToast('Respaldo descargado');});
document.getElementById('resetData').addEventListener('click',()=>{if(!confirm('¿Restablecer todos los datos del demo?'))return;db=structuredClone(seed);localStorage.setItem(STORAGE_KEY,JSON.stringify(db));renderAll();showToast('Demo restablecido');});

renderAll();
if('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js').catch(()=>{});

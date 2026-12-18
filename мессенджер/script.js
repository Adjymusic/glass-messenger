'use strict';
const $ = (id) => document.getElementById(id);
const ME = () => state.profile.name || '';

// ═══════════ ВЕРИФИКАЦИЯ ═══════════
// ⚠️ Впишите сюда СВОЙ ник — только он получает галочку создателя
const CREATOR_NICK = 'adjymusic';
const LS_VERIF = 'gm_verified_v1';
const VERIF_PALETTE = [
  { name: 'Розово-лавандовый (фирменный)', bg: 'linear-gradient(135deg,#FFB7B2,#C9A8E9)' },
  { name: 'Золото', bg: 'linear-gradient(135deg,#FFD28F,#F5B0C5)' },
  { name: 'Мята', bg: 'linear-gradient(135deg,#7BE0C3,#8FD3F4)' },
  { name: 'Синий', bg: 'linear-gradient(135deg,#6FB6FF,#8F9BFF)' },
  { name: 'Красный', bg: 'linear-gradient(135deg,#FF8A8A,#FFB199)' },
  { name: 'Индиго', bg: 'linear-gradient(135deg,#B39DDB,#8F9BFF)' }
];
const DEFAULT_VERIF_COLOR = VERIF_PALETTE[0].bg;

function isCreator() { return state.profile.nick === CREATOR_NICK; }
function readVerif() {
  try { return JSON.parse(localStorage.getItem(LS_VERIF)) || { color: DEFAULT_VERIF_COLOR, users: {} }; }
  catch { return { color: DEFAULT_VERIF_COLOR, users: {} }; }
}
function writeVerif(v) {
  try { localStorage.setItem(LS_VERIF, JSON.stringify(v)); return true; } catch { return false; }
}
function verifiedColorOf(name) {
  const v = readVerif();
  if (name === ME() && isCreator()) return v.color || DEFAULT_VERIF_COLOR;
  if (v.users[name]) return v.users[name];
  return null;
}
function badgeHtml(name) {
  const color = verifiedColorOf(name);
  if (!color) return '';
  return `<span class="verified" style="background:${color}" title="Верифицированный аккаунт">✔</span>`;
}

// ═══════════ ОСНОВНЫЕ КОНСТАНТЫ ═══════════
const ACCENTS = {
  sunset: { peach: '#FFB7B2', lavender: '#C9A8E9' },
  mint:   { peach: '#7BE0C3', lavender: '#8FD3F4' },
  rose:   { peach: '#F5A3C7', lavender: '#B8A3F5' },
  gold:   { peach: '#FFD28F', lavender: '#F5B0C5' }
};
const BANNER_GRADS = [
  'linear-gradient(120deg, rgba(201,168,233,0.5), rgba(255,183,178,0.5))',
  'linear-gradient(120deg, #6A5ACD, #B39DDB)',
  'linear-gradient(120deg, #0F2027, #2C5364)',
  'linear-gradient(120deg, #F6D365, #FDA085)',
  'linear-gradient(120deg, #43C6AC, #F8C571)'
];
const AVATAR_GRADS = [
  'linear-gradient(135deg, #FFB7B2, #C9A8E9)',
  'linear-gradient(135deg, #7BE0C3, #8FD3F4)',
  'linear-gradient(135deg, #F6D365, #FDA085)',
  'linear-gradient(135deg, #6A5ACD, #B39DDB)'
];
const EMOJIS = ['❤️','😂','🔥','👍','😮','💜'];
const BOT_REPLIES = ['Ага, согласен 😄','Ого, круто!','Скинь потом ссылку','Держи в курсе 👌','😂😂😂','Хорошо, позже наберу'];
const MAX_PHOTOS = 6, MAX_TAGS = 5;
const LS_USERS = 'gm_users_v3', LS_SESSION = 'gm_session_v3';

const USERS = {
  'Мария Петрова': { nick:'maria_p', bio:'Дизайнер интерфейсов. Пастель, стекло и мягкие тени.', birth:'2001-03-22', city:'Иркутск', site:'maria.design', statusEmoji:'🌸', statusText:'Рисую интерфейсы', tags:['Дизайн','Figma','Пастель'], banner:1, avatar:0, friends:512, hideBirth:true, hideCity:false, hideSite:false },
  'Дмитрий Соколов': { nick:'dsokolov', bio:'Фронтенд и всё, что шуршит JavaScript.', birth:'1997-11-02', city:'Улан-Удэ', site:'sokolov.dev', statusEmoji:'💻', statusText:'Пишу код', tags:['JS','Vue','Кофе'], banner:2, avatar:3, friends:289, hideBirth:false, hideCity:false, hideSite:false },
  'Кира Волкова': { nick:'kira_v', bio:'Фотограф и любитель лавандовых рафов.', birth:'2000-07-09', city:'Иркутск', site:'', statusEmoji:'📷', statusText:'На съёмке', tags:['Фото','Плёнка'], banner:3, avatar:1, friends:431, hideBirth:false, hideCity:false, hideSite:true }
};

const state = {
  phone: null, profile: {}, posts: [], chats: [], favorites: [],
  friends: new Set(), blocked: new Set(),
  activeChat: null, viewingUser: null, prevView: 'news', tagFilter: null,
  myReactions: new Set(),
  nextPostId: 1, nextMsgId: 1, nextChatId: 4, nextFavId: 1,
  settings: { theme:'dark', accent:'sunset', notifications:true },
  security: { hideOnline:false }
};

function defaultProfile(name, nick) {
  return { name, nick, bio:'', birth:'', city:'', site:'', statusEmoji:'👋',
    statusText:'Новичок в Glass Messenger', tags:[], banner:0, avatar:0,
    bannerPhoto:null, avatarPhoto:null, hideBirth:false, hideCity:false, hideSite:false };
}

function demoContent() {
  state.posts = [
    { id:1, author:'Мария Петрова', text:'Люблю, когда интерфейс не кричит, а шепчет. Пастель на кнопках — идеально. https://glassmessenger.dev', imgs:[], tags:['дизайн'], ts:Date.now()-42*60000, likes:24, liked:false, pinned:false, comments:[{name:'Дмитрий',text:'Согласен, выглядит дорого'}] },
    { id:2, author:'Дмитрий Соколов', text:'Собрал переключение вкладок без перезагрузки. Работает чисто. Пишите: @dsokolov', imgs:[], tags:[], ts:Date.now()-90*60000, likes:12, liked:false, pinned:false, comments:[] },
    { id:3, author:'Кира Волкова', text:'Кто со мной на съёмку в субботу? #фото', imgs:[], tags:['фото'], ts:Date.now()-150*60000, likes:8, liked:false, pinned:false, comments:[] }
  ];
  state.nextPostId = 4;
  state.chats = [
    { id:1, name:'Мария Петрова', unread:2, pinned:false, messages:[
      { id:1, mine:false, text:'Привет! Видел новый макет ленты? 🔥', time:'10:02', edited:false, reactions:{'🔥':1} },
      { id:2, mine:true, text:'Да, glassmorphism смотрится шикарно', time:'10:05', edited:false, reactions:{} } ] },
    { id:2, name:'Дмитрий Соколов', unread:0, pinned:false, messages:[
      { id:3, mine:false, text:'Скинь код сайдбара, хочу глянуть анимации', time:'09:14', edited:false, reactions:{} },
      { id:4, mine:true, text:'Вечером отправлю, доделаю бейджи', time:'09:20', edited:false, reactions:{'👍':1} } ] }
  ];
  state.nextMsgId = 5; state.nextChatId = 3;
  state.friends = new Set(['Мария Петрова']);
  state.favorites = []; state.nextFavId = 1;
}

// ─── Утилиты ───
function initials(n){ return (n||'').split(' ').map(w=>w[0]||'').join('').slice(0,2).toUpperCase(); }
function nowTime(){ return new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}); }
function timeAgo(ts){
  const d = Math.floor((Date.now()-ts)/60000);
  if (d<1) return 'только что';
  if (d<60) return d+' мин назад';
  const h = Math.floor(d/60);
  if (h<24) return h+' ч назад';
  return Math.floor(h/24)+' дн назад';
}
function fmtScheduled(ts){ return new Date(ts).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
function formatPhone(raw){
  let d = raw.replace(/\D/g,'');
  if (d.startsWith('8')) d = '7'+d.slice(1);
  if (d && d[0] !== '7') d = '7'+d;
  d = d.slice(0,11);
  let out = '+7';
  if (d.length>1) out += ' ('+d.slice(1,4);
  if (d.length>=5) out += ')';
  if (d.length>4) out += ' '+d.slice(4,7);
  if (d.length>7) out += '-'+d.slice(7,9);
  if (d.length>9) out += '-'+d.slice(9,11);
  return out;
}
function siteHref(v){ v=(v||'').trim(); return v ? (/^https?:\/\//i.test(v)?v:'https://'+v) : null; }
function fillSiteLink(el, site){
  const href = siteHref(site);
  if (href){ el.href = href; el.textContent = href.replace(/^https?:\/\//,'').replace(/\/$/,''); }
  else { el.removeAttribute('href'); el.textContent = '—'; }
}
function readImageScaled(file, maxDim){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const s = Math.min(1, maxDim/Math.max(img.width,img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width*s));
        c.height = Math.max(1, Math.round(img.height*s));
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function avatarHtml(name){
  if (name === ME()){
    const p = state.profile;
    if (p.avatarPhoto) return `<div class="mini-avatar" style="background-image:url('${p.avatarPhoto}')"></div>`;
    return `<div class="mini-avatar" style="background:${AVATAR_GRADS[p.avatar]}">${initials(name)}</div>`;
  }
  const u = USERS[name];
  if (u) return `<div class="mini-avatar" style="background:${AVATAR_GRADS[u.avatar]}">${initials(name)}</div>`;
  return `<div class="mini-avatar">${initials(name)}</div>`;
}
let toastTimer;
function showToast(text){
  const t = $('toast');
  t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2200);
}
function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function linkify(raw){
  const safe = escapeHtml(raw);
  return safe
    .replace(/(\bhttps?:\/\/[^\s]+)/gi, m => `<a href="${m}" target="_blank" rel="noopener noreferrer" class="text-link">${m}</a>`)
    .replace(/(^|\s)((?:[a-z0-9-]+\.)+(?:ru|com|org|net|dev|io|app|me))(?=\s|$)/gi,
      (m,sp,dom) => `${sp}<a href="https://${dom}" target="_blank" rel="noopener noreferrer" class="text-link">${dom}</a>`)
    .replace(/(^|\s)@([a-zA-Z0-9_]{3,20})/g, (m,sp,nick) => `${sp}<span class="nick-link" data-nick="${nick}">@${nick}</span>`)
    .replace(/(^|\s)#([a-zA-Zа-яё0-9_]{2,20})/gi, (m,sp,tag) => `${sp}<span class="tag-link">#${tag}</span>`);
}

// ─── Хранилище аккаунтов ───
function readUsers(){ try { return JSON.parse(localStorage.getItem(LS_USERS)) || {}; } catch { return {}; } }
function writeUsers(u){ try { localStorage.setItem(LS_USERS, JSON.stringify(u)); return true; } catch { return false; } }
function accountFromState(){
  return { profile:state.profile, settings:state.settings, security:state.security,
    posts:state.posts, chats:state.chats, favorites:state.favorites,
    friends:[...state.friends], blocked:[...state.blocked],
    nextPostId:state.nextPostId, nextMsgId:state.nextMsgId, nextChatId:state.nextChatId, nextFavId:state.nextFavId };
}
function saveCurrent(){
  if (!state.phone) return;
  const users = readUsers();
  const acc = accountFromState();
  users[state.phone] = acc;
  if (writeUsers(users)) return;
  acc.posts = acc.posts.map(p => ({ ...p, imgs:[] }));
  acc.favorites = acc.favorites.map(f => ({ ...f, imgs:[] }));
  users[state.phone] = acc;
  if (writeUsers(users)) { showToast('Место закончилось — фото постов не сохранились'); return; }
  acc.profile.bannerPhoto = null; acc.profile.avatarPhoto = null;
  users[state.phone] = acc;
  if (writeUsers(users)) showToast('Место закончилось — фото профиля не сохранились');
}
function loadAccount(phone){
  const acc = readUsers()[phone];
  if (!acc) return false;
  state.profile = acc.profile || defaultProfile('Пользователь','user');
  state.settings = acc.settings || state.settings;
  state.security = acc.security || { hideOnline:false };
  state.posts = acc.posts || []; state.chats = acc.chats || [];
  state.favorites = acc.favorites || [];
  state.friends = new Set(acc.friends || []);
  state.blocked = new Set(acc.blocked || []);
  state.nextPostId = acc.nextPostId || state.posts.length+1;
  state.nextMsgId = acc.nextMsgId || 1;
  state.nextChatId = acc.nextChatId || 4;
  state.nextFavId = acc.nextFavId || 1;
  return true;
}

// ─── Авторизация ───
let authPhoneDigits = '', authCodeValue = '';
function showAuthStep(step){
  ['authStepPhone','authStepCode','authStepRegister'].forEach(id =>
    $(id).hidden = id !== 'authStep'+step.charAt(0).toUpperCase()+step.slice(1));
  $('authSubtitle').textContent = step==='phone' ? 'Войдите по номеру телефона' : step==='code' ? 'Подтвердите номер' : 'Создайте аккаунт';
}
$('authPhone').addEventListener('input', e => { e.target.value = formatPhone(e.target.value); });
$('authPhone').addEventListener('keydown', e => { if (e.key==='Enter') $('authPhoneNext').click(); });
$('authPhoneNext').addEventListener('click', () => {
  const digits = $('authPhone').value.replace(/\D/g,'');
  if (digits.length !== 11) { showToast('Введите номер полностью'); return; }
  authPhoneDigits = digits;
  authCodeValue = String(Math.floor(1000+Math.random()*9000));
  $('authPhoneEcho').textContent = $('authPhone').value;
  $('authCodeDemo').textContent = authCodeValue;
  $('authCode').value = '';
  showAuthStep('code');
  showToast(readUsers()[digits] ? 'Аккаунт найден — введите код' : 'Новый номер — создадим аккаунт');
  $('authCode').focus();
});
$('authBackToPhone').addEventListener('click', () => { showAuthStep('phone'); $('authPhone').focus(); });
$('authCode').addEventListener('keydown', e => { if (e.key==='Enter') $('authCodeNext').click(); });
$('authCodeNext').addEventListener('click', () => {
  if ($('authCode').value.trim() !== authCodeValue) { showToast('Неверный код'); $('authCode').value=''; return; }
  if (loadAccount(authPhoneDigits)) enterApp('С возвращением ✨');
  else { showAuthStep('register'); $('authRegName').focus(); }
});
$('authRegName').addEventListener('keydown', e => { if (e.key==='Enter') $('authRegNick').focus(); });
$('authRegNick').addEventListener('keydown', e => { if (e.key==='Enter') $('authRegDone').click(); });
$('authRegDone').addEventListener('click', () => {
  const name = $('authRegName').value.trim();
  const nick = $('authRegNick').value.trim().replace(/^@/,'');
  if (name.length<2) { showToast('Введите имя'); return; }
  if (nick.length<3) { showToast('Ник — минимум 3 символа'); return; }
  if (Object.values(readUsers()).some(a => a.profile && a.profile.nick === nick)) { showToast('Этот ник уже занят'); return; }
  state.profile = defaultProfile(name, nick);
  demoContent();
  enterApp(isCreator() ? 'Вы вошли как создатель Glass Messenger ✔' : 'Добро пожаловать в Glass Messenger ✨');
});
function enterApp(message){
  state.phone = authPhoneDigits;
  saveCurrent();
  localStorage.setItem(LS_SESSION, state.phone);
  $('authScreen').hidden = true; $('app').hidden = false;
  syncSidebar(); applySettings(); renderAccentSwatches(); renderChatList();
  applyAvatar(); renderSecurity(); showMsgMode('chats'); showView('news');
  if (message) showToast(message);
}
function logout(){
  saveCurrent();
  localStorage.removeItem(LS_SESSION);
  state.phone = null; state.profile = {}; state.posts=[]; state.chats=[]; state.favorites=[];
  state.friends=new Set(); state.blocked=new Set();
  state.activeChat=null; state.viewingUser=null; state.myReactions=new Set(); state.tagFilter=null;
  $('app').hidden = true; $('authScreen').hidden = false;
  showAuthStep('phone'); $('authPhone').value=''; $('authCode').value='';
  showToast('Вы вышли из аккаунта');
}
$('logoutBtn').addEventListener('click', logout);
function syncSidebar(){
  $('sidebarName').textContent = state.profile.name;
  $('sidebarNick').textContent = '@'+state.profile.nick;
  $('sidebarAvatarText').textContent = initials(state.profile.name);
  $('authAccountHint').textContent = state.phone ? formatPhone(state.phone)+' · @'+state.profile.nick : '';
}

// ─── Безопасность ───
function renderSecurity(){
  $('hideOnlineToggle').checked = state.security.hideOnline;
  const dot = document.querySelector('.online-dot');
  if (dot) dot.hidden = state.security.hideOnline;
}
$('hideOnlineToggle').addEventListener('change', e => {
  state.security.hideOnline = e.target.checked; saveCurrent(); renderSecurity();
});
let deleteArmed = false;
$('deleteAccBtn').addEventListener('click', () => {
  if (!deleteArmed){
    deleteArmed = true; $('deleteAccBtn').textContent = 'Точно удалить?';
    setTimeout(()=>{ deleteArmed=false; $('deleteAccBtn').textContent='Удалить'; }, 3000);
    return;
  }
  const users = readUsers(); delete users[state.phone]; writeUsers(users);
  localStorage.removeItem(LS_SESSION);
  deleteArmed = false; $('deleteAccBtn').textContent = 'Удалить';
  logout(); showToast('Аккаунт полностью удалён');
});

// ─── Переходы по никам и тегам ───
document.addEventListener('click', e => {
  const nl = e.target.closest('.nick-link');
  if (!nl) return;
  if (nl.dataset.nick === state.profile.nick) { showView('profile'); return; }
  const name = Object.keys(USERS).find(n => USERS[n].nick === nl.dataset.nick);
  if (name) openUserPage(name,'news');
  else showToast('Пользователь @'+nl.dataset.nick+' не найден');
});
document.addEventListener('click', e => {
  const tl = e.target.closest('.tag-link');
  if (tl) setTagFilter(tl.textContent.replace('#',''));
});
$('tagFilterReset').addEventListener('click', () => {
  state.tagFilter = null; updateNewsHeader(); renderFeed($('newsFeed'),'news');
});

// ─── Тема и акценты ───
function applySettings(){
  document.body.classList.toggle('light', state.settings.theme==='light');
  const a = ACCENTS[state.settings.accent] || ACCENTS.sunset;
  document.documentElement.style.setProperty('--accent-peach', a.peach);
  document.documentElement.style.setProperty('--accent-lavender', a.lavender);
}
function renderAccentSwatches(){
  $('accentSwatches').innerHTML = Object.entries(ACCENTS).map(([k,a]) =>
    `<button class="swatch ${state.settings.accent===k?'selected':''}" style="background:${a.peach}" data-accent="${k}"></button>`).join('');
}
$('accentSwatches').addEventListener('click', e => {
  const sw = e.target.closest('[data-accent]');
  if (!sw) return;
  state.settings.accent = sw.dataset.accent;
  applySettings(); renderAccentSwatches(); saveCurrent();
});
$('themeToggle').addEventListener('change', e => { state.settings.theme = e.target.checked?'light':'dark'; applySettings(); saveCurrent(); });
$('notifToggle').addEventListener('change', e => { state.settings.notifications = e.target.checked; saveCurrent(); });

// ─── Навигация ───
function showView(name){
  document.querySelectorAll('.view').forEach(v => v.hidden = true);
  $('view-'+name).hidden = false;
  document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i.dataset.view===name));
  if (name==='news') renderFeed($('newsFeed'),'news');
  if (name==='profile') renderProfile();
  if (name==='messages'){ showMsgMode('chats'); renderChatList(); if (!state.activeChat && state.chats.length) openChat(state.chats[0].id); }
  if (name==='friends') renderFriends($('friendSearch').value);
  if (name==='settings'){ renderBlockedUsers(); renderSecurity(); renderVerifPanel(); }
}
document.querySelectorAll('.nav-item').forEach(i => i.addEventListener('click', () => showView(i.dataset.view)));
$('sidebarProfile').addEventListener('click', () => showView('profile'));

function showMsgMode(mode){
  const chats = mode === 'chats';
  $('messengerWrap').hidden = !chats;
  $('favPanel').hidden = chats;
  $('segChatsBtn').classList.toggle('active', chats);
  $('segFavBtn').classList.toggle('active', !chats);
  if (!chats) renderFavorites();
}
$('segChatsBtn').addEventListener('click', () => showMsgMode('chats'));
$('segFavBtn').addEventListener('click', () => showMsgMode('fav'));

// ─── Посты ───
function galleryHtml(post){
  if (!post.imgs || !post.imgs.length) return '';
  const shown = post.imgs.slice(0,3), extra = post.imgs.length - shown.length;
  return `<div class="compact-gallery">${shown.map((s,i)=>`<img class="compact-thumb clickable" src="${s}" alt="Фото" data-src="${i}">`).join('')}${extra>0?`<div class="more-photos">+${extra}</div>`:''}</div>`;
}
function postCard(post, inProfile){
  const isOwn = post.author === ME();
  const scheduled = post.scheduledTs && post.scheduledTs > Date.now();
  const commentsHtml = post.comments.length
    ? `<div class="comments">${post.comments.map(c=>`<div class="comment"><strong>${escapeHtml(c.name)}:</strong> ${linkify(c.text)}</div>`).join('')}</div>` : '';
  const mineBtns = isOwn && inProfile
    ? `<button class="action-btn" data-act="pin">${post.pinned?'Открепить':'📌'}</button><button class="action-btn" data-act="edit">✏️</button><button class="action-btn danger" data-act="delete">🗑️</button>`
    : isOwn ? `<button class="action-btn" data-act="edit">✏️</button><button class="action-btn danger" data-act="delete">🗑️</button>` : '';
  const tagsHtml = post.tags && post.tags.length
    ? `<div class="post-tags">${post.tags.map(t=>`<span class="tag">#${escapeHtml(t)}</span>`).join('')}</div>` : '';
  return `<article class="post-card compact ${inProfile&&post.pinned?'pinned':''}" data-id="${post.id}"><div class="post-header clickable" data-user="${escapeHtml(post.author)}">${avatarHtml(post.author)}<div><div class="post-author">${escapeHtml(post.author)}${badgeHtml(post.author)}</div><div class="post-meta"><span class="post-time">${timeAgo(post.ts)}</span>${scheduled?`<span class="schedule-badge">🕒 выйдет в ${fmtScheduled(post.scheduledTs)}</span>`:''}</div></div>${inProfile&&post.pinned?'<span class="pin-label">📌</span>':''}</div>${post.text?`<p class="post-text">${linkify(post.text)}</p>`:''}${galleryHtml(post)}${tagsHtml}<div class="post-actions"><button class="action-btn ${post.liked?'liked':''}" data-act="like">❤️ ${post.likes}</button><button class="action-btn" data-act="comment">💬 ${post.comments.length||''}</button>${mineBtns}</div>${commentsHtml}</article>`;
}
function renderFeed(container, mode){
  const now = Date.now();
  let list = [...state.posts].filter(p => {
    if (p.scheduledTs && p.scheduledTs > now) return mode==='profile';
    if (mode==='profile') return p.author===ME();
    if (mode==='user') return p.author===state.viewingUser;
    if (state.tagFilter) {
      const t = state.tagFilter.toLowerCase();
      return !state.blocked.has(p.author) && (p.tags||[]).some(x=>x.toLowerCase()===t);
    }
    return !state.blocked.has(p.author);
  });
  if (mode==='profile') list.sort((a,b)=>(b.pinned-a.pinned)||(b.ts-a.ts));
  else list.sort((a,b)=>b.ts-a.ts);
  if (container.id==='profileFeed') $('statPosts').textContent = list.length;
  if (container.id==='newsFeed') updateNewsHeader();
  container.innerHTML = list.length
    ? list.map(p=>postCard(p, mode==='profile')).join('')
    : `<div class="glass" style="padding:24px;text-align:center;color:var(--text-secondary)">${mode==='news'&&state.tagFilter?'Постов с этим тегом пока нет.':'Постов пока нет.'}</div>`;
}
function updateNewsHeader(){
  $('tagFilter').hidden = !state.tagFilter;
  if (state.tagFilter) $('tagFilterName').textContent = '#'+state.tagFilter;
}
function setTagFilter(tag){ state.tagFilter = tag; showView('news'); }
function findPost(card){ return state.posts.find(p=>p.id===Number(card.dataset.id)); }
function refreshAllFeeds(){
  renderFeed($('newsFeed'),'news');
  renderFeed($('profileFeed'),'profile');
  if (state.viewingUser && !$('view-user').hidden) renderUserPage();
}
function handleFeedClick(container, mode){
  container.addEventListener('click', e => {
    const header = e.target.closest('.post-header');
    if (header && header.dataset.user){
      if (header.dataset.user === ME()) showView('profile');
      else openUserPage(header.dataset.user, container.closest('.view').id.replace('view-',''));
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const card = btn.closest('.post-card');
    const post = findPost(card);
    if (!post) return;
    if (btn.dataset.act==='like'){ post.liked=!post.liked; post.likes+=post.liked?1:-1; renderFeed(container,mode); saveCurrent(); }
    else if (btn.dataset.act==='comment'){
      if (card.querySelector('.comment-form')) { card.querySelector('.comment-form').remove(); return; }
      const f = document.createElement('div');
      f.className='comment-form';
      f.innerHTML='<input type="text" placeholder="Ваш комментарий…" /><button class="btn-primary">→</button>';
      card.appendChild(f); f.querySelector('input').focus();
    }
    else if (btn.dataset.act==='pin'){ if (mode==='profile'){ post.pinned=!post.pinned; renderFeed(container,mode); saveCurrent(); } }
    else if (btn.dataset.act==='edit'){ startEdit(post,card); }
    else if (btn.dataset.act==='delete'){ state.posts=state.posts.filter(p=>p.id!==post.id); refreshAllFeeds(); saveCurrent(); }
  });
  container.addEventListener('keydown', e => {
    if (e.key==='Enter' && e.target.closest('.comment-form')) submitComment(e.target.closest('.comment-form'), container, mode);
  });
  container.addEventListener('click', e => {
    const b = e.target.closest('.comment-form .btn-primary');
    if (b) submitComment(b.closest('.comment-form'), container, mode);
  });
}
function submitComment(form, container, mode){
  const text = form.querySelector('input').value.trim();
  if (!text) return;
  const post = findPost(form.closest('.post-card'));
  if (!post) return;
  post.comments.push({ name: ME().split(' ')[0], text });
  renderFeed(container, mode); saveCurrent();
}
handleFeedClick($('newsFeed'),'news');
handleFeedClick($('profileFeed'),'profile');
handleFeedClick($('userFeed'),'user');
function startEdit(post, card){
  const el = card.querySelector('.post-text');
  if (!el) return;
  const ed = document.createElement('textarea');
  ed.className='post-text editing'; ed.value=post.text;
  el.replaceWith(ed); ed.focus();
  ed.addEventListener('keydown', e => {
    if (e.key==='Enter' && !e.shiftKey){ e.preventDefault(); post.text=ed.value.trim(); refreshAllFeeds(); saveCurrent(); }
    if (e.key==='Escape') refreshAllFeeds();
  });
}

// ─── Композеры ───
function setupComposer(o){
  const input=$(o.text), file=$(o.file), gallery=$(o.gallery), tagChips=$(o.tagChips), tagInput=$(o.tagInput);
  const schedToggle=$(o.schedToggle), schedTime=$(o.schedTime);
  const draft = { imgs:[], tags:[] };
  function renderDraft(){
    gallery.hidden = !draft.imgs.length;
    gallery.innerHTML = draft.imgs.map((s,i)=>`<div class="thumb-item" style="background-image:url('${s}')"><button class="remove-thumb" data-i="${i}" type="button">✕</button></div>`).join('');
    tagChips.innerHTML = draft.tags.map((t,i)=>`<span class="tag">#${escapeHtml(t)}<button class="tag-remove" data-i="${i}" type="button">✕</button></span>`).join('');
  }
  $(o.photoBtn).addEventListener('click', ()=>file.click());
  file.addEventListener('change', async e => {
    const files = Array.from(e.target.files||[]); e.target.value='';
    for (const f of files.slice(0, MAX_PHOTOS-draft.imgs.length)){
      if (!f.type.startsWith('image/')) { showToast('«'+f.name+'» — не изображение'); continue; }
      try { draft.imgs.push(await readImageScaled(f,900)); renderDraft(); } catch { showToast('«'+f.name+'» не удалось загрузить'); }
    }
  });
  gallery.addEventListener('click', e => {
    const b = e.target.closest('.remove-thumb');
    if (b){ draft.imgs.splice(Number(b.dataset.i),1); renderDraft(); }
  });
  tagInput.addEventListener('keydown', e => {
    if (e.key!=='Enter') return;
    e.preventDefault();
    const t = tagInput.value.trim().replace(/^#+/,'');
    if (!t || draft.tags.includes(t) || draft.tags.length>=MAX_TAGS) return;
    draft.tags.push(t); tagInput.value=''; renderDraft(); tagInput.focus();
  });
  tagChips.addEventListener('click', e => {
    const b = e.target.closest('.tag-remove');
    if (b){ draft.tags.splice(Number(b.dataset.i),1); renderDraft(); }
  });
  schedToggle.addEventListener('change', () => { schedTime.hidden = !schedToggle.checked; if (!schedToggle.checked) schedTime.value=''; });
  $(o.emojiBtn).addEventListener('click', e => {
    e.stopPropagation();
    if (!$('emojiPopup').hidden && popupMode==='insert' && popupTarget===input){ $('emojiPopup').hidden=true; return; }
    openEmojiPopup($(o.emojiBtn),'insert',null,input);
  });
  $(o.publish).addEventListener('click', () => {
    const text = input.value.trim();
    if (!text && !draft.imgs.length) { showToast('Добавьте текст или фото'); return; }
    let scheduledTs = null;
    if (schedToggle.checked && schedTime.value){
      scheduledTs = new Date(schedTime.value).getTime();
      if (scheduledTs <= Date.now()) { showToast('Выберите время в будущем'); return; }
    }
    state.posts.unshift({ id:state.nextPostId++, author:ME(), text, imgs:[...draft.imgs], tags:[...draft.tags], ts:scheduledTs||Date.now(), scheduledTs, likes:0, liked:false, pinned:false, comments:[] });
    input.value=''; draft.imgs=[]; draft.tags=[];
    schedToggle.checked=false; schedTime.hidden=true; schedTime.value='';
    renderDraft(); refreshAllFeeds(); saveCurrent();
    showToast(scheduledTs ? 'Пост выйдет в '+fmtScheduled(scheduledTs)+' 🕒' : 'Опубликовано ✨');
  });
  input.addEventListener('keydown', e => { if (e.key==='Enter' && !e.shiftKey){ e.preventDefault(); $(o.publish).click(); } });
}
setupComposer({ text:'composerText', emojiBtn:'composerEmojiBtn', photoBtn:'composerPhotoBtn', file:'composerFile', gallery:'composerGallery', tagChips:'composerTagChips', tagInput:'composerTagInput', schedToggle:'scheduleToggle', schedTime:'scheduleTime', publish:'publishBtn' });
setupComposer({ text:'composerTextP', emojiBtn:'composerEmojiBtnP', photoBtn:'composerPhotoBtnP', file:'composerFileP', gallery:'composerGalleryP', tagChips:'composerTagChipsP', tagInput:'composerTagInputP', schedToggle:'scheduleToggleP', schedTime:'scheduleTimeP', publish:'publishBtnP' });
setInterval(() => {
  if (!state.posts.some(p=>p.scheduledTs && p.scheduledTs<=Date.now())) return;
  state.posts.forEach(p => { if (p.scheduledTs && p.scheduledTs<=Date.now()){ p.scheduledTs=null; p.ts=Date.now(); if (state.settings.notifications) showToast('Запланированный пост опубликован 🕒'); } });
  refreshAllFeeds(); saveCurrent();
}, 20000);

// ─── Друзья ───
function renderFriends(query){
  const q = (query||'').trim().toLowerCase();
  const all = Object.keys(USERS).filter(n => !q || n.toLowerCase().includes(q) || USERS[n].nick.toLowerCase().includes(q));
  const card = (name, isFriend) => {
    const u = USERS[name], blocked = state.blocked.has(name);
    const chat = state.chats.find(c=>c.name===name);
    const last = chat && chat.messages.length ? chat.messages[chat.messages.length-1] : null;
    return `<div class="contact-item glass"><div class="post-header clickable" data-user="${escapeHtml(name)}" style="margin:0">${avatarHtml(name)}<div class="contact-info"><b>${escapeHtml(name)}${badgeHtml(name)}${isFriend?' 🤝':''}${blocked?' 🚫':''}</b><small>@${u.nick} · ${u.city||'город не указан'}${last?' · '+last.time:''}</small></div></div><div class="contact-actions"><button class="btn-ghost small" data-msg="${escapeHtml(name)}" ${blocked?'disabled':''}>💬 Написать</button><button class="btn-ghost small" data-page="${escapeHtml(name)}">👤 Страница</button>${isFriend?`<button class="btn-ghost small danger-ghost" data-unfriend="${escapeHtml(name)}">✕ Удалить из друзей</button>`:`<button class="btn-ghost small" data-befriend="${escapeHtml(name)}">＋ В друзья</button>`}</div></div>`;
  };
  const fr = all.filter(n=>state.friends.has(n)).sort((a,b)=>a.localeCompare(b,'ru'));
  const ot = all.filter(n=>!state.friends.has(n)).sort((a,b)=>a.localeCompare(b,'ru'));
  $('friendsList').innerHTML =
    `<h3 class="section-label">Мои друзья · ${fr.length}</h3>` +
    (fr.length?fr.map(n=>card(n,true)).join(''):'<div class="glass" style="padding:16px;text-align:center;color:var(--text-secondary)">Пока пусто — добавьте кого-нибудь ниже 👇</div>') +
    `<h3 class="section-label">Все пользователи</h3>` +
    (ot.length?ot.map(n=>card(n,false)).join(''):'<div class="glass" style="padding:16px;text-align:center;color:var(--text-secondary)">Больше никого нет.</div>');
}
$('friendSearch').addEventListener('input', e => renderFriends(e.target.value));
$('friendsList').addEventListener('click', e => {
  const add = e.target.closest('[data-befriend]');
  if (add){ state.friends.add(add.dataset.befriend); renderFriends($('friendSearch').value); saveCurrent(); showToast(add.dataset.befriend+' теперь у вас в друзьях 🤝'); return; }
  const rem = e.target.closest('[data-unfriend]');
  if (rem){ state.friends.delete(rem.dataset.unfriend); renderFriends($('friendSearch').value); saveCurrent(); showToast(rem.dataset.unfriend+' удалён из друзей'); return; }
  const msg = e.target.closest('[data-msg]');
  if (msg){
    let chat = state.chats.find(c=>c.name===msg.dataset.msg);
    if (!chat){ chat={ id:state.nextChatId++, name:msg.dataset.msg, unread:0, pinned:false, messages:[] }; state.chats.unshift(chat); }
    showView('messages'); openChat(chat.id); saveCurrent(); return;
  }
  const page = e.target.closest('[data-page]');
  if (page){ openUserPage(page.dataset.page,'friends'); return; }
  const h = e.target.closest('.post-header');
  if (h && h.dataset.user) openUserPage(h.dataset.user,'friends');
});

// ─── Страница другого пользователя ───
function openUserPage(name, fromView){
  if (fromView) state.prevView = fromView;
  state.viewingUser = name;
  renderUserPage(); showView('user');
}
$('userBackBtn').addEventListener('click', () => showView(state.prevView||'news'));
function renderUserPage(){
  const name = state.viewingUser, u = USERS[name];
  if (!u) return;
  const blocked = state.blocked.has(name);
  $('userBanner').style.background = BANNER_GRADS[u.banner];
  $('userAvatar').style.background = AVATAR_GRADS[u.avatar];
  $('userAvatarText').textContent = initials(name);
  $('userPageName').textContent = name;
  $('userVerifiedSlot').innerHTML = badgeHtml(name);
  $('userPageNick').textContent = '@'+u.nick;
  $('userPageStatusEmoji').textContent = u.statusEmoji;
  $('userPageStatusText').textContent = u.statusText;
  $('userPageBio').textContent = u.bio;
  $('userPageTags').innerHTML = u.tags.map(t=>`<span class="tag">#${escapeHtml(t)}</span>`).join('');
  $('userCity').parentElement.hidden = u.hideCity;
  $('userBirth').parentElement.hidden = u.hideBirth;
  $('userSite').parentElement.hidden = u.hideSite;
  $('userCity').textContent = u.city||'—';
  $('userBirth').textContent = u.birth ? new Date(u.birth).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}) : '—';
  fillSiteLink($('userSite'), u.site);
  $('userStatPosts').textContent = state.posts.filter(p=>p.author===name).length;
  $('userStatFriends').textContent = u.friends;
  $('userBlockBtn').textContent = blocked ? '✓ Разблокировать' : '🚫 Заблокировать';
  $('userMsgBtn').disabled = blocked;
  if (blocked) $('userFeed').innerHTML = '<div class="glass" style="padding:24px;text-align:center;color:var(--text-secondary)">Посты этого пользователя скрыты — вы его заблокировали.</div>';
  else renderFeed($('userFeed'),'user');
}
$('userBlockBtn').addEventListener('click', () => {
  const name = state.viewingUser;
  if (state.blocked.has(name)){ state.blocked.delete(name); showToast(name+' разблокирован'); }
  else { state.blocked.add(name); showToast(name+' заблокирован 🚫'); }
  renderUserPage(); renderChatList(); renderBlockedUsers();
  renderFeed($('newsFeed'),'news'); renderFriends($('friendSearch').value); saveCurrent();
});
$('userMsgBtn').addEventListener('click', () => {
  if (!state.viewingUser) return;
  let chat = state.chats.find(c=>c.name===state.viewingUser);
  if (!chat){ chat={ id:state.nextChatId++, name:state.viewingUser, unread:0, pinned:false, messages:[] }; state.chats.unshift(chat); }
  showView('messages'); openChat(chat.id); saveCurrent();
});

// ─── Чаты ───
function renderChatList(){
  const sorted = [...state.chats].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));
  $('chatList').innerHTML = sorted.map(chat => {
    const last = chat.messages[chat.messages.length-1];
    const blocked = state.blocked.has(chat.name);
    return `<div class="chat-list-item ${state.activeChat===chat.id?'active':''}" data-chat="${chat.id}">${avatarHtml(chat.name)}<div class="chat-preview"><b>${escapeHtml(chat.name)}${chat.pinned?' 📌':''}${blocked?' 🚫':''}</b><small>${last?(last.mine?'Вы: ':'')+escapeHtml(last.text):'Нет сообщений'}</small></div><div class="chat-tools"><button class="chat-tool" data-pinchat="${chat.id}" title="${chat.pinned?'Открепить':'Закрепить'}">${chat.pinned?'📌':'📍'}</button><button class="chat-tool" data-delchat="${chat.id}" title="Удалить переписку">🗑️</button></div><div class="chat-meta"><small>${last?last.time:''}</small>${chat.unread?`<span class="unread-badge">${chat.unread}</span>`:''}</div></div>`;
  }).join('');
  updateNavBadge();
}
function updateNavBadge(){
  const total = state.chats.reduce((s,c)=>s+(state.blocked.has(c.name)?0:c.unread),0);
  const badge = $('navMsgBadge');
  badge.textContent = total; badge.hidden = total===0;
}
function msgHtml(m){
  const key = ''+m.id;
  const reactions = Object.entries(m.reactions).map(([emo,count]) =>
    `<span class="reaction-chip ${state.myReactions.has(key+':'+emo)?'mine':''}" data-emo="${emo}">${emo} ${count}</span>`).join('');
  return `<div class="msg ${m.mine?'mine':''}" data-mid="${m.id}"><div class="bubble"><div class="msg-text">${linkify(m.text)}</div><div class="msg-meta">${m.time}${m.edited?' · изменено':''}</div></div><div class="msg-tools"><button class="tool-btn" data-act="react" title="Реакция">😊</button>${m.mine?'<button class="tool-btn" data-act="edit" title="Редактировать">✏️</button><button class="tool-btn" data-act="del" title="Удалить">🗑️</button>':''}</div>${reactions?`<div class="msg-reactions">${reactions}</div>`:''}</div>`;
}
function openChat(id){
  state.activeChat = id;
  const chat = state.chats.find(c=>c.id===id);
  if (!chat) return;
  chat.unread = 0;
  const blocked = state.blocked.has(chat.name);
  $('chatHead').innerHTML = `<div class="post-header clickable" data-user="${escapeHtml(chat.name)}" style="margin:0">${avatarHtml(chat.name)}<div class="chat-head-info"><b>${escapeHtml(chat.name)}${badgeHtml(chat.name)}</b><small>${blocked?'заблокирован':'в сети'}</small></div></div><button class="btn-ghost small danger-ghost head-block-btn" data-name="${escapeHtml(chat.name)}">${blocked?'✓ Разблокировать':'🚫 Заблокировать'}</button>`;
  renderMessages(blocked); renderChatList();
  const input = $('msgInput');
  input.disabled = blocked; $('sendBtn').disabled = blocked;
  if (!blocked) input.focus();
}
function renderMessages(blocked){
  const chat = state.chats.find(c=>c.id===state.activeChat);
  if (!chat) return;
  const body = $('chatBody');
  if (blocked){ body.innerHTML = '<div class="blocked-notice">🚫 Вы заблокировали этого пользователя. Отправка сообщений недоступна.</div>'; return; }
  body.innerHTML = chat.messages.map(msgHtml).join('') +
    (chat.typing?'<div class="msg typing"><div class="bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></div>':'');
  body.scrollTop = body.scrollHeight;
}
$('chatList').addEventListener('click', e => {
  const pin = e.target.closest('[data-pinchat]');
  if (pin){
    const chat = state.chats.find(c=>c.id===Number(pin.dataset.pinchat));
    if (chat){ chat.pinned=!chat.pinned; renderChatList(); saveCurrent(); showToast(chat.pinned?'Переписка закреплена 📌':'Переписка откреплена'); }
    return;
  }
  const del = e.target.closest('[data-delchat]');
  if (del){
    if (del.dataset.armed!=='1'){ del.dataset.armed='1'; del.textContent='✕'; setTimeout(()=>{del.dataset.armed='';del.textContent='🗑️';},2500); return; }
    const id = Number(del.dataset.delchat);
    state.chats = state.chats.filter(c=>c.id!==id);
    if (state.activeChat===id){ state.activeChat=null; $('chatHead').innerHTML=''; $('chatBody').innerHTML=''; $('msgInput').disabled=false; $('sendBtn').disabled=false; }
    renderChatList(); saveCurrent(); showToast('Переписка удалена'); return;
  }
  const item = e.target.closest('[data-chat]');
  if (item) openChat(Number(item.dataset.chat));
});
$('chatHead').addEventListener('click', e => {
  const blockBtn = e.target.closest('.head-block-btn');
  if (blockBtn){
    const name = blockBtn.dataset.name;
    if (state.blocked.has(name)){ state.blocked.delete(name); showToast(name+' разблокирован'); }
    else { state.blocked.add(name); showToast(name+' заблокирован 🚫'); }
    openChat(state.activeChat); renderBlockedUsers(); renderFeed($('newsFeed'),'news'); renderFriends($('friendSearch').value); saveCurrent();
    return;
  }
  const h = e.target.closest('.post-header');
  if (h && h.dataset.user) openUserPage(h.dataset.user,'messages');
});
function sendMessage(){
  const input = $('msgInput'), text = input.value.trim();
  if (!text || !state.activeChat) return;
  const chat = state.chats.find(c=>c.id===state.activeChat);
  if (state.blocked.has(chat.name)) return;
  chat.messages.push({ id:state.nextMsgId++, mine:true, text, time:nowTime(), edited:false, reactions:{} });
  input.value='';
  renderMessages(); renderChatList(); saveCurrent();
  setTimeout(()=>{ chat.typing=true; renderMessages(); }, 500);
  setTimeout(()=>{
    chat.typing=false;
    chat.messages.push({ id:state.nextMsgId++, mine:false, text:BOT_REPLIES[Math.floor(Math.random()*BOT_REPLIES.length)], time:nowTime(), edited:false, reactions:{} });
    if (state.activeChat===chat.id) renderMessages();
    else { chat.unread++; renderChatList(); }
    saveCurrent();
  }, 1900);
}
$('sendBtn').addEventListener('click', sendMessage);
$('msgInput').addEventListener('keydown', e => { if (e.key==='Enter') sendMessage(); });
$('chatBody').addEventListener('click', e => {
  const reactBtn = e.target.closest('[data-act="react"]');
  const editBtn = e.target.closest('[data-act="edit"]');
  const delBtn = e.target.closest('[data-act="del"]');
  const chip = e.target.closest('.reaction-chip');
  if (reactBtn){ openEmojiPopup(reactBtn,'react',Number(reactBtn.closest('.msg').dataset.mid)); return; }
  if (editBtn){
    const msgEl = editBtn.closest('.msg');
    const chat = state.chats.find(c=>c.id===state.activeChat);
    const msg = chat.messages.find(m=>m.id===Number(msgEl.dataset.mid));
    const el = msgEl.querySelector('.msg-text');
    const ed = document.createElement('textarea');
    ed.className='post-text editing'; ed.value=msg.text;
    el.replaceWith(ed); ed.focus();
    ed.addEventListener('keydown', ev => {
      if (ev.key==='Enter' && !ev.shiftKey){ ev.preventDefault(); msg.text=ed.value.trim()||msg.text; msg.edited=true; renderMessages(); saveCurrent(); }
      if (ev.key==='Escape') renderMessages();
    });
    return;
  }
  if (delBtn){
    const msgEl = delBtn.closest('.msg');
    const chat = state.chats.find(c=>c.id===state.activeChat);
    chat.messages = chat.messages.filter(m=>m.id!==Number(msgEl.dataset.mid));
    renderMessages(); renderChatList(); saveCurrent(); return;
  }
  if (chip) toggleReaction(Number(chip.closest('.msg').dataset.mid), chip.dataset.emo);
});
function toggleReaction(msgId, emoji){
  const chat = state.chats.find(c=>c.id===state.activeChat);
  const msg = chat.messages.find(m=>m.id===msgId);
  const key = msgId+':'+emoji;
  if (state.myReactions.has(key)){
    state.myReactions.delete(key);
    msg.reactions[emoji]--;
    if (msg.reactions[emoji]<=0) delete msg.reactions[emoji];
  } else { state.myReactions.add(key); msg.reactions[emoji]=(msg.reactions[emoji]||0)+1; }
  renderMessages(); saveCurrent();
}

// ─── Эмодзи ───
let popupMode = null, popupTarget = null;
function openEmojiPopup(anchor, mode, msgId, target){
  const popup = $('emojiPopup');
  popupMode = mode; popupTarget = target||null;
  popup.dataset.msgId = msgId||'';
  popup.innerHTML = EMOJIS.map(e=>`<button data-emo="${e}">${e}</button>`).join('');
  popup.hidden = false;
  const r = anchor.getBoundingClientRect(), pw = 260;
  popup.style.left = Math.max(10, Math.min(r.left, window.innerWidth-pw-10))+'px';
  popup.style.top = (r.top-54>10 ? r.top-54 : r.bottom+10)+'px';
}
$('emojiBtn').addEventListener('click', e => {
  e.stopPropagation();
  if (!$('emojiPopup').hidden && popupMode==='insert'){ $('emojiPopup').hidden=true; return; }
  openEmojiPopup($('emojiBtn'),'insert',null,$('msgInput'));
});
$('emojiPopup').addEventListener('click', e => {
  const btn = e.target.closest('[data-emo]');
  if (!btn) return;
  if (popupMode==='insert' && popupTarget){ popupTarget.value += btn.dataset.emo; popupTarget.focus(); }
  else if (popupMode==='react') toggleReaction(Number($('emojiPopup').dataset.msgId), btn.dataset.emo);
  $('emojiPopup').hidden = true;
});
document.addEventListener('click', e => {
  const popup = $('emojiPopup');
  if (!popup.hidden && !popup.contains(e.target) &&
      !e.target.closest('#emojiBtn') && !e.target.closest('#composerEmojiBtn') &&
      !e.target.closest('#composerEmojiBtnP') && !e.target.closest('#favEmojiBtn') &&
      !e.target.closest('[data-act="react"]'))
    popup.hidden = true;
});

// ─── Лайтбокс ───
let lbState = null;
function openLightbox(imgs, startIdx, author){
  if (!imgs || !imgs.length) return;
  lbState = { imgs, idx:Math.max(0,Math.min(startIdx,imgs.length-1)), author };
  renderLightbox(); $('lightbox').hidden = false;
}
function renderLightbox(){
  const { imgs, idx, author } = lbState;
  $('lbImage').src = imgs[idx];
  $('lbCaption').textContent = (author?author+' · ':'')+(idx+1)+' из '+imgs.length;
  $('lbPrevBtn').hidden = imgs.length<2;
  $('lbNextBtn').hidden = imgs.length<2;
}
function lightboxNav(step){
  if (!lbState) return;
  let i = lbState.idx+step;
  if (i<0) i = lbState.imgs.length-1;
  if (i>=lbState.imgs.length) i = 0;
  lbState.idx = i; renderLightbox();
}
function closeLightbox(){ lbState=null; $('lightbox').hidden=true; $('lbImage').src=''; }
document.addEventListener('click', e => {
  const thumb = e.target.closest('.compact-thumb.clickable');
  if (!thumb) return;
  if (thumb.dataset.fav){
    const noteEl = thumb.closest('[data-fid]');
    const note = state.favorites.find(f=>f.id===Number(noteEl.dataset.fid));
    if (note) openLightbox(note.imgs, Number(thumb.dataset.src), 'Избранное');
    return;
  }
  const post = findPost(thumb.closest('.post-card'));
  if (post) openLightbox(post.imgs, Number(thumb.dataset.src), post.author);
});
$('lbCloseBtn').addEventListener('click', closeLightbox);
$('lbPrevBtn').addEventListener('click', ()=>lightboxNav(-1));
$('lbNextBtn').addEventListener('click', ()=>lightboxNav(1));
$('lightbox').addEventListener('click', e => { if (e.target===$('lightbox')) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && !$('lightbox').hidden){ closeLightbox(); return; }
  if (e.key==='ArrowLeft' && !$('lightbox').hidden) lightboxNav(-1);
  if (e.key==='ArrowRight' && !$('lightbox').hidden) lightboxNav(1);
});

// ─── Профиль ───
function applyBanner(){
  const p = state.profile;
  $('banner').style.background = p.bannerPhoto ? `url("${p.bannerPhoto}") center/cover no-repeat` : BANNER_GRADS[p.banner];
  $('bannerPreview').style.background = p.bannerPhoto ? `url("${p.bannerPhoto}") center/cover no-repeat` : BANNER_GRADS[p.banner];
}
function applyAvatar(){
  const p = state.profile;
  const bg = p.avatarPhoto ? `url("${p.avatarPhoto}") center/cover no-repeat` : AVATAR_GRADS[p.avatar];
  $('profileAvatar').style.background = bg;
  $('profileAvatarText').style.display = p.avatarPhoto?'none':'';
  $('profileAvatarText').textContent = initials(p.name);
  $('sidebarAvatar').style.background = bg;
  $('sidebarAvatarText').style.display = p.avatarPhoto?'none':'';
  $('avatarPreview').style.background = bg;
  renderFeed($('newsFeed'),'news');
  renderFeed($('profileFeed'),'profile');
  if (!$('view-user').hidden) renderUserPage();
  renderChatList();
  if (!$('view-friends').hidden) renderFriends($('friendSearch').value);
  if (!$('favPanel').hidden) renderFavorites();
  if (!$('view-settings').hidden) renderBlockedUsers();
}
function renderProfile(){
  const p = state.profile;
  applyBanner(); applyAvatar();
  $('userName').textContent = p.name;
  $('myVerifiedSlot').innerHTML = badgeHtml(ME());
  $('userNick').textContent = '@'+p.nick;
  $('userBio').textContent = p.bio;
  $('statusEmoji').textContent = p.statusEmoji;
  $('statusText').textContent = p.statusText;
  $('infoCity').parentElement.hidden = p.hideCity;
  $('infoBirth').parentElement.hidden = p.hideBirth;
  $('infoSite').parentElement.hidden = p.hideSite;
  $('infoCity').textContent = p.city||'—';
  $('infoBirth').textContent = p.birth ? new Date(p.birth).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}) : '—';
  fillSiteLink($('infoSite'), p.site);
  $('statFriends').textContent = state.friends.size;
  renderTags();
}
function renderTags(){ $('tagsRow').innerHTML = state.profile.tags.map(t=>`<span class="tag">#${escapeHtml(t)}</span>`).join(''); }
function renderTagEditor(){ $('tagEditor').innerHTML = state.profile.tags.map((t,i)=>`<span class="tag">#${escapeHtml(t)}<button class="tag-remove" data-idx="${i}">✕</button></span>`).join(''); }
function loadPhoto(inputId, kind){
  $(inputId).addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value='';
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Нужен файл изображения'); return; }
    if (file.size > 10*1024*1024) { showToast('Файл больше 10 МБ'); return; }
    try {
      const d = await readImageScaled(file, kind==='banner'?1200:320);
      if (kind==='banner'){ state.profile.bannerPhoto=d; applyBanner(); showToast('Обложка обновлена ✨'); }
      else { state.profile.avatarPhoto=d; applyAvatar(); showToast('Фото профиля обновлено ✨'); }
      renderSwatches(); saveCurrent();
    } catch { showToast('Не удалось обработать изображение'); }
  });
}
$('bannerPhotoBtn').addEventListener('click', ()=>$('bannerFile').click());
$('avatarPhotoBtn').addEventListener('click', ()=>$('avatarFile').click());
$('pickBannerBtn').addEventListener('click', ()=>$('bannerFile').click());
$('pickAvatarBtn').addEventListener('click', ()=>$('avatarFile').click());
loadPhoto('bannerFile','banner');
loadPhoto('avatarFile','avatar');
$('removeBannerBtn').addEventListener('click', () => { state.profile.bannerPhoto=null; applyBanner(); renderSwatches(); saveCurrent(); showToast('Фото обложки убрано'); });
$('removeAvatarBtn').addEventListener('click', () => { state.profile.avatarPhoto=null; applyAvatar(); renderSwatches(); saveCurrent(); showToast('Фото профиля убрано'); });
$('editProfileBtn').addEventListener('click', () => {
  const p = state.profile;
  $('editName').value=p.name; $('editNick').value=p.nick; $('editBio').value=p.bio;
  $('editBirth').value=p.birth; $('editCity').value=p.city; $('editSite').value=p.site;
  $('editStatusText').value=p.statusText; $('editStatusEmoji').value=p.statusEmoji;
  $('editHideBirth').checked=!p.hideBirth; $('editHideCity').checked=!p.hideCity; $('editHideSite').checked=!p.hideSite;
  renderTagEditor(); renderSwatches(); applyBanner();
  $('editPanel').hidden = false;
  $('editName').focus();
});
$('cancelProfileBtn').addEventListener('click', () => { $('editPanel').hidden=true; renderProfile(); });
function renderSwatches(){
  $('bannerSwatches').innerHTML = BANNER_GRADS.map((g,i)=>`<button class="swatch ${!state.profile.bannerPhoto&&state.profile.banner===i?'selected':''}" style="background:${g}" data-banner="${i}"></button>`).join('');
  $('avatarSwatches').innerHTML = AVATAR_GRADS.map((g,i)=>`<button class="swatch ${!state.profile.avatarPhoto&&state.profile.avatar===i?'selected':''}" style="background:${g}" data-avatar="${i}"></button>`).join('');
}
$('bannerSwatches').addEventListener('click', e => {
  const sw = e.target.closest('[data-banner]');
  if (sw){ state.profile.bannerPhoto=null; state.profile.banner=Number(sw.dataset.banner); applyBanner(); renderSwatches(); saveCurrent(); }
});
$('avatarSwatches').addEventListener('click', e => {
  const sw = e.target.closest('[data-avatar]');
  if (sw){ state.profile.avatarPhoto=null; state.profile.avatar=Number(sw.dataset.avatar); applyAvatar(); renderSwatches(); saveCurrent(); }
});
$('addProfileTagBtn').addEventListener('click', () => {
  const input = $('editTagInput'), t = input.value.trim();
  if (!t || state.profile.tags.includes(t)) { input.value=''; return; }
  state.profile.tags.push(t); input.value=''; renderTagEditor(); input.focus();
});
$('editTagInput').addEventListener('keydown', e => {
  if (e.key!=='Enter') return;
  e.preventDefault();
  const input = e.target, t = input.value.trim();
  if (!t || state.profile.tags.includes(t)) { input.value=''; return; }
  state.profile.tags.push(t); input.value=''; renderTagEditor(); input.focus();
});
$('tagEditor').addEventListener('click', e => {
  const b = e.target.closest('.tag-remove');
  if (b){ state.profile.tags.splice(Number(b.dataset.idx),1); renderTagEditor(); }
});
$('saveProfileBtn').addEventListener('click', () => {
  const name = $('editName').value.trim(), nick = $('editNick').value.trim().replace(/^@/,'');
  if (!name || !nick) { showToast('Заполните имя и ник'); return; }
  Object.assign(state.profile, {
    name, nick,
    bio:$('editBio').value.trim(), birth:$('editBirth').value,
    city:$('editCity').value.trim(), site:$('editSite').value.trim(),
    statusText:$('editStatusText').value.trim()||state.profile.statusText,
    statusEmoji:$('editStatusEmoji').value.trim()||state.profile.statusEmoji,
    hideBirth:!$('editHideBirth').checked, hideCity:!$('editHideCity').checked, hideSite:!$('editHideSite').checked
  });
  syncSidebar();
  $('profileAvatarText').textContent = initials(state.profile.name);
  $('sidebarAvatarText').textContent = initials(state.profile.name);
  $('editPanel').hidden = true;
  renderProfile(); refreshAllFeeds(); saveCurrent();
  showToast('Профиль сохранён ✔');
});

// ─── Панель верификации (только создатель) ───
function renderVerifPanel(){
  const panel = $('verifPanel');
  if (!panel) return;
  panel.hidden = !isCreator();
  if (!isCreator()) return;

  const v = readVerif();
  $('verifPalette').innerHTML = VERIF_PALETTE.map((p,i)=>
    `<button class="swatch ${v.color===p.bg?'selected':''}" style="background:${p.bg}" title="${p.name}" data-vcolor="${i}"></button>`).join('');

  const users = Object.keys(USERS).filter(n=>n!==ME());
  $('verifUsers').innerHTML = users.length ? users.map(name=>{
    const color = v.users[name];
    return `<div class="verif-user">${avatarHtml(name)}<b>${escapeHtml(name)} <small style="color:var(--text-secondary)">@${USERS[name].nick}</small>${color?badgeHtml(name):''}</b>
      ${VERIF_PALETTE.map((p,i)=>`<button class="swatch ${color===p.bg?'selected':''}" style="background:${p.bg};${color?'':'opacity:0.4'}" title="${color?'Перекрасить в: '+p.name:'Выдать: '+p.name}" data-vuser="${escapeHtml(name)}" data-vcolor="${i}"></button>`).join('')}
      ${color?`<button class="btn-ghost small danger-ghost" data-vremove="${escapeHtml(name)}">✕ Снять</button>`:''}</div>`;
  }).join('') : '<div class="muted">Других пользователей пока нет.</div>';
}
$('verifPalette').addEventListener('click', e => {
  const sw = e.target.closest('[data-vcolor]');
  if (!sw || e.target.closest('[data-vuser]')) return;
  const v = readVerif();
  v.color = VERIF_PALETTE[Number(sw.dataset.vcolor)].bg;
  writeVerif(v);
  renderVerifPanel(); renderProfile(); refreshAllFeeds();
  showToast('Цвет вашей галочки обновлён ✔');
});
$('verifUsers').addEventListener('click', e => {
  const give = e.target.closest('[data-vuser]');
  const remove = e.target.closest('[data-vremove]');
  const v = readVerif();
  if (give){
    const name = give.dataset.vuser;
    v.users[name] = VERIF_PALETTE[Number(give.dataset.vcolor)].bg;
    writeVerif(v);
    renderVerifPanel(); refreshAllFeeds();
    if (!$('view-user').hidden && state.viewingUser===name) renderUserPage();
    showToast(name+' верифицирован ✔');
    return;
  }
  if (remove){
    delete v.users[remove.dataset.vremove];
    writeVerif(v);
    renderVerifPanel(); refreshAllFeeds();
    if (!$('view-user').hidden && state.viewingUser===remove.dataset.vremove) renderUserPage();
    showToast('Галочка снята');
  }
});

// ─── Избранное ───
const favDraft = { imgs: [] };
function renderFavorites(){
  const list = [...state.favorites].sort((a,b)=>b.ts-a.ts);
  $('favList').innerHTML = list.length ? list.map(f => `<article class="post-card compact" data-fid="${f.id}"><div class="post-header">${avatarHtml(ME())}<div><div class="post-author">Только вы 🤫</div><div class="post-meta"><span class="post-time">${timeAgo(f.ts)}</span></div></div></div>${f.text?`<p class="post-text">${linkify(f.text)}</p>`:''}${f.imgs&&f.imgs.length?`<div class="compact-gallery">${f.imgs.map((s,i)=>`<img class="compact-thumb clickable" src="${s}" alt="Фото" data-src="${i}" data-fav="1">`).join('')}</div>`:''}<div class="post-actions"><button class="action-btn danger" data-fact="delete">🗑️ Удалить</button></div></article>`).join('')
    : '<div class="glass" style="padding:24px;text-align:center;color:var(--text-secondary)">Заметок пока нет. Здесь удобно хранить ссылки, идеи и всё, что не хочешь потерять ⭐</div>';
}
function renderFavDraft(){
  const g = $('favGallery');
  g.hidden = !favDraft.imgs.length;
  g.innerHTML = favDraft.imgs.map((s,i)=>`<div class="thumb-item" style="background-image:url('${s}')"><button class="remove-thumb" data-i="${i}" type="button">✕</button></div>`).join('');
}
$('favPhotoBtn').addEventListener('click', ()=>$('favFile').click());
$('favFile').addEventListener('change', async e => {
  const files = Array.from(e.target.files||[]); e.target.value='';
  for (const f of files.slice(0, 3-favDraft.imgs.length)){
    if (!f.type.startsWith('image/')) { showToast('«'+f.name+'» — не изображение'); continue; }
    try { favDraft.imgs.push(await readImageScaled(f,900)); renderFavDraft(); } catch { showToast('«'+f.name+'» не удалось загрузить'); }
  }
});
$('favGallery').addEventListener('click', e => {
  const b = e.target.closest('.remove-thumb');
  if (b){ favDraft.imgs.splice(Number(b.dataset.i),1); renderFavDraft(); }
});
$('favEmojiBtn').addEventListener('click', e => {
  e.stopPropagation(); openEmojiPopup($('favEmojiBtn'),'insert',null,$('favText'));
});
$('favAddBtn').addEventListener('click', () => {
  const text = $('favText').value.trim();
  if (!text && !favDraft.imgs.length) { showToast('Добавьте текст или фото'); return; }
  state.favorites.unshift({ id:state.nextFavId++, text, imgs:[...favDraft.imgs], ts:Date.now() });
  $('favText').value=''; favDraft.imgs=[];
  renderFavDraft(); renderFavorites(); saveCurrent();
  showToast('Сохранено в избранное ⭐');
});
$('favText').addEventListener('keydown', e => { if (e.key==='Enter' && !e.shiftKey){ e.preventDefault(); $('favAddBtn').click(); } });
$('favList').addEventListener('click', e => {
  const btn = e.target.closest('[data-fact]');
  if (!btn) return;
  state.favorites = state.favorites.filter(f=>f.id!==Number(btn.closest('[data-fid]').dataset.fid));
  renderFavorites(); saveCurrent(); showToast('Заметка удалена');
});

// ─── Заблокированные ───
function renderBlockedUsers(){
  const arr = [...state.blocked];
  $('blockedUsers').innerHTML = arr.length
    ? arr.map(name=>`<div class="blocked-user">${avatarHtml(name)}<b>${escapeHtml(name)}</b><button class="btn-ghost" data-unblock="${escapeHtml(name)}">Разблокировать</button></div>`).join('')
    : '<div class="muted">Пока никто не заблокирован.</div>';
}
$('blockedUsers').addEventListener('click', e => {
  const btn = e.target.closest('[data-unblock]');
  if (!btn) return;
  state.blocked.delete(btn.dataset.unblock);
  renderBlockedUsers(); renderChatList(); renderFeed($('newsFeed'),'news'); renderFriends($('friendSearch').value);
  if (state.viewingUser===btn.dataset.unblock) renderUserPage();
  if (state.activeChat){ const chat = state.chats.find(c=>c.id===state.activeChat); if (chat && chat.name===btn.dataset.unblock) openChat(chat.id); }
  saveCurrent(); showToast(btn.dataset.unblock+' разблокирован');
});

// ─── Поделиться ───
$('shareBtn').addEventListener('click', () => {
  const link = 'https://glass.app/'+state.profile.nick;
  if (navigator.clipboard) navigator.clipboard.writeText(link).then(()=>showToast('Ссылка скопирована 🔗')).catch(()=>showToast(link));
  else showToast(link);
});
$('copyNickBtn').addEventListener('click', () => {
  const nick = '@'+state.profile.nick;
  if (navigator.clipboard) navigator.clipboard.writeText(nick).then(()=>showToast('Ник скопирован 📋')).catch(()=>showToast(nick));
  else showToast(nick);
});

// ─── Запуск ───
function init(){
  const session = localStorage.getItem(LS_SESSION);
  if (session && readUsers()[session]){
    authPhoneDigits = session;
    loadAccount(session);
    enterApp();
  } else {
    $('authScreen').hidden = false;
    $('app').hidden = true;
    showAuthStep('phone');
    $('authPhone').focus();
  }
}
init();

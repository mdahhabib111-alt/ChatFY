/* ChatFY - no demo data. Contacts and messages are saved in this browser (localStorage). */

const $ = (id) => document.getElementById(id);
const COLORS = ['#8b5cf6', '#d9779b', '#e08a4f', '#3aa6a0', '#5b8def', '#c4b24a'];

let contacts = load('chatfy_contacts', []);
let messages = load('chatfy_messages', {});
let activeId = null;
let currentFilter = 'all';
const mediaCache = {}; // photos/videos only live for the current session

function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
}
function save() {
    localStorage.setItem('chatfy_contacts', JSON.stringify(contacts));
    localStorage.setItem('chatfy_messages', JSON.stringify(messages));
}
function esc(s) {
    return String(s).replace(/[&<>"']/g, (m) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const getContact = (id) => contacts.find((c) => c.id === id);

/* ---------- Chat list ---------- */
function lastPreview(c) {
    const last = (messages[c.id] || []).slice(-1)[0];
    if (!last) return 'Say hello!';
    if (last.kind === 'image') return '▧ Photo';
    if (last.kind === 'video') return '▷ Video';
    if (last.kind === 'file') return '▤ ' + last.name;
    return last.text;
}

function renderChatList() {
    const list = $('chatList');
    const q = $('searchInput').value.trim().toLowerCase();

    let shown = contacts.filter((c) => c.name.toLowerCase().includes(q));
    if (currentFilter === 'unread') shown = shown.filter((c) => c.unread > 0);
    if (currentFilter === 'online') shown = shown.filter((c) => c.online);

    if (!shown.length) {
        list.innerHTML = contacts.length
            ? '<p class="cf-empty">No matching conversations.</p>'
            : '<p class="cf-empty">No conversations yet.<br>Tap <b>+</b> to add someone.</p>';
        return;
    }

    list.innerHTML = '';
    shown.forEach((c) => {
        const last = (messages[c.id] || []).slice(-1)[0];
        const item = document.createElement('div');
        item.className = 'cf-chat-item' + (c.id === activeId ? ' active' : '');
        item.innerHTML = `
            <div class="avatar" style="background:${c.color}">${esc(c.name[0].toUpperCase())}</div>
            <div class="cf-chat-meta">
                <strong>${esc(c.name)}</strong>
                <small>${esc(lastPreview(c))}</small>
            </div>
            <span class="cf-chat-time">${last ? esc(last.time) : ''}</span>`;
        item.onclick = () => openChat(c.id);
        list.appendChild(item);
    });
}

/* ---------- Open a chat ---------- */
function openChat(id) {
    const c = getContact(id);
    if (!c) return;
    activeId = id;
    c.unread = 0;
    save();

    $('headerAvatar').textContent = c.name[0].toUpperCase();
    $('headerAvatar').style.background = c.color;
    $('headerName').textContent = c.name;
    $('headerStatus').innerHTML = c.online
        ? '<span class="online-dot"></span> Active now'
        : 'Offline';

    $('infoAvatar').textContent = c.name[0].toUpperCase();
    $('infoAvatar').style.background = c.color;
    $('infoName').textContent = c.name;
    $('infoEmail').textContent = c.email;
    $('infoBio').textContent = 'Always connected with friends.';
    $('blockBtn').textContent = c.blocked ? '✓ Unblock Contact' : '⊘ Block Contact';

    document.body.classList.remove('no-chat');
    document.body.classList.add('chat-open');
    renderMessages();
    renderMedia();
    renderChatList();
}

function closeChat() {
    activeId = null;
    document.body.classList.remove('chat-open');
    document.body.classList.add('no-chat');
    renderChatList();
}

/* ---------- Messages ---------- */
function renderMessages() {
    const box = $('messageList');
    const msgs = messages[activeId] || [];
    if (!msgs.length) {
        box.innerHTML = '<p class="cf-empty">No messages yet. Say hello!</p>';
        return;
    }
    box.innerHTML = msgs.map((m, i) => {
        let body;
        const src = mediaCache[activeId + ':' + i];
        if (m.kind === 'image') body = src ? `<img src="${src}" alt="photo">` : '▧ Photo';
        else if (m.kind === 'video') body = src ? `<video src="${src}" controls></video>` : '▷ Video';
        else if (m.kind === 'file') body = '▤ ' + esc(m.name);
        else body = esc(m.text);
        return `<div class="cf-msg sent">${body}<small>${esc(m.time)} ✓✓</small></div>`;
    }).join('');
    $('messagesArea').scrollTop = $('messagesArea').scrollHeight;
}

function renderMedia() {
    const msgs = (messages[activeId] || []).filter((m) => m.kind === 'image' || m.kind === 'video');
    $('mediaGrid').innerHTML = msgs.length
        ? msgs.slice(-6).map((m) => `<div>${m.kind === 'image' ? '▧' : '▷'}</div>`).join('')
        : '<p class="cf-empty small">No shared media</p>';
}

function pushMessage(msg, file) {
    const c = getContact(activeId);
    if (!c) return;
    if (c.blocked) { alert('You blocked this contact. Unblock to send messages.'); return; }
    msg.time = nowTime();
    (messages[activeId] ||= []).push(msg);
    if (file) mediaCache[activeId + ':' + (messages[activeId].length - 1)] = URL.createObjectURL(file);
    save();
    renderMessages();
    renderMedia();
    renderChatList();
}

function sendText() {
    const input = $('messageInput');
    const text = input.value.trim();
    if (!text || !activeId) return;
    pushMessage({ kind: 'text', text });
    input.value = '';
}

$('sendBtn').onclick = sendText;
$('messageInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendText(); });

/* ---------- Emoji + attachments ---------- */
$('emojiBtn').onclick = (e) => { e.stopPropagation(); $('emojiPicker').classList.toggle('open'); };
$('emojiPicker').querySelectorAll('button').forEach((b) => {
    b.onclick = () => { $('messageInput').value += b.textContent; $('messageInput').focus(); };
});
$('attachBtn').onclick = (e) => { e.stopPropagation(); $('attachmentOptions').classList.toggle('open'); };
document.addEventListener('click', () => {
    $('emojiPicker').classList.remove('open');
    $('attachmentOptions').classList.remove('open');
});

$('imageBtn').onclick = () => $('imageInput').click();
$('videoBtn').onclick = () => $('videoInput').click();
$('fileBtn').onclick = () => $('fileInput').click();

[['imageInput', 'image'], ['videoInput', 'video'], ['fileInput', 'file']].forEach(([id, kind]) => {
    $(id).onchange = (e) => {
        const f = e.target.files[0];
        if (f && activeId) pushMessage({ kind, name: f.name }, kind === 'file' ? null : f);
        e.target.value = '';
    };
});

/* ---------- Add contact modal ---------- */
function openModal() {
    $('modalMessage').textContent = '';
    $('contactModal').classList.add('open');
    $('contactEmail').focus();
}
function closeModal() { $('contactModal').classList.remove('open'); }

$('newChatBtn').onclick = openModal;
$('emptyAddBtn').onclick = openModal;
$('contactsBtn').onclick = openModal;
$('modalClose').onclick = closeModal;
$('contactModal').addEventListener('click', (e) => { if (e.target === $('contactModal')) closeModal(); });

$('addContactBtn').onclick = () => {
    const email = $('contactEmail').value.trim().toLowerCase();
    let name = $('contactName').value.trim();
    const note = $('modalMessage');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { note.textContent = 'Please enter a valid email address.'; return; }
    if (contacts.some((c) => c.email === email)) { note.textContent = 'This contact is already added.'; return; }
    if (!name) name = email.split('@')[0];

    const c = {
        id: Date.now().toString(),
        name, email,
        color: COLORS[contacts.length % COLORS.length],
        unread: 0, online: false, blocked: false
    };
    contacts.unshift(c);
    save();
    $('contactEmail').value = '';
    $('contactName').value = '';
    closeModal();
    openChat(c.id);
};

/* ---------- Search, filters ---------- */
$('searchInput').oninput = renderChatList;
document.querySelectorAll('.filter').forEach((btn) => {
    btn.onclick = () => {
        document.querySelectorAll('.filter').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderChatList();
    };
});

/* ---------- Info panel, block, delete ---------- */
$('closeInfoBtn').onclick = () => document.body.classList.add('info-hidden');
$('infoToggleBtn').onclick = () => document.body.classList.toggle('info-hidden');
$('backBtn').onclick = closeChat;

$('blockBtn').onclick = () => {
    const c = getContact(activeId);
    if (!c) return;
    c.blocked = !c.blocked;
    save();
    $('blockBtn').textContent = c.blocked ? '✓ Unblock Contact' : '⊘ Block Contact';
};

$('deleteBtn').onclick = () => {
    const c = getContact(activeId);
    if (!c || !confirm('Delete ' + c.name + ' and all messages?')) return;
    contacts = contacts.filter((x) => x.id !== c.id);
    delete messages[c.id];
    save();
    closeChat();
};

/* ---------- Theme + settings ---------- */
if (localStorage.getItem('chatfy_theme') === 'light') document.body.classList.add('light');
$('themeBtn').onclick = () => {
    document.body.classList.toggle('light');
    localStorage.setItem('chatfy_theme', document.body.classList.contains('light') ? 'light' : 'dark');
};
$('settingsBtn').onclick = () => alert('Settings coming soon.');
$('messageSearchBtn').onclick = () => {
    const q = prompt('Search in this chat:');
    if (!q) return;
    const hits = (messages[activeId] || []).filter((m) => (m.text || '').toLowerCase().includes(q.toLowerCase()));
    alert(hits.length ? hits.length + ' message(s) found.' : 'No messages found.');
};

/* ---------- Start ---------- */
renderChatList();

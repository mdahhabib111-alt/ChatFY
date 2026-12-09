
// ======================================
// ChatFY - Main JavaScript
// ======================================

// DEMO CONTACTS
const chats = [
    {
        id: 1,
        name: "Rahim Ahmed",
        email: "rahim@gmail.com",
        avatar: "R",
        color: "#7858dc",
        online: true,
        unread: 2,
        bio: "Always connected with friends.",
        lastMessage: "Hey! How are you?",
        time: "09:30",
        messages: [
            { sender: "them", text: "Hello Ahsan! 👋", time: "09:25" },
            { sender: "them", text: "How are you today?", time: "09:26" },
            { sender: "me", text: "I'm fine! What about you? 😊", time: "09:28" },
            { sender: "them", text: "Hey! How are you?", time: "09:30" }
        ]
    },
    {
        id: 2,
        name: "Karim Hasan",
        email: "karim@gmail.com",
        avatar: "K",
        color: "#d17a9e",
        online: true,
        unread: 0,
        bio: "Enjoying life and technology.",
        lastMessage: "Sent a photo 📷",
        time: "09:15",
        messages: [
            { sender: "them", text: "Check out this photo!", time: "09:10" },
            { sender: "me", text: "Looks great! 🔥", time: "09:15" }
        ]
    },
    {
        id: 3,
        name: "Sadia Akter",
        email: "sadia@gmail.com",
        avatar: "S",
        color: "#dd8b53",
        online: false,
        unread: 0,
        bio: "Stay positive and keep smiling.",
        lastMessage: "See you soon!",
        time: "Yesterday",
        messages: [
            { sender: "them", text: "See you soon! ❤️", time: "Yesterday" }
        ]
    },
    {
        id: 4,
        name: "Nafis Rahman",
        email: "nafis@gmail.com",
        avatar: "N",
        color: "#3b9d9c",
        online: false,
        unread: 0,
        bio: "Developer and tech enthusiast.",
        lastMessage: "Nice work!",
        time: "Monday",
        messages: [
            { sender: "them", text: "Nice work! 👏", time: "Monday" }
        ]
    }
];

let activeChatId = 1;
let activeFilter = "all";
let blockedContacts = new Set();

const $ = (id) => document.getElementById(id);

const chatList = $("chatList");
const messageList = $("messageList");
const messageInput = $("messageInput");

// ======================================
// HELPER FUNCTIONS
// ======================================

function getActiveChat() {
    return chats.find(chat => chat.id === activeChatId);
}

function currentTime() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ======================================
// RENDER CHAT LIST
// ======================================

function renderChats() {
    const search = $("searchInput").value.toLowerCase();

    const filteredChats = chats.filter(chat => {
        const matchesSearch =
            chat.name.toLowerCase().includes(search) ||
            chat.email.toLowerCase().includes(search);

        const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "unread" && chat.unread > 0) ||
            (activeFilter === "online" && chat.online);

        return matchesSearch && matchesFilter;
    });

    chatList.innerHTML = "";

    if (filteredChats.length === 0) {
        chatList.innerHTML =
            '<p style="text-align:center;color:var(--muted);padding:25px;font-size:12px;">No conversations found.</p>';
        return;
    }

    filteredChats.forEach(chat => {
        const item = document.createElement("div");

        item.className =
            "chat-item" + (chat.id === activeChatId ? " active" : "");

        item.innerHTML = `
            <div class="avatar" style="background:${chat.color}">
                ${escapeHTML(chat.avatar)}
            </div>

            <div class="chat-details">
                <h4>${escapeHTML(chat.name)}</h4>
                <p>${escapeHTML(chat.lastMessage)}</p>
            </div>

            <div class="chat-meta">
                <small>${escapeHTML(chat.time)}</small>
                ${chat.unread > 0
                    ? `<span class="unread-badge">${chat.unread}</span>`
                    : ""}
            </div>
        `;

        item.addEventListener("click", () => {
            openChat(chat.id);
        });

        chatList.appendChild(item);
    });
}

// ======================================
// OPEN CHAT
// ======================================

function openChat(id) {
    const chat = chats.find(item => item.id === id);

    if (!chat || blockedContacts.has(id)) return;

    activeChatId = id;
    chat.unread = 0;

    $("headerName").textContent = chat.name;
    $("headerAvatar").textContent = chat.avatar;
    $("headerAvatar").style.background = chat.color;

    $("headerStatus").innerHTML = chat.online
        ? '<span class="online-dot"></span> Active now'
        : "Offline";

    $("infoName").textContent = chat.name;
    $("infoEmail").textContent = chat.email;
    $("infoAvatar").textContent = chat.avatar;
    $("infoAvatar").style.background = chat.color;
    $("infoBio").textContent = chat.bio;

    $("blockBtn").textContent = "⊘ Block Contact";

    renderMessages();
    renderChats();
}

// ======================================
// RENDER MESSAGES
// ======================================

function renderMessages() {
    const chat = getActiveChat();

    if (!chat) return;

    messageList.innerHTML = "";

    chat.messages.forEach(message => {
        const row = document.createElement("div");

        row.className =
            "message-row " +
            (message.sender === "me" ? "sent" : "received");

        const avatar = message.sender === "them"
            ? `<div class="message-avatar">${escapeHTML(chat.avatar)}</div>`
            : "";

        let content = "";

        if (message.type === "image") {
            content = `
                <a href="${message.url}" target="_blank">
                    <img class="message-media"
                         src="${message.url}" alt="Shared image">
                </a>
            `;
        } else if (message.type === "video") {
            content = `
                <video class="message-video" controls>
                    <source src="${message.url}" type="${escapeHTML(message.mimeType || "video/mp4")}">
                </video>
            `;
        } else if (message.type === "file") {
            content = `
                <a class="file-link" href="${message.url}" download="${escapeHTML(message.name)}">
                    📎 ${escapeHTML(message.name)}
                </a>
            `;
        } else {
            content = escapeHTML(message.text);
        }

        row.innerHTML = `
            ${avatar}
            <div class="message-content">
                <div class="message-bubble">${content}</div>
                <div class="message-time">
                    ${escapeHTML(message.time)}
                    ${message.sender === "me" ? " ✓✓" : ""}
                </div>
            </div>
        `;

        messageList.appendChild(row);
    });

    const area = $("messagesArea");
    area.scrollTop = area.scrollHeight;
}

// ======================================
// SEND TEXT MESSAGE
// ======================================

function sendMessage() {
    const text = messageInput.value.trim();
    const chat = getActiveChat();

    if (!text || !chat) return;

    if (blockedContacts.has(chat.id)) {
        alert("This contact is blocked.");
        return;
    }

    const message = {
        sender: "me",
        text: text,
        time: currentTime()
    };

    chat.messages.push(message);
    chat.lastMessage = text;
    chat.time = currentTime();

    messageInput.value = "";

    renderMessages();
    renderChats();
}

$("sendBtn").addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

// ======================================
// EMOJI PICKER
// ======================================

$("emojiBtn").addEventListener("click", () => {
    $("emojiPicker").classList.toggle("show");
    $("attachmentOptions").classList.remove("show");
});

document.querySelectorAll(".emoji-picker button").forEach(button => {
    button.addEventListener("click", () => {
        messageInput.value += button.textContent;
        messageInput.focus();
        $("emojiPicker").classList.remove("show");
    });
});

// ======================================
// ATTACHMENT MENU
// ======================================

$("attachBtn").addEventListener("click", () => {
    $("attachmentOptions").classList.toggle("show");
    $("emojiPicker").classList.remove("show");
});

$("imageBtn").addEventListener("click", () => {
    $("imageInput").click();
});

$("videoBtn").addEventListener("click", () => {
    $("videoInput").click();
});

$("fileBtn").addEventListener("click", () => {
    $("fileInput").click();
});

function sendFile(file, type) {
    if (!file) return;

    const chat = getActiveChat();

    if (!chat) return;

    if (blockedContacts.has(chat.id)) {
        alert("This contact is blocked.");
        return;
    }

    const maxSize = 50 * 1024 * 1024;

    if (file.size > maxSize) {
        alert("File size must be 50 MB or less.");
        return;
    }

    const url = URL.createObjectURL(file);

    chat.messages.push({
        sender: "me",
        type: type,
        url: url,
        name: file.name,
        mimeType: file.type,
        time: currentTime()
    });

    chat.lastMessage =
        type === "image" ? "📷 Photo" :
        type === "video" ? "🎬 Video" :
        "📎 " + file.name;

    chat.time = currentTime();

    renderMessages();
    renderChats();

    $("attachmentOptions").classList.remove("show");
}

$("imageInput").addEventListener("change", event => {
    const file = event.target.files[0];

    if (file) sendFile(file, "image");

    event.target.value = "";
});

$("videoInput").addEventListener("change", event => {
    const file = event.target.files[0];

    if (file) sendFile(file, "video");

    event.target.value = "";
});

$("fileInput").addEventListener("change", event => {
    const file = event.target.files[0];

    if (file) sendFile(file, "file");

    event.target.value = "";
});

// ======================================
// SEARCH CHATS
// ======================================

$("searchInput").addEventListener("input", renderChats);

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        activeFilter = button.dataset.filter;

        renderChats();
    });
});

// ======================================
// ADD CONTACT
// ======================================

$("newChatBtn").addEventListener("click", () => {
    $("contactModal").classList.add("show");
    $("modalMessage").textContent = "";
});

$("modalClose").addEventListener("click", () => {
    $("contactModal").classList.remove("show");
});

$("contactModal").addEventListener("click", event => {
    if (event.target === $("contactModal")) {
        $("contactModal").classList.remove("show");
    }
});

$("addContactBtn").addEventListener("click", () => {
    const email = $("contactEmail").value.trim().toLowerCase();
    const name = $("contactName").value.trim();

    if (!email || !name) {
        $("modalMessage").textContent =
            "Please enter both name and email.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        $("modalMessage").textContent =
            "Please enter a valid email address.";
        return;
    }

    if (chats.some(chat => chat.email === email)) {
        $("modalMessage").textContent =
            "This contact already exists.";
        return;
    }

    const newChat = {
        id: Date.now(),
        name: name,
        email: email,
        avatar: name.charAt(0).toUpperCase(),
        color: "#7655dc",
        online: false,
        unread: 0,
        bio: "New ChatFY contact.",
        lastMessage: "Start a conversation!",
        time: "Now",
        messages: []
    };

    chats.unshift(newChat);

    $("contactEmail").value = "";
    $("contactName").value = "";
    $("contactModal").classList.remove("show");

    openChat(newChat.id);
});

// ======================================
// THEME SWITCH
// ======================================

$("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("light");

    const isLight = document.body.classList.contains("light");

    $("themeBtn").textContent = isLight ? "☾" : "☼";
    localStorage.setItem("chatfy-theme", isLight ? "light" : "dark");
});

if (localStorage.getItem("chatfy-theme") === "light") {
    document.body.classList.add("light");
    $("themeBtn").textContent = "☾";
}

// ======================================
// BLOCK CONTACT
// ======================================

$("blockBtn").addEventListener("click", () => {
    const chat = getActiveChat();

    if (!chat) return;

    if (blockedContacts.has(chat.id)) {
        blockedContacts.delete(chat.id);
        $("blockBtn").textContent = "⊘ Block Contact";
        alert("Contact unblocked in this demo.");
    } else {
        blockedContacts.add(chat.id);
        $("blockBtn").textContent = "Unblock Contact";
        alert("Contact blocked in this demo.");
    }
});

// ======================================
// OTHER BUTTONS
// ======================================

$("contactsBtn").addEventListener("click", () => {
    alert("Your contacts will appear in this section.");
});

$("settingsBtn").addEventListener("click", () => {
    alert("ChatFY settings will be added in a future update.");
});

$("messageSearchBtn").addEventListener("click", () => {
    const query = prompt("Search in this conversation:");

    if (!query) return;

    const chat = getActiveChat();

    const found = chat.messages.filter(message =>
        (message.text || "").toLowerCase().includes(query.toLowerCase())
    );

    alert(
        found.length
            ? found.map(message => message.text).join("\n")
            : "No matching messages found."
    );
});

$("closeInfoBtn").addEventListener("click", () => {
    document.querySelector(".info-panel").style.display = "none";
});

// ======================================
// INITIALIZE CHATFY
// ======================================

renderChats();
openChat(1);

console.log("ChatFY initialized successfully!");

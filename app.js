import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, onSnapshot, updateDoc, doc, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAWq8PuADSEIXsDBIJ5QBu8XBGcu6SXu8s",
  authDomain: "itil-c478a.firebaseapp.com",
  projectId: "itil-c478a",
  storageBucket: "itil-c478a.firebasestorage.app",
  messagingSenderId: "201162926605",
  appId: "1:201162926605:web:a08eb5cccac6b20bd9c344"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const authScreen = document.getElementById('auth-screen');
const clientScreen = document.getElementById('client-screen');
const agentScreen = document.getElementById('agent-screen');
const userInfo = document.getElementById('user-info');
const userEmailSpan = document.getElementById('user-email');
const userRoleSpan = document.getElementById('user-role');

let currentFilter = 'all'; // Хранит состояние фильтра ('all' или 'ny')

// --- AUTH ---
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    signInWithEmailAndPassword(auth, email, password).catch(err => {
        document.getElementById('auth-error').innerText = "Kunne ikke logge inn. Sjekk legitimasjon.";
    });
});
document.getElementById('logout-btn').addEventListener('click', () => { signOut(auth); });

onAuthStateChanged(auth, (user) => {
    if (user) {
        userEmailSpan.innerText = user.email;
        if (user.email.includes('it-support')) {
            userRoleSpan.innerText = 'IT-Saksbehandler';
            showScreen('agent');
            loadAgentTickets();
        } else {
            userRoleSpan.innerText = 'Ansatt';
            showScreen('client');
            loadClientTickets(user.uid);
        }
    } else {
        showScreen('auth');
    }
});

function showScreen(screen) {
    authScreen.classList.add('hidden'); clientScreen.classList.add('hidden'); agentScreen.classList.add('hidden'); userInfo.classList.add('hidden');
    if (screen === 'auth') authScreen.classList.remove('hidden');
    if (screen === 'client') { clientScreen.classList.remove('hidden'); userInfo.classList.remove('hidden'); }
    if (screen === 'agent') { agentScreen.classList.remove('hidden'); userInfo.classList.remove('hidden'); }
}

// --- СЛУШАТЕЛИ ФИЛЬТРОВ ДЛЯ АДМИНА ---
document.getElementById('filter-all').addEventListener('click', (e) => { setFilter('all', e.target); });
document.getElementById('filter-ny').addEventListener('click', (e) => { setFilter('ny', e.target); });

function setFilter(filterValue, targetButton) {
    currentFilter = filterValue;
    document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
    targetButton.classList.add('active');
    loadAgentTickets(); // Перезагружаем список с учетом фильтра
}

// --- ОПЕРАЦИИ ITIL ---
document.getElementById('ticket-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await addDoc(collection(db, "tickets"), {
            userId: auth.currentUser.uid,
            userEmail: auth.currentUser.email,
            title: document.getElementById('ticket-title').value,
            category: document.getElementById('ticket-category').value,
            priority: document.getElementById('ticket-priority').value, // Приоритет
            description: document.getElementById('ticket-desc').value,
            status: "Ny",
            createdAt: new Date()
        });
        document.getElementById('ticket-form').reset();
    } catch (err) { console.error(err); }
});

// Рендеринг для Сотрудника
function loadClientTickets(uid) {
    const q = query(collection(db, "tickets"), where("userId", "==", uid), orderBy("createdAt", "desc"));
    onSnapshot(q, (snapshot) => {
        const list = document.getElementById('client-tickets-list');
        if (snapshot.empty) { list.innerHTML = "<p>Du har ingen registrerte saker.</p>"; return; }
        
        list.innerHTML = snapshot.docs.map(docSnap => {
            const t = docSnap.data();
            return `
                <div class="ticket-row">
                    <div class="ticket-info-block">
                        <h4>${t.title}</h4>
                        <p style="margin: 5px 0; font-size:0.9rem;">${t.description}</p>
                        <div class="meta-tags">
                            <span>${t.category}</span>
                            <span class="prio-indicator p-${t.priority}">Prio: ${t.priority}</span>
                        </div>
                    </div>
                    <div class="ticket-status-block">
                        <span class="status-badge">${t.status}</span>
                    </div>
                </div>
            `;
        }).join('');
    });
}

// Рендеринг для IT-Консультанта (с поддержкой динамической фильтрации)
function loadAgentTickets() {
    const q = query(collection(db, "tickets"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snapshot) => {
        const list = document.getElementById('agent-tickets-list');
        list.innerHTML = "";
        
        snapshot.forEach(docSnap => {
            const t = docSnap.data();
            const id = docSnap.id;
            
            // Логика фильтрации на клиенте
            if (currentFilter === 'ny' && t.status !== 'Ny') return;

            const row = document.createElement('div');
            row.className = 'ticket-row';
            row.innerHTML = `
                <div class="ticket-info-block">
                    <h4>${t.title}</h4>
                    <p style="margin: 5px 0; font-size:0.9rem;">${t.description}</p>
                    <div class="meta-tags">
                        <span>👤 ${t.userEmail}</span>
                        <span>${t.category}</span>
                        <span class="prio-indicator p-${t.priority}">Prio: ${t.priority}</span>
                    </div>
                </div>
                <div class="ticket-status-block">
                    <span class="status-badge" style="background:${t.status==='Ny'?'#ffebee':'#e8f5e9'}">${t.status}</span>
                    <div style="display:flex; gap:5px;">
                        <button class="btn-action-small" onclick="updateStatus('${id}', 'Under behandling')">Behandle</button>
                        <button class="btn-action-small" onclick="updateStatus('${id}', 'Løst')">Løs</button>
                    </div>
                </div>
            `;
            list.appendChild(row);
        });
        if(list.innerHTML === "") list.innerHTML = "<p>Ingen saker matcher valgt filter.</p>";
    });
}

window.updateStatus = async (id, newStatus) => {
    try { await updateDoc(doc(db, "tickets", id), { status: newStatus }); } catch(e) { console.error(e); }
};


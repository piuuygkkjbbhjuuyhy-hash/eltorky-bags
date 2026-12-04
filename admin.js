import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, query, orderBy, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAihHqiWdwVQNcuEy7wZ1i_GO2-jnF9cQA",
  authDomain: "eltorky-bags.firebaseapp.com",
  projectId: "eltorky-bags",
  storageBucket: "eltorky-bags.firebasestorage.app",
  messagingSenderId: "14416934361",
  appId: "1:14416934361:web:932d448d3dd58c0289d5c8",
  measurementId: "G-RDE1HRD1JF"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const ordersContainer = document.getElementById('ordersContainer');

// متابعة حالة تسجيل الدخول
onAuthStateChanged(auth, (user) => {
    if (user) {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        listenToOrders();
    } else {
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
    }
});

// تسجيل الدخول
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        loginError.textContent = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
    }
});

// تسجيل الخروج
logoutBtn.addEventListener('click', () => signOut(auth));

// جلب الأوردرات لحظياً من Firestore
function listenToOrders() {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    
    onSnapshot(q, (snapshot) => {
        ordersContainer.innerHTML = '';
        let total = 0, pending = 0, confirmed = 0;

        snapshot.forEach((orderDoc) => {
            total++;
            const data = orderDoc.data();
            const isConfirmed = data.status === "تم التأكيد";
            if (isConfirmed) confirmed++; else pending++;

            // تنسيق التاريخ
            let dateStr = 'الآن';
            if (data.createdAt) {
                dateStr = data.createdAt.toDate().toLocaleString('ar-EG', {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                });
            }

            // تجهيز رقم الواتساب المصري
            const cleanPhone = data.clientPhone.replace(/^0/, '20');
            const waText = encodeURIComponent(`أهلاً أستاذ ${data.clientName}، مع حضرتك شركة التركي للشنط البلاستيك بخصوص تأكيد أوردرك (${data.quantity} كيلو).`);

            const card = document.createElement('div');
            card.className = 'order-card';
            card.innerHTML = `
                <div>
                    <div class="order-header">
                        <div>
                            <div class="client-name">${data.clientName}</div>
                            <div class="order-date">${dateStr} • ${data.clientPhone}</div>
                        </div>
                        <span class="badge ${isConfirmed ? 'confirmed' : 'pending'}">${data.status}</span>
                    </div>
                    <ul class="specs-list">
                        <li><strong>الكمية:</strong> <span>${data.quantity} كيلو</span></li>
                        <li><strong>نوع اليد:</strong> <span>${data.handleType}</span></li>
                        <li><strong>الطباعة:</strong> <span>${data.printSide}</span></li>
                        <li><strong>لون الشنطة:</strong> <span>${data.bagColor}</span></li>
                        <li><strong>لون الطباعة:</strong> <span>${data.printColor}</span></li>
                        <li><strong>الكسرة:</strong> <span>${data.gussetType}</span></li>
                        <li><strong>الإكلاشيه:</strong> <span>${data.clicheStatus}</span></li>
                    </ul>
                    ${data.notes ? `<div class="notes-box"><strong>ملاحظات:</strong> ${data.notes}</div>` : ''}
                </div>
                <div class="actions">
                    <button class="action-btn confirm-btn" data-id="${orderDoc.id}" ${isConfirmed ? 'disabled' : ''}>
                        ${isConfirmed ? '✓ تم التأكيد' : 'تأكيد الأوردر'}
                    </button>
                    <a href="https://wa.me/${cleanPhone}?text=${waText}" target="_blank" class="action-btn wa-btn">
                        واتساب العميل
                    </a>
                </div>
            `;
            ordersContainer.appendChild(card);
        });

        // تحديث العدادات
        document.getElementById('totalOrders').textContent = total;
        document.getElementById('pendingOrders').textContent = pending;
        document.getElementById('confirmedOrders').textContent = confirmed;

        // تفعيل أزرار التأكيد
        document.querySelectorAll('.confirm-btn:not([disabled])').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                btn.textContent = 'جاري التأكيد...';
                await updateDoc(doc(db, "orders", id), { status: "تم التأكيد" });
            });
        });
    });
}
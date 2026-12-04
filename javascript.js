// استيراد دوال Firebase عبر CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ==========================================
// 1. إعدادات مشروع Firebase الخاصة بك (جاهزة)
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAihHqiWdwVQNcuEy7wZ1i_GO2-jnF9cQA",
  authDomain: "eltorky-bags.firebaseapp.com",
  projectId: "eltorky-bags",
  storageBucket: "eltorky-bags.firebasestorage.app",
  messagingSenderId: "14416934361",
  appId: "1:14416934361:web:932d448d3dd58c0289d5c8",
  measurementId: "G-RDE1HRD1JF"
};

// تهيئة التطبيق وقاعدة البيانات
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==========================================
// 2. التعامل مع إرسال الفورم
// ==========================================
const orderForm = document.getElementById('orderForm');
const submitBtn = document.getElementById('submitBtn');
const statusMessage = document.getElementById('statusMessage');

orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // تغيير حالة الزر أثناء الإرسال
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>جاري إرسال طلبك...</span>';
    statusMessage.className = 'status-message';
    statusMessage.style.display = 'none';

    // تجميع البيانات من الحقول
    const orderData = {
        clientName: document.getElementById('clientName').value.trim(),
        clientPhone: document.getElementById('clientPhone').value.trim(),
        quantity: Number(document.getElementById('quantity').value),
        handleType: document.querySelector('input[name="handleType"]:checked').value,
        printSide: document.querySelector('input[name="printSide"]:checked').value,
        bagColor: document.getElementById('bagColor').value.trim(),
        printColor: document.getElementById('printColor').value.trim(),
        gussetType: document.querySelector('input[name="gussetType"]:checked').value,
        clicheStatus: document.querySelector('input[name="clicheStatus"]:checked').value,
        notes: document.getElementById('notes').value.trim(),
        status: "قيد المراجعة",
        createdAt: serverTimestamp()
    };

    try {
        // حفظ الأوردر في Collection باسم "orders"
        const docRef = await addDoc(collection(db, "orders"), orderData);
        
        // إظهار رسالة النجاح
        statusMessage.textContent = `تم استلام طلبك بنجاح! رقم المرجع: ${docRef.id.slice(0, 6)}`;
        statusMessage.classList.add('success');
        
        // تفريغ الفورم بعد النجاح
        orderForm.reset();

    } catch (error) {
        console.error("Error adding order: ", error);
        statusMessage.textContent = "حدث خطأ أثناء إرسال الطلب، تأكد من اتصال الإنترنت وحاول مرة أخرى.";
        statusMessage.classList.add('error');
    } finally {
        // إعادة الزر لوضعه الطبيعي
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>إرسال الطلب الآن</span>';
    }
});
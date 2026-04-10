const API_BASE = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const btnCreate = document.getElementById('btn-create');
    const btnHistory = document.getElementById('btn-history');
    const secCreate = document.getElementById('sec-create');
    const secHistory = document.getElementById('sec-history');
    const itemsContainer = document.getElementById('items-container');
    const btnAddMore = document.getElementById('btn-add-more');
    const totalVal = document.getElementById('total-val');
    const invoiceForm = document.getElementById('invoice-form');
    const historyContainer = document.getElementById('history-container');

    // التحكم في التبويبات
    btnCreate.addEventListener('click', () => {
        secCreate.classList.remove('hidden');
        secHistory.classList.add('hidden');
        btnCreate.classList.add('active');
        btnHistory.classList.remove('active');
    });

    btnHistory.addEventListener('click', () => {
        secCreate.classList.add('hidden');
        secHistory.classList.remove('hidden');
        btnHistory.classList.add('active');
        btnCreate.classList.remove('active');
        fetchHistory();
    });

    // إضافة صف جديد
    function addRow() {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <input type="text" class="i-name" placeholder="اسم المنتج" required>
            <input type="number" class="i-qty" min="1" value="1" required>
            <input type="number" class="i-price" min="0" step="0.5" placeholder="0.00" required>
        `;
        
        row.querySelectorAll('input').forEach(inp => inp.addEventListener('input', calcTotal));
        itemsContainer.appendChild(row);
        row.style.animation = "fadeIn 0.3s ease";
    }

    // حساب المجموع الديناميكي
    function calcTotal() {
        let sum = 0;
        document.querySelectorAll('.item-row').forEach(row => {
            const q = parseFloat(row.querySelector('.i-qty').value) || 0;
            const p = parseFloat(row.querySelector('.i-price').value) || 0;
            sum += (q * p);
        });
        totalVal.value = sum.toLocaleString('ar-EG') + ' ج.م';
        totalVal.setAttribute('data-raw-total', sum); // حفظ الرقم الخام للإرسال
    }

    btnAddMore.addEventListener('click', addRow);
    addRow(); // تهيئة بصف فارغ

    // إرسال البيانات للباك إند
    invoiceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const items = [];
        document.querySelectorAll('.item-row').forEach(row => {
            items.push({
                name: row.querySelector('.i-name').value,
                qty: parseFloat(row.querySelector('.i-qty').value),
                price: parseFloat(row.querySelector('.i-price').value)
            });
        });
        
        const total = parseFloat(totalVal.getAttribute('data-raw-total')) || 0;

        try {
            const res = await fetch(`${API_BASE}/invoices`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items, total })
            });
            if (res.ok) {
                alert('تم حفظ الفاتورة بنجاح!');
                itemsContainer.innerHTML = '';
                addRow();
                calcTotal();
            }
        } catch (err) {
            alert('حدث خطأ في الاتصال بالخادم، تأكد من تشغيل ملف البايثون.');
        }
    });

    // جلب سجل المعاملات
    async function fetchHistory() {
        historyContainer.innerHTML = '<p style="text-align:center; color:#d4af37;">جاري التحميل...</p>';
        try {
            const res = await fetch(`${API_BASE}/invoices`);
            const data = await res.json();
            historyContainer.innerHTML = '';
            
            if (data.length === 0) {
                historyContainer.innerHTML = '<p style="text-align:center; color:#888;">لا توجد فواتير سابقة.</p>';
                return;
            }
            
            data.forEach(inv => {
                const div = document.createElement('div');
                div.className = 'history-card';
                div.innerHTML = `
                    <div>
                        <div class="history-id">رقم الفاتورة #${inv.id}</div>
                        <div style="font-size: 0.85rem; color: #888;">${inv.date}</div>
                    </div>
                    <div class="history-total">${inv.total.toLocaleString('ar-EG')} ج.م</div>
                `;
                historyContainer.appendChild(div);
            });
        } catch (err) {
            historyContainer.innerHTML = '<p style="text-align:center; color:red;">فشل جلب البيانات، تأكد من الخادم.</p>';
        }
    }
});

// موديول تواصل العملاء المستقل (admin/messages.js)
let clientMessages = [];

function buildMessagesUI() {
  const panel = document.getElementById('panel-messages');
  if (!panel || panel.dataset.ready) return;
  panel.dataset.ready = '1';

  panel.innerHTML = `
    <div class="card">
      <div class="panel-header">
        <h2>📩 رسائل وشكاوى العملاء</h2>
        <button class="btn-add" style="background:var(--navy);" onclick="loadMessages()">🔄 تحديث</button>
      </div>
      <div class="filters-row">
        <input type="text" id="filter-msg-search" placeholder="🔍 ابحث بالاسم أو الهاتف أو النص..." oninput="renderMessages()" />
        <select id="filter-msg-type" onchange="renderMessages()">
          <option value="all">كل الأنواع</option>
          <option value="رسالة">💬 رسالة</option>
          <option value="شكوى">⚠️ شكوى</option>
          <option value="إضافة مكان">🏪 إضافة مكان</option>
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>الحالة</th>
              <th>العميل</th>
              <th>الهاتف</th>
              <th>النوع</th>
              <th>مقتطف من النص</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody id="tbody-messages"></tbody>
        </table>
      </div>
    </div>
  `;

  // حقن نافذة عرض النص الكامل للرسالة
  if (!document.getElementById('msg-view-modal')) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-overlay" id="msg-view-modal" onclick="if(event.target===this) closeModal('msg-view-modal')">
        <div class="modal-box">
          <div class="modal-head">
            <h3>📩 تفاصيل رسالة العميل</h3>
            <button class="close-modal" onclick="closeModal('msg-view-modal')">✕</button>
          </div>
          <div class="modal-body" id="msg-view-body"></div>
        </div>
      </div>
    `);
  }
}

async function loadMessages() {
  buildMessagesUI();
  const { data, error } = await db
    .from('contact_messages')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Messages Error:', error.message);
    return;
  }

  clientMessages = data || [];
  const unread = clientMessages.filter(m => !m.is_read).length;
  const badge = document.getElementById('cnt-messages');
  if (badge) badge.textContent = unread > 0 ? `${clientMessages.length} (${unread} جديد)` : clientMessages.length;

  renderMessages();
}

function formatWaPhone(phone) {
  let clean = (phone || '').replace(/[^0-9]/g, '');
  if (clean.startsWith('01') && clean.length === 11) clean = '2' + clean;
  return clean;
}

function renderMessages() {
  const q = (document.getElementById('filter-msg-search')?.value || '').trim().toLowerCase();
  const t = document.getElementById('filter-msg-type')?.value || 'all';

  const list = clientMessages.filter(m => {
    const matchType = t === 'all' || m.type === t;
    const matchText =
      (m.name || '').toLowerCase().includes(q) ||
      (m.phone || '').toLowerCase().includes(q) ||
      (m.message || '').toLowerCase().includes(q);
    return matchType && matchText;
  });

  const tbody = document.getElementById('tbody-messages');
  if (!tbody) return;

  tbody.innerHTML = list.length === 0
    ? '<tr><td colspan="6" class="empty-msg">لا توجد رسائل حالياً</td></tr>'
    : list.map(m => {
        const snippet = (m.message || '').length > 42 ? m.message.slice(0, 42) + '...' : m.message;
        const typeBadge = m.type === 'شكوى' ? 'badge-hot' : 'badge-ok';
        const waPhone = formatWaPhone(m.phone);

        return `
          <tr style="${!m.is_read ? 'background:#FFFBEB;' : ''}">
            <td><span class="badge ${m.is_read ? 'badge-off' : 'badge-hot'}">${m.is_read ? 'مقروءة' : 'جديدة'}</span></td>
            <td><strong>${m.name}</strong></td>
            <td>${m.phone}</td>
            <td><span class="badge ${typeBadge}">${m.type}</span></td>
            <td style="color:#475569;max-width:220px;">${snippet}</td>
            <td>
              <div class="actions-cell">
                <button class="btn-edit" onclick="viewMessage(${m.id})">👁️ عرض النص</button>
                ${waPhone ? `<a href="https://wa.me/${waPhone}" target="_blank" class="btn-edit" style="background:#16A34A;text-decoration:none;">💬 تواصل</a>` : ''}
                <button class="btn-delete" onclick="deleteMessage(${m.id})">🗑️</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
}

async function viewMessage(id) {
  const m = clientMessages.find(x => x.id === id);
  if (!m) return;

  const waPhone = formatWaPhone(m.phone);
  const dateStr = new Date(m.created_at).toLocaleString('ar-EG');

  document.getElementById('msg-view-body').innerHTML = `
    <div style="display:grid;gap:8px;font-size:0.95rem;">
      <div><strong>👤 اسم العميل:</strong> ${m.name}</div>
      <div><strong>📞 رقم الهاتف:</strong> ${m.phone}</div>
      <div><strong>🏷️ النوع:</strong> ${m.type}</div>
      <div><strong>🕒 التاريخ:</strong> ${dateStr}</div>
      <div style="background:#F8FAFC;border:1px solid var(--border);padding:14px;border-radius:12px;margin-top:6px;white-space:pre-wrap;line-height:1.7;">${m.message}</div>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px;">
      ${waPhone ? `<a href="https://wa.me/${waPhone}?text=${encodeURIComponent(`مرحباً ${m.name}، بخصوص رسالتك في منصة عرووض...`)}" target="_blank" class="btn-save" style="background:#16A34A;text-align:center;text-decoration:none;">💬 تواصل واتساب</a>` : ''}
      ${waPhone ? `<a href="tel:+${waPhone}" class="btn-save" style="background:var(--navy);text-align:center;text-decoration:none;">📞 اتصال مباشر</a>` : ''}
    </div>
  `;

  document.getElementById('msg-view-modal').classList.add('open');

  // تعليم الرسالة كمقروءة تلقائياً عند عرضها
  if (!m.is_read) {
    await db.from('contact_messages').update({ is_read: true }).eq('id', id);
    m.is_read = true;
    renderMessages();
    const unread = clientMessages.filter(x => !x.is_read).length;
    const badge = document.getElementById('cnt-messages');
    if (badge) badge.textContent = unread > 0 ? `${clientMessages.length} (${unread} جديد)` : clientMessages.length;
  }
}

async function deleteMessage(id) {
  if (!confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return;
  const { error } = await db.from('contact_messages').delete().eq('id', id);
  if (error) alert('خطأ: ' + error.message);
  else await loadMessages();
}

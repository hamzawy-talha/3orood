// ملف مستقل لإرسال رسائل وشكاوى العملاء من الموقع الرئيسي
(function () {
  // حقن تنسيق خفيف للنافذة
  const style = document.createElement('style');
  style.textContent = `
    .contact-modal-box { padding: 22px; }
    .contact-form { display: grid; gap: 12px; margin-top: 12px; }
    .contact-form label { display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 4px; color: #334155; }
    .contact-form input, .contact-form select, .contact-form textarea {
      width: 100%; padding: 10px 12px; border: 1.5px solid #E2E8F0; border-radius: 10px;
      font-family: inherit; font-size: 0.94rem; outline: none; background: #F8FAFC;
    }
    .contact-form input:focus, .contact-form select:focus, .contact-form textarea:focus {
      border-color: #FF4D2D; background: #fff;
    }
    .contact-submit-btn {
      width: 100%; padding: 12px; background: #FF4D2D; color: #fff; border: none;
      border-radius: 12px; font-family: inherit; font-size: 1rem; font-weight: 800; cursor: pointer;
    }
    .contact-submit-btn:disabled { background: #94A3B8; cursor: not-allowed; }
    .contact-status { text-align: center; font-weight: 700; font-size: 0.9rem; margin-top: 6px; }
  `;
  document.head.appendChild(style);

  // حقن نافذة التواصل في الصفحة
  const modalHTML = `
    <div class="modal-overlay" id="contactModalOverlay" onclick="if(event.target===this) closeContactModal()">
      <div class="modal-box" style="max-width:450px;">
        <button class="close-modal-btn" onclick="closeContactModal()">✕</button>
        <div class="contact-modal-box">
          <h2 style="color:#0F172A;font-size:1.3rem;">📩 تواصل مع إدارة عرووض</h2>
          <p style="color:#64748B;font-size:0.86rem;">أرسل استفسارك، طلب إضافة مكان، أو شكوى وسنتواصل معك فوراً.</p>
          <form class="contact-form" id="publicContactForm">
            <div>
              <label>الاسم بالكامل *</label>
              <input type="text" id="cm-name" placeholder="اكتب اسمك" required />
            </div>
            <div>
              <label>رقم الهاتف / الواتساب *</label>
              <input type="tel" id="cm-phone" placeholder="01000000000" required />
            </div>
            <div>
              <label>نوع الرسالة *</label>
              <select id="cm-type" required>
                <option value="رسالة">💬 رسالة / استفسار</option>
                <option value="شكوى">⚠️ شكوى</option>
                <option value="إضافة مكان">🏪 طلب إضافة مكان / عرض</option>
              </select>
            </div>
            <div>
              <label>نص الرسالة *</label>
              <textarea id="cm-msg" rows="3" placeholder="اكتب تفاصيل رسالتك هنا..." required></textarea>
            </div>
            <button type="submit" class="contact-submit-btn" id="cm-btn">إرسال الرسالة 🚀</button>
            <div class="contact-status" id="cm-status"></div>
          </form>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  window.openContactModal = function () {
    document.getElementById('cm-status').textContent = '';
    document.getElementById('contactModalOverlay').classList.add('open');
  };

  window.closeContactModal = function () {
    document.getElementById('contactModalOverlay').classList.remove('open');
  };

  document.getElementById('publicContactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('cm-btn');
    const status = document.getElementById('cm-status');
    btn.disabled = true;
    btn.textContent = 'جاري الإرسال...';
    status.textContent = '';

    try {
      const { error } = await db.from('contact_messages').insert([{
        name: document.getElementById('cm-name').value.trim(),
        phone: document.getElementById('cm-phone').value.trim(),
        type: document.getElementById('cm-type').value,
        message: document.getElementById('cm-msg').value.trim()
      }]);

      if (error) throw error;
      status.style.color = '#16A34A';
      status.textContent = '✅ تم إرسال رسالتك بنجاح! شكراً لتواصلك معنا.';
      e.target.reset();
      setTimeout(closeContactModal, 1800);
    } catch (err) {
      status.style.color = '#DC2626';
      status.textContent = '❌ حدث خطأ: ' + err.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'إرسال الرسالة 🚀';
    }
  });
})();

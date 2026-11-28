// موديول الملف الشخصي للأدمن المستقل (admin/profile.js)
function buildProfileUI(user) {
  const panel = document.getElementById('panel-profile');
  if (!panel) return;

  const meta = user.user_metadata || {};
  const displayName = meta.full_name || '';
  const displayPhone = meta.phone || '';

  // تحديث الاسم في الهيدر العلوي للداشبورد
  const headerEmail = document.getElementById('admin-email-display');
  if (headerEmail) {
    headerEmail.textContent = displayName
      ? `مرحباً: ${displayName} (${user.email})`
      : `الحساب: ${user.email}`;
  }

  panel.innerHTML = `
    <div class="card" style="max-width:600px;margin:0 auto;">
      <div class="panel-header">
        <h2>👤 الملف الشخصي للأدمن</h2>
      </div>
      <form id="admin-profile-form" style="display:grid;gap:14px;">
        <div class="field">
          <label>البريد الإلكتروني (للدخول)</label>
          <input type="email" value="${user.email}" disabled style="background:#F1F5F9;color:#64748B;" />
        </div>
        <div class="two-cols">
          <div class="field">
            <label>اسم الأدمن</label>
            <input type="text" id="prof-name" value="${displayName}" placeholder="مثلاً: حمزاوي طلحة" />
          </div>
          <div class="field">
            <label>رقم هاتف الأدمن</label>
            <input type="tel" id="prof-phone" value="${displayPhone}" placeholder="01000000000" />
          </div>
        </div>
        <div class="field">
          <label>تغيير كلمة المرور (اختياري — اتركه فارغاً لو لا تريد تغييره)</label>
          <input type="password" id="prof-pass" placeholder="كلمة مرور جديدة (6 أحرف على الأقل)" minlength="6" />
        </div>
        <button type="submit" class="btn-save" id="prof-save-btn">💾 حفظ التعديلات</button>
        <div id="prof-status" style="text-align:center;font-weight:700;font-size:0.9rem;"></div>
      </form>
    </div>
  `;

  document.getElementById('admin-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('prof-save-btn');
    const status = document.getElementById('prof-status');
    btn.disabled = true;
    btn.textContent = 'جاري الحفظ...';
    status.textContent = '';

    try {
      const full_name = document.getElementById('prof-name').value.trim();
      const phone = document.getElementById('prof-phone').value.trim();
      const newPassword = document.getElementById('prof-pass').value;

      const updatePayload = { data: { full_name, phone } };
      if (newPassword) updatePayload.password = newPassword;

      const { data, error } = await db.auth.updateUser(updatePayload);
      if (error) throw error;

      status.style.color = '#16A34A';
      status.textContent = '✅ تم تحديث بياناتك بنجاح!';
      document.getElementById('prof-pass').value = '';

      if (data.user) buildProfileUI(data.user);
    } catch (err) {
      status.style.color = '#DC2626';
      status.textContent = '❌ خطأ: ' + err.message;
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 حفظ التعديلات';
    }
  });
}

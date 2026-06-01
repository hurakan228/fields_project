// ============================================================
// Auth Pages — Login & Register
// ============================================================
const AuthPage = {
  _selectedRole: 'student',

  renderLogin() {
    const t = I18n.t.bind(I18n);
    return `
    ${Components.navbar()}
    <div class="auth-page">
      <div class="auth-card fade-up">
        <div class="auth-logo"><div class="nav-logo" style="font-size:32px">NEXUS</div></div>
        <h2 class="auth-title">${t('login_title')}</h2>
        <p class="auth-sub">${t('login_sub')}</p>
        <div id="login-error" style="display:none;background:rgba(239,68,68,.1);border:1px solid var(--red);border-radius:8px;padding:12px;color:var(--red);font-size:13px;margin-bottom:16px"></div>
        <div class="form-group">
          <label class="form-label">${t('field_email')}</label>
          <input class="form-input" id="login-email" type="email" placeholder="you@example.com" />
        </div>
        <div class="form-group">
          <label class="form-label">${t('field_password')}</label>
          <input class="form-input" id="login-password" type="password" placeholder="••••••••"
            onkeydown="if(event.key==='Enter') AuthPage.doLogin()" />
        </div>
        <button class="btn btn-primary w-full" style="width:100%;justify-content:center;margin-bottom:20px" onclick="AuthPage.doLogin()">${t('btn_login')}</button>
        <div class="auth-divider">${t('demo_accounts_label')}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:20px">
          ${[
            {label:'Student',  email:'aisha@student.kz',   pass:'pass123'},
            {label:'Employer', email:'hospital@nexus.kz',  pass:'pass123'},
            {label:'Admin',    email:'admin@nexus.kz',     pass:'admin123'},
          ].map(d=>`
            <button class="btn btn-secondary btn-sm" style="flex-direction:column;gap:2px;padding:10px 6px"
              onclick="AuthPage.fillDemo('${d.email}','${d.pass}')">
              <span style="font-size:12px;font-weight:700">${d.label}</span>
              <span style="font-size:10px;color:var(--text3)">${d.email.split('@')[0]}</span>
            </button>
          `).join('')}
        </div>
        <p style="text-align:center;font-size:13px;color:var(--text2)">${t('no_account')} <a class="auth-link" onclick="Router.go('/register')">${t('btn_register')}</a></p>
      </div>
    </div>`;
  },

  renderRegister() {
    const t = I18n.t.bind(I18n);
    const role = this._selectedRole;
    return `
    ${Components.navbar()}
    <div class="auth-page">
      <div class="auth-card fade-up" style="max-width:520px">
        <div class="auth-logo"><div class="nav-logo" style="font-size:28px">NEXUS</div></div>
        <h2 class="auth-title">${t('register_title')}</h2>
        <p class="auth-sub">${t('register_sub')}</p>
        <div class="role-selector">
          ${[
            {id:'student',  icon:'🎓', label:t('role_student')},
            {id:'employer', icon:'🏢', label:t('role_employer')},
            {id:'admin',    icon:'⚙️', label:t('role_admin')},
          ].map(r=>`
            <div class="role-card ${role===r.id?'selected':''}" onclick="AuthPage.selectRole('${r.id}')">
              <div class="role-icon">${r.icon}</div>
              <div class="role-name">${r.label}</div>
            </div>
          `).join('')}
        </div>
        <div id="reg-error" style="display:none;background:rgba(239,68,68,.1);border:1px solid var(--red);border-radius:8px;padding:12px;color:var(--red);font-size:13px;margin-bottom:16px"></div>
        <div class="form-group">
          <label class="form-label">${t('field_name')}</label>
          <input class="form-input" id="reg-name" type="text" placeholder="Aisha Bekova" />
        </div>
        <div class="form-group">
          <label class="form-label">${t('field_email')}</label>
          <input class="form-input" id="reg-email" type="email" placeholder="you@example.com" />
        </div>
        ${role==='student' ? `
        <div class="grid-2" style="gap:16px">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">${t('field_university')}</label>
            <input class="form-input" id="reg-university" placeholder="NU, KBTU…" />
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">${t('field_major')}</label>
            <input class="form-input" id="reg-major" placeholder="Computer Science…" />
          </div>
        </div><br>
        ` : role==='employer' ? `
        <div class="grid-2" style="gap:16px">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">${t('field_company')}</label>
            <input class="form-input" id="reg-company" placeholder="Company name" />
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">${t('field_industry')}</label>
            <select class="form-select" id="reg-industry">
              <option>Healthcare</option><option>Education</option>
              <option>Technology</option><option>Finance</option><option>Other</option>
            </select>
          </div>
        </div><br>
        ` : ''}
        <div class="form-group">
          <label class="form-label">${t('field_password')}</label>
          <input class="form-input" id="reg-password" type="password" placeholder="Min 6 characters" />
        </div>
        <div class="form-group">
          <label class="form-label">${t('field_confirm')}</label>
          <input class="form-input" id="reg-confirm" type="password" placeholder="Repeat password" />
        </div>
        <button class="btn btn-primary w-full" style="width:100%;justify-content:center;margin-bottom:20px" onclick="AuthPage.doRegister()">${t('btn_register')}</button>
        <p style="text-align:center;font-size:13px;color:var(--text2)">${t('have_account')} <a class="auth-link" onclick="Router.go('/login')">${t('btn_login')}</a></p>
      </div>
    </div>`;
  },

  selectRole(role) { this._selectedRole = role; App.render(); },

  fillDemo(email, pass) {
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').value = pass;
  },

  doLogin() {
    const email    = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    const errEl    = document.getElementById('login-error');
    if (!email || !password) { errEl.textContent='Please fill all fields'; errEl.style.display='block'; return; }
    const res = Store.login(email, password);
    if (res.error) { errEl.textContent=res.error; errEl.style.display='block'; return; }
    Components.toast(`Welcome back, ${res.user.name}! 👋`);
    Router.go('/dashboard');
  },

  doRegister() {
    const name     = document.getElementById('reg-name')?.value.trim();
    const email    = document.getElementById('reg-email')?.value.trim();
    const password = document.getElementById('reg-password')?.value;
    const confirm  = document.getElementById('reg-confirm')?.value;
    const role     = this._selectedRole;
    const errEl    = document.getElementById('reg-error');
    if (!name||!email||!password) { errEl.textContent='Please fill all required fields'; errEl.style.display='block'; return; }
    if (password.length<6) { errEl.textContent='Password must be at least 6 characters'; errEl.style.display='block'; return; }
    if (password!==confirm) { errEl.textContent='Passwords do not match'; errEl.style.display='block'; return; }
    const extra = {};
    if (role==='student') {
      extra.university = document.getElementById('reg-university')?.value||'';
      extra.major      = document.getElementById('reg-major')?.value||'';
    } else if (role==='employer') {
      extra.companyName = document.getElementById('reg-company')?.value||name;
      extra.industry    = document.getElementById('reg-industry')?.value||'';
    }
    const res = Store.register({ name, email, password, role, ...extra });
    if (res.error) { errEl.textContent=res.error; errEl.style.display='block'; return; }
    Components.toast(`Welcome to Nexus, ${name}! 🎉`);
    Router.go('/dashboard');
  }
};

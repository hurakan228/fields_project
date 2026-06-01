// ============================================================
// Profile Page
// ============================================================
const ProfilePage = {
  _editing: false,

  render() {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    if (!user) { Router.go('/login'); return ''; }
    return `
    ${Components.navbar()}
    <div class="page">
      <div class="container" style="max-width:800px">
        <div class="flex-between mb-24">
          <h2 class="dash-title">${t('prof_title')}</h2>
          <button class="btn ${this._editing?'btn-secondary':'btn-primary'} btn-sm"
            onclick="ProfilePage._editing=!ProfilePage._editing;App.render()">
            ${this._editing?'✕ '+t('cancel'):'✏️ '+t('prof_edit')}
          </button>
        </div>
        <div class="grid-2" style="gap:24px;align-items:start">
          <div>
            <div class="card" style="text-align:center;margin-bottom:24px">
              <div class="avatar" style="width:80px;height:80px;font-size:28px;margin:0 auto 16px">${user.avatar}</div>
              <h3>${user.name}</h3>
              <p class="text-muted text-sm" style="margin-top:4px">${user.role==='student'?user.university||'':user.companyName||''}</p>
              ${user.role==='student'?`
                <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
                  <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">
                    ${Components.starsHTML(Math.round(user.rating||0))}
                    <span style="font-weight:700">${user.rating||0}</span>
                  </div>
                  <div class="text-muted text-xs">${user.jobsDone||0} jobs completed</div>
                </div>
                <div style="margin-top:16px">
                  <div class="text-muted text-xs" style="margin-bottom:8px">Transfer Score</div>
                  ${Components.transferRing(user.transferScore||0)}
                </div>
              `:''}
            </div>
            ${user.role==='student'?`
            <div class="card">
              <h4 style="margin-bottom:12px">${t('prof_skills')}</h4>
              <div style="display:flex;flex-wrap:wrap;margin-bottom:${this._editing?'12px':'0'}">
                ${(user.skills||[]).map((s,i)=>`
                  <span class="skill-tag">${s}
                    ${this._editing?`<span style="cursor:pointer;margin-left:4px;color:var(--red)" onclick="ProfilePage.removeSkill(${i})">×</span>`:''}
                  </span>
                `).join('')}
              </div>
              ${this._editing?`
                <div style="display:flex;gap:8px;margin-top:8px">
                  <input class="form-input" id="new-skill" placeholder="${t('prof_add_skill')}" style="flex:1"
                    onkeydown="if(event.key==='Enter') ProfilePage.addSkill()" />
                  <button class="btn btn-primary btn-sm" onclick="ProfilePage.addSkill()">+</button>
                </div>
              `:''}
            </div>
            `:''}
          </div>
          <div class="card">
            ${this._editing ? this._renderForm(user, t) : this._renderInfo(user, t)}
          </div>
        </div>
      </div>
    </div>`;
  },

  _renderInfo(user, t) {
    const rows = user.role==='student'
      ? [{label:'Email',val:user.email},{label:t('field_university'),val:user.university||'–'},{label:t('field_major'),val:user.major||'–'},{label:t('prof_gpa'),val:user.gpa||'–'}]
      : [{label:'Email',val:user.email},{label:'Company',val:user.companyName||user.name},{label:'Industry',val:user.industry||'–'}];
    return `
    <h4 style="margin-bottom:20px">Profile Information</h4>
    ${rows.map(r=>`<div style="margin-bottom:16px"><div class="text-muted text-xs" style="margin-bottom:4px">${r.label}</div><div style="font-weight:500">${r.val}</div></div>`).join('')}
    ${Store.getField(user,'bio')?`<div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)"><div class="text-muted text-xs" style="margin-bottom:8px">${t('prof_bio')}</div><p style="line-height:1.7;font-size:14px;color:var(--text2)">${Store.getField(user,'bio')}</p></div>`:''}`;
  },

  _renderForm(user, t) {
    return `
    <h4 style="margin-bottom:20px">Edit Profile</h4>
    <div class="form-group"><label class="form-label">Full Name</label><input class="form-input" id="pf-name" value="${user.name||''}" /></div>
    ${user.role==='student'?`
    <div class="form-group"><label class="form-label">${t('field_university')}</label><input class="form-input" id="pf-university" value="${user.university||''}" /></div>
    <div class="form-group"><label class="form-label">${t('field_major')}</label><input class="form-input" id="pf-major" value="${user.major||''}" /></div>
    <div class="form-group"><label class="form-label">${t('prof_gpa')}</label><input class="form-input" id="pf-gpa" value="${user.gpa||''}" placeholder="e.g. 3.8" /></div>
    `:`
    <div class="form-group"><label class="form-label">Company Name</label><input class="form-input" id="pf-company" value="${user.companyName||''}" /></div>
    <div class="form-group"><label class="form-label">Industry</label><input class="form-input" id="pf-industry" value="${user.industry||''}" /></div>
    `}
    <div class="form-group"><label class="form-label">${t('prof_bio')}</label><textarea class="form-textarea" id="pf-bio">${user.bio||''}</textarea></div>
    <button class="btn btn-primary w-full" style="width:100%;justify-content:center" onclick="ProfilePage.save()">💾 ${t('prof_save')}</button>`;
  },

  save() {
    const user = Store.currentUser;
    const data = { name: document.getElementById('pf-name')?.value.trim()||user.name };
    if (user.role==='student') {
      data.university = document.getElementById('pf-university')?.value.trim();
      data.major = document.getElementById('pf-major')?.value.trim();
      data.gpa = document.getElementById('pf-gpa')?.value.trim();
    } else {
      data.companyName = document.getElementById('pf-company')?.value.trim();
      data.industry = document.getElementById('pf-industry')?.value.trim();
    }
    data.bio = document.getElementById('pf-bio')?.value.trim();
    data.avatar = data.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
    Store.updateUser(user.id, data);
    this._editing = false;
    Components.toast('Profile updated! ✅');
    App.render();
  },

  addSkill() {
    const input = document.getElementById('new-skill');
    const skill = input?.value.trim();
    if (!skill) return;
    const user = Store.currentUser;
    Store.updateUser(user.id, { skills: [...(user.skills||[]), skill] });
    input.value = '';
    App.render();
  },

  removeSkill(idx) {
    const user = Store.currentUser;
    const skills = [...(user.skills||[])];
    skills.splice(idx, 1);
    Store.updateUser(user.id, { skills });
    App.render();
  }
};

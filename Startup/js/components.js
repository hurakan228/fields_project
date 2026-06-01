// ============================================================
// Shared Components
// ============================================================
const Components = {

  navbar() {
    const user = Store.currentUser;
    const t = (k) => I18n.t(k);
    const lang = I18n.lang;
    return `
    <nav class="navbar">
      <div class="nav-logo" onclick="Router.go('/')">NEXUS</div>
      <div class="nav-links">
        <a onclick="Router.go('/')">${t('nav_home')}</a>
        <a onclick="Router.go('/marketplace')">${t('nav_marketplace')}</a>
        ${user ? `<a onclick="Router.go('/dashboard')">${t('nav_dashboard')}</a>` : ''}
        ${user ? `<a onclick="Router.go('/portfolio')">${t('nav_portfolio')}</a>` : ''}
        ${user ? `<a onclick="Router.go('/transfer')">${t('nav_transfer')}</a>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:16px">
        <div class="nav-lang">
          <button class="lang-btn ${lang==='en'?'active':''}" onclick="I18n.setLang('en')">EN</button>
          <button class="lang-btn ${lang==='ru'?'active':''}" onclick="I18n.setLang('ru')">RU</button>
          <button class="lang-btn ${lang==='kz'?'active':''}" onclick="I18n.setLang('kz')">KZ</button>
        </div>
        ${user ? `
          <div class="avatar" onclick="Router.go('/profile')" title="${user.name}">${user.avatar}</div>
          <button class="nav-btn-ghost" onclick="App.logout()">${t('nav_logout')}</button>
        ` : `
          <button class="nav-btn-ghost" onclick="Router.go('/login')">${t('nav_login')}</button>
          <button class="btn btn-primary btn-sm" onclick="Router.go('/register')">${t('nav_register')}</button>
        `}
      </div>
    </nav>`;
  },

  toast(msg, type='success') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  },

  jobCard(job, actions='') {
    const t = I18n.t.bind(I18n);
    const statusColors = { open:'badge-green', inprogress:'badge-yellow', completed:'badge-purple' };
    const statusText = { open: t('status_open'), inprogress: t('status_inprogress'), completed: t('status_completed') };
    const catIcons = { hospital:'🏥', school:'🏫', business:'💼' };
    return `
    <div class="job-card" onclick="Router.goWithParams('/job-detail',{id:'${job.id}'})">
      <div class="job-header">
        <div>
          <div class="job-title">${job.title}</div>
          <div class="job-company">${catIcons[job.category]||'🏢'} ${job.companyName}</div>
        </div>
        <span class="badge ${statusColors[job.status]||'badge-cyan'}">${statusText[job.status]||job.status}</span>
      </div>
      <div class="job-meta">
        <span class="badge badge-cyan">📍 ${job.location}</span>
        <span class="badge badge-purple">⏱ ${job.hours}h/wk</span>
        <span class="badge badge-yellow">📅 ${job.duration}</span>
      </div>
      <div class="job-desc">${Store.getField(job,'description').slice(0,120)}…</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
        ${(job.skills||[]).slice(0,4).map(s=>`<span class="skill-tag">${s}</span>`).join('')}
      </div>
      <div class="job-footer">
        <div class="job-pay">₸${(job.salary||0).toLocaleString()}<span style="font-size:13px;color:var(--text2)">/mo</span></div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="text-sm text-muted">👥 ${(job.applicants||[]).length}</span>
          ${actions}
        </div>
      </div>
    </div>`;
  },

  earningsChart(data) {
    const max = Math.max(...data.map(d=>d.value), 1);
    return `
    <div class="chart-bar-wrap">
      ${data.map(d => {
        const pct = Math.round((d.value/max)*100);
        return `
        <div class="chart-bar-col">
          <div class="chart-bar" style="height:${pct}%;background:${d.color||'var(--grad)'};" data-val="₸${d.value.toLocaleString()}"></div>
          <div class="chart-label">${d.label}</div>
        </div>`;
      }).join('')}
    </div>`;
  },

  starsHTML(rating, max=5) {
    let html = '<div class="stars">';
    for(let i=1;i<=max;i++) html+=`<span class="star ${i<=rating?'filled':''}">★</span>`;
    html += '</div>';
    return html;
  },

  transferRing(score) {
    const pct = `${score}%`;
    return `
    <div class="transfer-score-ring" style="--pct:${pct}">
      <div class="transfer-score-inner">
        <div style="font-size:28px;font-weight:900;color:var(--cyan)">${score}</div>
        <div style="font-size:11px;color:var(--text2)">/ 100</div>
      </div>
    </div>`;
  },

  sidebar(role, active) {
    const t = I18n.t.bind(I18n);
    const studentLinks = [
      { key:'overview', icon:'📊', label:t('dash_overview'), path:'/dashboard' },
      { key:'earnings', icon:'💰', label:t('dash_earnings'), path:'/dashboard?tab=earnings' },
      { key:'applications', icon:'📋', label:t('dash_applications'), path:'/dashboard?tab=applications' },
      { key:'portfolio', icon:'🗂', label:t('nav_portfolio'), path:'/portfolio' },
      { key:'marketplace', icon:'🔍', label:t('dash_jobs'), path:'/marketplace' },
      { key:'transfer', icon:'🚀', label:t('nav_transfer'), path:'/transfer' },
      { key:'profile', icon:'👤', label:t('nav_profile'), path:'/profile' },
    ];
    const employerLinks = [
      { key:'overview', icon:'📊', label:t('dash_overview'), path:'/dashboard' },
      { key:'postjob', icon:'➕', label:t('emp_post_job'), path:'/dashboard?tab=postjob' },
      { key:'myjobs', icon:'💼', label:t('emp_my_jobs'), path:'/dashboard?tab=myjobs' },
      { key:'applicants', icon:'👥', label:t('emp_applicants'), path:'/dashboard?tab=applicants' },
      { key:'profile', icon:'👤', label:t('nav_profile'), path:'/profile' },
    ];
    const adminLinks = [
      { key:'overview', icon:'📊', label:t('dash_overview'),   path:'/dashboard' },
      { key:'users',    icon:'👥', label:t('adm_users'),       path:'/dashboard?tab=users' },
      { key:'jobs',     icon:'💼', label:t('adm_jobs'),        path:'/dashboard?tab=jobs' },
      { key:'manage',   icon:'⚙️', label:'Manage Jobs',        path:'/dashboard?tab=manage' },
      { key:'transfers',icon:'🚀', label:t('adm_transfers'),   path:'/transfer' },
      { key:'analytics',icon:'📈', label:t('adm_analytics'),   path:'/dashboard?tab=analytics' },
    ];
    const links = role==='admin' ? adminLinks : role==='employer' ? employerLinks : studentLinks;
    return `
    <aside class="sidebar">
      <div class="sidebar-section">
        <div class="sidebar-label">${t('sidebar_menu')}</div>
        ${links.map(l=>`
          <button class="sidebar-item ${active===l.key?'active':''}" onclick="Router.go('${l.path}')">
            <span class="icon">${l.icon}</span>${l.label}
          </button>
        `).join('')}
      </div>
    </aside>`;
  },

  emptyState(icon, title, sub='') {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><div class="empty-title">${title}</div>${sub?`<p class="text-muted text-sm">${sub}</p>`:''}</div>`;
  }
};

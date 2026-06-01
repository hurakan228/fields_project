// ============================================================
// Student Dashboard
// ============================================================
const StudentDashboard = {
  render(tab='overview') {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    const jobs = Store.jobs;
    const myApps = jobs.filter(j => (j.applicants||[]).includes(user.id));
    const content = {
      overview:     this.renderOverview(user, myApps, t),
      earnings:     this.renderEarnings(user, t),
      applications: this.renderApplications(myApps, user, t),
    }[tab] || this.renderOverview(user, myApps, t);
    return `
    ${Components.navbar()}
    <div class="dash-layout">
      ${Components.sidebar('student', tab)}
      <div class="dash-content">
        <div class="dash-header">
          <h2 class="dash-title">${t('dash_welcome')}, ${user.name.split(' ')[0]} 👋</h2>
          <p class="dash-sub">${user.university||''} ${user.major?'· '+user.major:''}</p>
        </div>
        ${content}
      </div>
    </div>`;
  },

  renderOverview(user, myApps, t) {
    const entries = Store.portfolioEntries.filter(e => e.studentId === user.id);
    return `
    <div class="grid-4" style="margin-bottom:32px">
      ${[
        {icon:'💰', val:`₸${(user.totalEarned||0).toLocaleString()}`, label:t('stat_total_earned'), color:'var(--cyan)'},
        {icon:'✅', val:user.jobsDone||0,                             label:t('stat_jobs_done'),   color:'var(--green)'},
        {icon:'⭐', val:`${user.rating||0}/5`,                        label:t('stat_rating'),      color:'var(--yellow)'},
        {icon:'🚀', val:`${user.transferScore||0}%`,                  label:t('stat_transfer_score'), color:'var(--purple)'},
      ].map(s=>`
        <div class="stat-card">
          <div style="font-size:28px;margin-bottom:8px">${s.icon}</div>
          <div class="stat-value" style="color:${s.color}">${s.val}</div>
          <div class="stat-label">${s.label}</div>
        </div>
      `).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="flex-between mb-16">
          <h4>${t('my_applications')}</h4>
          <button class="btn btn-secondary btn-sm" onclick="Router.go('/dashboard?tab=applications')">${t('view_all')}</button>
        </div>
        ${myApps.length===0 ? Components.emptyState('📋','No applications yet','Browse the marketplace and apply to jobs!') :
          myApps.slice(0,3).map(j=>`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
              <div>
                <div style="font-weight:600;font-size:14px">${j.title}</div>
                <div class="text-muted text-xs">${j.companyName}</div>
              </div>
              <span class="badge ${j.hiredId===user.id?'badge-green':j.status==='completed'?'badge-purple':'badge-yellow'}">${j.hiredId===user.id?'Hired':j.status==='completed'?'Done':'Applied'}</span>
            </div>
          `).join('')}
      </div>
      <div class="card">
        <h4 style="margin-bottom:16px">${t('trans_progress_title')} 🚀</h4>
        ${Components.transferRing(user.transferScore||0)}
        <p class="text-muted text-sm" style="text-align:center;margin-top:12px">
          ${(user.transferScore||0)>=70
            ? `<span style="color:var(--green);font-weight:700">⭐ ${t('transfer_ready')}</span>`
            : `${70-(user.transferScore||0)} ${t('points_to_go')}`}
        </p>
        <div class="progress" style="margin-top:16px">
          <div class="progress-bar" style="width:${user.transferScore||0}%"></div>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:24px">
      <h4 style="margin-bottom:16px">${t('recent_portfolio_title')}</h4>
      ${entries.length===0 ? Components.emptyState('🗂','No portfolio entries yet','Complete jobs to build your portfolio!') :
        entries.slice(0,3).map(e=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid var(--border)">
            <div>
              <div style="font-weight:600;font-size:14px">${e.jobTitle}</div>
              <div class="text-muted text-xs">${e.company} · ${new Date(e.completedAt).toLocaleDateString()}</div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700;color:var(--green)">+₸${(e.salary||0).toLocaleString()}</div>
              ${e.rating ? Components.starsHTML(e.rating) : '<span class="badge badge-yellow">Pending</span>'}
            </div>
          </div>
        `).join('')}
    </div>`;
  },

  renderEarnings(user, t) {
    const months = ['Jan','Feb','Mar','Apr','May','Jun'];
    const chartData = months.map((m,i) => ({
      label: m,
      value: Math.floor(Math.random()*80000+20000),
      color: i===5?'var(--cyan)':'rgba(0,212,255,0.4)'
    }));
    const studentShare = user.totalEarned||0;
    const platformShare = Math.round(studentShare*0.3/0.7);
    return `
    <div class="grid-3" style="margin-bottom:32px">
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">💰</div><div class="stat-value" style="color:var(--cyan)">₸${studentShare.toLocaleString()}</div><div class="stat-label">${t('your_share_label')}</div></div>
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">🏢</div><div class="stat-value" style="color:var(--purple)">₸${platformShare.toLocaleString()}</div><div class="stat-label">${t('platform_fee_label')}</div></div>
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">✅</div><div class="stat-value" style="color:var(--green)">${user.jobsDone||0}</div><div class="stat-label">${t('stat_jobs_done')}</div></div>
    </div>
    <div class="card">
      <h4 style="margin-bottom:8px">${t('monthly_earnings_title')}</h4>
      <p class="text-muted text-sm" style="margin-bottom:24px">${t('earnings_last_6')}</p>
      ${Components.earningsChart(chartData)}
    </div>
    <div class="card" style="margin-top:24px">
      <h4 style="margin-bottom:16px">${t('commission_breakdown_title')}</h4>
      <div style="background:var(--glass2);border-radius:12px;padding:20px">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px"><span class="text-muted">${t('total_contract_val')}</span><span style="font-weight:700">₸${(studentShare+platformShare).toLocaleString()}</span></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:12px"><span class="text-muted">${t('platform_fee_label')}</span><span style="color:var(--red)">-₸${platformShare.toLocaleString()}</span></div>
        <div style="height:1px;background:var(--border);margin:12px 0"></div>
        <div style="display:flex;justify-content:space-between"><span style="font-weight:700">${t('your_share_label')}</span><span style="font-weight:900;color:var(--green);font-size:18px">₸${studentShare.toLocaleString()}</span></div>
      </div>
    </div>`;
  },

  renderApplications(myApps, user, t) {
    if (!myApps.length) return Components.emptyState('📋','No applications yet','<button class="btn btn-primary" onclick="Router.go(\'/marketplace\')" style="margin-top:16px">Browse Jobs</button>');
    return `<div style="display:flex;flex-direction:column;gap:16px">
      ${myApps.map(j=>`
        <div class="job-card">
          <div class="job-header">
            <div><div class="job-title">${j.title}</div><div class="job-company">${j.companyName}</div></div>
            <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
              <span class="badge ${j.status==='completed'?'badge-purple':j.hiredId===user.id?'badge-green':'badge-yellow'}">${j.status==='completed'?t('status_completed'):j.hiredId===user.id?t('hired'):t('applied')}</span>
              <span style="font-weight:700;color:var(--cyan)">₸${(j.salary||0).toLocaleString()}/mo</span>
            </div>
          </div>
          <div class="job-meta">
            <span class="badge badge-cyan">📍 ${j.location}</span>
            <span class="badge badge-purple">⏱ ${j.hours}h/wk</span>
          </div>
        </div>
      `).join('')}
    </div>`;
  }
};

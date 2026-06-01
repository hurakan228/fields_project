// ============================================================
// Job Marketplace + Job Detail
// ============================================================
const MarketplacePage = {
  _filter: 'all',
  _search: '',

  render() {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    let jobs = Store.jobs.filter(j => j.status === 'open');
    if (this._filter !== 'all') jobs = jobs.filter(j => j.category === this._filter);
    if (this._search) {
      const q = this._search.toLowerCase();
      jobs = jobs.filter(j => j.title.toLowerCase().includes(q) || j.companyName.toLowerCase().includes(q) || (j.skills||[]).some(s=>s.toLowerCase().includes(q)));
    }
    return `
    ${Components.navbar()}
    <div class="page">
      <div class="container">
        <div class="dash-header">
          <h2 class="dash-title">${t('mkt_title')} 💼</h2>
          <p class="dash-sub">${t('mkt_sub')}</p>
        </div>
        <div style="display:flex;gap:16px;margin-bottom:24px;flex-wrap:wrap">
          <div class="search-bar" style="flex:1;min-width:200px">
            <span class="search-icon">🔍</span>
            <input class="form-input" id="mkt-search" placeholder="${t('mkt_search')}" value="${this._search}"
              oninput="MarketplacePage._search=this.value;MarketplacePage._updateResults()" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${[
              {key:'all',      label:t('filter_all')},
              {key:'hospital', label:t('filter_hospital')},
              {key:'school',   label:t('filter_school')},
              {key:'business', label:t('filter_business')},
            ].map(f=>`
              <button class="filter-chip ${this._filter===f.key?'active':''}"
                onclick="MarketplacePage._filter='${f.key}';MarketplacePage._updateResults()">${f.label}</button>
            `).join('')}
          </div>
        </div>
        <div id="mkt-results">${this._renderJobs(jobs, user, t)}</div>
      </div>
    </div>`;
  },

  _updateResults() {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    let jobs = Store.jobs.filter(j => j.status === 'open');
    if (this._filter !== 'all') jobs = jobs.filter(j => j.category === this._filter);
    if (this._search) {
      const q = this._search.toLowerCase();
      jobs = jobs.filter(j => j.title.toLowerCase().includes(q) || j.companyName.toLowerCase().includes(q) || (j.skills||[]).some(s=>s.toLowerCase().includes(q)));
    }
    // Update filter chips
    document.querySelectorAll('.filter-chip').forEach(btn => {
      const key = btn.getAttribute('onclick').match(/'([^']+)'/)?.[1];
      btn.classList.toggle('active', key === this._filter);
    });
    const el = document.getElementById('mkt-results');
    if (el) el.innerHTML = this._renderJobs(jobs, user, t);
  },

  _renderJobs(jobs, user, t) {
    if (!jobs.length) return Components.emptyState('🔍','No jobs found','Try adjusting your search or filters.');
    const isStudent = user?.role === 'student';
    return `<div class="grid-3">
      ${jobs.map(j => {
        const applied = isStudent && (j.applicants||[]).includes(user?.id);
        const actions = isStudent ? `
          <button class="btn ${applied?'btn-secondary':'btn-primary'} btn-sm"
            onclick="event.stopPropagation();${applied?'':` MarketplacePage.apply('${j.id}')`}">
            ${applied ? '✓ '+t('applied') : t('apply_btn')}
          </button>` : '';
        return Components.jobCard(j, actions);
      }).join('')}
    </div>`;
  },

  apply(jobId) {
    const user = Store.currentUser;
    if (!user) { Router.go('/login'); return; }
    const res = Store.applyToJob(jobId, user.id);
    if (res.error) { Components.toast(res.error, 'error'); return; }
    Components.toast('Application submitted! 🎉');
    this._updateResults();
  }
};

// ── Job Detail ────────────────────────────────────────────
const JobDetailPage = {
  render(jobId) {
    const t = I18n.t.bind(I18n);
    const job = Store.jobs.find(j => j.id === jobId);
    const user = Store.currentUser;
    if (!job) return `${Components.navbar()}<div class="page"><div class="container">${Components.emptyState('❌','Job not found')}</div></div>`;
    const applied = user?.role==='student' && (job.applicants||[]).includes(user.id);
    const isHired = user?.role==='student' && job.hiredId===user.id;
    const catIcons = {hospital:'🏥',school:'🏫',business:'💼'};
    const statusColors = {open:'badge-green',inprogress:'badge-yellow',completed:'badge-purple'};
    const statusText = {open:t('status_open'),inprogress:t('status_inprogress'),completed:t('status_completed')};
    return `
    ${Components.navbar()}
    <div class="page">
      <div class="container" style="max-width:800px">
        <button class="btn btn-secondary btn-sm mb-24" onclick="Router.go('/marketplace')">← ${t('back')}</button>
        <div class="card card-glow mb-24">
          <div class="flex-between mb-16">
            <div>
              <h2 style="margin-bottom:8px">${job.title}</h2>
              <div style="display:flex;align-items:center;gap:12px">
                <span style="font-size:18px">${catIcons[job.category]||'🏢'}</span>
                <span style="font-size:16px;color:var(--text2)">${job.companyName}</span>
              </div>
            </div>
            <span class="badge ${statusColors[job.status]}">${statusText[job.status]}</span>
          </div>
          <div class="job-meta mb-16">
            <span class="badge badge-cyan">📍 ${job.location}</span>
            <span class="badge badge-purple">⏱ ${job.hours}h/week</span>
            <span class="badge badge-yellow">📅 ${job.duration}</span>
            <span class="badge badge-green">👥 ${(job.applicants||[]).length} applicants</span>
          </div>
          <div class="divider"></div>
          <div class="grid-2 mb-24">
            <div>
              <div class="text-muted text-sm mb-8">Monthly Salary</div>
              <div style="font-size:32px;font-weight:900;color:var(--cyan)">₸${(job.salary||0).toLocaleString()}</div>
              <div class="text-muted text-sm">You receive: <span style="color:var(--green);font-weight:700">₸${Math.round((job.salary||0)*0.7).toLocaleString()}</span> (70%)</div>
            </div>
            <div>
              <div class="text-muted text-sm mb-8">Posted</div>
              <div style="font-weight:600">${new Date(job.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
          <h4 style="margin-bottom:12px">${t('job_desc')}</h4>
          <p style="color:var(--text2);line-height:1.8;margin-bottom:24px">${Store.getField(job,'description')}</p>
          <h4 style="margin-bottom:12px">${t('job_skills')}</h4>
          <div style="margin-bottom:24px">${(job.skills||[]).map(s=>`<span class="skill-tag">${s}</span>`).join('')}</div>
          ${user?.role==='student' && job.status==='open' ? `
            <button class="btn ${applied||isHired?'btn-secondary':'btn-primary'} btn-lg w-full" style="width:100%;justify-content:center"
              onclick="${applied||isHired?'':` MarketplacePage.apply('${job.id}')`}">
              ${isHired?'✅ You are hired!':applied?'✓ Already Applied':t('apply_btn')}
            </button>
          ` : ''}
          ${!user?`<button class="btn btn-primary btn-lg w-full" style="width:100%;justify-content:center" onclick="Router.go('/login')">Login to Apply</button>`:''}
        </div>
      </div>
    </div>`;
  }
};

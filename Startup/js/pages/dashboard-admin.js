// ============================================================
// Admin Dashboard
// ============================================================
const AdminDashboard = {
  render(tab='overview') {
    const t = I18n.t.bind(I18n);
    const users = Store.users;
    const jobs = Store.jobs;
    const transfers = Store.transfers;
    const content = {
      overview:  this.renderOverview(users, jobs, transfers, t),
      users:     this.renderUsers(users, t),
      jobs:      this.renderJobs(jobs, t),
      manage:    this.renderManage(jobs, users, t),
      analytics: this.renderAnalytics(users, jobs, t),
    }[tab] || this.renderOverview(users, jobs, transfers, t);
    return `
    ${Components.navbar()}
    <div class="dash-layout">
      ${Components.sidebar('admin', tab)}
      <div class="dash-content">
        <div class="dash-header">
          <h2 class="dash-title">Admin Panel ⚙️</h2>
          <p class="dash-sub">Nexus Platform Management</p>
        </div>
        ${content}
      </div>
    </div>`;
  },

  renderOverview(users, jobs, transfers, t) {
    const revenue = Store.platformRevenue;
    const pending = transfers.filter(tr=>tr.status==='pending').length;
    return `
    <div class="grid-4" style="margin-bottom:32px">
      ${[
        {icon:'🎓', val:users.filter(u=>u.role==='student').length,  label:'Students',         color:'var(--cyan)'},
        {icon:'🏢', val:users.filter(u=>u.role==='employer').length, label:'Employers',        color:'var(--purple)'},
        {icon:'💰', val:`₸${revenue.toLocaleString()}`,              label:'Platform Revenue', color:'var(--green)'},
        {icon:'🚀', val:pending,                                      label:'Pending Transfers',color:'var(--pink)'},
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
        <h4 style="margin-bottom:16px">${t('top_students_title')}</h4>
        ${users.filter(u=>u.role==='student').sort((a,b)=>(b.transferScore||0)-(a.transferScore||0)).slice(0,5).map((s,i)=>`
          <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
            <div style="font-weight:900;color:var(--text3);width:20px">#${i+1}</div>
            <div class="avatar" style="width:36px;height:36px;font-size:12px">${s.avatar}</div>
            <div style="flex:1">
              <div style="font-weight:600;font-size:14px">${s.name}</div>
              <div class="text-muted text-xs">${s.university||'–'}</div>
            </div>
            <div style="font-weight:700;color:var(--cyan)">${s.transferScore||0}%</div>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <h4 style="margin-bottom:16px">${t('pending_nominations_title')}</h4>
        ${transfers.filter(tr=>tr.status==='pending').length===0 ? Components.emptyState('🚀','No pending transfers') :
          transfers.filter(tr=>tr.status==='pending').map(tr=>`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid var(--border)">
              <div>
                <div style="font-weight:600">${tr.studentName}</div>
                <div class="text-muted text-sm">→ ${tr.targetCompany}</div>
              </div>
              <div style="display:flex;gap:8px">
                <span class="badge badge-cyan">${tr.transferScore}%</span>
                <button class="btn btn-success btn-sm" onclick="AdminDashboard.approveTransfer('${tr.id}')">Approve</button>
              </div>
            </div>
          `).join('')}
      </div>
    </div>`;
  },

  renderUsers(users, t) {
    return `
    <div class="card">
      <h3 style="margin-bottom:24px">All Users (${users.length})</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>User</th><th>Role</th><th>University/Company</th><th>Jobs</th><th>Earned</th><th>Rating</th><th>Score</th></tr></thead>
        <tbody>
          ${users.map(u=>`
            <tr>
              <td><div style="display:flex;align-items:center;gap:10px">
                <div class="avatar" style="width:32px;height:32px;font-size:12px">${u.avatar}</div>
                <div><div style="font-weight:600">${u.name}</div><div class="text-muted text-xs">${u.email}</div></div>
              </div></td>
              <td><span class="badge ${u.role==='student'?'badge-cyan':u.role==='admin'?'badge-pink':'badge-purple'}">${u.role}</span></td>
              <td class="text-muted text-sm">${u.university||u.companyName||'–'}</td>
              <td style="font-weight:600">${u.jobsDone||0}</td>
              <td style="color:var(--green)">₸${(u.totalEarned||0).toLocaleString()}</td>
              <td>${u.rating?`<span style="color:var(--yellow)">★ ${u.rating}</span>`:'–'}</td>
              <td><span class="badge ${(u.transferScore||0)>=70?'badge-green':'badge-yellow'}">${u.transferScore||0}%</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>
    </div>`;
  },

  renderJobs(jobs, t) {
    return `
    <div class="card">
      <div class="flex-between" style="margin-bottom:24px">
        <h3>All Jobs (${jobs.length})</h3>
        <button class="btn btn-primary btn-sm" onclick="Router.go('/dashboard?tab=manage')">⚙️ Manage Jobs</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Title</th><th>Company</th><th>Category</th><th>Salary</th><th>Applicants</th><th>Status</th><th>Hired</th></tr></thead>
        <tbody>
          ${jobs.map(j=>`
            <tr>
              <td style="font-weight:600">${j.title}</td>
              <td class="text-muted">${j.companyName}</td>
              <td><span class="badge badge-cyan">${j.category}</span></td>
              <td style="color:var(--cyan)">₸${(j.salary||0).toLocaleString()}</td>
              <td>👥 ${(j.applicants||[]).length}</td>
              <td><span class="badge ${j.status==='open'?'badge-green':j.status==='inprogress'?'badge-yellow':'badge-purple'}">${j.status}</span></td>
              <td class="text-muted text-sm">${j.hiredId ? (Store.users.find(u=>u.id===j.hiredId)?.name||'–') : '–'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>
    </div>`;
  },

  // ── NEW: Manage Jobs tab ────────────────────────────────
  renderManage(jobs, users, t) {
    const students = users.filter(u=>u.role==='student');
    const openJobs     = jobs.filter(j=>j.status==='open');
    const activeJobs   = jobs.filter(j=>j.status==='inprogress');
    const doneJobs     = jobs.filter(j=>j.status==='completed');
    const needsRating  = doneJobs.filter(j=>{
      if (!j.hiredId) return false;
      const entry = Store.portfolioEntries.find(e=>e.jobId===j.id && e.studentId===j.hiredId);
      return !entry || !entry.rating;
    });

    return `
    <div style="margin-bottom:24px;display:flex;gap:12px;flex-wrap:wrap">
      ${[
        {label:'Open',       val:openJobs.length,   color:'var(--green)'},
        {label:'In Progress',val:activeJobs.length,  color:'var(--yellow)'},
        {label:'Done',       val:doneJobs.length,    color:'var(--purple)'},
        {label:'Needs Rating',val:needsRating.length, color:'var(--pink)'},
      ].map(s=>`
        <div style="background:var(--glass2);border:1px solid var(--border);border-radius:12px;padding:12px 20px;display:flex;gap:12px;align-items:center">
          <span style="font-weight:900;font-size:22px;color:${s.color}">${s.val}</span>
          <span class="text-muted text-sm">${s.label}</span>
        </div>
      `).join('')}
    </div>

    <!-- OPEN: Assign Student -->
    ${openJobs.length ? `
    <div class="card" style="margin-bottom:24px">
      <h4 style="margin-bottom:20px">📋 Assign Students to Open Jobs</h4>
      <div style="display:flex;flex-direction:column;gap:16px">
        ${openJobs.map(j=>{
          const applicants = (j.applicants||[]).map(id=>students.find(s=>s.id===id)).filter(Boolean);
          return `
          <div style="background:var(--glass2);border:1px solid var(--border);border-radius:12px;padding:20px">
            <div class="flex-between" style="margin-bottom:14px">
              <div>
                <div style="font-weight:700;font-size:15px">${j.title}</div>
                <div class="text-muted text-sm">${j.companyName} · ₸${(j.salary||0).toLocaleString()}/mo · ${j.location}</div>
              </div>
              <span class="badge badge-green">Open</span>
            </div>
            ${applicants.length > 0 ? `
              <div style="margin-bottom:12px">
                <div class="text-muted text-xs" style="margin-bottom:8px">👥 Applicants (${applicants.length}):</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
                  ${applicants.map(s=>`
                    <div style="display:flex;align-items:center;gap:8px;background:var(--glass);border:1px solid var(--border);border-radius:8px;padding:6px 10px">
                      <div class="avatar" style="width:28px;height:28px;font-size:10px">${s.avatar}</div>
                      <div>
                        <div style="font-size:13px;font-weight:600">${s.name}</div>
                        <div style="font-size:11px;color:var(--text3)">★${s.rating||0} · Score:${s.transferScore||0}%</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div style="display:flex;gap:8px;align-items:center">
                <select class="form-select" id="assign-${j.id}" style="flex:1;font-size:13px">
                  <option value="">— Select student to hire —</option>
                  ${applicants.map(s=>`<option value="${s.id}">${s.name} (★${s.rating||0}, Score ${s.transferScore||0}%)</option>`).join('')}
                  ${students.filter(s=>!(j.applicants||[]).includes(s.id)).map(s=>`<option value="${s.id}">[+] ${s.name} (no application)</option>`).join('')}
                </select>
                <button class="btn btn-success" onclick="AdminDashboard.assignStudent('${j.id}')">✅ Assign & Hire</button>
              </div>
            ` : `
              <div style="margin-bottom:12px" class="text-muted text-sm">No applicants yet. You can still assign any student:</div>
              <div style="display:flex;gap:8px;align-items:center">
                <select class="form-select" id="assign-${j.id}" style="flex:1;font-size:13px">
                  <option value="">— Select student —</option>
                  ${students.map(s=>`<option value="${s.id}">${s.name} (★${s.rating||0})</option>`).join('')}
                </select>
                <button class="btn btn-success" onclick="AdminDashboard.assignStudent('${j.id}')">✅ Assign & Hire</button>
              </div>
            `}
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}

    <!-- IN PROGRESS: Complete -->
    ${activeJobs.length ? `
    <div class="card" style="margin-bottom:24px">
      <h4 style="margin-bottom:20px">⚙️ Jobs In Progress — Mark as Complete</h4>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${activeJobs.map(j=>{
          const hired = students.find(s=>s.id===j.hiredId);
          return `
          <div style="background:var(--glass2);border:1px solid var(--border);border-radius:12px;padding:18px">
            <div class="flex-between">
              <div>
                <div style="font-weight:700">${j.title}</div>
                <div class="text-muted text-sm">${j.companyName} · ₸${(j.salary||0).toLocaleString()}/mo</div>
                ${hired?`<div style="margin-top:6px;display:flex;align-items:center;gap:8px">
                  <div class="avatar" style="width:26px;height:26px;font-size:10px">${hired.avatar}</div>
                  <span style="font-size:13px;color:var(--cyan)">${hired.name}</span>
                </div>`:''}
              </div>
              <div style="text-align:right">
                <div class="text-muted text-xs" style="margin-bottom:8px">Student earns: <strong style="color:var(--green)">₸${Math.round((j.salary||0)*0.7).toLocaleString()}</strong></div>
                <button class="btn btn-primary" onclick="AdminDashboard.completeJob('${j.id}')">✅ Mark Complete</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}

    <!-- COMPLETED: Rate Student -->
    ${doneJobs.length ? `
    <div class="card">
      <h4 style="margin-bottom:20px">⭐ Rate Completed Jobs</h4>
      <div style="display:flex;flex-direction:column;gap:16px">
        ${doneJobs.map(j=>{
          const hired = students.find(s=>s.id===j.hiredId);
          if (!hired) return '';
          const entry = Store.portfolioEntries.find(e=>e.jobId===j.id && e.studentId===j.hiredId);
          const alreadyRated = entry && entry.rating > 0;
          return `
          <div style="background:var(--glass2);border:1px solid var(--border);border-radius:12px;padding:20px">
            <div class="flex-between" style="margin-bottom:14px">
              <div>
                <div style="font-weight:700">${j.title}</div>
                <div class="text-muted text-sm">${j.companyName}</div>
              </div>
              ${alreadyRated
                ? `<span class="badge badge-green">★ ${entry.rating}/5 Rated</span>`
                : `<span class="badge badge-yellow">Needs Rating</span>`}
            </div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
              <div class="avatar" style="width:36px;height:36px;font-size:13px">${hired.avatar}</div>
              <div>
                <div style="font-weight:600">${hired.name}</div>
                <div class="text-muted text-xs">${hired.university||''} · ₸${Math.round((j.salary||0)*0.7).toLocaleString()} earned</div>
              </div>
            </div>
            ${alreadyRated ? `
              <div style="background:var(--glass);border-radius:8px;padding:12px">
                <div>${Components.starsHTML(entry.rating)} <span style="font-size:13px;color:var(--text2)">${entry.review||''}</span></div>
              </div>
            ` : `
              <div>
                <div class="text-muted text-xs" style="margin-bottom:8px">Select rating:</div>
                <div style="display:flex;gap:6px;margin-bottom:10px" id="stars-${j.id}">
                  ${[1,2,3,4,5].map(n=>`
                    <button onclick="AdminDashboard.selectStar('${j.id}',${n})"
                      id="star-${j.id}-${n}"
                      style="background:none;border:none;font-size:28px;cursor:pointer;transition:transform .1s;color:#334155"
                      title="${n} star">★</button>
                  `).join('')}
                </div>
                <textarea class="form-textarea" id="review-${j.id}" placeholder="Write a review for ${hired.name}…" style="margin-bottom:10px;font-size:13px" rows="2"></textarea>
                <button class="btn btn-primary btn-sm" onclick="AdminDashboard.submitRating('${j.id}','${hired.id}')">⭐ Submit Rating</button>
              </div>
            `}
          </div>`;
        }).join('')}
      </div>
    </div>` : Components.emptyState('✅','No completed jobs yet')}`;
  },

  // ── ACTION HANDLERS ─────────────────────────────────────
  assignStudent(jobId) {
    const sel = document.getElementById(`assign-${jobId}`);
    const studentId = sel?.value;
    if (!studentId) { Components.toast('Select a student first', 'error'); return; }
    const student = Store.users.find(u=>u.id===studentId);
    const job = Store.jobs.find(j=>j.id===jobId);
    if (!student || !job) return;

    // Add to applicants if not there
    if (!(job.applicants||[]).includes(studentId)) {
      job.applicants = [...(job.applicants||[]), studentId];
    }

    Store.hireStudent(jobId, studentId);
    Components.toast(`✅ ${student.name} assigned to "${job.title}"!`);
    App.render();
  },

  completeJob(jobId) {
    const result = Store.completeJob(jobId);
    if (result) Components.toast(`✅ Job complete! Student earned ₸${result.studentShare.toLocaleString()}`);
    App.render();
  },

  _ratings: {},

  selectStar(jobId, n) {
    this._ratings[jobId] = n;
    for (let i=1; i<=5; i++) {
      const btn = document.getElementById(`star-${jobId}-${i}`);
      if (btn) btn.style.color = i <= n ? '#facc15' : '#334155';
    }
  },

  submitRating(jobId, studentId) {
    const rating = this._ratings[jobId];
    if (!rating) { Components.toast('Please select a star rating', 'error'); return; }
    const review = document.getElementById(`review-${jobId}`)?.value.trim() || '';

    // Find portfolio entry for this job
    let entry = Store.portfolioEntries.find(e=>e.jobId===jobId && e.studentId===studentId);
    if (!entry) {
      // Create one if it doesn't exist
      const job = Store.jobs.find(j=>j.id===jobId);
      entry = Store.addPortfolioEntry({
        jobId, studentId,
        jobTitle: job?.title||'', company: job?.companyName||'',
        salary: Math.round((job?.salary||0)*0.7),
        completedAt: job?.completedAt||new Date().toISOString(),
        rating: 0,
      });
    }
    Store.ratePortfolioEntry(entry.id, rating, review);

    const student = Store.users.find(u=>u.id===studentId);
    Components.toast(`⭐ ${student?.name} rated ${rating}/5!`);
    delete this._ratings[jobId];
    App.render();
  },

  renderAnalytics(users, jobs, t) {
    const students = users.filter(u=>u.role==='student');
    const totalEarned = students.reduce((s,u)=>s+(u.totalEarned||0),0);
    const revenue = Store.platformRevenue;
    const completed = jobs.filter(j=>j.status==='completed').length;
    const cats = {hospital:0,school:0,business:0};
    jobs.forEach(j=>{ if(cats[j.category]!==undefined) cats[j.category]++; });
    return `
    <div class="grid-3" style="margin-bottom:32px">
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">💰</div><div class="stat-value" style="color:var(--green)">₸${totalEarned.toLocaleString()}</div><div class="stat-label">Total Student Earnings</div></div>
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">🏢</div><div class="stat-value" style="color:var(--cyan)">₸${revenue.toLocaleString()}</div><div class="stat-label">Platform Revenue (30%)</div></div>
      <div class="stat-card"><div style="font-size:24px;margin-bottom:8px">✅</div><div class="stat-value" style="color:var(--purple)">${completed}</div><div class="stat-label">Completed Jobs</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h4 style="margin-bottom:20px">${t('jobs_by_cat')}</h4>
        ${Object.entries(cats).map(([cat,count])=>{
          const max=Math.max(...Object.values(cats),1);
          const icons={hospital:'🏥',school:'🏫',business:'💼'};
          return `<div style="margin-bottom:16px">
            <div class="flex-between mb-8"><span>${icons[cat]} ${cat}</span><span style="font-weight:700">${count}</span></div>
            <div class="progress"><div class="progress-bar" style="width:${Math.round(count/max*100)}%"></div></div>
          </div>`;
        }).join('')}
      </div>
      <div class="card">
        <h4 style="margin-bottom:20px">${t('platform_health')}</h4>
        ${[
          {label:t('active_jobs_label'), val:jobs.filter(j=>j.status==='open').length, total:jobs.length, color:'var(--green)'},
          {label:t('students_hired_label'), val:jobs.filter(j=>j.hiredId).length, total:jobs.length, color:'var(--cyan)'},
          {label:t('completion_rate'), val:completed, total:jobs.length, color:'var(--purple)'},
        ].map(m=>`
          <div style="margin-bottom:16px">
            <div class="flex-between mb-8"><span class="text-muted text-sm">${m.label}</span><span style="font-weight:700;color:${m.color}">${m.total?Math.round(m.val/m.total*100):0}%</span></div>
            <div class="progress"><div class="progress-bar" style="width:${m.total?Math.round(m.val/m.total*100):0}%;background:${m.color}"></div></div>
          </div>
        `).join('')}
      </div>
    </div>`;
  },

  approveTransfer(id) { Store.approveTransfer(id); Components.toast('Transfer approved! 🚀'); App.render(); }
};

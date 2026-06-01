// ============================================================
// Employer Dashboard
// ============================================================
const EmployerDashboard = {
  render(tab='overview') {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    const myJobs = Store.jobs.filter(j => j.employerId === user.id);
    const content = {
      overview:   this.renderOverview(myJobs, user, t),
      postjob:    this.renderPostJob(t),
      myjobs:     this.renderMyJobs(myJobs, t),
      applicants: this.renderApplicants(myJobs, t),
    }[tab] || this.renderOverview(myJobs, user, t);
    return `
    ${Components.navbar()}
    <div class="dash-layout">
      ${Components.sidebar('employer', tab)}
      <div class="dash-content">
        <div class="dash-header">
          <h2 class="dash-title">${t('dash_welcome')}, ${user.companyName||user.name} 🏢</h2>
          <p class="dash-sub">${user.industry||'Employer'}</p>
        </div>
        ${content}
      </div>
    </div>`;
  },

  renderOverview(myJobs, user, t) {
    const apps = [];
    myJobs.forEach(j => j.applicants.forEach(sid => {
      const s = Store.users.find(u=>u.id===sid);
      if(s) apps.push({student:s, job:j});
    }));
    return `
    <div class="grid-4" style="margin-bottom:32px">
      ${[
        {icon:'💼', val:myJobs.filter(j=>j.status==='open').length,      label:t('emp_active_jobs'), color:'var(--cyan)'},
        {icon:'⚙️', val:myJobs.filter(j=>j.status==='inprogress').length, label:'In Progress',        color:'var(--yellow)'},
        {icon:'✅', val:myJobs.filter(j=>j.status==='completed').length,  label:'Completed',          color:'var(--green)'},
        {icon:'👥', val:myJobs.reduce((s,j)=>s+(j.applicants||[]).length,0), label:'Total Applicants', color:'var(--purple)'},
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
          <h4>${t('my_job_listings_title')}</h4>
          <button class="btn btn-primary btn-sm" onclick="Router.go('/dashboard?tab=postjob')">+ Post Job</button>
        </div>
        ${myJobs.length===0 ? Components.emptyState('💼','No jobs posted','Post your first job to find student talent!') :
          myJobs.slice(0,4).map(j=>`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
              <div>
                <div style="font-weight:600;font-size:14px">${j.title}</div>
                <div class="text-muted text-xs">👥 ${(j.applicants||[]).length} · ₸${(j.salary||0).toLocaleString()}</div>
              </div>
              <span class="badge ${j.status==='open'?'badge-green':j.status==='inprogress'?'badge-yellow':'badge-purple'}">${j.status}</span>
            </div>
          `).join('')}
      </div>
      <div class="card">
        <h4 style="margin-bottom:16px">${t('recent_applicants_title')}</h4>
        ${apps.length===0 ? Components.emptyState('👥','No applicants yet') :
          apps.slice(0,4).map(({student,job})=>`
            <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border)">
              <div class="avatar" style="width:36px;height:36px;font-size:12px">${student.avatar}</div>
              <div style="flex:1">
                <div style="font-weight:600;font-size:14px">${student.name}</div>
                <div class="text-muted text-xs">${job.title}</div>
              </div>
              <button class="btn btn-success btn-sm" onclick="EmployerDashboard.hireStudent('${job.id}','${student.id}')">${t('hire')}</button>
            </div>
          `).join('')}
      </div>
    </div>`;
  },

  renderPostJob(t) {
    return `
    <div class="card" style="max-width:700px">
      <h3 style="margin-bottom:24px">📋 ${t('emp_post_job')}</h3>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">${t('job_title_field')}</label><input class="form-input" id="pj-title" placeholder="e.g. Frontend Developer Intern" /></div>
        <div class="form-group"><label class="form-label">${t('job_category')}</label>
          <select class="form-select" id="pj-category">
            <option value="hospital">🏥 Healthcare</option>
            <option value="school">🏫 Education</option>
            <option value="business">💼 Business</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">${t('job_desc')}</label><textarea class="form-textarea" id="pj-desc" placeholder="Describe the role…"></textarea></div>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">${t('job_salary')}</label><input class="form-input" id="pj-salary" type="number" placeholder="100000" /></div>
        <div class="form-group"><label class="form-label">${t('job_hours')}</label><input class="form-input" id="pj-hours" type="number" placeholder="20" /></div>
      </div>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Duration</label><input class="form-input" id="pj-duration" placeholder="3 months" /></div>
        <div class="form-group"><label class="form-label">${t('job_location')}</label><input class="form-input" id="pj-location" placeholder="Almaty / Remote" /></div>
      </div>
      <div class="form-group"><label class="form-label">${t('job_skills')} (comma separated)</label><input class="form-input" id="pj-skills" placeholder="JavaScript, React…" /></div>
      <button class="btn btn-primary" onclick="EmployerDashboard.postJob()">🚀 ${t('post_job')}</button>
    </div>`;
  },

  renderMyJobs(myJobs, t) {
    if(!myJobs.length) return Components.emptyState('💼','No jobs posted yet','<button class="btn btn-primary" onclick="Router.go(\'/dashboard?tab=postjob\')" style="margin-top:16px">Post First Job</button>');
    return `<div style="display:flex;flex-direction:column;gap:16px">
      ${myJobs.map(j=>`
        <div class="card">
          <div class="flex-between" style="margin-bottom:12px">
            <div><h4>${j.title}</h4><p class="text-muted text-sm">₸${(j.salary||0).toLocaleString()}/mo · ${j.hours}h/wk · ${j.location}</p></div>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="badge ${j.status==='open'?'badge-green':j.status==='inprogress'?'badge-yellow':'badge-purple'}">${j.status}</span>
              ${j.status==='inprogress'?`<button class="btn btn-success btn-sm" onclick="EmployerDashboard.completeJob('${j.id}')">${t('complete_job')}</button>`:''}
            </div>
          </div>
          <div style="display:flex;gap:16px" class="text-muted text-sm">
            <span>👥 ${(j.applicants||[]).length} applicants</span>
            <span>📅 ${new Date(j.createdAt).toLocaleDateString()}</span>
            ${j.hiredId?`<span style="color:var(--green)">✅ ${Store.users.find(u=>u.id===j.hiredId)?.name||'Student'}</span>`:''}
          </div>
        </div>
      `).join('')}
    </div>`;
  },

  renderApplicants(myJobs, t) {
    const apps = [];
    myJobs.filter(j=>j.status==='open').forEach(j => j.applicants.forEach(sid => {
      const s = Store.users.find(u=>u.id===sid);
      if(s) apps.push({student:s, job:j});
    }));
    if(!apps.length) return Components.emptyState('👥','No pending applicants');
    return `<div style="display:flex;flex-direction:column;gap:16px">
      ${apps.map(({student,job})=>`
        <div class="card">
          <div class="flex-between">
            <div style="display:flex;gap:16px;align-items:center">
              <div class="avatar" style="width:48px;height:48px;font-size:16px">${student.avatar}</div>
              <div>
                <h4>${student.name}</h4>
                <p class="text-muted text-sm">${student.university||''} ${student.major?'· '+student.major:''}</p>
                <div style="margin-top:4px">${Components.starsHTML(student.rating||0)}</div>
              </div>
            </div>
            <div style="text-align:right">
              <div class="text-muted text-sm" style="margin-bottom:8px">For: <strong>${job.title}</strong></div>
              <div style="display:flex;gap:8px">
                <button class="btn btn-success btn-sm" onclick="EmployerDashboard.hireStudent('${job.id}','${student.id}')">${t('hire')}</button>
                <button class="btn btn-danger btn-sm"  onclick="EmployerDashboard.rejectStudent('${job.id}','${student.id}')">${t('reject')}</button>
              </div>
            </div>
          </div>
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
            ${(student.skills||[]).map(s=>`<span class="skill-tag">${s}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>`;
  },

  postJob() {
    const user = Store.currentUser;
    const title    = document.getElementById('pj-title')?.value.trim();
    const desc     = document.getElementById('pj-desc')?.value.trim();
    const salary   = parseInt(document.getElementById('pj-salary')?.value)||0;
    const hours    = parseInt(document.getElementById('pj-hours')?.value)||0;
    const category = document.getElementById('pj-category')?.value||'business';
    const duration = document.getElementById('pj-duration')?.value.trim()||'TBD';
    const location = document.getElementById('pj-location')?.value.trim()||'Almaty';
    const skills   = (document.getElementById('pj-skills')?.value||'').split(',').map(s=>s.trim()).filter(Boolean);
    if(!title||!desc||!salary) { Components.toast('Please fill required fields','error'); return; }
    Store.addJob({ title, description:desc, salary, hours, category, duration, location, skills, employerId:user.id, companyName:user.companyName||user.name });
    Components.toast('Job posted! 🎉');
    Router.go('/dashboard?tab=myjobs');
  },

  hireStudent(jobId, studentId) { Store.hireStudent(jobId, studentId); Components.toast('Student hired! 🎉'); App.render(); },

  rejectStudent(jobId, studentId) {
    let jobs = Store.jobs;
    const idx = jobs.findIndex(j=>j.id===jobId);
    if(idx!==-1){ jobs[idx].applicants=jobs[idx].applicants.filter(id=>id!==studentId); Store.db.collection('jobs').doc(jobId).update({applicants:jobs[idx].applicants}).catch(console.error); }
    Components.toast('Application rejected','error'); App.render();
  },

  completeJob(jobId) {
    const result = Store.completeJob(jobId);
    if(result) Components.toast(`Job complete! Student earned ₸${result.studentShare.toLocaleString()} 🎉`);
    App.render();
  }
};

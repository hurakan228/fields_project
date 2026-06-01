// ============================================================
// Corporate Transfer Board
// ============================================================
const TransferPage = {
  render() {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    const transfers = Store.transfers;
    const isAdmin = user?.role === 'admin';
    const isStudent = user?.role === 'student';

    const topStudents = Store.users
      .filter(u => u.role === 'student')
      .sort((a, b) => (b.transferScore || 0) - (a.transferScore || 0));

    const partners = [
      { name: 'Kaspi Bank', logo: '🏦', industry: 'FinTech', roles: ['Junior Developer', 'Data Analyst', 'UX Designer'] },
      { name: 'Kazakhtelecom', logo: '📡', industry: 'Telecom', roles: ['Network Engineer', 'IT Support', 'Project Manager'] },
      { name: 'Air Astana', logo: '✈️', industry: 'Aviation', roles: ['Operations Analyst', 'Finance Intern', 'Marketing'] },
      { name: 'Halyk Bank', logo: '🏛', industry: 'Banking', roles: ['Credit Analyst', 'Software Engineer', 'Risk Manager'] },
      { name: 'KPMG Kazakhstan', logo: '📊', industry: 'Consulting', roles: ['Junior Auditor', 'Tax Consultant', 'Analyst'] },
      { name: 'Chevron KZ', logo: '⛽', industry: 'Energy', roles: ['Geologist', 'HSE Specialist', 'Data Scientist'] },
    ];

    return `
    ${Components.navbar()}
    <div class="page">
      <div class="container">
        <div class="dash-header mb-32">
          <h2 class="dash-title">${t('trans_title')} 🚀</h2>
          <p class="dash-sub">${t('trans_sub')}</p>
        </div>

        <!-- Student's own score (if student) -->
        ${isStudent ? `
        <div class="card card-glow mb-32" style="background:linear-gradient(135deg,rgba(0,212,255,0.08),rgba(139,92,246,0.08))">
          <div class="grid-2" style="align-items:center">
            <div>
              <h3 style="margin-bottom:8px">${t('your_transfer_score_title')}</h3>
              <p class="text-muted" style="margin-bottom:20px">${t('trans_score_desc')}</p>
              <div class="progress" style="margin-bottom:8px">
                <div class="progress-bar" style="width:${user.transferScore||0}%"></div>
              </div>
              <div style="display:flex;justify-content:space-between" class="text-muted text-xs">
                <span>0</span><span style="color:var(--cyan);font-weight:700">70+ = ${t('transfer_ready')}</span><span>100</span>
              </div>
              <div style="margin-top:20px">
                ${(user.transferScore||0) >= 70
                  ? `<span class="badge badge-green" style="font-size:14px;padding:8px 20px">⭐ ${t('transfer_ready')}</span>`
                  : `<p class="text-muted text-sm">${t('trans_need_points_1')} <strong style="color:var(--cyan)">${70-(user.transferScore||0)} ${t('trans_need_points_2')}</strong> ${t('trans_need_points_3')}</p>`
                }
              </div>
            </div>
            <div style="display:flex;justify-content:center">
              ${Components.transferRing(user.transferScore || 0)}
            </div>
          </div>
        </div>
        ` : ''}

        <!-- Corporate Partners -->
        <h3 style="margin-bottom:20px">🏢 ${t('trans_partners')}</h3>
        <div class="grid-3 mb-40">
          ${partners.map(p => `
            <div class="card" style="transition:all .3s" onmouseover="this.style.borderColor='rgba(0,212,255,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
              <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
                <div style="font-size:36px">${p.logo}</div>
                <div>
                  <h4>${p.name}</h4>
                  <span class="badge badge-cyan" style="margin-top:4px">${p.industry}</span>
                </div>
              </div>
              <div class="text-muted text-xs" style="margin-bottom:8px">${t('open_roles_label')}:</div>
              <div style="display:flex;flex-direction:column;gap:4px">
                ${p.roles.map(r => `<span style="font-size:13px;color:var(--text2)">→ ${r}</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Leaderboard -->
        <div class="grid-2" style="gap:24px">
          <div class="card">
            <h4 style="margin-bottom:20px">🏆 ${t('top_students_title')}</h4>
            ${topStudents.slice(0, 8).map((s, i) => {
              const medals = ['🥇','🥈','🥉'];
              const isMe = s.id === user?.id;
              return `
              <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);${isMe?'background:rgba(0,212,255,0.05);border-radius:8px;padding:10px':''}">
                <div style="font-size:18px;width:24px;text-align:center">${medals[i] || `<span style="color:var(--text3);font-weight:700">${i+1}</span>`}</div>
                <div class="avatar" style="width:36px;height:36px;font-size:12px">${s.avatar}</div>
                <div style="flex:1">
                  <div style="font-weight:600;font-size:14px">${s.name} ${isMe?'<span style="color:var(--cyan);font-size:11px">(you)</span>':''}</div>
                  <div class="text-muted text-xs">${s.university||'–'} · ${s.jobsDone||0} jobs</div>
                </div>
                <div style="text-align:right">
                  <div style="font-weight:800;color:${(s.transferScore||0)>=70?'var(--green)':'var(--cyan)'}">${s.transferScore||0}%</div>
                  ${(s.transferScore||0)>=70?`<div style="font-size:10px;color:var(--green)">${t('transfer_ready')}</div>`:''}
                </div>
              </div>`;
            }).join('')}
          </div>

          <!-- Transfer Nominations -->
          <div class="card">
            <div class="flex-between mb-20">
              <h4>📋 ${t('pending_nominations_title')}</h4>
              ${isAdmin ? '<span class="badge badge-purple">Admin View</span>' : ''}
            </div>

            ${isAdmin && topStudents.filter(s=>(s.transferScore||0)>=70).length > 0 ? `
            <div style="margin-bottom:16px;padding:12px;background:var(--glass2);border-radius:var(--r3)">
              <div class="text-muted text-xs" style="margin-bottom:8px">${t('nominate_label')}</div>
              <select class="form-select" id="nom-student" style="margin-bottom:8px">
                ${topStudents.filter(s=>(s.transferScore||0)>=70).map(s=>`
                  <option value="${s.id}">${s.name} (${s.transferScore}%)</option>
                `).join('')}
              </select>
              <select class="form-select" id="nom-company" style="margin-bottom:8px">
                ${partners.map(p=>`<option value="${p.name}">${p.name}</option>`).join('')}
              </select>
              <input class="form-input" id="nom-role" placeholder="Role (e.g. Junior Developer)" style="margin-bottom:8px" />
              <button class="btn btn-primary btn-sm w-full" style="width:100%;justify-content:center" onclick="TransferPage.nominate()">🚀 ${t('trans_nominate')}</button>
            </div>
            ` : ''}

            ${transfers.length === 0
              ? Components.emptyState('🚀', 'No nominations yet', 'Top students will appear here for corporate transfer.')
              : transfers.map(tr => {
                  const student = Store.users.find(u => u.id === tr.studentId);
                  return `
                  <div style="padding:16px 0;border-bottom:1px solid var(--border)">
                    <div class="flex-between mb-8">
                      <div style="display:flex;align-items:center;gap:10px">
                        <div class="avatar" style="width:36px;height:36px;font-size:12px">${student?.avatar||'?'}</div>
                        <div>
                          <div style="font-weight:600;font-size:14px">${tr.studentName}</div>
                          <div class="text-muted text-xs">${tr.studentUniversity||''}</div>
                        </div>
                      </div>
                      <span class="badge ${tr.status==='approved'?'badge-green':'badge-yellow'}">${tr.status==='approved'?t('trans_status_approved'):t('trans_status_pending')}</span>
                    </div>
                    <div class="text-muted text-sm">→ ${tr.targetCompany} · <em>${tr.targetRole}</em></div>
                    <div style="margin-top:8px;display:flex;gap:8px;align-items:center">
                      <span class="badge badge-cyan">Score: ${tr.transferScore}%</span>
                      ${isAdmin && tr.status==='pending' ? `<button class="btn btn-success btn-sm" onclick="TransferPage.approve('${tr.id}')">${t('approve')}</button>` : ''}
                    </div>
                  </div>`;
                }).join('')
            }
          </div>
        </div>
      </div>
    </div>`;
  },

  nominate() {
    const studentId = document.getElementById('nom-student')?.value;
    const company = document.getElementById('nom-company')?.value;
    const role = document.getElementById('nom-role')?.value.trim();
    if (!studentId || !company || !role) { Components.toast('Fill all fields', 'error'); return; }
    const student = Store.users.find(u => u.id === studentId);
    if (!student) return;
    Store.nominateTransfer({
      studentId, studentName: student.name,
      studentUniversity: student.university || '',
      transferScore: student.transferScore || 0,
      targetCompany: company, targetRole: role,
    });
    Components.toast(`${student.name} nominated to ${company}! 🚀`);
    App.render();
  },

  approve(id) {
    Store.approveTransfer(id);
    Components.toast('Transfer approved! 🎉');
    App.render();
  }
};

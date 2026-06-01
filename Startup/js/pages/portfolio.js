// ============================================================
// Portfolio Page
// ============================================================
const PortfolioPage = {
  render() {
    const t = I18n.t.bind(I18n);
    const user = Store.currentUser;
    if (!user) { Router.go('/login'); return ''; }

    const isStudent = user.role === 'student';
    const targetId = Router.params.id || (isStudent ? user.id : null);
    const student = targetId ? Store.users.find(u => u.id === targetId) : user;
    const entries = Store.portfolioEntries.filter(e => e.studentId === targetId);
    const totalValue = entries.reduce((s, e) => s + (e.salary || 0), 0);
    const avgRating = entries.filter(e => e.rating).length
      ? (entries.filter(e=>e.rating).reduce((s,e)=>s+e.rating,0) / entries.filter(e=>e.rating).length).toFixed(1)
      : 0;

    return `
    ${Components.navbar()}
    <div class="page">
      <div class="container">
        <div class="flex-between mb-32">
          <div>
            <h2 class="dash-title">${t('port_title')} ${student ? '— '+student.name : ''}</h2>
            <p class="dash-sub">Professional work history & achievements</p>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="PortfolioPage.share()">🔗 ${t('port_share')}</button>
        </div>

        <!-- Stats Row -->
        <div class="grid-4" style="margin-bottom:32px">
          <div class="stat-card">
            <div style="font-size:28px;margin-bottom:8px">💼</div>
            <div class="stat-value" style="color:var(--cyan)">${entries.length}</div>
            <div class="stat-label">${t('port_completed')}</div>
          </div>
          <div class="stat-card">
            <div style="font-size:28px;margin-bottom:8px">💰</div>
            <div class="stat-value" style="color:var(--green)">₸${totalValue.toLocaleString()}</div>
            <div class="stat-label">${t('port_total_val')}</div>
          </div>
          <div class="stat-card">
            <div style="font-size:28px;margin-bottom:8px">⭐</div>
            <div class="stat-value" style="color:var(--yellow)">${avgRating}/5</div>
            <div class="stat-label">Avg Rating</div>
          </div>
          <div class="stat-card">
            <div style="font-size:28px;margin-bottom:8px">🚀</div>
            <div class="stat-value" style="color:var(--purple)">${student?.transferScore || 0}%</div>
            <div class="stat-label">Transfer Score</div>
          </div>
        </div>

        <!-- Transfer Ready Banner -->
        ${(student?.transferScore || 0) >= 70 ? `
        <div class="transfer-badge mb-32">
          <div style="font-size:36px;margin-bottom:8px">🏆</div>
          <h3 class="text-gradient">${t('transfer_ready')}</h3>
          <p class="text-muted" style="margin-top:8px">This student qualifies for corporate transfer nominations!</p>
        </div>
        ` : ''}

        <!-- Skills -->
        ${student?.skills?.length ? `
        <div class="card mb-24">
          <h4 style="margin-bottom:16px">🛠 ${t('prof_skills')}</h4>
          <div>${(student.skills||[]).map(s=>`<span class="skill-tag">${s}</span>`).join('')}</div>
        </div>
        ` : ''}

        <!-- Portfolio Entries -->
        <h3 style="margin-bottom:16px">📂 Work History</h3>
        ${entries.length === 0
          ? Components.emptyState('📂', 'No portfolio entries yet', 'Complete jobs to start building your portfolio!')
          : `<div style="display:flex;flex-direction:column;gap:16px">
            ${entries.map(e => `
              <div class="card">
                <div class="flex-between mb-12">
                  <div>
                    <h4>${e.jobTitle}</h4>
                    <div class="text-muted text-sm" style="margin-top:4px">🏢 ${e.company} · 📅 ${new Date(e.completedAt).toLocaleDateString()}</div>
                  </div>
                  <div style="text-align:right">
                    <div style="font-size:22px;font-weight:900;color:var(--green)">+₸${(e.salary||0).toLocaleString()}</div>
                    <div class="text-muted text-xs">Student share (70%)</div>
                  </div>
                </div>
                ${e.rating ? `
                  <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--glass2);border-radius:var(--r3)">
                    <div>${Components.starsHTML(e.rating)}</div>
                    <p style="font-size:13px;color:var(--text2);font-style:italic;flex:1">"${e.review || ''}"</p>
                  </div>
                ` : `<span class="badge badge-yellow">⏳ Awaiting employer review</span>`}
                ${user.role === 'employer' && !e.rating ? `
                  <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
                    <h4 style="margin-bottom:12px">Leave a Review</h4>
                    <div style="display:flex;gap:4px;margin-bottom:12px" id="stars-${e.id}">
                      ${[1,2,3,4,5].map(n=>`
                        <span style="font-size:24px;cursor:pointer;color:var(--border)"
                          onclick="PortfolioPage.setRating('${e.id}',${n})"
                          onmouseover="PortfolioPage.hoverStars('${e.id}',${n})"
                          onmouseout="PortfolioPage.resetStars('${e.id}')">★</span>
                      `).join('')}
                    </div>
                    <textarea class="form-textarea" id="review-${e.id}" placeholder="Write your review…" style="min-height:80px"></textarea>
                    <button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="PortfolioPage.submitReview('${e.id}')">Submit Review</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>`
        }
      </div>
    </div>`;
  },

  _selectedRatings: {},

  setRating(entryId, rating) {
    this._selectedRatings[entryId] = rating;
    this.hoverStars(entryId, rating, true);
  },

  hoverStars(entryId, n, lock=false) {
    const container = document.getElementById(`stars-${entryId}`);
    if (!container) return;
    const stars = container.querySelectorAll('span');
    stars.forEach((s, i) => {
      s.style.color = i < n ? 'var(--yellow)' : 'var(--border)';
    });
  },

  resetStars(entryId) {
    const rating = this._selectedRatings[entryId] || 0;
    this.hoverStars(entryId, rating, true);
  },

  submitReview(entryId) {
    const rating = this._selectedRatings[entryId];
    const review = document.getElementById(`review-${entryId}`)?.value.trim();
    if (!rating) { Components.toast('Please select a star rating', 'error'); return; }
    Store.ratePortfolioEntry(entryId, rating, review);
    Components.toast('Review submitted! ⭐');
    App.render();
  },

  share() {
    const user = Store.currentUser;
    const url = `${location.origin}${location.pathname}#/portfolio?id=${user.id}`;
    navigator.clipboard?.writeText(url).then(() => {
      Components.toast('Portfolio link copied! 🔗');
    }).catch(() => {
      Components.toast('Share link: ' + url);
    });
  }
};

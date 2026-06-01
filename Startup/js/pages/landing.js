// ============================================================
// Landing Page
// ============================================================
const LandingPage = {
  render() {
    const t = I18n.t.bind(I18n);
    return `
    ${Components.navbar()}
    <section class="hero">
      <div class="hero-bg-orb orb1"></div>
      <div class="hero-bg-orb orb2"></div>
      <div class="hero-content">
        <div class="hero-badge fade-up">${t('hero_badge')}</div>
        <h1 class="hero-title fade-up fade-up-1">
          <span>${t('hero_title1')}</span><br>
          <span class="text-gradient">${t('hero_title2')}</span>
        </h1>
        <p class="hero-sub fade-up fade-up-2">${t('hero_sub')}</p>
        <div class="hero-btns fade-up fade-up-3">
          <button class="btn btn-primary btn-lg" onclick="Router.go('/register')">🎓 ${t('hero_cta1')}</button>
          <button class="btn btn-secondary btn-lg" onclick="Router.go('/register')">🏢 ${t('hero_cta2')}</button>
        </div>
      </div>
    </section>

    <section class="stats-section">
      <div class="container">
        <div class="grid-4">
          ${[
            {val:'2,500+', label:t('stat1'), icon:'🎓', color:'var(--cyan)'},
            {val:'150+',   label:t('stat2'), icon:'🏢', color:'var(--purple)'},
            {val:'₸185K', label:t('stat3'), icon:'💰', color:'var(--green)'},
            {val:'87',     label:t('stat4'), icon:'🚀', color:'var(--pink)'},
          ].map(s=>`
            <div class="stat-card fade-up">
              <div style="font-size:32px;margin-bottom:8px">${s.icon}</div>
              <div class="stat-value" style="color:${s.color}">${s.val}</div>
              <div class="stat-label">${s.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="features-section">
      <div class="container" style="text-align:center">
        <div class="section-tag">Features</div>
        <h2 class="section-title">${t('feat_title')}</h2>
        <p class="section-sub">${t('feat_sub')}</p>
        <div class="grid-3">
          ${[
            {icon:'🤖', title:t('feat1_title'), desc:t('feat1_desc'), color:'rgba(0,212,255,0.1)', border:'rgba(0,212,255,0.2)'},
            {icon:'💸', title:t('feat2_title'), desc:t('feat2_desc'), color:'rgba(16,185,129,0.1)', border:'rgba(16,185,129,0.2)'},
            {icon:'📂', title:t('feat3_title'), desc:t('feat3_desc'), color:'rgba(139,92,246,0.1)', border:'rgba(139,92,246,0.2)'},
            {icon:'🚀', title:t('feat4_title'), desc:t('feat4_desc'), color:'rgba(236,72,153,0.1)', border:'rgba(236,72,153,0.2)'},
            {icon:'✅', title:t('feat5_title'), desc:t('feat5_desc'), color:'rgba(245,158,11,0.1)', border:'rgba(245,158,11,0.2)'},
            {icon:'📈', title:t('feat6_title'), desc:t('feat6_desc'), color:'rgba(0,212,255,0.1)', border:'rgba(0,212,255,0.2)'},
          ].map(f=>`
            <div class="card" style="text-align:left;border-color:${f.border}">
              <div class="feature-icon" style="background:${f.color}">${f.icon}</div>
              <h4 style="margin-bottom:8px">${f.title}</h4>
              <p class="text-muted text-sm" style="line-height:1.6">${f.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="how-section">
      <div class="container" style="text-align:center">
        <div class="section-tag">${t('process_tag')}</div>
        <h2 class="section-title">${t('how_title')}</h2>
        <p class="section-sub">${t('how_sub')}</p>
        <div class="grid-4">
          ${[
            {n:'1', icon:'👤', title:t('how1_title'), desc:t('how1_desc')},
            {n:'2', icon:'🔗', title:t('how2_title'), desc:t('how2_desc')},
            {n:'3', icon:'💼', title:t('how3_title'), desc:t('how3_desc')},
            {n:'4', icon:'🏆', title:t('how4_title'), desc:t('how4_desc')},
          ].map(s=>`
            <div class="card" style="text-align:left">
              <div class="step-num">${s.n}</div>
              <div style="font-size:28px;margin-bottom:12px">${s.icon}</div>
              <h4 style="margin-bottom:8px">${s.title}</h4>
              <p class="text-muted text-sm" style="line-height:1.6">${s.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="stats-section">
      <div class="container" style="text-align:center">
        <div class="section-tag">${t('stories_tag')}</div>
        <h2 class="section-title" style="margin-bottom:48px">${t('success_stories_title')}</h2>
        <div class="grid-3">
          ${[
            {name:'Aisha Bekova', role:'CS Student → Google KZ', text:'Nexus helped me land 4 projects before graduation. My portfolio got me an interview at Google Kazakhstan!', rating:5, avatar:'AB'},
            {name:'Dr. Seitkali M.', role:'City Medical Center', text:'We found brilliant medical interns through Nexus. The platform saves us weeks of recruitment time.', rating:5, avatar:'SM'},
            {name:'Daniyar N.', role:'Finance Student', text:'Earned ₸180K while studying! The experience I got here is worth more than any textbook.', rating:5, avatar:'DN'},
          ].map(r=>`
            <div class="card">
              <div style="margin-bottom:16px">${Components.starsHTML(r.rating)}</div>
              <p class="text-muted" style="font-size:14px;line-height:1.7;margin-bottom:20px">"${r.text}"</p>
              <div style="display:flex;align-items:center;gap:12px">
                <div class="avatar" style="width:40px;height:40px;font-size:14px">${r.avatar}</div>
                <div>
                  <div style="font-weight:600;font-size:14px">${r.name}</div>
                  <div class="text-muted text-xs">${r.role}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="cta-section">
      <div class="cta-box">
        <div style="font-size:48px;margin-bottom:24px">🚀</div>
        <h2 class="section-title" style="margin-bottom:16px">${t('cta_title')}</h2>
        <p class="section-sub" style="margin-bottom:40px">${t('cta_sub')}</p>
        <button class="btn btn-primary btn-lg" onclick="Router.go('/register')">${t('cta_btn')}</button>
      </div>
    </section>

    <footer style="background:var(--bg2);border-top:1px solid var(--border);padding:32px 40px;text-align:center">
      <div class="nav-logo" style="margin-bottom:16px;display:inline-block">NEXUS</div>
      <p class="text-muted text-sm">${t('footer_copy')}</p>
    </footer>`;
  }
};

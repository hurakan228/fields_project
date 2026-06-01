// ============================================================
// App — Main controller & router
// ============================================================
const App = {
  async start() {
    try {
      // Initialize Firestore and load all data
      await Store.init();
    } catch(e) {
      console.error('Firebase init error:', e);
      document.getElementById('app').innerHTML = `
        <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:40px;text-align:center;font-family:Inter,sans-serif">
          <div style="font-size:48px">⚠️</div>
          <h2 style="color:#f1f5f9">Connection Error</h2>
          <p style="color:#94a3b8;max-width:400px">Could not connect to Firebase. Please check your internet connection and make sure Firestore is enabled in test mode.</p>
          <button onclick="location.reload()" style="background:linear-gradient(135deg,#00d4ff,#8b5cf6);border:none;color:#fff;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;font-family:Inter,sans-serif">Retry</button>
          <details style="color:#475569;font-size:12px;max-width:500px">
            <summary style="cursor:pointer">Error details</summary>
            <pre style="text-align:left;margin-top:8px;background:rgba(255,255,255,0.05);padding:12px;border-radius:8px;overflow:auto">${e.message}</pre>
          </details>
        </div>`;
      return;
    }
    // Boot the router (triggers first render)
    Router.init();
    // Init AI assistant widget
    AIAssistant.init();
  },

  render() {
    const app = document.getElementById('app');
    const user = Store.currentUser;
    const path = Router.current;
    const params = Router.params;

    window.scrollTo(0, 0);

    let html = '';
    switch(path) {
      case '/':
      case '':
        html = LandingPage.render();
        break;
      case '/login':
        if (user) { Router.go('/dashboard'); return; }
        html = AuthPage.renderLogin();
        break;
      case '/register':
        if (user) { Router.go('/dashboard'); return; }
        html = AuthPage.renderRegister();
        break;
      case '/dashboard':
        if (!user) { Router.go('/login'); return; }
        const tab = params.tab || 'overview';
        if (user.role === 'student')       html = StudentDashboard.render(tab);
        else if (user.role === 'employer') html = EmployerDashboard.render(tab);
        else if (user.role === 'admin')    html = AdminDashboard.render(tab);
        else html = LandingPage.render();
        break;
      case '/marketplace':
        html = MarketplacePage.render();
        break;
      case '/job-detail':
        html = JobDetailPage.render(params.id);
        break;
      case '/profile':
        if (!user) { Router.go('/login'); return; }
        html = ProfilePage.render();
        break;
      case '/portfolio':
        if (!user) { Router.go('/login'); return; }
        html = PortfolioPage.render();
        break;
      case '/transfer':
        if (!user) { Router.go('/login'); return; }
        html = TransferPage.render();
        break;
      default:
        html = `
          ${Components.navbar()}
          <div class="page flex-center" style="flex-direction:column;gap:24px;min-height:80vh">
            <div style="font-size:80px">404</div>
            <h2>Page not found</h2>
            <button class="btn btn-primary" onclick="Router.go('/')">Go Home</button>
          </div>`;
    }
    app.innerHTML = html;
  },

  logout() {
    Store.logout();
    Components.toast('Logged out. See you soon! 👋');
    Router.go('/');
  }
};

// ── Boot ─────────────────────────────────────────────────────
App.start();

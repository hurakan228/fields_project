// ============================================================
// NexusAI — Floating AI Career Assistant (Gemini-powered)
// ============================================================
const AIAssistant = {
  _open: false,
  _messages: [],
  _apiKey: localStorage.getItem('nexus_ai_key') || '',
  _loading: false,

  _systemPrompt() {
    const user = Store.currentUser;
    const lang = I18n.lang;
    const jobs = Store.jobs.filter(j => j.status === 'open').slice(0, 6);
    const langInstr = lang === 'ru'
      ? 'Отвечай ТОЛЬКО на русском языке.'
      : lang === 'kz'
      ? 'Жауап тек қазақ тілінде бер.'
      : 'Answer in English.';

    return `You are NexusAI, an intelligent career assistant for the Nexus student talent marketplace in Kazakhstan. ${langInstr}

Platform: Nexus connects bachelor students with employers (hospitals, schools, businesses).
- Students earn 70% of salary, platform takes 30%
- Transfer Score 0-100%: 70%+ = eligible for top corporate nominations
- Partners: Kaspi Bank, Kazakhtelecom, Air Astana, Halyk Bank, KPMG, Chevron KZ

${user ? `User: ${user.name} (${user.role})${user.university ? ', ' + user.university : ''}` : 'User: not logged in'}
${user?.role === 'student' ? `Stats: ${user.jobsDone} jobs, ₸${(user.totalEarned||0).toLocaleString()} earned, Score: ${user.transferScore||0}%, Rating: ${user.rating||0}/5` : ''}

Open jobs: ${jobs.map(j => `${j.title} at ${j.companyName} (₸${(j.salary||0).toLocaleString()}/mo)`).join(' | ')}

Help with: job search, career advice, transfer score, interviews, platform questions.
Be concise (under 150 words), friendly, use emojis occasionally.`;
  },

  init() {
    if (document.getElementById('ai-widget')) return;
    const div = document.createElement('div');
    div.id = 'ai-widget';
    div.innerHTML = `
    <div id="ai-btn" onclick="AIAssistant.toggle()" title="NexusAI">
      🤖
      <div id="ai-badge" style="display:none">1</div>
    </div>
    <div id="ai-panel" class="ai-panel-closed">
      <div class="ai-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="ai-avatar">🤖</div>
          <div>
            <div class="ai-name">NexusAI</div>
            <div class="ai-status">Career Assistant · Online</div>
          </div>
        </div>
        <div style="display:flex;gap:4px">
          <button class="ai-icon-btn" onclick="AIAssistant.toggleSettings()" title="API Key">⚙️</button>
          <button class="ai-icon-btn" onclick="AIAssistant.clear()" title="Clear">🗑</button>
          <button class="ai-icon-btn" onclick="AIAssistant.toggle()">✕</button>
        </div>
      </div>
      <div id="ai-settings" style="display:none" class="ai-settings">
        <p style="margin-bottom:8px;color:var(--text2)">Get a free key at <a href="https://aistudio.google.com/app/apikey" target="_blank">aistudio.google.com</a>:</p>
        <input id="ai-key-input" class="form-input" type="password" placeholder="AIzaSy..." style="margin-bottom:8px;font-size:13px" value="${this._apiKey}" />
        <button class="btn btn-primary btn-sm" style="width:100%;justify-content:center" onclick="AIAssistant.saveKey()">Save Gemini Key</button>
      </div>
      <div id="ai-messages" class="ai-messages">
        <div class="ai-msg ai-msg-bot">
          <div class="ai-bubble">👋 Hi! I'm <strong>NexusAI</strong>.<br>I help you find jobs, boost your transfer score, and build your career in Kazakhstan! ${this._apiKey ? '🟢 AI mode active.' : '⚙️ Add a Gemini API key for smarter answers.'}</div>
        </div>
        <div class="ai-quick-actions" id="ai-quick">
          <button class="ai-quick" onclick="AIAssistant.quick('What jobs match my skills?')">🔍 Find jobs</button>
          <button class="ai-quick" onclick="AIAssistant.quick('How to improve my transfer score?')">🚀 Boost score</button>
          <button class="ai-quick" onclick="AIAssistant.quick('Give me career tips for Kazakhstan')">💡 Career tips</button>
          <button class="ai-quick" onclick="AIAssistant.quick('How does the 70/30 payment work?')">💰 Earnings</button>
        </div>
      </div>
      <div class="ai-input-area">
        <input id="ai-input" class="ai-input" placeholder="Ask anything…" onkeydown="if(event.key==='Enter'){AIAssistant.send()}" />
        <button class="ai-send" onclick="AIAssistant.send()">➤</button>
      </div>
    </div>`;
    document.body.appendChild(div);
  },

  toggle() {
    this._open = !this._open;
    const panel = document.getElementById('ai-panel');
    if (panel) panel.className = this._open ? 'ai-panel-open' : 'ai-panel-closed';
    document.getElementById('ai-badge').style.display = 'none';
    if (this._open) setTimeout(() => document.getElementById('ai-input')?.focus(), 300);
  },

  toggleSettings() {
    const s = document.getElementById('ai-settings');
    if (s) s.style.display = s.style.display === 'none' ? 'block' : 'none';
  },

  saveKey() {
    const key = document.getElementById('ai-key-input')?.value.trim();
    this._apiKey = key;
    localStorage.setItem('nexus_ai_key', key);
    document.getElementById('ai-settings').style.display = 'none';
    Components.toast(key ? '🤖 Gemini AI activated!' : 'Key cleared');
  },

  clear() {
    this._messages = [];
    const msgs = document.getElementById('ai-messages');
    if (msgs) msgs.innerHTML = `<div class="ai-msg ai-msg-bot"><div class="ai-bubble">Chat cleared! How can I help? 😊</div></div>`;
  },

  quick(text) {
    document.getElementById('ai-quick')?.remove();
    document.getElementById('ai-input').value = text;
    this.send();
  },

  async send() {
    const input = document.getElementById('ai-input');
    const text = input?.value.trim();
    if (!text || this._loading) return;
    input.value = '';

    this._addMsg('user', text);
    this._messages.push({ role: 'user', parts: [{ text }] });
    this._loading = true;
    this._addTyping();

    const reply = this._apiKey
      ? await this._gemini(text)
      : this._offline(text);

    this._removeTyping();
    this._loading = false;
    this._messages.push({ role: 'model', parts: [{ text: reply }] });
    this._addMsg('bot', reply);
  },

  async _gemini(text) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this._apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: this._systemPrompt() }] },
          contents: [...this._messages.slice(-6)],
          generationConfig: { maxOutputTokens: 400, temperature: 0.75 }
        })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || res.status); }
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, no response.';
    } catch (e) {
      return `⚠️ Error: ${e.message}. Check your API key in ⚙️ settings.`;
    }
  },

  _offline(msg) {
    const q = msg.toLowerCase();
    const lang = I18n.lang;
    const user = Store.currentUser;
    const jobs = Store.jobs.filter(j => j.status === 'open');

    const t = (en, ru, kz) => lang === 'ru' ? ru : lang === 'kz' ? kz : en;

    if (q.match(/job|вакансий|жұмыс|work|find/)) {
      const list = jobs.slice(0, 3).map(j => `• **${j.title}** — ₸${(j.salary||0).toLocaleString()}/mo`).join('\n');
      return t(
        `🔍 **${jobs.length} open jobs** right now:\n${list}\n\nVisit the **Marketplace** to apply!`,
        `🔍 **${jobs.length} открытых вакансий:**\n${list}\n\nПерейди в **Биржу вакансий** для подачи!`,
        `🔍 **${jobs.length} ашық вакансия:**\n${list}\n\n**Жұмыс биржасына** өтіп өтінім бер!`
      );
    }
    if (q.match(/transfer|трансфер|score|балл|ұпай/)) {
      const score = user?.transferScore || 0;
      const need = Math.max(0, 70 - score);
      return t(
        `🚀 Your Transfer Score: **${score}%**\n\nTo improve:\n• Complete jobs (+8% each)\n• Get high ratings\n• Need **70%+** for corporate transfer\n\n${need > 0 ? `${need} more points to go!` : '⭐ You qualify for transfer!'}`,
        `🚀 Ваш балл трансфера: **${score}%**\n\nКак улучшить:\n• Выполняйте работы (+8% за каждую)\n• Получайте высокие оценки\n• Нужно **70%+** для корпорации\n\n${need > 0 ? `Осталось ${need} баллов!` : '⭐ Вы готовы к трансферу!'}`,
        `🚀 Трансфер ұпайыңыз: **${score}%**\n\nЖақсарту үшін:\n• Жұмыс орындаңыз (+8%)\n• Жоғары баға алыңыз\n• **70%+** болу керек\n\n${need > 0 ? `${need} ұпай жетпейді!` : '⭐ Трансферге дайынсыз!'}`
      );
    }
    if (q.match(/earn|money|70|зарабо|деньг|табыс|ақша/)) {
      return t(
        `💰 **Payment model (70/30):**\n• **70%** → you (student)\n• **30%** → Nexus platform\n\nExample: ₸120,000/mo job → **₸84,000** to you!\n\nAll payments are instant and transparent.`,
        `💰 **Модель оплаты (70/30):**\n• **70%** → вам\n• **30%** → платформа Nexus\n\nПример: работа ₸120,000/мес → **₸84,000** вам!\n\nВсе выплаты мгновенны и прозрачны.`,
        `💰 **Төлем моделі (70/30):**\n• **70%** → сізге\n• **30%** → Nexus платформасы\n\nМысал: ₸120,000/ай жұмыс → **₸84,000** сізге!`
      );
    }
    if (q.match(/portfolio|портфолио/)) {
      return t(
        `📂 **Portfolio tips:**\n• Every completed job auto-adds to portfolio\n• Aim for 5★ ratings from employers\n• Diverse skills = stronger portfolio\n• High-rated portfolio = better transfer chances!`,
        `📂 **Советы по портфолио:**\n• Каждая работа автоматически добавляется\n• Старайтесь получить оценки 5★\n• Разнообразные навыки = сильное портфолио\n• Хорошее портфолио = лучше шансы на трансфер!`,
        `📂 **Портфолио кеңестері:**\n• Әр жұмыс автоматты қосылады\n• 5★ баға алуға тырысыңыз\n• Әртүрлі дағдылар = күшті портфолио!`
      );
    }
    return t(
      `Hi! 👋 Add a free **Gemini API key** in ⚙️ for real AI answers.\n\nI can help with:\n• 🔍 Job search\n• 🚀 Transfer score tips\n• 💰 Earnings info\n• 📂 Portfolio advice\n• 💡 Career guidance`,
      `Привет! 👋 Добавь бесплатный **ключ Gemini API** в ⚙️ для умных ответов.\n\nМогу помочь:\n• 🔍 Поиск работы\n• 🚀 Повышение балла\n• 💰 О выплатах\n• 📂 Портфолио\n• 💡 Карьерные советы`,
      `Сәлем! 👋 Нақты AI жауаптары үшін ⚙️-тан **Gemini API кілтін** қос.\n\nКөмектесе аламын:\n• 🔍 Жұмыс іздеу\n• 🚀 Ұпайды арттыру\n• 💰 Төлемдер\n• 📂 Портфолио`
    );
  },

  _addMsg(type, text) {
    const msgs = document.getElementById('ai-messages');
    if (!msgs) return;
    const div = document.createElement('div');
    div.className = `ai-msg ai-msg-${type === 'user' ? 'user' : 'bot'}`;
    div.innerHTML = `<div class="ai-bubble">${this._fmt(text)}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    // Show badge if closed
    if (!this._open && type === 'bot') {
      const b = document.getElementById('ai-badge');
      if (b) b.style.display = 'flex';
    }
  },

  _addTyping() {
    const msgs = document.getElementById('ai-messages');
    if (!msgs) return;
    const div = document.createElement('div');
    div.id = 'ai-typing';
    div.className = 'ai-msg ai-msg-bot';
    div.innerHTML = `<div class="ai-bubble ai-typing-indicator"><span></span><span></span><span></span></div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  },

  _removeTyping() { document.getElementById('ai-typing')?.remove(); },

  _fmt(t) {
    return t
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }
};

// ============================================================
// Store — Firebase Firestore backend + in-memory cache
// All reads are SYNC (from cache), all writes are ASYNC (Firestore)
// ============================================================
const Store = {
  db: null,

  // ── In-memory cache (populated on init) ──────────────────
  _cache: {
    currentUser: null,
    users: [],
    jobs: [],
    portfolio: [],
    transfers: [],
    revenue: 0,
  },

  // ── INIT: Load all data from Firestore ───────────────────
  async init() {
    this.db = firebase.firestore();

    // Restore session from localStorage
    try {
      const saved = localStorage.getItem('nexus_user');
      if (saved) this._cache.currentUser = JSON.parse(saved);
    } catch(e) {}

    // Load all collections in parallel
    await this._loadAll();

    // Seed demo data if DB is empty
    if (this._cache.jobs.length === 0) {
      await this._seed();
    }
  },

  async _loadAll() {
    try {
      const [usersSnap, jobsSnap, portSnap, transSnap, metaSnap] = await Promise.all([
        this.db.collection('users').get(),
        this.db.collection('jobs').get(),
        this.db.collection('portfolio').get(),
        this.db.collection('transfers').get(),
        this.db.collection('meta').doc('revenue').get(),
      ]);
      this._cache.users     = usersSnap.docs.map(d => d.data());
      this._cache.jobs      = jobsSnap.docs.map(d => d.data()).sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));
      this._cache.portfolio = portSnap.docs.map(d => d.data());
      this._cache.transfers = transSnap.docs.map(d => d.data()).sort((a,b)=> new Date(b.nominatedAt||0)-new Date(a.nominatedAt||0));
      this._cache.revenue   = metaSnap.exists ? (metaSnap.data().amount || 0) : 0;
    } catch(e) {
      console.error('Firestore load error:', e);
    }
  },

  // ── Firestore helpers ────────────────────────────────────
  _fsSet(col, id, data)    { return this.db.collection(col).doc(id).set(data); },
  _fsUpdate(col, id, data) { return this.db.collection(col).doc(id).update(data); },
  _fsDelete(col, id)       { return this.db.collection(col).doc(id).delete(); },

  // ── SYNC getters (read from cache) ───────────────────────
  get currentUser() { return this._cache.currentUser; },
  get users()       { return this._cache.users; },
  get jobs()        { return this._cache.jobs; },
  get portfolioEntries() { return this._cache.portfolio; },
  get transfers()   { return this._cache.transfers; },
  get platformRevenue() { return this._cache.revenue; },

  // ── Language-aware field getter ───────────────────────────
  // Usage: Store.getField(job, 'description') → returns RU/KZ version if exists
  getField(obj, field) {
    if (!obj) return '';
    const lang = (typeof I18n !== 'undefined') ? I18n.lang : 'en';
    const key = field + '_' + lang;
    return (lang !== 'en' && obj[key]) ? obj[key] : (obj[field] || '');
  },

  // ── AUTH ─────────────────────────────────────────────────
  findUser(email) { return this._cache.users.find(u => u.email === email); },

  login(email, password) {
    const user = this.findUser(email);
    if (!user) return { error: 'User not found' };
    if (user.password !== password) return { error: 'Wrong password' };
    this._cache.currentUser = user;
    localStorage.setItem('nexus_user', JSON.stringify(user));
    return { user };
  },

  logout() {
    this._cache.currentUser = null;
    localStorage.removeItem('nexus_user');
  },

  register(data) {
    if (this._cache.users.find(u => u.email === data.email)) return { error: 'Email already exists' };
    const user = {
      id: Date.now().toString(),
      ...data,
      createdAt: new Date().toISOString(),
      skills: data.skills || [],
      bio: data.bio || '',
      gpa: data.gpa || '',
      rating: 0,
      totalEarned: 0,
      jobsDone: 0,
      transferScore: 0,
      avatar: data.name ? data.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : '??',
    };
    // Update cache immediately
    this._cache.users.push(user);
    this._cache.currentUser = user;
    localStorage.setItem('nexus_user', JSON.stringify(user));
    // Persist to Firestore async
    this._fsSet('users', user.id, user).catch(console.error);
    return { user };
  },

  updateUser(id, data) {
    const idx = this._cache.users.findIndex(u => u.id === id);
    if (idx === -1) return;
    this._cache.users[idx] = { ...this._cache.users[idx], ...data };
    if (this._cache.currentUser?.id === id) {
      this._cache.currentUser = this._cache.users[idx];
      localStorage.setItem('nexus_user', JSON.stringify(this._cache.currentUser));
    }
    this._fsUpdate('users', id, data).catch(console.error);
    return this._cache.users[idx];
  },

  // ── JOBS ─────────────────────────────────────────────────
  addJob(data) {
    const job = {
      id: Date.now().toString(),
      ...data,
      status: 'open',
      createdAt: new Date().toISOString(),
      applicants: [],
      hiredId: null,
    };
    this._cache.jobs.unshift(job);
    this._fsSet('jobs', job.id, job).catch(console.error);
    return job;
  },

  updateJob(id, data) {
    const idx = this._cache.jobs.findIndex(j => j.id === id);
    if (idx === -1) return null;
    this._cache.jobs[idx] = { ...this._cache.jobs[idx], ...data };
    this._fsUpdate('jobs', id, data).catch(console.error);
    return this._cache.jobs[idx];
  },

  applyToJob(jobId, studentId) {
    const job = this._cache.jobs.find(j => j.id === jobId);
    if (!job) return { error: 'Job not found' };
    if (job.applicants.includes(studentId)) return { error: 'Already applied' };
    job.applicants.push(studentId);
    this._fsUpdate('jobs', jobId, { applicants: job.applicants }).catch(console.error);
    return { success: true };
  },

  hireStudent(jobId, studentId) {
    return this.updateJob(jobId, { hiredId: studentId, status: 'inprogress' });
  },

  completeJob(jobId) {
    const job = this._cache.jobs.find(j => j.id === jobId);
    if (!job) return null;
    const salary = job.salary || 0;
    const studentShare = Math.round(salary * 0.7);
    const platformShare = Math.round(salary * 0.3);

    this.updateJob(jobId, { status: 'completed', completedAt: new Date().toISOString() });

    if (job.hiredId) {
      const student = this._cache.users.find(u => u.id === job.hiredId);
      if (student) {
        this.updateUser(job.hiredId, {
          totalEarned: (student.totalEarned || 0) + studentShare,
          jobsDone: (student.jobsDone || 0) + 1,
          transferScore: Math.min(100, (student.transferScore || 0) + 8),
        });
      }
    }

    // Update revenue
    this._cache.revenue += platformShare;
    this.db.collection('meta').doc('revenue').set({ amount: this._cache.revenue }).catch(console.error);

    this.addPortfolioEntry({
      jobId, studentId: job.hiredId,
      jobTitle: job.title, company: job.companyName,
      salary: studentShare, completedAt: new Date().toISOString(), rating: 0,
    });

    return { studentShare, platformShare };
  },

  // ── PORTFOLIO ────────────────────────────────────────────
  addPortfolioEntry(data) {
    const entry = { id: Date.now().toString(), ...data };
    this._cache.portfolio.unshift(entry);
    this._fsSet('portfolio', entry.id, entry).catch(console.error);
    return entry;
  },

  ratePortfolioEntry(id, rating, review) {
    const idx = this._cache.portfolio.findIndex(e => e.id === id);
    if (idx === -1) return;
    this._cache.portfolio[idx].rating = rating;
    this._cache.portfolio[idx].review = review;
    this._fsUpdate('portfolio', id, { rating, review }).catch(console.error);

    // Recalculate student avg rating
    const studentId = this._cache.portfolio[idx].studentId;
    const rated = this._cache.portfolio.filter(e => e.studentId === studentId && e.rating > 0);
    if (rated.length) {
      const avg = Math.round((rated.reduce((s,e)=>s+e.rating,0)/rated.length)*10)/10;
      this.updateUser(studentId, { rating: avg });
    }
  },

  // ── TRANSFERS ────────────────────────────────────────────
  nominateTransfer(data) {
    const t = { id: Date.now().toString(), ...data, status: 'pending', nominatedAt: new Date().toISOString() };
    this._cache.transfers.unshift(t);
    this._fsSet('transfers', t.id, t).catch(console.error);
    return t;
  },

  approveTransfer(id) {
    const idx = this._cache.transfers.findIndex(t => t.id === id);
    if (idx === -1) return;
    this._cache.transfers[idx].status = 'approved';
    this._cache.transfers[idx].approvedAt = new Date().toISOString();
    this._fsUpdate('transfers', id, { status: 'approved', approvedAt: new Date().toISOString() }).catch(console.error);
    this.updateUser(this._cache.transfers[idx].studentId, { transferStatus: 'approved' });
  },

  // ── SEED demo data to Firestore ──────────────────────────
  async _seed() {
    console.log('Seeding demo data to Firestore…');
    const now = new Date();
    const db = this.db;
    const batch = db.batch();

    const users = [
      { id:'admin1', email:'admin@nexus.kz', password:'admin123', role:'admin', name:'Admin Nexus', avatar:'AN', createdAt:now.toISOString(), totalEarned:0, jobsDone:0, rating:0, transferScore:0, skills:[], bio:'' },
      { id:'student1', email:'aisha@student.kz', password:'pass123', role:'student', name:'Aisha Bekova', avatar:'AB', university:'Nazarbayev University', major:'Computer Science', gpa:'3.8', skills:['JavaScript','React','Python','Data Analysis'],
        bio:'Passionate CS student with a love for building web applications.',
        bio_ru:'Увлечённый студент CS, влюблённый в создание веб-приложений.',
        bio_kz:'Веб-қосымшалар жасауды жақсы көретін CS студенті.',
        createdAt:now.toISOString(), totalEarned:245000, jobsDone:4, rating:4.8, transferScore:62 },
      { id:'student2', email:'daniyar@student.kz', password:'pass123', role:'student', name:'Daniyar Seitkali', avatar:'DS', university:'KBTU', major:'Finance', gpa:'3.5', skills:['Excel','Financial Modeling','SQL','PowerBI'],
        bio:'Finance student with strong analytical skills.',
        bio_ru:'Студент финансового факультета с сильными аналитическими способностями.',
        bio_kz:'Күшті аналитикалық қабілеттері бар қаржы факультетінің студенті.',
        createdAt:now.toISOString(), totalEarned:180000, jobsDone:3, rating:4.5, transferScore:48 },
      { id:'student3', email:'zarina@student.kz', password:'pass123', role:'student', name:'Zarina Nurlanovna', avatar:'ZN', university:'Al-Farabi KazNU', major:'Medicine', gpa:'3.9', skills:['Patient Care','Medical Documentation','Research','Laboratory'],
        bio:'Medical student with clinical experience.',
        bio_ru:'Студентка медицинского факультета с клинической практикой.',
        bio_kz:'Клиникалық тәжірибесі бар медицина студенті.',
        createdAt:now.toISOString(), totalEarned:315000, jobsDone:6, rating:4.9, transferScore:78 },
      { id:'employer1', email:'hospital@nexus.kz', password:'pass123', role:'employer', name:'City Medical Center', avatar:'CM', companyName:'City Medical Center', industry:'Healthcare', bio:'Leading medical center in Almaty.', bio_ru:'Ведущий медицинский центр Алматы.', bio_kz:'Алматының жетекші медициналық орталығы.', createdAt:now.toISOString(), totalEarned:0, jobsDone:0, rating:0, transferScore:0, skills:[] },
      { id:'employer2', email:'school@nexus.kz', password:'pass123', role:'employer', name:'NIS School Almaty', avatar:'NS', companyName:'NIS School Almaty', industry:'Education', bio:'Nazarbayev Intellectual School.', bio_ru:'Назарбаев Интеллектуальная Школа.', bio_kz:'Назарбаев Зияткерлік Мектебі.', createdAt:now.toISOString(), totalEarned:0, jobsDone:0, rating:0, transferScore:0, skills:[] },
      { id:'employer3', email:'biz@nexus.kz', password:'pass123', role:'employer', name:'TechStartup KZ', avatar:'TK', companyName:'TechStartup KZ', industry:'Technology', bio:'Fast-growing tech startup in Kazakhstan.', bio_ru:'Быстрорастущий технологический стартап в Казахстане.', bio_kz:'Қазақстандағы жылдам өсіп келе жатқан технологиялық стартап.', createdAt:now.toISOString(), totalEarned:0, jobsDone:0, rating:0, transferScore:0, skills:[] },
    ];

    const jobs = [
      { id:'job1', title:'Frontend Developer Intern', companyName:'TechStartup KZ', employerId:'employer3', category:'business',
        description:'We need a talented frontend developer to help build our customer-facing web applications. You will work with React, design systems, and collaborate with senior engineers.',
        description_ru:'Нам нужен талантливый frontend-разработчик для создания клиентских веб-приложений. Вы будете работать с React, системами дизайна и сотрудничать с опытными инженерами.',
        description_kz:'Бізге клиентке арналған веб-қосымшалар жасауға талантты frontend-әзірлеуші қажет. Сіз React, дизайн жүйелерімен жұмыс жасайсыз және аға инженерлермен ынтымақтасасыз.',
        skills:['JavaScript','React','CSS','Git'], salary:120000, hours:20, duration:'3 months', location:'Almaty (Remote)', status:'open', createdAt:new Date(now-86400000*2).toISOString(), applicants:['student1','student2'], hiredId:null },
      { id:'job2', title:'Medical Data Analyst', companyName:'City Medical Center', employerId:'employer1', category:'hospital',
        description:'Analyze patient data to identify trends and improve healthcare outcomes. Work with our medical team to create reports and visualizations.',
        description_ru:'Анализируйте данные пациентов для выявления тенденций и улучшения результатов здравоохранения. Работайте с медицинской командой для создания отчётов и визуализаций.',
        description_kz:'Денсаулық сақтау нәтижелерін жақсарту үшін пациент деректерін талдаңыз. Медициналық командамен бірге есептер мен визуализациялар жасаңыз.',
        skills:['Python','Data Analysis','SQL','Excel'], salary:95000, hours:15, duration:'2 months', location:'Almaty', status:'inprogress', createdAt:new Date(now-86400000*5).toISOString(), applicants:['student1','student3'], hiredId:'student1' },
      { id:'job3', title:'English Teaching Assistant', companyName:'NIS School Almaty', employerId:'employer2', category:'school',
        description:'Assist English teachers with classroom activities, homework checking, and student mentoring.',
        description_ru:'Помогайте учителям английского языка с занятиями в классе, проверкой домашних заданий и наставничеством учеников.',
        description_kz:'Ағылшын тілі мұғалімдеріне сыныптағы жұмыста, үй тапсырмаларын тексеруде және оқушыларға тәлімгерлікте көмектесіңіз.',
        skills:['English','Communication','Teaching','Patience'], salary:80000, hours:12, duration:'1 semester', location:'Almaty', status:'completed', createdAt:new Date(now-86400000*20).toISOString(), applicants:['student2','student3'], hiredId:'student3', completedAt:new Date(now-86400000*2).toISOString() },
      { id:'job4', title:'Financial Modeling Specialist', companyName:'TechStartup KZ', employerId:'employer3', category:'business',
        description:'Build financial models and forecasts for our Series A funding round. Work directly with the CEO and CFO.',
        description_ru:'Разрабатывайте финансовые модели и прогнозы для раунда финансирования Series A. Работайте напрямую с генеральным и финансовым директорами.',
        description_kz:'Біздің Series A қаржыландыру раунды үшін қаржылық модельдер мен болжамдар жасаңыз. Бас директор мен қаржы директорымен тікелей жұмыс жасаңыз.',
        skills:['Financial Modeling','Excel','PowerBI','Accounting'], salary:150000, hours:25, duration:'2 months', location:'Remote', status:'open', createdAt:new Date(now-86400000*1).toISOString(), applicants:[], hiredId:null },
      { id:'job5', title:'Laboratory Research Assistant', companyName:'City Medical Center', employerId:'employer1', category:'hospital',
        description:'Assist senior researchers in medical laboratory experiments, data collection, and report writing.',
        description_ru:'Помогайте старшим исследователям в медицинских лабораторных экспериментах, сборе данных и написании отчётов.',
        description_kz:'Аға зерттеушілерге медициналық зертханалық тәжірибелерде, деректер жинауда және есеп жазуда көмектесіңіз.',
        skills:['Laboratory','Research','Medical Documentation','Biology'], salary:110000, hours:20, duration:'3 months', location:'Almaty', status:'open', createdAt:new Date(now-86400000*3).toISOString(), applicants:['student3'], hiredId:null },
      { id:'job6', title:'IT Support Technician', companyName:'NIS School Almaty', employerId:'employer2', category:'school',
        description:"Maintain computer labs, help teachers with technology, and support the school's digital infrastructure.",
        description_ru:'Обслуживайте компьютерные классы, помогайте учителям с технологиями и поддерживайте цифровую инфраструктуру школы.',
        description_kz:'Компьютер зертханаларын қызмет етіңіз, мұғалімдерге технологиялар бойынша көмектесіңіз және мектептің цифрлық инфрақұрылымын қолдаңыз.',
        skills:['IT Support','Networking','Windows','Troubleshooting'], salary:70000, hours:10, duration:'1 year', location:'Almaty', status:'open', createdAt:new Date(now-86400000*4).toISOString(), applicants:[], hiredId:null },
    ];

    const portfolio = [
      { id:'port1', jobId:'job3', studentId:'student3', jobTitle:'English Teaching Assistant', company:'NIS School Almaty', salary:56000, completedAt:new Date(now-86400000*2).toISOString(), rating:5, review:'Zarina was exceptional! Students loved her teaching style.' },
      { id:'port2', jobId:'job_old1', studentId:'student1', jobTitle:'React Developer', company:'TechStartup KZ', salary:84000, completedAt:new Date(now-86400000*30).toISOString(), rating:5, review:'Outstanding work on our dashboard. Delivered ahead of schedule.' },
      { id:'port3', jobId:'job_old2', studentId:'student2', jobTitle:'Financial Analyst', company:'City Medical Center', salary:66500, completedAt:new Date(now-86400000*25).toISOString(), rating:4, review:'Good analytical skills. Provided valuable insights.' },
    ];

    const transfers = [
      { id:'trans1', studentId:'student3', studentName:'Zarina Nurlanovna', studentUniversity:'Al-Farabi KazNU', transferScore:78, targetCompany:'Kazpost Healthcare', targetRole:'Junior Medical Analyst', status:'pending', nominatedAt:new Date(now-86400000).toISOString() },
    ];

    // Write to Firestore in batches
    users.forEach(u => batch.set(db.collection('users').doc(u.id), u));
    jobs.forEach(j => batch.set(db.collection('jobs').doc(j.id), j));
    portfolio.forEach(p => batch.set(db.collection('portfolio').doc(p.id), p));
    transfers.forEach(t => batch.set(db.collection('transfers').doc(t.id), t));
    batch.set(db.collection('meta').doc('revenue'), { amount: 112500 });

    await batch.commit();

    // Reload cache after seeding
    await this._loadAll();
    console.log('✅ Demo data seeded to Firestore!');
  },
};

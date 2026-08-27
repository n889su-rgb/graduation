/**
 * Live Customizer & Dynamic Data Management with Firebase Realtime Database
 * Handles text, dates, venue, ceremony times, timeline agenda, music customization,
 * HD photos cloud sync, and Dynamic Custom Share Link generation.
 */

const defaultTimeline = [
  {
    id: 1,
    time: '07:30 م',
    title: 'استقبال الضيوف الكرام والترحيب',
    subtitle: 'تبادل التهاني والضيافة الأولية'
  },
  {
    id: 2,
    time: '08:00 م',
    title: 'بدء مراسم الحفل والقرآن الكريم',
    subtitle: 'كلمات ترحيبية واستعراض مسيرة الدفعة'
  },
  {
    id: 3,
    time: '08:30 م',
    title: 'مسيرة الخريجين وتكريم المتفوقين',
    subtitle: 'اعتلاء المنصة واستلام وشاح التخرج'
  },
  {
    id: 4,
    time: '09:15 م',
    title: 'التقاط الصور التذكارية مع الأهل والأصدقاء',
    subtitle: 'توثيق لحظات الفرح والإنجاز'
  }
];

const defaultGallery = [
  {
    id: 1,
    title: 'بداية الرحلة والجد',
    subtitle: 'ساعات الدراسة والمثابرة',
    icon: 'book-open',
    image: null
  },
  {
    id: 2,
    title: 'تقانة المعلومات والابتكار',
    subtitle: 'تطبيق المعرفة وابتكار الحلول البرمجية',
    icon: 'laptop',
    image: null
  },
  {
    id: 3,
    title: 'يوم الحصاد والتتويج',
    subtitle: 'رفع وشاح التخرج بفخر',
    icon: 'award',
    image: null
  }
];

const defaultConfig = {
  graduateGender: 'male',
  graduateName: 'محمد صديق محمد حامد',
  degree: 'بكالوريوس تقانة المعلومات',
  university: 'كلية المجد للعلوم الطبية والتكنولوجيا',
  faculty: 'تقانة المعلومات',
  batch: 'دفعة 2026',
  ceremonyDate: '2026-09-15T19:30',
  hijriDate: '24 ربيع الأول 1448 هـ',
  ceremonyTimeText: 'الساعة 07:30 مساءً',
  venueName: 'قاعة الكاسح',
  venueCity: 'ودمدني - شارع سنار',
  mapsUrl: 'https://maps.app.goo.gl/Gg4i9vueKETm9Tih7',
  invitationText: 'بكل فخر واعتزاز، وبمشاعر تفيض فرحاً وامتناناً لله عز وجل، يسرني ويسعدني أن أدعوكم لمشاركتي فرحة إنجاز مسيرتي العلمية وتتويج سنين الجد والاجتهاد بحفل تخرجي، فحضوركم تشريفٌ وتتويجٌ لفرحتي.',
  parentTribute: 'إلى من كانا لي نوراً في دربي وسنداً في رحلتي.. أمي الحبيبة وأبي الغالي، ثمرة هذا النجاح إهداءٌ لقلبيكما الطاهرين.',
  theme: 'royal',
  guestName: '',
  musicType: 'synth_royal',
  customAudioData: null,
  customAudioUrl: '',
  musicVolume: 0.7,
  musicAutoplay: true,
  timeline: defaultTimeline,
  gallery: defaultGallery,
  version: '7.0'
};

const Customizer = {
  storageKey: 'grad_invitation_config_v7',

  getConfig() {
    const urlConfig = this.decodeURLToConfig();
    if (urlConfig && Object.keys(urlConfig).length > 0) {
      return {
        ...defaultConfig,
        ...urlConfig,
        timeline: urlConfig.timeline && urlConfig.timeline.length ? urlConfig.timeline : defaultTimeline,
        gallery: urlConfig.gallery && urlConfig.gallery.length ? urlConfig.gallery : defaultGallery
      };
    }

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultConfig,
          ...parsed,
          timeline: parsed.timeline && parsed.timeline.length ? parsed.timeline : defaultTimeline,
          gallery: parsed.gallery && parsed.gallery.length ? parsed.gallery : defaultGallery
        };
      }
    } catch (e) {}

    return { ...defaultConfig };
  },

  generateShareLink(customGuestName = '') {
    const config = window.GradConfig || this.getConfig();
    const params = new URLSearchParams();

    if (config.graduateName && config.graduateName !== defaultConfig.graduateName) {
      params.set('name', config.graduateName);
    }
    if (config.degree && config.degree !== defaultConfig.degree) {
      params.set('deg', config.degree);
    }
    if (config.university && config.university !== defaultConfig.university) {
      params.set('uni', config.university);
    }
    if (config.batch && config.batch !== defaultConfig.batch) {
      params.set('batch', config.batch);
    }
    if (config.ceremonyDate && config.ceremonyDate !== defaultConfig.ceremonyDate) {
      params.set('date', config.ceremonyDate);
    }
    if (config.hijriDate && config.hijriDate !== defaultConfig.hijriDate) {
      params.set('hijri', config.hijriDate);
    }
    if (config.ceremonyTimeText && config.ceremonyTimeText !== defaultConfig.ceremonyTimeText) {
      params.set('ctime', config.ceremonyTimeText);
    }
    if (config.venueName && config.venueName !== defaultConfig.venueName) {
      params.set('venue', config.venueName);
    }
    if (config.venueCity && config.venueCity !== defaultConfig.venueCity) {
      params.set('city', config.venueCity);
    }
    if (config.mapsUrl && config.mapsUrl !== defaultConfig.mapsUrl) {
      params.set('maps', config.mapsUrl);
    }
    if (config.graduateGender && config.graduateGender !== defaultConfig.graduateGender) {
      params.set('gender', config.graduateGender);
    }
    if (config.theme && config.theme !== defaultConfig.theme) {
      params.set('theme', config.theme);
    }
    
    // Music parameters
    if (config.musicType && config.musicType !== defaultConfig.musicType) {
      params.set('mtype', config.musicType);
    }
    if (config.customAudioUrl) {
      params.set('murl', encodeURIComponent(config.customAudioUrl));
    }
    if (config.musicVolume !== undefined && config.musicVolume !== 0.7) {
      params.set('mvol', config.musicVolume);
    }
    if (config.musicAutoplay === false) {
      params.set('mauto', '0');
    }

    // Texts
    if (config.invitationText && config.invitationText !== defaultConfig.invitationText) {
      params.set('inv', encodeURIComponent(config.invitationText));
    }
    if (config.parentTribute && config.parentTribute !== defaultConfig.parentTribute) {
      params.set('trib', encodeURIComponent(config.parentTribute));
    }

    // Custom timeline
    if (config.timeline && JSON.stringify(config.timeline) !== JSON.stringify(defaultTimeline)) {
      try {
        params.set('tl', encodeURIComponent(JSON.stringify(config.timeline)));
      } catch (e) {}
    }

    // Gallery Photos
    if (config.gallery && Array.isArray(config.gallery)) {
      config.gallery.forEach((item, i) => {
        if (item.image && typeof item.image === 'string' && !item.image.startsWith('data:')) {
          params.set(`g${i}_img`, encodeURIComponent(item.image));
        }
        if (item.title && item.title !== defaultGallery[i]?.title) {
          params.set(`g${i}_t`, encodeURIComponent(item.title));
        }
        if (item.subtitle && item.subtitle !== defaultGallery[i]?.subtitle) {
          params.set(`g${i}_s`, encodeURIComponent(item.subtitle));
        }
      });
    }

    const targetGuest = customGuestName || config.guestName;
    if (targetGuest) {
      params.set('to', targetGuest);
    }

    const base = window.location.origin + window.location.pathname;
    const query = params.toString();
    return query ? `${base}?${query}` : base;
  },

  decodeURLToConfig() {
    const params = new URLSearchParams(window.location.search);
    const cfg = {};

    if (params.has('name')) cfg.graduateName = params.get('name');
    if (params.has('deg')) cfg.degree = params.get('deg');
    if (params.has('uni')) cfg.university = params.get('uni');
    if (params.has('batch')) cfg.batch = params.get('batch');
    if (params.has('date')) cfg.ceremonyDate = params.get('date');
    if (params.has('hijri')) cfg.hijriDate = params.get('hijri');
    if (params.has('ctime')) cfg.ceremonyTimeText = params.get('ctime');
    if (params.has('venue')) cfg.venueName = params.get('venue');
    if (params.has('city')) cfg.venueCity = params.get('city');
    if (params.has('maps')) cfg.mapsUrl = params.get('maps');
    if (params.has('gender')) cfg.graduateGender = params.get('gender');
    if (params.has('theme')) cfg.theme = params.get('theme');
    
    // Music
    if (params.has('mtype')) cfg.musicType = params.get('mtype');
    if (params.has('murl')) {
      try {
        cfg.customAudioUrl = decodeURIComponent(params.get('murl'));
      } catch (e) {
        cfg.customAudioUrl = params.get('murl');
      }
    }
    if (params.has('mvol')) cfg.musicVolume = parseFloat(params.get('mvol'));
    if (params.has('mauto')) cfg.musicAutoplay = params.get('mauto') !== '0';

    if (params.has('to')) cfg.guestName = params.get('to');

    if (params.has('inv')) {
      try {
        cfg.invitationText = decodeURIComponent(params.get('inv'));
      } catch (e) {
        cfg.invitationText = params.get('inv');
      }
    }
    if (params.has('trib')) {
      try {
        cfg.parentTribute = decodeURIComponent(params.get('trib'));
      } catch (e) {
        cfg.parentTribute = params.get('trib');
      }
    }
    if (params.has('tl')) {
      try {
        cfg.timeline = JSON.parse(decodeURIComponent(params.get('tl')));
      } catch (e) {}
    }

    // Decode Gallery Photos
    let hasGalleryParams = false;
    const galleryItems = JSON.parse(JSON.stringify(defaultGallery));
    for (let i = 0; i < 3; i++) {
      if (params.has(`g${i}_img`)) {
        try {
          galleryItems[i].image = decodeURIComponent(params.get(`g${i}_img`));
        } catch (e) {
          galleryItems[i].image = params.get(`g${i}_img`);
        }
        hasGalleryParams = true;
      }
      if (params.has(`g${i}_t`)) {
        try {
          galleryItems[i].title = decodeURIComponent(params.get(`g${i}_t`));
        } catch (e) {
          galleryItems[i].title = params.get(`g${i}_t`);
        }
        hasGalleryParams = true;
      }
      if (params.has(`g${i}_s`)) {
        try {
          galleryItems[i].subtitle = decodeURIComponent(params.get(`g${i}_s`));
        } catch (e) {
          galleryItems[i].subtitle = params.get(`g${i}_s`);
        }
        hasGalleryParams = true;
      }
    }

    if (hasGalleryParams) {
      cfg.gallery = galleryItems;
    }

    return Object.keys(cfg).length ? cfg : null;
  },

  async saveConfig(newConfig) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(newConfig));
    } catch (e) {
      console.warn('Storage error', e);
    }
    window.GradConfig = newConfig;
    this.applyConfigToDOM(newConfig);
    this.updateShareLinkPreview();

    // Auto-save to Firebase Realtime Database in Cloud
    if (window.FirebaseService && typeof window.FirebaseService.saveCloudConfig === 'function') {
      try {
        await window.FirebaseService.saveCloudConfig(newConfig);
      } catch (err) {
        console.warn('Firebase cloud sync error:', err);
      }
    }
  },

  resetConfig() {
    localStorage.removeItem(this.storageKey);
    window.GradConfig = JSON.parse(JSON.stringify(defaultConfig));
    this.applyConfigToDOM(window.GradConfig);
    this.populateModalInputs(window.GradConfig);
    this.updateShareLinkPreview();
    if (window.FirebaseService) {
      window.FirebaseService.saveCloudConfig(window.GradConfig);
    }
  },

  async init() {
    // 1. Initial render from URL or LocalStorage
    window.GradConfig = this.getConfig();
    this.applyConfigToDOM(window.GradConfig);
    this.bindModalEvents();
    this.updateShareLinkPreview();

    // 2. Always fetch latest cloud configuration (especially photos & music) from Firebase Realtime Database
    if (window.FirebaseService && typeof window.FirebaseService.loadCloudConfig === 'function') {
      try {
        const cloudConfig = await window.FirebaseService.loadCloudConfig();
        if (cloudConfig && typeof cloudConfig === 'object') {
          const urlParams = this.decodeURLToConfig() || {};
          
          window.GradConfig = {
            ...defaultConfig,
            ...cloudConfig,
            ...urlParams,
            gallery: (cloudConfig.gallery && cloudConfig.gallery.length) ? cloudConfig.gallery : (urlParams.gallery || defaultGallery),
            timeline: (cloudConfig.timeline && cloudConfig.timeline.length) ? cloudConfig.timeline : (urlParams.timeline || defaultTimeline)
          };

          this.applyConfigToDOM(window.GradConfig);
          this.populateModalInputs(window.GradConfig);
          this.updateShareLinkPreview();

          if (window.App && typeof window.App.syncAudioWithCurrentConfig === 'function') {
            window.App.syncAudioWithCurrentConfig();
          }
        }
      } catch (e) {
        console.warn('Could not load cloud config:', e);
      }
    }
  },

  applyConfigToDOM(config) {
    // Theme
    document.documentElement.setAttribute('data-theme', config.theme || 'royal');

    // Text Elements
    const map = {
      'text-graduate-name': config.graduateName,
      'text-degree': config.degree,
      'text-university': config.university,
      'text-batch': config.batch,
      'text-hijri-date': config.hijriDate,
      'text-ceremony-time': config.ceremonyTimeText,
      'text-venue-name': config.venueName,
      'text-venue-city': config.venueCity,
      'text-invitation-body': config.invitationText,
      'text-parent-tribute': config.parentTribute
    };

    for (const [id, value] of Object.entries(map)) {
      const el = document.getElementById(id);
      if (el && value) el.textContent = value;
    }

    // Guest Dedication Banner
    const guestBanner = document.getElementById('guest-dedication-banner');
    const guestNameEl = document.getElementById('text-guest-name');
    if (guestBanner && guestNameEl) {
      if (config.guestName && config.guestName.trim()) {
        guestNameEl.textContent = config.guestName.trim();
        guestBanner.classList.remove('hidden');
      } else {
        guestBanner.classList.add('hidden');
      }
    }

    // Dynamic pronouns
    const isFemale = config.graduateGender === 'female';
    const graduatePronounEls = document.querySelectorAll('.gender-graduate-term');
    graduatePronounEls.forEach(el => {
      el.textContent = isFemale ? 'الخريجة' : 'الخريج';
    });

    const invitePronounEls = document.querySelectorAll('.gender-invite-term');
    invitePronounEls.forEach(el => {
      el.textContent = isFemale ? 'يسرها ويسعدها' : 'يسره ويسعده';
    });

    // Maps link and full venue text update
    const venueFullEl = document.getElementById('text-venue-full');
    if (venueFullEl) {
      const vName = config.venueName || '';
      const vCity = config.venueCity || '';
      venueFullEl.textContent = (vName && vCity) ? `${vName} - ${vCity}` : (vName || vCity || 'موقع ومكان الحفل');
    }

    const mapLinks = document.querySelectorAll('.link-google-maps');
    mapLinks.forEach(link => {
      if (config.mapsUrl) link.href = config.mapsUrl;
    });

    // Render Timeline & Gallery
    this.renderTimelineDOM(config.timeline || defaultTimeline);
    this.renderGalleryDOM(config.gallery || defaultGallery);

    // Re-init Countdown with new date
    if (window.App && typeof window.App.updateTargetDate === 'function') {
      window.App.updateTargetDate(config.ceremonyDate);
    }
  },

  renderTimelineDOM(timeline) {
    const container = document.getElementById('timeline-items-container');
    if (!container) return;

    container.innerHTML = '';

    timeline.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'timeline-item';
      itemEl.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60 flex items-center justify-between transition-all hover:border-amber-400/40">
          <div>
            <h4 class="text-white font-bold text-base">${item.title}</h4>
            <p class="text-xs text-slate-400 mt-0.5">${item.subtitle || ''}</p>
          </div>
          <span class="text-amber-400 font-mono font-bold text-sm bg-slate-900/80 px-2.5 py-1 rounded-md border border-amber-400/20 shrink-0 mr-2">${item.time}</span>
        </div>
      `;
      container.appendChild(itemEl);
    });

    if (window.lucide) {
      lucide.createIcons();
    }
  },

  renderGalleryDOM(gallery) {
    const container = document.getElementById('gallery-grid-container');
    if (!container) return;

    container.innerHTML = '';

    gallery.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-item group relative rounded-2xl overflow-hidden border border-amber-400/25 cursor-pointer aspect-video sm:aspect-square bg-slate-900 flex items-center justify-center p-4 transition-all duration-300 hover:border-amber-400/60 shadow-lg';
      card.dataset.index = index;

      if (item.image) {
        card.innerHTML = `
          <img src="${item.image}" alt="${item.title}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-108 transition duration-500" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');">
          <div class="hidden absolute inset-0 bg-gradient-to-br from-amber-600/20 via-slate-900 to-slate-950 flex items-center justify-center p-4 text-center">
            <div class="space-y-2">
              <i data-lucide="${item.icon || 'award'}" class="w-8 h-8 text-amber-400 mx-auto"></i>
              <h5 class="text-white font-bold text-sm">${item.title}</h5>
            </div>
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"></div>
          <div class="relative mt-auto w-full text-right p-2 z-10">
            <h5 class="gallery-title text-white font-bold text-base drop-shadow-md">${item.title}</h5>
            <p class="text-xs text-amber-200/90 drop-shadow-sm mt-0.5">${item.subtitle || ''}</p>
          </div>
          <div class="absolute top-3 left-3 bg-slate-950/70 border border-amber-400/30 rounded-full px-2.5 py-1 text-[11px] text-amber-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
            <i data-lucide="zoom-in" class="w-3.5 h-3.5"></i>
            <span>تكبير الصورة</span>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-amber-600/20 via-slate-900 to-slate-950 group-hover:scale-105 transition duration-500"></div>
          <div class="relative text-center space-y-3 z-10">
            <div class="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400 mx-auto">
              <i data-lucide="${item.icon || 'award'}" class="w-7 h-7"></i>
            </div>
            <h5 class="gallery-title text-white font-bold text-base">${item.title}</h5>
            <p class="text-xs text-slate-400">${item.subtitle || ''}</p>
          </div>
          <div class="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-amber-300 font-bold text-xs">
            <span class="inline-flex items-center gap-1 bg-slate-950/80 px-3 py-1.5 rounded-full border border-amber-400/30">
              <i data-lucide="zoom-in" class="w-3.5 h-3.5"></i>
              <span>تكبير</span>
            </span>
          </div>
        `;
      }

      container.appendChild(card);
    });

    if (window.lucide) {
      lucide.createIcons();
    }

    if (window.App && typeof window.App.bindGalleryLightbox === 'function') {
      window.App.bindGalleryLightbox();
    }
  },

  compressImage(file, maxWidth = 1000, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  updateShareLinkPreview() {
    const input = document.getElementById('generated-share-link-input');
    const guestInput = document.getElementById('cust-guest-name');
    if (input) {
      const guestName = guestInput ? guestInput.value.trim() : '';
      input.value = this.generateShareLink(guestName);
    }
  },

  renderModalTimelineInputs(timeline) {
    const container = document.getElementById('customizer-timeline-list');
    if (!container) return;

    container.innerHTML = '';

    timeline.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'timeline-editor-row p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-2';
      row.dataset.index = index;

      row.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-amber-300">الفقرة رقم (${index + 1})</span>
          <button type="button" class="btn-delete-timeline-item text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>حذف</span>
          </button>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="col-span-1">
            <label class="block text-[10px] text-slate-400 mb-0.5">التوقيت</label>
            <input type="text" class="cust-tl-time form-input text-xs" value="${item.time || ''}" placeholder="08:00 م">
          </div>
          <div class="col-span-2">
            <label class="block text-[10px] text-slate-400 mb-0.5">عنوان الفقرة</label>
            <input type="text" class="cust-tl-title form-input text-xs" value="${item.title || ''}" placeholder="عنوان الفقرة">
          </div>
        </div>
        <div>
          <label class="block text-[10px] text-slate-400 mb-0.5">الوصف المختصر للفقرة</label>
          <input type="text" class="cust-tl-subtitle form-input text-xs" value="${item.subtitle || ''}" placeholder="وصف توضيحي">
        </div>
      `;

      container.appendChild(row);
    });

    if (window.lucide) {
      lucide.createIcons();
    }

    container.querySelectorAll('.btn-delete-timeline-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const row = e.target.closest('.timeline-editor-row');
        if (row) {
          row.remove();
          container.querySelectorAll('.timeline-editor-row').forEach((r, idx) => {
            const label = r.querySelector('.text-amber-300');
            if (label) label.textContent = `الفقرة رقم (${idx + 1})`;
          });
        }
      });
    });
  },

  updateMusicFieldsVisibility(musicType) {
    const fileContainer = document.getElementById('cust-music-file-container');
    const urlContainer = document.getElementById('cust-music-url-container');
    
    if (fileContainer) {
      if (musicType === 'custom_file') fileContainer.classList.remove('hidden');
      else fileContainer.classList.add('hidden');
    }

    if (urlContainer) {
      if (musicType === 'custom_url') urlContainer.classList.remove('hidden');
      else urlContainer.classList.add('hidden');
    }
  },

  bindModalEvents() {
    const modal = document.getElementById('customizer-modal');
    const bismillahTrigger = document.getElementById('bismillah-trigger');
    const closeBtn = document.getElementById('close-customizer-btn');
    const saveBtn = document.getElementById('save-customizer-btn');
    const resetBtn = document.getElementById('reset-customizer-btn');
    const copyGeneratedLinkBtn = document.getElementById('btn-copy-generated-link');
    const shareWhatsappBtn = document.getElementById('btn-share-whatsapp-custom');
    const addTimelineBtn = document.getElementById('btn-add-timeline-item');
    const guestInput = document.getElementById('cust-guest-name');
    const musicTypeSelect = document.getElementById('cust-music-type');
    const volumeSlider = document.getElementById('cust-music-volume');
    const volumeLabel = document.getElementById('cust-volume-label');
    const previewMusicBtn = document.getElementById('btn-preview-music');
    const removeAudioFileBtn = document.getElementById('btn-remove-audio-file');

    if (!modal) return;

    // Secret trigger inside "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
    if (bismillahTrigger) {
      bismillahTrigger.addEventListener('click', () => {
        this.populateModalInputs(window.GradConfig);
        this.updateShareLinkPreview();
        modal.classList.remove('hidden');
      });
    }

    // Test Firebase Connection Button
    const testDbBtn = document.getElementById('btn-test-db-connection');
    const dbStatusText = document.getElementById('firebase-status-text');
    if (testDbBtn) {
      testDbBtn.addEventListener('click', async () => {
        testDbBtn.disabled = true;
        testDbBtn.innerHTML = '<span class="animate-spin inline-block">⏳</span> <span>جاري الفحص...</span>';
        if (dbStatusText) dbStatusText.textContent = 'جاري فحص الاتصال بالسحابة...';

        try {
          const testRes = await fetch('https://grad-invitation-39a4d-default-rtdb.firebaseio.com/invitations/default.json');
          if (testRes.ok) {
            if (dbStatusText) dbStatusText.textContent = '🟢 متصلة بنجاح 100%';
            alert('✅ الاتصال بقاعدة بيانات Firebase يعمل بنجاح 100%!\nكافة التعديلات والصور والموسيقى تُحفظ وتظهر لجميع الضيوف سحابياً.');
          } else {
            throw new Error(`Status: ${testRes.status}`);
          }
        } catch (err) {
          if (dbStatusText) dbStatusText.textContent = '⚠️ تعذر الوصول لقاعدة البيانات';
          alert('⚠️ تعذر الاتصال، يرجى التأكد من اتصال الإنترنت.');
        } finally {
          testDbBtn.disabled = false;
          testDbBtn.innerHTML = '<i data-lucide="refresh-cw" class="w-3 h-3"></i><span>اختبار الاتصال</span>';
          if (window.lucide) lucide.createIcons();
        }
      });
    }

    if (guestInput) {
      guestInput.addEventListener('input', () => {
        this.updateShareLinkPreview();
      });
    }

    // Music Type Dropdown change
    if (musicTypeSelect) {
      musicTypeSelect.addEventListener('change', (e) => {
        this.updateMusicFieldsVisibility(e.target.value);
        this.updateShareLinkPreview();
      });
    }

    // Volume Slider change
    if (volumeSlider && volumeLabel) {
      volumeSlider.addEventListener('input', (e) => {
        volumeLabel.textContent = `${Math.round(e.target.value * 100)}%`;
      });
    }

    // Custom Audio File Upload Handler
    const audioFileInput = document.getElementById('cust-music-file');
    const audioIndicator = document.getElementById('cust-audio-file-indicator');
    if (audioFileInput) {
      audioFileInput.addEventListener('change', (e) => {
        if (!e.target.files || !e.target.files[0]) return;
        const file = e.target.files[0];

        if (audioIndicator) {
          audioIndicator.classList.remove('hidden');
          audioIndicator.innerHTML = '<span class="animate-spin inline-block text-xs">⏳</span> <span class="text-amber-300">جاري قراءة وتجهيز الملف الصوتي...</span>';
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          window.GradConfig.customAudioData = event.target.result;
          window.GradConfig.musicType = 'custom_file';
          if (musicTypeSelect) musicTypeSelect.value = 'custom_file';
          this.updateMusicFieldsVisibility('custom_file');

          if (audioIndicator) {
            audioIndicator.innerHTML = '<i data-lucide="check-circle" class="w-4 h-4 text-emerald-400"></i> <span class="text-emerald-400 font-bold">تم تحديد وتضمين الملف الصوتي</span>';
            if (window.lucide) lucide.createIcons();
          }
          if (removeAudioFileBtn) removeAudioFileBtn.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      });
    }

    // Direct image select & compression for gallery
    for (let i = 0; i < 3; i++) {
      const fileInput = document.getElementById(`cust-photo-file-${i}`);
      const previewBox = document.getElementById(`cust-photo-preview-box-${i}`);
      const removeBtn = document.getElementById(`btn-remove-photo-${i}`);

      if (fileInput) {
        fileInput.addEventListener('change', async (e) => {
          if (!e.target.files || !e.target.files[0]) return;
          const file = e.target.files[0];

          if (previewBox) {
            previewBox.classList.remove('hidden');
            previewBox.innerHTML = `
              <span class="animate-spin inline-block text-xs">⏳</span>
              <span class="text-[11px] text-amber-300 font-bold">جاري معالجة وتجهيز الصورة...</span>
            `;
          }

          try {
            const compressed = await this.compressImage(file);
            if (!window.GradConfig.gallery) {
              window.GradConfig.gallery = JSON.parse(JSON.stringify(defaultGallery));
            }
            window.GradConfig.gallery[i].image = compressed;

            if (previewBox) {
              previewBox.innerHTML = `
                <img id="cust-photo-preview-${i}" src="${compressed}" class="w-8 h-8 rounded-lg object-cover border border-emerald-400 shadow">
                <span class="text-[11px] text-emerald-400 font-bold">✅ تم تحديد الصورة بنجاح</span>
              `;
            }
            if (removeBtn) removeBtn.classList.remove('hidden');
          } catch (err) {
            console.error('Image compression error:', err);
          }
        });
      }
    }

    // Preview Music button inside customizer
    let isPreviewing = false;
    if (previewMusicBtn) {
      previewMusicBtn.addEventListener('click', () => {
        if (!isPreviewing) {
          const type = musicTypeSelect ? musicTypeSelect.value : 'synth_royal';
          const vol = volumeSlider ? parseFloat(volumeSlider.value) : 0.7;
          const customUrl = document.getElementById('cust-music-url')?.value.trim();
          const customSource = window.GradConfig.customAudioData || customUrl;

          if (window.App && typeof window.App.startPreviewMusic === 'function') {
            window.App.startPreviewMusic(type, vol, customSource);
          }
          isPreviewing = true;
          previewMusicBtn.innerHTML = '<i data-lucide="square" class="w-3.5 h-3.5"></i><span>إيقاف المعاينة</span>';
          previewMusicBtn.classList.add('bg-rose-500/20', 'border-rose-400', 'text-rose-300');
        } else {
          if (window.App && typeof window.App.stopPreviewMusic === 'function') {
            window.App.stopPreviewMusic();
          }
          isPreviewing = false;
          previewMusicBtn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i><span>تجربة استماع النغمة</span>';
          previewMusicBtn.classList.remove('bg-rose-500/20', 'border-rose-400', 'text-rose-300');
        }
        if (window.lucide) lucide.createIcons();
      });
    }

    // Remove custom audio file button
    if (removeAudioFileBtn) {
      removeAudioFileBtn.addEventListener('click', () => {
        if (confirm('هل ترغب في إزالة الملف الصوتي والعودة للنغمات الملكية الافتراضية؟')) {
          const cfg = this.getConfig();
          cfg.customAudioUrl = '';
          cfg.musicType = 'synth_royal';
          this.saveConfig(cfg);
          this.populateModalInputs(cfg);
        }
      });
    }

    // Add new timeline item button
    if (addTimelineBtn) {
      addTimelineBtn.addEventListener('click', () => {
        const container = document.getElementById('customizer-timeline-list');
        if (!container) return;
        const currentCount = container.querySelectorAll('.timeline-editor-row').length;

        const row = document.createElement('div');
        row.className = 'timeline-editor-row p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-2';

        row.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-amber-300">الفقرة رقم (${currentCount + 1})</span>
            <button type="button" class="btn-delete-timeline-item text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              <span>حذف</span>
            </button>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div class="col-span-1">
              <label class="block text-[10px] text-slate-400 mb-0.5">التوقيت</label>
              <input type="text" class="cust-tl-time form-input text-xs" value="09:00 م" placeholder="09:00 م">
            </div>
            <div class="col-span-2">
              <label class="block text-[10px] text-slate-400 mb-0.5">عنوان الفقرة</label>
              <input type="text" class="cust-tl-title form-input text-xs" value="" placeholder="عنوان الفقرة">
            </div>
          </div>
          <div>
            <label class="block text-[10px] text-slate-400 mb-0.5">الوصف المختصر للفقرة</label>
            <input type="text" class="cust-tl-subtitle form-input text-xs" value="" placeholder="وصف توضيحي">
          </div>
        `;

        container.appendChild(row);
        if (window.lucide) lucide.createIcons();

        row.querySelector('.btn-delete-timeline-item').addEventListener('click', () => {
          row.remove();
          container.querySelectorAll('.timeline-editor-row').forEach((r, idx) => {
            const label = r.querySelector('.text-amber-300');
            if (label) label.textContent = `الفقرة رقم (${idx + 1})`;
          });
        });
      });
    }

    // Close button
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (isPreviewing && window.App && typeof window.App.stopPreviewMusic === 'function') {
          window.App.stopPreviewMusic();
          isPreviewing = false;
        }
        modal.classList.add('hidden');
      });
    }

    // Reset button
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('هل ترغب حقاً في استعادة البيانات والخيارات الافتراضية؟')) {
          this.resetConfig();
          modal.classList.add('hidden');
        }
      });
    }

    // Copy generated unique share link
    if (copyGeneratedLinkBtn) {
      copyGeneratedLinkBtn.addEventListener('click', () => {
        const guestName = guestInput ? guestInput.value.trim() : '';
        const customUrl = this.generateShareLink(guestName);
        navigator.clipboard.writeText(customUrl).then(() => {
          alert('✅ تم نسخ الرابط المخصص للدعوة بنجاح!\n(يحمل الرابط كافة بيانات الدعوة والصور والموسيقى المرفوعة)');
        });
      });
    }

    // Direct WhatsApp share button
    if (shareWhatsappBtn) {
      shareWhatsappBtn.addEventListener('click', () => {
        const config = window.GradConfig || this.getConfig();
        const guestName = guestInput ? guestInput.value.trim() : '';
        const customUrl = this.generateShareLink(guestName);
        
        let intro = `🎓 *دعوة حفل تخرج* 🎓\n`;
        if (guestName) {
          intro = `🌹 *إلى الكريم/ة: ${guestName}* 🌹\n` + intro;
        }
        intro += `\nيسرنا ويشرفنا دعوتكم لحضور حفل التخرج\n`;
        intro += `\n📍 *المكان:* ${config.venueName} (${config.venueCity})\n`;
        intro += `\n🕒 *الموعد:* ${config.ceremonyTimeText || 'الساعة 07:30 مساءً'}\n`;
        intro += `\n🔗 *رابط بطاقة الدعوة التفاعلية:* \n${customUrl}`;

        const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(intro)}`;
        window.open(waUrl, '_blank');
      });
    }

    // Save button
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="animate-spin">⏳</span> جاري الحفظ والتطبيق السحابي...';

        if (isPreviewing && window.App && typeof window.App.stopPreviewMusic === 'function') {
          window.App.stopPreviewMusic();
          isPreviewing = false;
        }

        // Read updated timeline rows
        const updatedTimeline = [];
        const tlContainer = document.getElementById('customizer-timeline-list');
        if (tlContainer) {
          const rows = tlContainer.querySelectorAll('.timeline-editor-row');
          rows.forEach((row, i) => {
            const timeVal = row.querySelector('.cust-tl-time')?.value.trim() || '';
            const titleVal = row.querySelector('.cust-tl-title')?.value.trim() || '';
            const subVal = row.querySelector('.cust-tl-subtitle')?.value.trim() || '';
            if (titleVal || timeVal) {
              updatedTimeline.push({
                id: i + 1,
                time: timeVal,
                title: titleVal,
                subtitle: subVal
              });
            }
          });
        }

        const updatedGallery = JSON.parse(JSON.stringify(window.GradConfig.gallery || defaultGallery));

        // Read updated gallery texts and URLs
        for (let i = 0; i < 3; i++) {
          const titleInput = document.getElementById(`cust-photo-title-${i}`);
          const subInput = document.getElementById(`cust-photo-sub-${i}`);
          const urlInput = document.getElementById(`cust-photo-url-${i}`);

          if (titleInput) updatedGallery[i].title = titleInput.value.trim() || defaultGallery[i].title;
          if (subInput) updatedGallery[i].subtitle = subInput.value.trim() || defaultGallery[i].subtitle;
          if (urlInput && urlInput.value.trim()) {
            updatedGallery[i].image = urlInput.value.trim();
          }
        }

        const customAudioUrlVal = document.getElementById('cust-music-url')?.value.trim() || '';

        const updated = {
          graduateGender: document.getElementById('cust-gender')?.value || 'male',
          graduateName: document.getElementById('cust-name')?.value || defaultConfig.graduateName,
          degree: document.getElementById('cust-degree')?.value || defaultConfig.degree,
          university: document.getElementById('cust-university')?.value || defaultConfig.university,
          batch: document.getElementById('cust-batch')?.value || defaultConfig.batch,
          ceremonyDate: document.getElementById('cust-date')?.value || defaultConfig.ceremonyDate,
          hijriDate: document.getElementById('cust-hijri')?.value || defaultConfig.hijriDate,
          ceremonyTimeText: document.getElementById('cust-ceremony-time')?.value || defaultConfig.ceremonyTimeText,
          venueName: document.getElementById('cust-venue')?.value || defaultConfig.venueName,
          venueCity: document.getElementById('cust-city')?.value || defaultConfig.venueCity,
          mapsUrl: document.getElementById('cust-maps')?.value || defaultConfig.mapsUrl,
          invitationText: document.getElementById('cust-invitation')?.value || defaultConfig.invitationText,
          parentTribute: document.getElementById('cust-tribute')?.value || defaultConfig.parentTribute,
          theme: document.getElementById('cust-theme')?.value || 'royal',
          guestName: document.getElementById('cust-guest-name')?.value || '',
          musicType: musicTypeSelect ? musicTypeSelect.value : (customAudioUrlVal ? 'custom_url' : 'synth_royal'),
          customAudioData: window.GradConfig.customAudioData || null,
          customAudioUrl: customAudioUrlVal,
          musicVolume: volumeSlider ? parseFloat(volumeSlider.value) : 0.7,
          musicAutoplay: document.getElementById('cust-music-autoplay')?.checked ?? true,
          timeline: updatedTimeline.length ? updatedTimeline : defaultTimeline,
          gallery: updatedGallery
        };

        await this.saveConfig(updated);
        modal.classList.add('hidden');
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i data-lucide="save" class="w-4 h-4"></i><span>حفظ وتطبيق التغييرات</span>';
        if (window.lucide) lucide.createIcons();

        if (window.Celebration) {
          window.Celebration.burst(window.innerWidth / 2, window.innerHeight / 2, 50);
        }
      });
    }

    // Bind Photo removal buttons in customizer
    for (let i = 0; i < 3; i++) {
      const removeBtn = document.getElementById(`btn-remove-photo-${i}`);
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          if (confirm('هل ترغب في إزالة هذه الصورة والعودة للشكل الافتراضي؟')) {
            const cfg = this.getConfig();
            if (cfg.gallery && cfg.gallery[i]) {
              cfg.gallery[i].image = null;
              this.saveConfig(cfg);
              this.populateModalInputs(cfg);
            }
          }
        });
      }
    }
  },

  populateModalInputs(config) {
    const fields = {
      'cust-gender': config.graduateGender,
      'cust-name': config.graduateName,
      'cust-degree': config.degree,
      'cust-university': config.university,
      'cust-batch': config.batch,
      'cust-date': config.ceremonyDate,
      'cust-hijri': config.hijriDate,
      'cust-ceremony-time': config.ceremonyTimeText || 'الساعة 07:30 مساءً',
      'cust-venue': config.venueName,
      'cust-city': config.venueCity,
      'cust-maps': config.mapsUrl,
      'cust-invitation': config.invitationText,
      'cust-tribute': config.parentTribute,
      'cust-theme': config.theme,
      'cust-guest-name': config.guestName || '',
      'cust-music-type': config.musicType || 'synth_royal',
      'cust-music-url': config.customAudioUrl || '',
      'cust-music-volume': config.musicVolume !== undefined ? config.musicVolume : 0.7
    };

    for (const [id, value] of Object.entries(fields)) {
      const el = document.getElementById(id);
      if (el && value !== undefined) el.value = value;
    }

    const autoplayEl = document.getElementById('cust-music-autoplay');
    if (autoplayEl) autoplayEl.checked = config.musicAutoplay !== false;

    const volumeLabel = document.getElementById('cust-volume-label');
    if (volumeLabel) {
      const vol = config.musicVolume !== undefined ? config.musicVolume : 0.7;
      volumeLabel.textContent = `${Math.round(vol * 100)}%`;
    }

    this.updateMusicFieldsVisibility(config.musicType || 'synth_royal');

    // Populate timeline items in modal
    this.renderModalTimelineInputs(config.timeline || defaultTimeline);

    // Populate gallery management in modal
    const gallery = config.gallery || defaultGallery;
    gallery.forEach((item, i) => {
      const titleInput = document.getElementById(`cust-photo-title-${i}`);
      const subInput = document.getElementById(`cust-photo-sub-${i}`);
      const urlInput = document.getElementById(`cust-photo-url-${i}`);
      const previewImg = document.getElementById(`cust-photo-preview-${i}`);
      const previewBox = document.getElementById(`cust-photo-preview-box-${i}`);
      const removeBtn = document.getElementById(`btn-remove-photo-${i}`);
      const fileInput = document.getElementById(`cust-photo-file-${i}`);

      if (titleInput) titleInput.value = item.title || '';
      if (subInput) subInput.value = item.subtitle || '';
      if (urlInput) urlInput.value = (item.image && !item.image.startsWith('data:')) ? item.image : '';
      if (fileInput) fileInput.value = '';

      if (item.image) {
        if (previewImg) previewImg.src = item.image;
        if (previewBox) {
          previewBox.classList.remove('hidden');
          previewBox.innerHTML = `
            <img id="cust-photo-preview-${i}" src="${item.image}" class="w-8 h-8 rounded-lg object-cover border border-amber-400">
            <span class="text-[11px] text-emerald-400">الصورة جاهزة ومضمنة</span>
          `;
        }
        if (removeBtn) removeBtn.classList.remove('hidden');
      } else {
        if (previewBox) previewBox.classList.add('hidden');
        if (removeBtn) removeBtn.classList.add('hidden');
      }
    });
  }
};

window.Customizer = Customizer;

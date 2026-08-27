/**
 * RSVP & Guestbook Management Module
 * Handles guest confirmations, Sudan & international WhatsApp message generation, and empty-state guestbook.
 */

const RSVPManager = {
  storageKey: 'grad_invitation_rsvps_v2',
  guestbookKey: 'grad_invitation_wishes_v2',

  remoteWishes: null,

  async init() {
    this.bindRSVPForm();
    this.bindGuestbook();
    this.renderGuestbook();

    // Fetch cloud wishes from Firebase Realtime Database
    if (window.FirebaseService && typeof window.FirebaseService.fetchWishes === 'function') {
      try {
        const cloudWishes = await window.FirebaseService.fetchWishes();
        if (Array.isArray(cloudWishes) && cloudWishes.length > 0) {
          this.remoteWishes = cloudWishes;
          this.renderGuestbook();
        }
      } catch (e) {}
    }
  },

  // Save an RSVP response
  saveRSVP(data) {
    const list = this.getRSVPs();
    list.unshift({
      ...data,
      id: Date.now(),
      timestamp: new Date().toISOString()
    });
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  },

  getRSVPs() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch (e) {
      return [];
    }
  },

  // Export RSVPs to CSV
  exportRSVPsToCSV() {
    const list = this.getRSVPs();
    if (list.length === 0) {
      alert('لا توجد ردود مسجلة بعد.');
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "الاسم,رقم الهاتف,حالة الحضور,عدد المرافقين,رسالة التهنئة,التاريخ\n";

    list.forEach(item => {
      const row = [
        `"${item.name || ''}"`,
        `"${item.phone || ''}"`,
        `"${item.status === 'attending' ? 'سأحضر بكل سرور' : 'أعتذر عن الحضور'}"`,
        `"${item.guests || 1}"`,
        `"${(item.message || '').replace(/"/g, '""')}"`,
        `"${new Date(item.timestamp).toLocaleString('ar-SA')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `قائمة_حضور_حفل_التخرج_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Handle RSVP Submission
  bindRSVPForm() {
    const form = document.getElementById('rsvp-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('rsvp-name').value.trim();
      const phone = document.getElementById('rsvp-phone').value.trim();
      const status = document.querySelector('input[name="attendance"]:checked')?.value || 'attending';
      const guests = document.getElementById('rsvp-guests')?.value || '1';
      const message = document.getElementById('rsvp-message')?.value.trim() || '';

      if (!name) {
        alert('يرجى كتابة الاسم الكريم');
        return;
      }

      const rsvpData = { name, phone, status, guests, message };
      this.saveRSVP(rsvpData);

      // If user provided a message, also add to guestbook automatically
      if (message) {
        this.addWish({
          name: name,
          message: message,
          icon: status === 'attending' ? 'graduation-cap' : 'heart'
        });
      }

      // Celebrate
      if (window.Celebration) {
        window.Celebration.burst(window.innerWidth / 2, window.innerHeight * 0.7, 60);
      }

      // Format WhatsApp Message with clean professional formatting
      const gradConfig = window.GradConfig || {};
      const graduateName = gradConfig.graduateName || 'الخريج';
      const ceremonyTitle = gradConfig.degree || 'حفل التخرج';

      let waText = `*رد دعوة حفل التخرج*\n\n`;
      waText += `▪ *المناسبة:* ${ceremonyTitle} - ${graduateName}\n`;
      waText += `▪ *الاسم:* ${name}\n`;
      if (phone) waText += `▪ *رقم التواصل:* ${phone}\n`;
      waText += `▪ *حالة الحضور:* ${status === 'attending' ? '[نعم] يسعدني ويشرفني الحضور' : '[عذراً] أعتذر عن الحضور لظروف خاصة'}\n`;
      if (status === 'attending') {
        waText += `▪ *عدد الحضور:* ${guests} شخص\n`;
      }
      if (message) {
        waText += `▪ *رسالة التهنئة:* ${message}\n`;
      }
      waText += `\nألف مبروك التخرج ومزيداً من التوفيق والنجاح بإذن الله.`;

      // Phone formatting: if starts with 09... (Sudan), convert to 2499...
      let rawPhone = (gradConfig.phone || '0912345678').replace(/[^0-9]/g, '');
      if (rawPhone.startsWith('09')) {
        rawPhone = '249' + rawPhone.slice(1);
      } else if (rawPhone.startsWith('0')) {
        rawPhone = '249' + rawPhone.slice(1);
      }

      const waUrl = `https://api.whatsapp.com/send?phone=${rawPhone}&text=${encodeURIComponent(waText)}`;

      // Show confirmation UI modal/message
      const feedbackEl = document.getElementById('rsvp-success-feedback');
      if (feedbackEl) {
        feedbackEl.classList.remove('hidden');
        feedbackEl.scrollIntoView({ behavior: 'smooth' });
      }

      const sendWaBtn = document.getElementById('btn-send-whatsapp-confirm');
      if (sendWaBtn) {
        sendWaBtn.onclick = () => {
          window.open(waUrl, '_blank');
        };
      }

      form.reset();
    });
  },

  getWishes() {
    if (this.remoteWishes && Array.isArray(this.remoteWishes) && this.remoteWishes.length > 0) {
      return this.remoteWishes;
    }
    try {
      const stored = localStorage.getItem(this.guestbookKey);
      if (stored) return JSON.parse(stored);
    } catch (e) {}

    return []; // Left empty by default
  },

  addWish(wish) {
    const newWish = {
      id: Date.now(),
      name: wish.name,
      message: wish.message,
      icon: wish.icon || 'graduation-cap',
      likes: 1,
      time: 'الآن'
    };

    // Save to Firestore if connected
    if (window.FirebaseService && window.FirebaseService.isReady()) {
      window.FirebaseService.saveWish(newWish);
    }

    const wishes = this.getWishes();
    wishes.unshift(newWish);
    localStorage.setItem(this.guestbookKey, JSON.stringify(wishes));
    this.renderGuestbook();
  },

  likeWish(id) {
    const wishes = this.getWishes();
    const target = wishes.find(w => w.id === id);
    if (target) {
      target.likes = (target.likes || 0) + 1;
      localStorage.setItem(this.guestbookKey, JSON.stringify(wishes));
      this.renderGuestbook();
    }
  },

  bindGuestbook() {
    const form = document.getElementById('guestbook-form');
    if (!form) return;

    // Icon picker buttons
    const iconBtns = document.querySelectorAll('.guestbook-icon-choice');
    let selectedIcon = 'graduation-cap';
    iconBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        iconBtns.forEach(b => {
          b.classList.remove('ring-2', 'ring-amber-400', 'bg-amber-500/20', 'text-amber-300');
          b.classList.add('text-slate-400');
        });
        btn.classList.add('ring-2', 'ring-amber-400', 'bg-amber-500/20', 'text-amber-300');
        btn.classList.remove('text-slate-400');
        selectedIcon = btn.dataset.icon || 'graduation-cap';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('wish-name').value.trim();
      const message = document.getElementById('wish-message').value.trim();

      if (!name || !message) {
        alert('يرجى ملء الاسم وعبارة التهنئة');
        return;
      }

      this.addWish({ name, message, icon: selectedIcon });
      if (window.Celebration) {
        window.Celebration.burst(window.innerWidth / 2, window.innerHeight / 2, 40);
      }
      form.reset();
    });
  },

  renderGuestbook() {
    const container = document.getElementById('guestbook-cards-container');
    if (!container) return;

    const wishes = this.getWishes();
    container.innerHTML = '';

    if (wishes.length === 0) {
      // Clean empty state placeholder
      const emptyCard = document.createElement('div');
      emptyCard.className = 'sm:col-span-2 text-center py-8 px-6 rounded-2xl border border-dashed border-amber-400/30 bg-slate-900/40 space-y-2';
      emptyCard.innerHTML = `
        <div class="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400 mx-auto">
          <i data-lucide="message-square-plus" class="w-6 h-6"></i>
        </div>
        <h5 class="text-white font-bold text-sm md:text-base">حائط التهاني بانتظار مباركاتكم الكريمة</h5>
        <p class="text-slate-400 text-xs">كن أول من يهنئ الخريج ويترك بصمة طيبة هنا</p>
      `;
      container.appendChild(emptyCard);
    } else {
      wishes.forEach(wish => {
        const card = document.createElement('div');
        card.className = 'guestbook-card animate-float';
        const iconName = wish.icon || 'graduation-cap';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
                <i data-lucide="${iconName}" class="w-5 h-5"></i>
              </div>
              <div>
                <h4 class="font-bold text-white text-base">${this.escapeHTML(wish.name)}</h4>
                <span class="text-xs text-slate-400">${wish.time}</span>
              </div>
            </div>
            <button onclick="RSVPManager.likeWish(${wish.id})" class="text-rose-400 hover:text-rose-300 flex items-center gap-1.5 text-xs bg-slate-800/80 px-2.5 py-1 rounded-full border border-rose-400/20 transition hover:scale-105" title="إعجاب بالتهنئة">
              <i data-lucide="heart" class="w-3.5 h-3.5 fill-rose-500 text-rose-500"></i>
              <span class="font-bold text-white">${wish.likes || 0}</span>
            </button>
          </div>
          <p class="mt-3 text-slate-300 text-sm leading-relaxed">${this.escapeHTML(wish.message)}</p>
        `;
        container.appendChild(card);
      });
    }

    if (window.lucide) {
      lucide.createIcons();
    }
  },

  escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }
};

window.RSVPManager = RSVPManager;

/**
 * Main Application Logic
 * Manages Envelope Intro, Audio Synthesizer, Custom Audio Player,
 * Countdown, Calendar integration, Lightbox, and Clean Dynamic Sharing.
 */

const App = {
  countdownTimer: null,
  targetDate: new Date('2026-09-15T19:30:00'),
  audioCtx: null,
  isPlayingAudio: false,
  melodyInterval: null,
  previewInterval: null,

  init() {
    this.bindEnvelope();
    this.initCountdown();
    this.bindCalendarButtons();
    this.bindAudioToggle();
    this.bindGalleryLightbox();
    this.bindShareActions();
    this.setupAudioUnlockListener();
  },

  // Ensure audio is unlocked on mobile upon any touch/click
  setupAudioUnlockListener() {
    const unlock = () => {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      document.removeEventListener('click', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('click', unlock, { once: true });
    document.addEventListener('touchstart', unlock, { once: true });
  },

  // 1. Interactive Envelope Opening
  bindEnvelope() {
    const sealBtn = document.getElementById('wax-seal-trigger');
    const envelopeModal = document.getElementById('envelope-modal');

    if (!sealBtn || !envelopeModal) return;

    sealBtn.addEventListener('click', () => {
      sealBtn.classList.add('broken');
      
      const config = window.GradConfig || {};

      // Initialize / resume audio context on this user gesture
      this.initAudioContext();

      // Play seal pop sound & background melody if enabled
      this.playOpeningSound();
      if (config.musicAutoplay !== false && config.musicType !== 'none') {
        this.toggleBackgroundMusic(true);
      }

      const envelope = document.querySelector('.envelope');
      if (envelope) envelope.classList.add('open');

      setTimeout(() => {
        envelopeModal.classList.add('hidden');
        if (window.Celebration) {
          window.Celebration.celebrateGrandOpening();
        }
      }, 1000);
    });
  },

  // 2. Web Audio Synthesizer & Audio Engine
  initAudioContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  },

  playOpeningSound() {
    try {
      this.initAudioContext();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, this.audioCtx.currentTime); // A4
      osc.frequency.exponentialRampToValueAtTime(880, this.audioCtx.currentTime + 0.3); // A5

      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.5);
    } catch (e) {
      console.log('Audio autoplay prevented', e);
    }
  },

  playChordNote(freq, time, duration, volume = 0.1, type = 'sine') {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(time);
    osc.stop(time + duration);
  },

  toggleBackgroundMusic(forceState) {
    const config = window.GradConfig || {};
    const musicType = config.musicType || 'synth_royal';
    const volume = config.musicVolume !== undefined ? config.musicVolume : 0.7;

    if (musicType === 'none') {
      this.isPlayingAudio = false;
      this.updateAudioUI(false);
      return;
    }

    if (forceState !== undefined) {
      this.isPlayingAudio = !forceState;
    }

    const audioPlayer = document.getElementById('custom-audio-player');

    if (!this.isPlayingAudio) {
      this.isPlayingAudio = true;
      this.updateAudioUI(true);

      // Check if custom audio source exists (either data URL, custom URL, or default repo audio)
      const customSource = config.customAudioData || config.customAudioUrl;

      if ((musicType === 'custom_file' || musicType === 'custom_url') && customSource) {
        if (audioPlayer) {
          audioPlayer.src = customSource;
          audioPlayer.volume = Math.min(Math.max(volume, 0), 1);
          audioPlayer.play().catch(e => {
            console.log('Audio file failed, falling back to synthesizer', e);
            this.initAudioContext();
            this.startSynthesizerMelody('synth_royal', volume);
          });
        }
        return;
      }

      // If custom_file was selected on sender device, but recipient has no local file, fallback to synth_celebrate
      const activeSynthType = musicType.startsWith('synth_') ? musicType : 'synth_celebrate';
      this.initAudioContext();
      this.startSynthesizerMelody(activeSynthType, volume);

    } else {
      this.isPlayingAudio = false;
      this.updateAudioUI(false);
      if (this.melodyInterval) clearInterval(this.melodyInterval);
      if (audioPlayer) audioPlayer.pause();
    }
  },

  syncAudioWithCurrentConfig() {
    const config = window.GradConfig || {};
    const musicType = config.musicType || 'synth_royal';
    const volume = config.musicVolume !== undefined ? config.musicVolume : 0.7;
    const customSource = config.customAudioData || config.customAudioUrl;
    const audioPlayer = document.getElementById('custom-audio-player');

    if ((musicType === 'custom_file' || musicType === 'custom_url') && customSource) {
      if (this.melodyInterval) {
        clearInterval(this.melodyInterval);
        this.melodyInterval = null;
      }
      if (audioPlayer) {
        audioPlayer.src = customSource;
        audioPlayer.volume = Math.min(Math.max(volume, 0), 1);
        if (this.isPlayingAudio) {
          audioPlayer.play().catch(e => console.warn('Audio sync error:', e));
        }
      }
    }
  },

  startSynthesizerMelody(type, volume) {
    if (this.melodyInterval) clearInterval(this.melodyInterval);
    this.initAudioContext();

    let chords = [];
    let intervalMs = 3500;
    let noteVol = volume * 0.08;

    if (type === 'synth_peaceful') {
      // Peaceful soft piano
      chords = [
        [349.23, 440.00, 523.25, 659.25], // Fmaj7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [329.63, 392.00, 493.88, 587.33]  // Em7
      ];
      intervalMs = 4000;
    } else if (type === 'synth_celebrate') {
      // Joyful celebratory fanfare
      chords = [
        [261.63, 329.63, 392.00, 523.25, 659.25],
        [293.66, 369.99, 440.00, 587.33],
        [329.63, 392.00, 493.88, 659.25],
        [392.00, 493.88, 587.33, 783.99]
      ];
      intervalMs = 2800;
    } else {
      // Royal Symphony (Default)
      chords = [
        [261.63, 329.63, 392.00, 523.25], // C major
        [220.00, 261.63, 329.63, 440.00], // A minor
        [174.61, 220.00, 261.63, 349.23], // F major
        [196.00, 246.94, 293.66, 392.00]  // G major
      ];
      intervalMs = 3500;
    }

    let chordIndex = 0;
    const playNext = () => {
      if (!this.isPlayingAudio) return;
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      
      const now = this.audioCtx.currentTime;
      const currentChord = chords[chordIndex % chords.length];

      currentChord.forEach((f, i) => {
        this.playChordNote(f, now + (i * 0.15), (intervalMs / 1000) * 0.9, noteVol);
      });

      chordIndex++;
    };

    playNext();
    this.melodyInterval = setInterval(playNext, intervalMs);
  },

  updateAudioUI(isPlaying) {
    const controller = document.getElementById('audio-controller-btn');
    const textEl = document.getElementById('audio-btn-text');
    if (!controller || !textEl) return;

    if (isPlaying) {
      controller.classList.add('audio-playing');
      textEl.textContent = 'الموسيقى تعمل';
    } else {
      controller.classList.remove('audio-playing');
      textEl.textContent = 'تشغيل الموسيقى';
    }
  },

  // Live preview inside Customizer Modal
  startPreviewMusic(type, volume, customSource) {
    this.stopPreviewMusic();

    const audioPlayer = document.getElementById('custom-audio-player');
    if ((type === 'custom_file' || type === 'custom_url') && customSource) {
      if (audioPlayer) {
        audioPlayer.src = customSource;
        audioPlayer.volume = Math.min(Math.max(volume, 0), 1);
        audioPlayer.play().catch(e => console.log('Audio preview error', e));
      }
      return;
    }

    if (type.startsWith('synth_') || type === 'custom_file') {
      this.initAudioContext();
      let chords = [
        [261.63, 329.63, 392.00, 523.25],
        [220.00, 261.63, 329.63, 440.00]
      ];
      if (type === 'synth_peaceful') {
        chords = [
          [349.23, 440.00, 523.25, 659.25],
          [261.63, 329.63, 392.00, 493.88]
        ];
      } else if (type === 'synth_celebrate' || type === 'custom_file') {
        chords = [
          [261.63, 329.63, 392.00, 523.25, 659.25],
          [392.00, 493.88, 587.33, 783.99]
        ];
      }

      let idx = 0;
      const play = () => {
        const now = this.audioCtx.currentTime;
        const c = chords[idx % chords.length];
        c.forEach((f, i) => {
          this.playChordNote(f, now + (i * 0.15), 2.5, volume * 0.08);
        });
        idx++;
      };
      play();
      this.previewInterval = setInterval(play, 3000);
    }
  },

  stopPreviewMusic() {
    if (this.previewInterval) clearInterval(this.previewInterval);
    const audioPlayer = document.getElementById('custom-audio-player');
    if (audioPlayer) audioPlayer.pause();
  },

  bindAudioToggle() {
    const btn = document.getElementById('audio-controller-btn');
    if (btn) {
      btn.addEventListener('click', () => this.toggleBackgroundMusic());
    }
  },

  // 3. Live Countdown
  updateTargetDate(dateString) {
    if (dateString) {
      this.targetDate = new Date(dateString);
    }
  },

  initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-minutes');
    const secsEl = document.getElementById('cd-seconds');

    if (!daysEl) return;

    const update = () => {
      const now = new Date().getTime();
      const target = this.targetDate.getTime();
      const distance = target - now;

      if (distance < 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(minutes).padStart(2, '0');
      secsEl.textContent = String(seconds).padStart(2, '0');
    };

    update();
    this.countdownTimer = setInterval(update, 1000);
  },

  // 4. Calendar Integration
  bindCalendarButtons() {
    const googleBtn = document.getElementById('btn-add-google-cal');
    const icalBtn = document.getElementById('btn-add-ical');

    if (googleBtn) {
      googleBtn.addEventListener('click', () => {
        const config = window.GradConfig || {};
        const title = encodeURIComponent(`حفل تخرج: ${config.graduateName || 'الخريج'}`);
        const details = encodeURIComponent(`${config.degree || 'حفل تخرج'}\n${config.university || ''}\n${config.invitationText || ''}`);
        const location = encodeURIComponent(`${config.venueName || ''}, ${config.venueCity || ''}`);

        const start = new Date(this.targetDate);
        const end = new Date(this.targetDate.getTime() + (3.5 * 60 * 60 * 1000));

        const formatGDate = (d) => d.toISOString().replace(/-|:|\.\d+/g, '');
        const dates = `${formatGDate(start)}/${formatGDate(end)}`;

        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${dates}`;
        window.open(url, '_blank');
      });
    }

    if (icalBtn) {
      icalBtn.addEventListener('click', () => {
        const config = window.GradConfig || {};
        const title = `حفل تخرج: ${config.graduateName || 'الخريج'}`;
        const location = `${config.venueName || ''}, ${config.venueCity || ''}`;
        const description = `${config.degree || ''} - ${config.university || ''}`;
        
        const start = new Date(this.targetDate);
        const end = new Date(this.targetDate.getTime() + (3.5 * 60 * 60 * 1000));
        
        const formatICS = (d) => d.toISOString().replace(/-|:|\.\d+/g, '').slice(0, 15) + 'Z';

        const icsData = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Graduation Invitation//AR',
          'BEGIN:VEVENT',
          `SUMMARY:${title}`,
          `DESCRIPTION:${description}`,
          `LOCATION:${location}`,
          `DTSTART:${formatICS(start)}`,
          `DTEND:${formatICS(end)}`,
          'STATUS:CONFIRMED',
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'حفل_التخرج.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }
  },

  // 5. Gallery Lightbox
  bindGalleryLightbox() {
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxPlaceholder = document.getElementById('lightbox-placeholder');
    const closeBtn = document.getElementById('lightbox-close');

    if (!lightbox) return;

    const items = document.querySelectorAll('.gallery-item');
    items.forEach(item => {
      item.onclick = () => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-title')?.textContent || '';
        
        if (img && img.src && img.style.display !== 'none') {
          if (lightboxImg) {
            lightboxImg.src = img.src;
            lightboxImg.classList.remove('hidden');
          }
          if (lightboxPlaceholder) lightboxPlaceholder.classList.add('hidden');
        } else {
          if (lightboxImg) lightboxImg.classList.add('hidden');
          if (lightboxPlaceholder) lightboxPlaceholder.classList.remove('hidden');
        }

        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightbox.classList.add('active');
      };
    });

    if (closeBtn) {
      closeBtn.onclick = () => {
        lightbox.classList.remove('active');
      };
    }

    lightbox.onclick = (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    };
  },

  // 6. Share & Dynamic Custom Link Actions
  bindShareActions() {
    const shareBtns = [
      document.getElementById('btn-share-invitation'),
      document.getElementById('btn-share-invitation-hero')
    ].filter(Boolean);
    
    const copyAddrBtn = document.getElementById('btn-copy-address');
    const throwCapsBtn = document.getElementById('btn-throw-caps');

    shareBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const config = window.GradConfig || {};
        const customUrl = window.Customizer ? window.Customizer.generateShareLink() : (window.location.origin + window.location.pathname);

        const shareData = {
          title: 'دعوة حفل تخرج',
          text: 'يسعدنا ويشرفنا حضوركم لمشاركتنا فرحة التخرج والنجاح',
          url: customUrl
        };

        if (navigator.share) {
          navigator.share(shareData).catch(() => {});
        } else {
          navigator.clipboard.writeText(customUrl).then(() => {
            alert('✅ تم نسخ رابط الدعوة المخصص بنجاح!\n(يحمل الرابط كافة بيانات الدعوة المخصصة)');
          });
        }
      });
    });

    if (copyAddrBtn) {
      copyAddrBtn.addEventListener('click', () => {
        const config = window.GradConfig || {};
        const fullAddr = `${config.venueName || ''} - ${config.venueCity || ''}`;
        navigator.clipboard.writeText(fullAddr);
        
        const originalText = copyAddrBtn.innerHTML;
        copyAddrBtn.innerHTML = '<span class="inline-flex items-center gap-1"><i data-lucide="check" class="w-4 h-4 text-emerald-400"></i><span>تم النسخ</span></span>';
        if (window.lucide) lucide.createIcons();
        setTimeout(() => {
          copyAddrBtn.innerHTML = originalText;
          if (window.lucide) lucide.createIcons();
        }, 2000);
      });
    }

    if (throwCapsBtn) {
      throwCapsBtn.addEventListener('click', () => {
        if (window.Celebration) {
          window.Celebration.throwCaps(20);
          window.Celebration.doubleCannon();
        }
      });
    }
  }
};

window.App = App;

// Bootstrap when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (window.Customizer) window.Customizer.init();
  if (window.App) window.App.init();
  if (window.RSVPManager) window.RSVPManager.init();
});

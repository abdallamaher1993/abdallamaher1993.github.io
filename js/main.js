/* ============================================================
   main.js — Language switch, showreel audio, live dub switcher,
             category filters, smart video pause, pipeline & a11y
   ============================================================ */

(function () {
  'use strict';

  function trackEvent(name, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, params || {}));
  }

  var html = document.documentElement;
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var langBtns = document.querySelectorAll('.lang-btn');
  var heroVideo = document.getElementById('heroVideo');
  var heroSoundBtn = document.getElementById('heroSoundBtn');
  var heroSoundLabel = document.getElementById('heroSoundLabel');
  var heroPlayToggle = document.getElementById('heroPlayToggle');
  var heroPlayIcon = document.getElementById('heroPlayIcon');
  var hawkVideo = document.getElementById('hawkVideo');
  var hawkUserSelectedDub = false;
  var oasisVideo = document.getElementById('oasisVideo');
  var oasisUserSelectedDub = false;
  var selectedScope = '';
  var SCOPE_TEMPLATES = {
    en: {
      defaultSubject: 'Studio Production Inquiry — TSC Studio',
      realestate: {
        subject: 'Real Estate AI Digital Twin Inquiry — TSC Studio',
        body: 'Hello Abdalla,\n\nWe would like to discuss a Pre-Sale Real Estate AI Virtual Sample House / Property Market Video.\n\nProject Location & Timeline:\n'
      },
      commercial: {
        subject: 'Luxury Brand / B2B Commercial Inquiry — TSC Studio',
        body: 'Hello Abdalla,\n\nWe are interested in commissioning a 1080p Commercial / B2B Explainer Film.\n\nBrand & Target Market:\n'
      },
      cinema: {
        subject: 'Historical Drama / Documentary Series Inquiry — TSC Studio',
        body: 'Hello Abdalla,\n\nWe would like to discuss a Historical Drama or Remastered Documentary production.\n\nProject Scope & Episodes:\n'
      },
      dubbing: {
        subject: 'Trilingual Dubbing & 24fps Lip-Sync Inquiry — TSC Studio',
        body: 'Hello Abdalla,\n\nWe need native-grade localization and 24fps lip-sync dubbing (AR / EN / ZH-TW).\n\nFootage Duration & Languages:\n'
      },
      hotel: {
        subject: 'Hotel / Tourism Video Localization Inquiry — TSC Studio',
        body: 'Hello Abdalla,\n\nWe would like our hotel / tourism promo video in more languages (voiceover + subtitles).\n\nHotel name, video length & target languages:\n'
      }
    },
    ar: {
      defaultSubject: 'استفسار عن إنتاج سينمائي — استوديو TSC',
      realestate: {
        subject: 'طلب مشروع توأم رقمي عقاري — استوديو TSC',
        body: 'مرحباً عبدالله،\n\nنود مناقشة إنتاج جولة عقارية افتراضية بالذكاء الاصطناعي / فيديو تسويق عقاري.\n\nالدولة والجدول الزمني للمشروع:\n'
      },
      commercial: {
        subject: 'طلب إعلان تجاري أو فيديو شركات B2B — استوديو TSC',
        body: 'مرحباً عبدالله،\n\nنرغب في التعاون لإنتاج إعلان سينمائي فاخر بدقة 1080p لعلامتنا التجارية.\n\nنبذة عن المشروع والسوق المستهدف:\n'
      },
      cinema: {
        subject: 'طلب إنتاج دراما تاريخية أو وثائقي — استوديو TSC',
        body: 'مرحباً عبدالله،\n\nنود مناقشة إنتاج عمل درامي تاريخي أو سلسلة وثائقية بمعايير الاستوديو.\n\nتفاصيل المشروع وعدد الحلقات:\n'
      },
      dubbing: {
        subject: 'طلب دبلجة تمثيلية وتطابق شفاه 24fps — استوديو TSC',
        body: 'مرحباً عبدالله،\n\nنحتاج إلى دبلجة احترافية مع مطابقة حركة الشفاه (عربي / إنجليزي / صيني).\n\nمدة الفيديو واللغات المطلوبة:\n'
      },
      hotel: {
        subject: 'طلب توطين فيديو فندق أو منشأة سياحية — استوديو TSC',
        body: 'مرحباً عبدالله،\n\nنرغب في نسخ بلغات أخرى من الفيديو الترويجي لفندقنا / منشأتنا السياحية (تعليق صوتي + ترجمة).\n\nاسم الفندق ومدة الفيديو واللغات المطلوبة:\n'
      }
    },
    'zh-TW': {
      defaultSubject: '影視專案合作洽談 — TSC Studio',
      realestate: {
        subject: '預售屋 AI 虛擬樣品屋 / 房產影音洽談 — TSC Studio',
        body: 'Abdalla 您好，\n\n我們希望洽談「預售屋 AI 虛擬樣品屋」或房地產市場行銷影片製作。\n\n建案地點與預計時程：\n'
      },
      commercial: {
        subject: '品牌商業廣告 / B2B 企業影音洽談 — TSC Studio',
        body: 'Abdalla 您好，\n\n我們希望委託製作 1080p 高質感品牌商業廣告或 B2B 企業解析影片。\n\n品牌類型與目標市場：\n'
      },
      cinema: {
        subject: '歷史劇集 / 視覺重製紀錄片合作洽談 — TSC Studio',
        body: 'Abdalla 您好，\n\n我們希望洽談精品歷史劇集或 AI 視覺重製紀錄片專案。\n\n題材方向與預計集數：\n'
      },
      dubbing: {
        subject: '三語戲劇配音與 24fps 對嘴修復洽談 — TSC Studio',
        body: 'Abdalla 您好，\n\n我們需要跨語系配音與 24fps 零誤差唇形同步服務（阿 / 英 / 繁中）。\n\n影片長度與目標語言：\n'
      },
      hotel: {
        subject: '飯店 / 觀光影片多語化洽詢 — TSC Studio',
        body: 'Abdalla 您好，\n\n我們希望將飯店／觀光宣傳影片製作成多語版本（配音＋字幕）。\n\n飯店名稱、影片長度與目標語言：\n'
      }
    }
  };

  function getStudioEmail() {
    var span = document.querySelector('#studioEmailLink [data-cfg-email-text]');
    if (span && span.textContent.trim()) {
      return span.textContent.trim();
    }
    return 'hello@abdalla.design';
  }

  function syncScopeMailto() {
    var mailBtn = document.getElementById('startProjectMailBtn');
    if (!mailBtn) {
      return;
    }
    var lang = html.getAttribute('lang') || 'en';
    var pack = SCOPE_TEMPLATES[lang] || SCOPE_TEMPLATES.en;
    var email = getStudioEmail();
    if (selectedScope && pack[selectedScope]) {
      var tpl = pack[selectedScope];
      mailBtn.setAttribute(
        'href',
        'mailto:' + email + '?subject=' + encodeURIComponent(tpl.subject) + '&body=' + encodeURIComponent(tpl.body)
      );
    } else {
      mailBtn.setAttribute(
        'href',
        'mailto:' + email + '?subject=' + encodeURIComponent(pack.defaultSubject)
      );
    }
  }

  function currentStrings() {
    var lang = html.getAttribute('lang') || 'en';
    return (typeof I18N !== 'undefined' && I18N[lang]) ? I18N[lang] : (typeof I18N !== 'undefined' ? I18N.en : {});
  }

  function syncHeroControlsText() {
    var strings = currentStrings();
    if (heroSoundLabel && heroVideo) {
      heroSoundLabel.textContent = heroVideo.muted
        ? (strings.hero_sound_off || 'Enable Sound (-14 LUFS)')
        : (strings.hero_sound_on || 'Sound On · Mute');
    }
    if (heroPlayToggle && heroVideo) {
      heroPlayToggle.setAttribute(
        'aria-label',
        heroVideo.paused
          ? (strings.hero_play_video || 'Play showreel')
          : (strings.hero_pause_video || 'Pause showreel')
      );
    }
  }

  function syncDefaultHawkLanguage(lang) {
    if (heroVideo) {
      var heroMap = {
        en: 'assets/showreel-2026-en.mp4',
        ar: 'assets/showreel-2026-ar.mp4',
        'zh-TW': 'assets/showreel-2026-tw.mp4'
      };
      var heroTarget = heroMap[lang] || heroMap.en;
      var heroPoster = 'assets/showreel-2026-tw-poster.jpg';
      if (heroVideo.getAttribute('src') !== heroTarget) {
        var initialLoad = !heroVideo.getAttribute('src');
        var wasPlaying = initialLoad || !heroVideo.paused;
        heroVideo.setAttribute('poster', heroPoster);
        heroVideo.setAttribute('src', heroTarget);
        heroVideo.load();
        if (wasPlaying && !prefersReducedMotion) {
          heroVideo.play().catch(function () {});
        }
      }
    }
    if (hawkVideo && !hawkUserSelectedDub && hawkVideo.paused && hawkVideo.currentTime <= 0.5) {
      var map = {
        ar: 'assets/work-hawk-ar.mp4',
        en: 'assets/work-hawk-en.mp4',
        'zh-TW': 'assets/work-hawk-zh.mp4'
      };
      var targetSrc = map[lang] || map.ar;
      if (hawkVideo.getAttribute('src') !== targetSrc) {
        hawkVideo.setAttribute('src', targetSrc);
        var hawkCard = hawkVideo.closest('.project-card');
        if (hawkCard) {
          hawkCard.querySelectorAll('.dub-btn').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-dub-src') === targetSrc);
          });
        }
      }
    }
    if (oasisVideo && !oasisUserSelectedDub && oasisVideo.paused && oasisVideo.currentTime <= 0.5) {
      var oasisTarget = (lang === 'zh-TW') ? 'assets/work-date-oasis-zh.mp4' : 'assets/work-date-oasis.mp4';
      if (oasisVideo.getAttribute('src') !== oasisTarget) {
        oasisVideo.setAttribute('src', oasisTarget);
        var oasisCard = oasisVideo.closest('.project-card');
        if (oasisCard) {
          oasisCard.querySelectorAll('.dub-btn').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-dub-src') === oasisTarget);
          });
        }
      }
    }
  }

  function applyLang(lang) {
    if (typeof I18N === 'undefined' || !I18N[lang]) {
      return;
    }
    var strings = I18N[lang];

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (strings[key] !== undefined) {
        el.textContent = strings[key];
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (strings[key] !== undefined) {
        el.setAttribute('aria-label', strings[key]);
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (strings[key] !== undefined) {
        el.setAttribute('placeholder', strings[key]);
      }
    });

    if (lang === 'ar') {
      html.setAttribute('dir', 'rtl');
      html.setAttribute('lang', 'ar');
    } else {
      html.setAttribute('dir', 'ltr');
      html.setAttribute('lang', lang);
    }

    langBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    if (window.location.pathname && window.location.pathname.indexOf('about') !== -1 && strings.about_page_title) {
      document.title = strings.about_page_title;
    } else if (heroVideo && strings.site_page_title) {
      document.title = strings.site_page_title;
    }

    syncHeroControlsText();
    syncDefaultHawkLanguage(lang);
    syncScopeMailto();

    if (typeof window.__renderCaseStudy === 'function') {
      window.__renderCaseStudy();
    }

    try {
      localStorage.setItem('lang', lang);
    } catch (e) {
      /* ignore private mode storage errors */
    }
    trackEvent('language_change', { language: lang });
  }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') {
      return null;
    }
    var low = raw.trim().toLowerCase().replace(/_/g, '-');
    if (low === 'zh-tw' || low === 'zh' || low === 'tw' || low === 'zh-hant' || low.indexOf('zh-hant') === 0) {
      return 'zh-TW';
    }
    if (low === 'ar' || low.indexOf('ar-') === 0) {
      return 'ar';
    }
    if (low === 'en' || low.indexOf('en-') === 0) {
      return 'en';
    }
    return null;
  }

  /* Detect initial language: ?lang= query param (case-insensitive) -> localStorage -> default 'en' */
  var urlParams = new URLSearchParams(window.location.search);
  var queryLang = normalizeLang(urlParams.get('lang'));
  if (!queryLang && window.location.hash && window.location.hash.indexOf('lang=') !== -1) {
    var hm = window.location.hash.match(/lang=([a-zA-Z_-]+)/);
    if (hm) {
      queryLang = normalizeLang(hm[1]);
    }
  }
  var storedLang = null;
  try {
    storedLang = normalizeLang(localStorage.getItem('lang'));
  } catch (e) {
    storedLang = null;
  }
  var initialLang = (queryLang && typeof I18N !== 'undefined' && I18N[queryLang])
    ? queryLang
    : ((storedLang && typeof I18N !== 'undefined' && I18N[storedLang]) ? storedLang : 'en');
  applyLang(initialLang);

  langBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var nextLang = normalizeLang(this.getAttribute('data-lang')) || this.getAttribute('data-lang');
      applyLang(nextLang);
    });
  });

  window.__applyLang = function (l) {
    applyLang(normalizeLang(l) || l);
  };

  /* ---- Mobile Menu ---- */
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');

  function closeMobileMenu() {
    if (navLinks && menuToggle) {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileMenu();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMobileMenu();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
        closeMobileMenu();
      }
    });
  }

  /* ---- Copy Studio Email & Quick Project Scope Brief Pills ---- */
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  var copyEmailLabel = document.getElementById('copyEmailLabel');
  var copyResetTimer = null;

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var emailAddr = getStudioEmail();
      var onCopied = function () {
        var strings = currentStrings();
        copyEmailBtn.classList.add('copied');
        if (copyEmailLabel) {
          copyEmailLabel.textContent = strings.contact_copied_btn || 'Copied ✓';
        }
        if (copyResetTimer) {
          clearTimeout(copyResetTimer);
        }
        copyResetTimer = setTimeout(function () {
          copyEmailBtn.classList.remove('copied');
          if (copyEmailLabel) {
            var s = currentStrings();
            copyEmailLabel.textContent = s.contact_copy_btn || 'Copy Email';
          }
        }, 2200);
        trackEvent('copy_email', { email: emailAddr });
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(emailAddr).then(onCopied).catch(function () {
          var ta = document.createElement('textarea');
          ta.value = emailAddr;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
          } catch (err) {
            /* ignore fallback error */
          }
          document.body.removeChild(ta);
          onCopied();
        });
      } else {
        var fallbackTa = document.createElement('textarea');
        fallbackTa.value = emailAddr;
        fallbackTa.style.position = 'fixed';
        fallbackTa.style.opacity = '0';
        document.body.appendChild(fallbackTa);
        fallbackTa.select();
        try {
          document.execCommand('copy');
        } catch (err) {
          /* ignore fallback error */
        }
        document.body.removeChild(fallbackTa);
        onCopied();
      }
    });
  }

  var scopePills = document.querySelectorAll('.scope-pill');
  if (scopePills.length) {
    scopePills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var val = this.getAttribute('data-scope') || '';
        selectedScope = (selectedScope === val) ? '' : val;
        scopePills.forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-scope') === selectedScope && selectedScope !== '');
        });
        syncScopeMailto();
        trackEvent('contact_scope_select', { scope: selectedScope || 'none' });
      });
    });
  }

  /* ---- Hero Showreel Autoplay & Sound Controls ---- */
  if (heroVideo) {
    if (!prefersReducedMotion) {
      heroVideo.play().then(function () {
        if (heroPlayIcon) {
          heroPlayIcon.textContent = '❚❚';
        }
        syncHeroControlsText();
      }).catch(function () {
        if (heroPlayIcon) {
          heroPlayIcon.textContent = '▶';
        }
        syncHeroControlsText();
      });
    } else if (heroPlayIcon) {
      heroPlayIcon.textContent = '▶';
    }

    var toggleHeroSound = function () {
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted) {
        document.querySelectorAll('video').forEach(function (other) {
          if (other !== heroVideo && !other.paused) {
            other.pause();
          }
        });
        if (heroVideo.paused) {
          heroVideo.play().catch(function () {});
          if (heroPlayIcon) {
            heroPlayIcon.textContent = '❚❚';
          }
        }
      }
      if (heroSoundBtn) {
        heroSoundBtn.classList.toggle('unmuted', !heroVideo.muted);
        heroSoundBtn.setAttribute('aria-pressed', heroVideo.muted ? 'false' : 'true');
      }
      syncHeroControlsText();
      trackEvent('hero_sound_toggle', { muted: heroVideo.muted });
    };

    heroVideo.style.cursor = 'pointer';
    heroVideo.addEventListener('click', toggleHeroSound);

    if (heroSoundBtn) {
      heroSoundBtn.addEventListener('click', toggleHeroSound);
    }

    if (heroPlayToggle) {
      heroPlayToggle.addEventListener('click', function () {
        if (heroVideo.paused) {
          heroVideo.play().catch(function () {});
          if (heroPlayIcon) {
            heroPlayIcon.textContent = '❚❚';
          }
        } else {
          heroVideo.pause();
          if (heroPlayIcon) {
            heroPlayIcon.textContent = '▶';
          }
        }
        syncHeroControlsText();
        trackEvent('hero_video_toggle', { paused: heroVideo.paused });
      });
    }
  }

  /* ---- Smart Exclusive Video Playback (No Overlapping Audio) ---- */
  var allVideos = document.querySelectorAll('video');
  allVideos.forEach(function (vid) {
    vid.addEventListener('play', function () {
      if (vid !== heroVideo && heroVideo && !heroVideo.muted) {
        heroVideo.muted = true;
        if (heroSoundBtn) {
          heroSoundBtn.classList.remove('unmuted');
          heroSoundBtn.setAttribute('aria-pressed', 'false');
        }
        syncHeroControlsText();
      }
      allVideos.forEach(function (other) {
        if (other !== vid && other !== heroVideo && !other.paused) {
          other.pause();
        }
      });
    });
  });

  /* ---- Interactive Live Dub Switchers (Hawk of Quraysh & Date Oasis) ---- */
  var dubBtns = document.querySelectorAll('.dub-btn');
  if (dubBtns.length) {
    dubBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = this.closest('.project-card');
        var targetVideo = card ? card.querySelector('video') : hawkVideo;
        var newSrc = this.getAttribute('data-dub-src');
        if (!targetVideo || !newSrc) {
          return;
        }
        if (targetVideo.getAttribute('src') === newSrc) {
          if (targetVideo.paused) {
            targetVideo.play().catch(function () {});
          }
          return;
        }
        if (targetVideo === hawkVideo) {
          hawkUserSelectedDub = true;
        }
        if (targetVideo === oasisVideo) {
          oasisUserSelectedDub = true;
        }
        var savedTime = targetVideo.currentTime || 0;
        var cardBtns = card ? card.querySelectorAll('.dub-btn') : dubBtns;
        cardBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        targetVideo.setAttribute('src', newSrc);
        targetVideo.load();
        var restoreAndPlay = function () {
          targetVideo.removeEventListener('loadedmetadata', restoreAndPlay);
          if (savedTime > 0 && savedTime < targetVideo.duration - 0.5) {
            targetVideo.currentTime = savedTime;
          }
          targetVideo.play().catch(function () {});
        };
        targetVideo.addEventListener('loadedmetadata', restoreAndPlay);
        trackEvent('dub_switch', { src: newSrc });
      });
    });
  }

  /* ---- Portfolio Category Filter Tabs ---- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var workCards = document.querySelectorAll('#workGrid .project-card');
  var workGrid = document.getElementById('workGrid');
  var reelsSection = document.getElementById('reels');

  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = this.getAttribute('data-filter') || 'all';
        filterBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });

        if (filter === 'reels') {
          if (workGrid) {
            workGrid.hidden = true;
          }
          if (reelsSection) {
            reelsSection.hidden = false;
            reelsSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          }
        } else {
          if (workGrid) {
            workGrid.hidden = false;
          }
          workCards.forEach(function (card) {
            var cat = card.getAttribute('data-category');
            card.hidden = (filter !== 'all' && cat !== filter);
          });
          if (reelsSection) {
            reelsSection.hidden = (filter !== 'all');
          }
        }
        trackEvent('work_filter', { category: filter });
      });
    });
  }

  /* ---- Interactive Pipeline Gate Expansion & Progress ---- */
  var pipelineSection = document.getElementById('pipeline');
  var pipelineGrid = document.getElementById('pipelineGrid');
  var pipelineProgressFill = document.getElementById('pipelineProgressFill');
  var pipelineSteps = pipelineGrid ? pipelineGrid.querySelectorAll('.pipeline-step') : [];

  function updatePipelineProgress() {
    if (!pipelineSection || !pipelineProgressFill) {
      return;
    }
    var rect = pipelineSection.getBoundingClientRect();
    var winH = window.innerHeight || 800;
    var secH = pipelineSection.offsetHeight || 1;
    var scrolled = Math.min(1, Math.max(0, (winH - rect.top) / (secH + winH * 0.4)));
    pipelineProgressFill.style.width = Math.round(scrolled * 100) + '%';
  }

  if (pipelineSteps.length) {
    pipelineSteps.forEach(function (step) {
      step.style.cursor = 'pointer';
      step.setAttribute('tabindex', '0');
      step.addEventListener('click', function () {
        var expanded = this.classList.toggle('expanded');
        trackEvent('pipeline_step_click', { step: this.getAttribute('data-step'), expanded: expanded });
      });
      step.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });
    });
  }

  if (pipelineSection && pipelineProgressFill) {
    window.addEventListener('scroll', updatePipelineProgress, { passive: true });
    window.addEventListener('resize', updatePipelineProgress);
    updatePipelineProgress();
  }

  /* ---- Smooth Scroll ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (!href || href === '#') {
        return;
      }
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        if (href === '#reels' && reelsSection) {
          reelsSection.hidden = false;
        }
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        trackEvent('nav_click', { target: href });
      }
    });
  });

  /* ---- Scrollspy ---- */
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  var spyTargets = [];
  navAnchors.forEach(function (a) {
    var sec = document.querySelector(a.getAttribute('href'));
    if (sec) {
      spyTargets.push({ link: a, section: sec });
    }
  });
  if ('IntersectionObserver' in window && spyTargets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          spyTargets.forEach(function (item) {
            item.link.setAttribute('aria-current', item.section === entry.target ? 'true' : 'false');
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    spyTargets.forEach(function (item) {
      spy.observe(item.section);
    });
  }

  /* ---- Back to Top & Footer Year ---- */
  var yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.pageYOffset > 600);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      trackEvent('back_to_top', {});
    });
  }

  /* ---- Outbound Click Tracking ---- */
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
    a.addEventListener('click', function () {
      trackEvent('outbound_click', { url: this.getAttribute('href') });
    });
  });

})();

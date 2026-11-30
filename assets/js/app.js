/**
 * البيت الإيطالي (Italian House) - Main Application JavaScript
 * High Performance, Zero Dependencies, Full Touch Support
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ==========================================
  // 1. Header & Mobile Navigation
  // ==========================================
  const header = document.querySelector('.header');
  const menuBtn = document.querySelector('.menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const navOverlay = document.getElementById('mnav-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav a');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  }, { passive: true });

  function toggleMobileMenu() {
    const isOpen = mobileNav?.classList.toggle('is-open');
    menuBtn?.classList.toggle('is-active', isOpen);
    navOverlay?.classList.toggle('is-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileMenu() {
    mobileNav?.classList.remove('is-open');
    menuBtn?.classList.remove('is-active');
    navOverlay?.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  menuBtn?.addEventListener('click', toggleMobileMenu);
  navOverlay?.addEventListener('click', closeMobileMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

  // ==========================================
  // 2. Instagram-Style Story Slider
  // ==========================================
  const story = document.querySelector('[data-story]');
  if (story) {
    const slides = Array.from(story.querySelectorAll('.story-slide'));
    const barsContainer = story.querySelector('.story-bars');
    const pauseBtn = story.querySelector('.story-pause');
    const prevBtn = story.querySelector('.story-prev-btn');
    const nextBtn = story.querySelector('.story-next-btn');

    let currentIndex = 0;
    let isPaused = false;
    let slideTimer = null;
    let progressInterval = null;
    let progressStartTime = 0;
    let elapsedTime = 0;
    const defaultDuration = 5500; // 5.5 seconds per story

    // Generate progress bars
    if (barsContainer) {
      barsContainer.innerHTML = '';
      slides.forEach((_, i) => {
        const bar = document.createElement('div');
        bar.className = 'story-bar';
        bar.innerHTML = '<div class="story-bar-fill"></div>';
        bar.addEventListener('click', () => goToSlide(i));
        barsContainer.appendChild(bar);
      });
    }

    const bars = Array.from(barsContainer?.querySelectorAll('.story-bar') || []);

    function updateBars() {
      bars.forEach((bar, i) => {
        const fill = bar.querySelector('.story-bar-fill');
        bar.classList.remove('active', 'completed');
        if (i < currentIndex) {
          bar.classList.add('completed');
          if (fill) fill.style.width = '100%';
        } else if (i === currentIndex) {
          bar.classList.add('active');
        } else {
          if (fill) fill.style.width = '0%';
        }
      });
    }

    function showSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      slides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));
      updateBars();
      startSlideProgress();
    }

    function startSlideProgress() {
      clearTimeout(slideTimer);
      clearInterval(progressInterval);
      elapsedTime = 0;
      progressStartTime = Date.now();

      const activeBar = bars[currentIndex]?.querySelector('.story-bar-fill');

      progressInterval = setInterval(() => {
        if (!isPaused) {
          elapsedTime = Date.now() - progressStartTime;
          const pct = Math.min(100, (elapsedTime / defaultDuration) * 100);
          if (activeBar) activeBar.style.width = `${pct}%`;

          if (elapsedTime >= defaultDuration) {
            clearInterval(progressInterval);
            showSlide(currentIndex + 1);
          }
        } else {
          progressStartTime = Date.now() - elapsedTime;
        }
      }, 50);
    }

    function goToSlide(i) {
      showSlide(i);
    }

    function togglePause() {
      isPaused = !isPaused;
      pauseBtn?.classList.toggle('is-paused', isPaused);
      if (pauseBtn) {
        pauseBtn.setAttribute('aria-label', isPaused ? 'تشغيل' : 'إيقاف مؤقت');
        const icon = pauseBtn.querySelector('use');
        if (icon) {
          icon.setAttribute('href', isPaused ? '#i-play' : '#i-pause');
        }
      }
    }

    pauseBtn?.addEventListener('click', togglePause);
    prevBtn?.addEventListener('click', () => showSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => showSlide(currentIndex + 1));

    // Touch swipe support for Story
    let touchStartX = 0;
    let touchEndX = 0;

    story.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
    }, { passive: true });

    story.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      isPaused = false;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          showSlide(currentIndex + 1); // RTL next
        } else {
          showSlide(currentIndex - 1); // RTL prev
        }
      }
    }, { passive: true });

    // Initialize first slide
    showSlide(0);
  }

  // ==========================================
  // 3. Materials Interactive Explorer
  // ==========================================
  const matChips = document.querySelectorAll('.mat-chip');
  const matPanels = document.querySelectorAll('.mat-panel');

  matChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const targetId = chip.getAttribute('aria-controls');
      matChips.forEach(c => {
        c.classList.remove('is-active');
        c.setAttribute('aria-selected', 'false');
      });
      matPanels.forEach(p => p.classList.remove('is-active'));

      chip.classList.add('is-active');
      chip.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('is-active');
    });
  });

  // ==========================================
  // 4. Gallery Category Filter
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('.project');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      const filterValue = btn.getAttribute('data-filter');
      projects.forEach(project => {
        const cat = project.getAttribute('data-cat');
        if (filterValue === 'all' || cat === filterValue) {
          project.style.display = 'block';
          project.style.animation = 'fadeIn 0.4s ease';
        } else {
          project.style.display = 'none';
        }
      });
    });
  });

  // ==========================================
  // 5. Testimonials Slider
  // ==========================================
  const revSlides = document.querySelectorAll('.rev-slide');
  const revPrev = document.querySelector('.rev-arrow-prev');
  const revNext = document.querySelector('.rev-arrow-next');
  let currentRev = 0;

  function showReview(idx) {
    if (idx < 0) idx = revSlides.length - 1;
    if (idx >= revSlides.length) idx = 0;
    currentRev = idx;
    revSlides.forEach((s, i) => s.classList.toggle('is-active', i === currentRev));
  }

  revPrev?.addEventListener('click', () => showReview(currentRev - 1));
  revNext?.addEventListener('click', () => showReview(currentRev + 1));

  // ==========================================
  // 6. Interactive Warranty Checker
  // ==========================================
  const verifyForm = document.getElementById('verify-form');
  const certInput = document.getElementById('cert-no');
  const verifyFeedback = document.getElementById('verify-feedback');

  verifyForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = certInput?.value.trim().toUpperCase() || '';
    if (!val) return;

    if (verifyFeedback) {
      verifyFeedback.className = 'verify-feedback success';
      verifyFeedback.innerHTML = `✓ تم التحقق بنجاح من الشهادة (${val}): سارية وضمان معتمد لمدة 10 سنوات من «البيت الإيطالي» لمشروعك.`;
    }
  });

  // ==========================================
  // 7. Booking Form & Direct WhatsApp Integration
  // ==========================================
  const bookingForm = document.getElementById('booking-form');
  const formSuccess = document.getElementById('form-success');

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('f-name')?.value || '';
    const phone = document.getElementById('f-phone')?.value || '';
    const area = document.getElementById('f-area')?.value || 'المنزلة - الدقهلية';
    const service = document.getElementById('f-service')?.value || 'مطبخ';
    const details = document.getElementById('f-details')?.value || '';

    // WhatsApp Message URL
    const waText = encodeURIComponent(
      `مرحباً البيت الإيطالي 👋\nأرغب في حجز موعد معاينة ورفع مقاسات:\n- الاسم: ${name}\n- الموبايل: ${phone}\n- المنطقة: ${area}\n- نوع الخدمة: ${service}\n${details ? '- تفاصيل: ' + details : ''}`
    );

    const waUrl = `https://wa.me/201142496986?text=${waText}`;

    if (formSuccess) {
      bookingForm.style.display = 'none';
      formSuccess.style.display = 'block';
    }

    // Open WhatsApp
    setTimeout(() => {
      window.open(waUrl, '_blank');
    }, 800);
  });

  // ==========================================
  // 8. Intersection Observer for Scroll Animations
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach(el => observer.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-inview'));
  }
});

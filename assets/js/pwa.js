// PWA Registration & Install Management
(function () {
  'use strict';

  let deferredPrompt;
  const pwaInstallBtn = document.getElementById('pwa-install-btn');
  const pwaToast = document.getElementById('pwa-toast');
  const pwaToastInstall = document.getElementById('pwa-toast-install');
  const pwaToastDismiss = document.getElementById('pwa-toast-dismiss');

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const isSubdir = window.location.pathname.includes('/en/');
      const swUrl = isSubdir ? '../sw.js' : './sw.js';
      navigator.serviceWorker
        .register(swUrl)
        .then((reg) => {
          console.log('[PWA] Service Worker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] Service Worker registration failed:', err);
        });
    });
  }

  // Handle BeforeInstallPrompt for Add to Home Screen
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log('[PWA] beforeinstallprompt event captured');

    if (pwaInstallBtn) {
      pwaInstallBtn.style.display = 'inline-flex';
    }

    // Show friendly toast after 3 seconds if not dismissed
    if (pwaToast && !sessionStorage.getItem('pwa_dismissed')) {
      setTimeout(() => {
        pwaToast.style.display = 'flex';
        pwaToast.classList.add('is-visible');
      }, 3000);
    }
  });

  // Install button trigger
  function triggerInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('[PWA] User accepted the install prompt');
      }
      deferredPrompt = null;
      if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
      if (pwaToast) {
        pwaToast.style.display = 'none';
        pwaToast.classList.remove('is-visible');
      }
    });
  }

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', triggerInstall);
  }

  if (pwaToastInstall) {
    pwaToastInstall.addEventListener('click', triggerInstall);
  }

  if (pwaToastDismiss) {
    pwaToastDismiss.addEventListener('click', () => {
      if (pwaToast) {
        pwaToast.style.display = 'none';
        pwaToast.classList.remove('is-visible');
      }
      sessionStorage.setItem('pwa_dismissed', 'true');
    });
  }

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] Application installed successfully');
    if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
    if (pwaToast) {
      pwaToast.style.display = 'none';
      pwaToast.classList.remove('is-visible');
    }
  });

  // Offline / Online Status Detection
  function updateOnlineStatus() {
    const isOnline = navigator.onLine;
    let offlineBanner = document.getElementById('offline-banner');
    if (!isOnline) {
      if (!offlineBanner) {
        offlineBanner = document.createElement('div');
        offlineBanner.id = 'offline-banner';
        offlineBanner.className = 'offline-banner';
        offlineBanner.innerHTML = '<span>⚡ أنت تعمل حالياً دون اتصال بالإنترنت (Offline Mode). يتوفر التصفح بفضل PWA.</span>';
        document.body.prepend(offlineBanner);
      }
      offlineBanner.style.display = 'block';
    } else if (offlineBanner) {
      offlineBanner.style.display = 'none';
    }
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
})();

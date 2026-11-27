// صنعت نوین معرق چرم — main.js
document.addEventListener('DOMContentLoaded', () => {
  // ---------- Highlight current nav link ----------
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
      const parentGroup = link.closest('.nav-group');
      if (parentGroup) parentGroup.open = true;
    }
  });

  // Keep dropdown navigation tidy: only one group remains expanded.
  document.querySelectorAll('.main-nav .nav-group').forEach(group => {
    group.addEventListener('toggle', () => {
      if (group.open) {
        document.querySelectorAll('.main-nav .nav-group').forEach(other => {
          if (other !== group) other.open = false;
        });
      }
    });
  });

  // ---------- Smooth scroll for anchors ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ---------- Mobile menu toggle ----------
  const header = document.querySelector('.site-header');
  if (header) {
    const container = header.querySelector('.container');
    const nav = header.querySelector('.main-nav');

    if (container && nav && !header.querySelector('.nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.className = 'nav-toggle';
      toggle.setAttribute('aria-label', 'منو');
      toggle.innerHTML = '☰';
      container.insertBefore(toggle, nav);

      toggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        toggle.innerHTML = nav.classList.contains('open') ? '✕' : '☰';
      });
    }
  }

  // ---------- Header scroll effect ----------
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const onScroll = () => {
      if (window.scrollY > 40) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- Reveal on scroll (IntersectionObserver) ----------
  const reveals = document.querySelectorAll('.reveal, .card, .content-block');
  if (reveals.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, i * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  } else {
    // Fallback
    reveals.forEach(el => el.classList.add('visible'));
  }
});
// One shared public page-view counter for the entire site.
// main.js is loaded on every page, so count every page view even though
// the visible counter is displayed only on the homepage.
(function initSiteCounter() {
  const target = document.querySelector('[data-site-views]');
  const endpoint =
    'https://counterapi.com/api/deepdesigntechnology-design.github.io/view/site-total';

  if (target) {
    target.textContent = 'در حال دریافت آمار…';
  }

  fetch(endpoint, {
    method: 'GET',
    mode: 'cors',
    cache: 'no-store',
    credentials: 'omit'
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('CounterAPI returned HTTP ' + response.status);
      }
      return response.json();
    })
    .then(result => {
      const value = Number(result && result.value);
      if (!Number.isFinite(value) || value < 0) {
        throw new Error('Invalid CounterAPI response');
      }

      // The API request runs on every page; only the homepage has a display target.
      if (target) {
        target.textContent = value.toLocaleString('fa-IR');
        target.setAttribute(
          'aria-label',
          'تعداد بازدید ثبت‌شده: ' + value.toLocaleString('fa-IR')
        );
      }
    })
    .catch(error => {
      console.error('Visitor counter could not be loaded:', error);
      if (target) {
        target.textContent = 'فعلاً در دسترس نیست';
      }
    });
})();

// Dedicated counter for the encyclopedia landing page.
// It counts visits to encyclopedia.html only and remains separate
// from the overall site-wide page-view counter.
(function initEncyclopediaCounter() {
  const target = document.querySelector('[data-encyclopedia-views]');
  if (!target) return;

  const endpoint =
    'https://counterapi.com/api/deepdesigntechnology-design.github.io/view/encyclopedia-total';

  fetch(endpoint, {
    method: 'GET',
    mode: 'cors',
    cache: 'no-store',
    credentials: 'omit'
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('CounterAPI returned HTTP ' + response.status);
      }
      return response.json();
    })
    .then(result => {
      const value = Number(result && result.value);
      if (!Number.isFinite(value) || value < 0) {
        throw new Error('Invalid encyclopedia counter response');
      }
      target.textContent = value.toLocaleString('fa-IR');
      target.setAttribute(
        'aria-label',
        'تعداد بازدید ثبت‌شده از صفحه دانشنامه: ' + value.toLocaleString('fa-IR')
      );
    })
    .catch(error => {
      console.error('Encyclopedia counter could not be loaded:', error);
      target.textContent = 'فعلاً در دسترس نیست';
    });
})();

// Google Analytics 4
(function() {
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-TZD7CT7CNW';
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-TZD7CT7CNW');
})();

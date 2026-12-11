/**
 * Shalom Free School - Modern Scroll Animation System
 * Features:
 * - Fluid scroll reveal animations with staggered card entries
 * - Reading progress bar at top of window
 * - Sleek floating Back-to-Top button
 * - Header shadow dynamics on scroll
 * - Dynamic gallery re-observation support
 * - Prefers-reduced-motion compliant
 */

(function () {
  // Check if reduced motion is requested
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mark HTML element as JS animated
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-scroll-anim');
  }

  // Inject Scroll Progress Bar
  function setupProgressBar() {
    if (document.querySelector('.scroll-progress-container')) return;
    const container = document.createElement('div');
    container.className = 'scroll-progress-container';
    container.setAttribute('aria-hidden', 'true');

    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    container.appendChild(bar);
    document.body.prepend(container);
    return bar;
  }

  // Inject Back to Top Button
  function setupScrollTopBtn() {
    if (document.querySelector('.scroll-top-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'scroll-top-btn';
    btn.setAttribute('type', 'button');
    btn.setAttribute('aria-label', '맨 위로 스크롤');
    btn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 15l-6-6-6 6"/>
      </svg>
    `;

    btn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    document.body.appendChild(btn);
    return btn;
  }

  let observer = null;

  function initObserver() {
    if (prefersReducedMotion) return;

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.12
    };

    observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, observerOptions);
  }

  // Automatically assign reveal and stagger classes to semantic elements
  function attachRevealClasses() {
    if (prefersReducedMotion || !observer) return;

    // 1. Section headers
    document.querySelectorAll('.section-header, .page-header-simple').forEach(el => {
      if (!el.classList.contains('reveal') && !el.classList.contains('is-revealed')) {
        el.classList.add('reveal');
        observer.observe(el);
      }
    });

    // 2. Highlight/Banner cards & Intro essays
    document.querySelectorAll('.action-banner, .philo-intro-card, .curr-intro-card, .community-pledge-card, .intro-banner-card, .philo-intro-essay').forEach(el => {
      if (!el.classList.contains('reveal-scale') && !el.classList.contains('is-revealed')) {
        el.classList.add('reveal-scale');
        observer.observe(el);
      }
    });

    // 3. Grids and card collections (staggered reveal)
    const gridSelectors = [
      '.philo-cards-grid',
      '.curr-grid-preview',
      '.daily-grid',
      '.community-grid',
      '.yt-grid',
      '#gallery-grid',
      '.core-values-grid',
      '.projects-grid',
      '.subjects-grid',
      '.growth-grid',
      '.pillars-container',
      '.curr-intro-grid',
      '.pillar-points-list',
      '.overview-facts-grid'
    ];

    gridSelectors.forEach(gridSel => {
      const grids = document.querySelectorAll(gridSel);
      grids.forEach(grid => {
        const children = Array.from(grid.children);
        children.forEach((child, idx) => {
          if (!child.classList.contains('reveal-card') && !child.classList.contains('is-revealed')) {
            child.classList.add('reveal-card');
            // Stagger classes up to 6
            const staggerIdx = (idx % 6) + 1;
            child.classList.add(`stagger-${staggerIdx}`);
            observer.observe(child);
          }
        });
      });
    });

    // 4. Standalone cards or items
    document.querySelectorAll('.philo-pillar-card, .trimester-card, .trimester-large-card, .daily-flow-item').forEach((el, idx) => {
      if (!el.classList.contains('reveal-card') && !el.classList.contains('is-revealed')) {
        el.classList.add('reveal-card');
        const staggerIdx = (idx % 3) + 1;
        el.classList.add(`stagger-${staggerIdx}`);
        observer.observe(el);
      }
    });

    // 5. Explicitly marked elements
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-card').forEach(el => {
      if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    });
  }

  // Public helper to re-scan elements (e.g. after gallery images render)
  window.refreshScrollAnimations = function () {
    setTimeout(attachRevealClasses, 50);
  };

  // Scroll listener for progress bar, top button, and header
  function initScrollListener(progressBar, scrollTopBtn) {
    const header = document.querySelector('header');
    let ticking = false;

    function onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      // Update progress bar
      if (progressBar && docHeight > 0) {
        const progress = Math.min(Math.max((scrollY / docHeight) * 100, 0), 100);
        progressBar.style.width = progress + '%';
      }

      // Update Back to Top button visibility
      if (scrollTopBtn) {
        if (scrollY > 350) {
          scrollTopBtn.classList.add('is-visible');
        } else {
          scrollTopBtn.classList.remove('is-visible');
        }
      }

      // Update Header styling
      if (header) {
        if (scrollY > 30) {
          header.classList.add('header-scrolled');
        } else {
          header.classList.remove('header-scrolled');
        }
      }

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    // Initial check
    onScroll();
  }

  // Inject Mobile Slide-Out Drawer Menu (works across all pages)
  function setupMobileDrawer() {
    const mobileBtn = document.querySelector('.mobile-btn');
    const desktopNavList = document.querySelector('header nav ul');
    if (!mobileBtn || !desktopNavList || document.querySelector('.mobile-drawer')) return;

    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.setAttribute('aria-controls', 'mobile-nav-drawer');

    // Backdrop overlay
    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-drawer-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    // Slide-out drawer
    const drawer = document.createElement('aside');
    drawer.id = 'mobile-nav-drawer';
    drawer.className = 'mobile-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', '모바일 메뉴');
    drawer.setAttribute('aria-hidden', 'true');

    // Clone top-level navigation items & nested dropdowns from header nav
    const navItemsHtml = Array.from(desktopNavList.children)
      .map(li => {
        const mainLink = li.querySelector(':scope > a');
        if (!mainLink) return '';
        const label = mainLink.textContent.trim();
        const isActive = mainLink.classList.contains('active');
        const dropdown = li.querySelector(':scope > .nav-dropdown');

        if (dropdown) {
          const subLinks = Array.from(dropdown.querySelectorAll('a'));
          const hasActiveChild = subLinks.some(sub => sub.classList.contains('active'));
          const expandedClass = (isActive || hasActiveChild) ? ' is-expanded' : '';
          const subHtml = subLinks
            .map(sub => {
              const subActive = sub.classList.contains('active') ? ' active' : '';
              return `<li><a href="${sub.getAttribute('href')}" class="mobile-drawer-sublink${subActive}">${sub.textContent.trim()}</a></li>`;
            })
            .join('');

          return `
            <li class="mobile-drawer-group${expandedClass}">
              <button type="button" class="mobile-drawer-toggle${isActive ? ' active' : ''}" aria-expanded="${isActive || hasActiveChild ? 'true' : 'false'}">
                <span>${label}</span>
                <svg class="mobile-drawer-toggle-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              <ul class="mobile-drawer-sublist">
                ${subHtml}
              </ul>
            </li>
          `;
        }

        return `<li><a href="${mainLink.getAttribute('href')}" class="mobile-drawer-link${isActive ? ' active' : ''}">${label}</a></li>`;
      })
      .join('');

    drawer.innerHTML = `
      <div class="mobile-drawer-header">
        <a href="index.html" class="mobile-drawer-brand">
          <img src="images/logo_transparent.png" alt="샬롬자유학교 로고">
          <div class="mobile-drawer-brand-text">
            <strong>샬롬자유학교</strong>
            <span>SHALOM FREEDOM ALTERNATIVE SCHOOL</span>
          </div>
        </a>
        <button type="button" class="mobile-drawer-close" aria-label="메뉴 닫기">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="mobile-drawer-body">
        <ul class="mobile-drawer-nav">
          ${navItemsHtml}
        </ul>
      </div>
      <div class="mobile-drawer-footer">
        <div class="mobile-drawer-contact">
          <p class="mobile-drawer-contact-title">학교 안내</p>
          <p>전화: 031-581-6767 / 010-5528-9596</p>
          <p>경기도 가평군 북면 석장모루길 11 2층</p>
        </div>
        <div class="mobile-drawer-social">
          <a href="https://www.youtube.com/@devote7joy" target="_blank" rel="noopener noreferrer" class="mobile-drawer-social-btn" aria-label="유튜브">
            <img src="images/icon_youtube.svg" alt="유튜브">
          </a>
          <a href="https://www.instagram.com/shalom_freedom/" target="_blank" rel="noopener noreferrer" class="mobile-drawer-social-btn" aria-label="인스타그램">
            <img src="images/icon_instagram.svg" alt="인스타그램">
          </a>
          <a href="https://m.blog.naver.com/sfcy2019?tab=1" target="_blank" rel="noopener noreferrer" class="mobile-drawer-social-btn" aria-label="네이버 블로그">
            <img src="images/icon_naver_blog.svg" alt="네이버 블로그">
          </a>
          <a href="https://www.facebook.com/share/18oFF7Y9Ua/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" class="mobile-drawer-social-btn" aria-label="페이스북">
            <img src="images/icon_facebook.svg" alt="페이스북">
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const closeBtn = drawer.querySelector('.mobile-drawer-close');

    function openDrawer() {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      backdrop.setAttribute('aria-hidden', 'false');
      mobileBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('drawer-open');
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      backdrop.setAttribute('aria-hidden', 'true');
      mobileBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('drawer-open');
    }

    mobileBtn.addEventListener('click', function () {
      if (drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    backdrop.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('.mobile-drawer-toggle').forEach(toggleBtn => {
      toggleBtn.addEventListener('click', function () {
        const group = toggleBtn.closest('.mobile-drawer-group');
        if (!group) return;
        const expanded = group.classList.toggle('is-expanded');
        toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      });
    });

    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function () {
        closeDrawer();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  // Bootstrap when DOM is ready
  function init() {
    const progressBar = setupProgressBar();
    const scrollTopBtn = setupScrollTopBtn();
    setupMobileDrawer();

    initObserver();
    attachRevealClasses();
    initScrollListener(progressBar, scrollTopBtn);

    // Initial trigger for elements already in viewport
    setTimeout(() => {
      attachRevealClasses();
    }, 100);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

(function () {
  'use strict';

  /* 1. Research Direction Filter */
  const trackGroups = Array.from(document.querySelectorAll('.track-group'));
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const track = btn.dataset.filter || 'all';
      filterBtns.forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      trackGroups.forEach(function (group) {
        const visible = track === 'all' || group.dataset.track === track;
        group.classList.toggle('is-hidden', !visible);
      });
    });
  });

  /* 2. Per-Track Max 3 Works Collapse / Expand */
  const MAX_WORKS_PER_TRACK = 3;

  trackGroups.forEach(function (group) {
    const rows = Array.from(group.querySelectorAll('.work-row'));
    if (rows.length <= MAX_WORKS_PER_TRACK) return;

    let expanded = false;
    const toggleWrap = document.createElement('div');
    toggleWrap.className = 'track-toggle-wrap';
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'toggle-more-btn';
    toggleWrap.appendChild(toggleBtn);
    group.appendChild(toggleWrap);

    function renderTrackWorks() {
      rows.forEach(function (row, idx) {
        row.classList.toggle('is-collapsed', !expanded && idx >= MAX_WORKS_PER_TRACK);
      });
      toggleBtn.textContent = expanded
        ? 'Show less'
        : 'Show all ' + rows.length + ' works';
    }

    toggleBtn.addEventListener('click', function () {
      expanded = !expanded;
      renderTrackWorks();
    });

    renderTrackWorks();
  });

  /* 3. News Filter (Scrollable Container) */
  const newsItems = Array.from(document.querySelectorAll('#newsList .news-item'));
  const newsTabs = Array.from(document.querySelectorAll('.text-tab'));
  const newsScroll = document.getElementById('newsScroll');
  let currentNewsFilter = 'all';

  function renderNews() {
    newsItems.forEach(function (item) {
      const matchesFilter =
        currentNewsFilter === 'all' || item.dataset.newsType === currentNewsFilter;
      item.classList.toggle('is-filtered-out', !matchesFilter);
    });
    if (newsScroll) {
      newsScroll.scrollTop = 0;
    }
  }

  newsTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      currentNewsFilter = tab.dataset.newsFilter || 'all';
      newsTabs.forEach(function (t) {
        t.classList.toggle('active', t === tab);
      });
      renderNews();
    });
  });

  renderNews();

  /* 4. Figure Lightbox */
  const lightbox = document.getElementById('figureLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach(function (el) {
    el.addEventListener('click', function () {
      openLightbox(el.dataset.lightbox, el.dataset.caption);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  /* 5. Active Nav Link on Scroll */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navLinks
    .map(function (link) {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );

    observedSections.forEach(function (sec) {
      observer.observe(sec);
    });
  }
})();

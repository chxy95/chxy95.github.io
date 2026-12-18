(function () {
  'use strict';

  function toArray(list) {
    return Array.prototype.slice.call(list || []);
  }

  function setClass(el, cls, active) {
    if (!el || !el.classList) return;
    if (active) {
      el.classList.add(cls);
    } else {
      el.classList.remove(cls);
    }
  }

  /* 1. Research Direction Filter */
  var trackGroups = toArray(document.querySelectorAll('.track-group'));
  var filterBtns = toArray(document.querySelectorAll('.filter-btn'));

  function applyTrackFilter(track) {
    filterBtns.forEach(function (b) {
      setClass(b, 'active', (b.getAttribute('data-filter') || 'all') === track);
    });
    trackGroups.forEach(function (group) {
      var visible = track === 'all' || group.getAttribute('data-track') === track;
      setClass(group, 'is-hidden', !visible);
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTrackFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  // On compact mobile screens, default to the first flagship direction so the full page stays concise
  if (window.matchMedia && window.matchMedia('(max-width: 720px)').matches) {
    applyTrackFilter('gentrans');
  }

  /* 2. Per-Track Max 3 Works Collapse / Expand */
  var MAX_WORKS_PER_TRACK = 3;

  trackGroups.forEach(function (group) {
    var rows = toArray(group.querySelectorAll('.work-row'));
    if (rows.length <= MAX_WORKS_PER_TRACK) return;

    var expanded = false;
    var toggleWrap = document.createElement('div');
    toggleWrap.className = 'track-toggle-wrap';
    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'toggle-more-btn';
    toggleWrap.appendChild(toggleBtn);
    group.appendChild(toggleWrap);

    function renderTrackWorks() {
      rows.forEach(function (row, idx) {
        setClass(row, 'is-collapsed', !expanded && idx >= MAX_WORKS_PER_TRACK);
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
  var newsItems = toArray(document.querySelectorAll('#newsList .news-item'));
  var newsTabs = toArray(document.querySelectorAll('.text-tab'));
  var newsScroll = document.getElementById('newsScroll');
  var currentNewsFilter = 'all';

  function renderNews() {
    newsItems.forEach(function (item) {
      var matchesFilter =
        currentNewsFilter === 'all' || item.getAttribute('data-news-type') === currentNewsFilter;
      setClass(item, 'is-filtered-out', !matchesFilter);
    });
    if (newsScroll) {
      newsScroll.scrollTop = 0;
    }
  }

  newsTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      currentNewsFilter = tab.getAttribute('data-news-filter') || 'all';
      newsTabs.forEach(function (t) {
        setClass(t, 'active', t === tab);
      });
      renderNews();
    });
  });

  renderNews();

  /* 4. Figure Lightbox */
  var lightbox = document.getElementById('figureLightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');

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

  toArray(document.querySelectorAll('[data-lightbox]')).forEach(function (el) {
    el.addEventListener('click', function () {
      openLightbox(el.getAttribute('data-lightbox'), el.getAttribute('data-caption'));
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
  try {
    var navLinks = toArray(document.querySelectorAll('.nav-links a'));
    var observedSections = navLinks
      .map(function (link) {
        var id = link.getAttribute('href');
        return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if ('IntersectionObserver' in window && observedSections.length > 0) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var id = '#' + entry.target.id;
              navLinks.forEach(function (link) {
                setClass(link, 'active', link.getAttribute('href') === id);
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
  } catch (err) {
    // Gracefully skip scroll spy on unsupported WebViews
  }
})();

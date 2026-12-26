/* ══════════════════════════════════════════════════════════════════
   ICAIH 2026 RESEARCH BOOK — realistic, centered, spine-anchored
   3D page-turn flipbook, shown inline on the page (left column).
   Pages lift off the center spine and sweep toward the left (forward)
   or right (backward), just like a real book, auto-advances every
   5 seconds. A "View Fullscreen" button expands
   the same book using the Fullscreen API.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  const wrap = document.getElementById('flipInlineWrap');
  if (!wrap) return;

  const fullscreenBtn = document.getElementById('flipFullscreenBtn');
  const rotateHint = document.getElementById('flipRotateHint');

  const staticLeft = document.getElementById('flipStaticLeft');
  const staticRight = document.getElementById('flipStaticRight');
  const flying = document.getElementById('flipFlying');
  const faceFront = document.getElementById('flipFaceFront');
  const faceBack = document.getElementById('flipFaceBack');

  const prevBtn = document.getElementById('flipPrevBtn');
  const nextBtn = document.getElementById('flipNextBtn');
  const autoToggleBtn = document.getElementById('flipAutoToggle');
  const progressEl = document.getElementById('flipProgressText');

  /* ── Build the book pages from the real ICAIH 2026 conference gallery ── */
  const galleryImages = (typeof ICAIH_CONFERENCE_GALLERY !== 'undefined' && ICAIH_CONFERENCE_GALLERY.length)
    ? ICAIH_CONFERENCE_GALLERY
    : [];

  const pages = [
    { title: 'ICAIH 2026', body: 'International Conference on Artificial Intelligence in Healthcare — Research Proceedings. 18 July 2026, Anna Centenary Library, Chennai.' },
    { title: 'Foreword', body: 'A curated record of ICAIH 2026 — sessions, speakers, competitions and highlights, presented ahead of ICAIH 2027 at Vellore Institute of Technology (VIT), Chennai Campus on 29 & 30 January 2027.' }
  ];
  galleryImages.slice(0, 20).forEach(img => {
    pages.push({ title: 'ICAIH 2026 Highlights', body: img.caption || img.alt || 'Moment from ICAIH 2026.', img: img.src });
  });
  pages.push({ title: 'Looking Ahead — ICAIH 2027', body: 'Research paper submission for ICAIH 2027: Individual ₹2000 | Team (3–4 members) ₹2500, closing 2 January 2027. Top research papers receive cash awards of ₹3,00,000 / ₹2,00,000 / ₹1,00,000 plus a compulsory certificate for every participant.' });
  pages.push({ title: 'Acknowledgements', body: 'With thanks to all authors, reviewers, chief guests, speakers and delegates of ICAIH 2026. — Myth Reality Technologies Pvt. Ltd.' });
  if (pages.length % 2 !== 0) pages.push({ title: 'ICAIH 2027', body: 'See you at Vellore Institute of Technology (VIT), Chennai Campus — 29 & 30 January 2027.' });

  const FLIP_MS = 950;
  const AUTO_MS = 5000;

  let leftIndex = 0;      // index of the page currently shown on the LEFT
  let isFlipping = false;
  let autoTimer = null;
  let autoRunning = true;

  function fillFace(el, page) {
    el.innerHTML = '';
    if (!page) return;
    const h = document.createElement('h3');
    h.textContent = page.title;
    el.appendChild(h);
    if (page.img) {
      const wrap = document.createElement('div');
      wrap.className = 'flip-face-img';
      const imgEl = document.createElement('img');
      imgEl.src = page.img;
      imgEl.alt = page.body;
      imgEl.loading = 'lazy';
      wrap.appendChild(imgEl);
      el.appendChild(wrap);
    }
    const p = document.createElement('p');
    p.textContent = page.body;
    el.appendChild(p);
  }

  function addPageNum(el, index) {
    const num = document.createElement('span');
    num.className = 'flip-pagenum';
    num.textContent = `Page ${index + 1} of ${pages.length}`;
    el.appendChild(num);
  }

  function updateProgress() {
    if (!progressEl) return;
    const right = Math.min(leftIndex + 2, pages.length);
    progressEl.textContent = `Pages ${leftIndex + 1}–${right} of ${pages.length}`;
    if (prevBtn) prevBtn.disabled = isFlipping || leftIndex <= 0;
    if (nextBtn) nextBtn.disabled = isFlipping || leftIndex + 2 >= pages.length;
  }

  /* Renders the two static (non-animating) pages and idles the flying
     leaf, hidden, ready over the right page. */
  function renderIdle() {
    fillFace(staticLeft, pages[leftIndex]);
    addPageNum(staticLeft, leftIndex);
    fillFace(staticRight, pages[leftIndex + 2]);
    if (pages[leftIndex + 2]) addPageNum(staticRight, leftIndex + 2);

    flying.style.transition = 'none';
    flying.classList.remove('flip-pos-left', 'flip-turning');
    flying.classList.add('flip-pos-right');
    flying.style.transform = 'rotateY(0deg)';
    fillFace(faceFront, pages[leftIndex + 1]);
    if (pages[leftIndex + 1]) addPageNum(faceFront, leftIndex + 1);
    fillFace(faceBack, pages[leftIndex]);
    // restore transition on next frame
    requestAnimationFrame(() => { flying.style.transition = ''; });
    updateProgress();
  }

  /* Forward: right leaf lifts from the spine and sweeps LEFT. */
  function flipNext() {
    if (isFlipping || leftIndex + 2 >= pages.length) return;
    isFlipping = true;
    updateProgress();

    flying.classList.remove('flip-pos-left');
    flying.classList.add('flip-pos-right', 'flip-turning');
    fillFace(faceBack, pages[leftIndex + 1]);
    requestAnimationFrame(() => { flying.style.transform = 'rotateY(-180deg)'; });

    setTimeout(() => {
      leftIndex += 1;
      renderIdle();
      isFlipping = false;
      updateProgress();
    }, FLIP_MS);
  }

  /* Backward: left leaf lifts from the spine and sweeps RIGHT. */
  function flipPrev() {
    if (isFlipping || leftIndex <= 0) return;
    isFlipping = true;
    updateProgress();

    flying.style.transition = 'none';
    flying.classList.remove('flip-pos-right');
    flying.classList.add('flip-pos-left');
    flying.style.transform = 'rotateY(0deg)';
    fillFace(faceFront, pages[leftIndex]);
    fillFace(faceBack, pages[leftIndex - 1]);
    fillFace(staticLeft, pages[leftIndex - 2]);
    if (pages[leftIndex - 2]) addPageNum(staticLeft, leftIndex - 2); else staticLeft.innerHTML = '';
    fillFace(staticRight, pages[leftIndex + 1]);
    if (pages[leftIndex + 1]) addPageNum(staticRight, leftIndex + 1);

    requestAnimationFrame(() => {
      flying.style.transition = '';
      requestAnimationFrame(() => {
        flying.classList.add('flip-turning');
        flying.style.transform = 'rotateY(180deg)';
      });
    });

    setTimeout(() => {
      leftIndex -= 1;
      renderIdle();
      isFlipping = false;
      updateProgress();
    }, FLIP_MS);
  }

  /* ── Auto-flip every 5 seconds, looping back to the start with a real
     turning animation instead of an abrupt jump ── */
  function flipToStart() {
    if (isFlipping) return;
    isFlipping = true;

    flying.classList.remove('flip-pos-left');
    flying.classList.add('flip-pos-right', 'flip-turning');
    fillFace(faceFront, pages[leftIndex + 1]);
    fillFace(faceBack, pages[0]);
    requestAnimationFrame(() => { flying.style.transform = 'rotateY(-180deg)'; });

    setTimeout(() => {
      leftIndex = 0;
      renderIdle();
      isFlipping = false;
      updateProgress();
    }, FLIP_MS);
  }

  function stopAutoFlip() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }
  function startAutoFlip() {
    stopAutoFlip();
    autoTimer = setInterval(() => {
      if (isFlipping) return;
      if (leftIndex + 2 >= pages.length) {
        flipToStart();
      } else {
        flipNext();
      }
    }, AUTO_MS);
  }
  function setAutoRunning(running) {
    autoRunning = running;
    if (autoToggleBtn) {
      autoToggleBtn.textContent = running ? '⏸ Pause Auto-Flip' : '▶ Resume Auto-Flip';
      autoToggleBtn.setAttribute('aria-pressed', String(running));
    }
    if (running) startAutoFlip(); else stopAutoFlip();
  }

  function checkOrientation() {
    if (!rotateHint) return;
    const inFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const isNarrow = window.matchMedia('(max-width: 760px)').matches;
    const isPortrait = window.matchMedia('(orientation: portrait)').matches;
    rotateHint.style.display = (inFullscreen && isNarrow && isPortrait) ? 'flex' : 'none';
  }

  function setFullscreenBtnLabel(isFullscreen) {
    if (!fullscreenBtn) return;
    fullscreenBtn.innerHTML = isFullscreen
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22" aria-hidden="true"><path d="M9 3H5a2 2 0 0 0-2 2v4M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4M15 21h4a2 2 0 0 0 2-2v-4"/></svg>Exit Fullscreen'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22" aria-hidden="true"><path d="M2 6c3-2 6-2 9 0v13c-3-2-6-2-9 0V6z"/><path d="M22 6c-3-2-6-2-9 0v13c3-2 6-2 9 0V6z"/></svg>View Fullscreen';
  }

  function toggleFullscreen() {
    const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (!isFullscreen) {
      const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if (req) req.call(wrap).catch(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document).catch(() => {});
    }
  }

  fullscreenBtn?.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    setFullscreenBtnLabel(!!document.fullscreenElement);
    checkOrientation();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    setFullscreenBtnLabel(!!document.webkitFullscreenElement);
    checkOrientation();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { setAutoRunning(false); flipNext(); }
    if (event.key === 'ArrowLeft') { setAutoRunning(false); flipPrev(); }
  });

  nextBtn?.addEventListener('click', () => { setAutoRunning(false); flipNext(); });
  prevBtn?.addEventListener('click', () => { setAutoRunning(false); flipPrev(); });
  autoToggleBtn?.addEventListener('click', () => setAutoRunning(!autoRunning));

  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', checkOrientation);

  /* The book is visible on page load — render the first spread and start
     auto-flipping straight away, no click required. */
  leftIndex = 0;
  renderIdle();
  setAutoRunning(true);
})();

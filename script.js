(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const previousButton = document.getElementById('prevButton');
  const nextButton = document.getElementById('nextButton');
  const progressBar = document.getElementById('progressBar');
  const progressLabel = document.getElementById('progressLabel');
  const overviewToggle = document.getElementById('overviewToggle');
  const overviewPanel = document.getElementById('overviewPanel');
  const stage = document.getElementById('stage');
  const overviewTitles = [
    'JavaScript at 20', 'Scheme in the browser', 'Built in ten days',
    'The early web', 'Dynamic by design', 'JavaScript grows up',
    'Compile to the web', 'A new chapter: WebAssembly',
    'Async, made readable', 'Always bet on the web'
  ];
  let current = 0;
  let touchStartX = null;

  function setSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
      slide.setAttribute('aria-label', `Slide ${i + 1} of ${slides.length}`);
    });
    const number = String(current + 1).padStart(2, '0');
    progressLabel.textContent = `${number} / ${String(slides.length).padStart(2, '0')}`;
    progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
    previousButton.disabled = current === 0;
    nextButton.disabled = current === slides.length - 1;
    document.title = `${overviewTitles[current]} — JavaScript at 20`;
    history.replaceState(null, '', `#slide-${current + 1}`);
    Array.from(overviewPanel.children).forEach((card, i) => {
      card.classList.toggle('current', i === current);
      card.setAttribute('aria-current', i === current ? 'step' : 'false');
    });
  }

  function toggleOverview(force) {
    const open = typeof force === 'boolean' ? force : overviewPanel.hidden;
    overviewPanel.hidden = !open;
    overviewToggle.setAttribute('aria-pressed', String(open));
    if (open) {
      const activeCard = overviewPanel.children[current];
      if (activeCard) activeCard.focus();
    } else {
      overviewToggle.focus();
    }
  }

  slides.forEach((slide, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'overview-card';
    card.innerHTML = `<small>${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}</small><strong>${overviewTitles[index]}</strong>`;
    card.addEventListener('click', () => {
      setSlide(index);
      toggleOverview(false);
    });
    overviewPanel.appendChild(card);
  });

  previousButton.addEventListener('click', () => setSlide(current - 1));
  nextButton.addEventListener('click', () => setSlide(current + 1));
  overviewToggle.addEventListener('click', () => toggleOverview());
  overviewPanel.addEventListener('click', event => {
    if (event.target === overviewPanel) toggleOverview(false);
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape' && !overviewPanel.hidden) {
      toggleOverview(false);
      return;
    }
    if (!overviewPanel.hidden) {
      if (event.key === 'ArrowRight') overviewPanel.children[Math.min(current + 1, slides.length - 1)].focus();
      if (event.key === 'ArrowLeft') overviewPanel.children[Math.max(current - 1, 0)].focus();
      return;
    }
    if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(event.target.tagName)) return;
    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) {
      event.preventDefault();
      setSlide(current + 1);
    } else if (['ArrowLeft', 'PageUp'].includes(event.key)) {
      event.preventDefault();
      setSlide(current - 1);
    } else if (event.key === 'Home') setSlide(0);
    else if (event.key === 'End') setSlide(slides.length - 1);
  });

  overviewPanel.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      const index = Array.from(overviewPanel.children).indexOf(document.activeElement);
      if (index >= 0) {
        event.preventDefault();
        setSlide(index);
        toggleOverview(false);
      }
    }
  });

  stage.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (touchStartX === null || !overviewPanel.hidden) return;
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 55) setSlide(current + (distance < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });

  const hashMatch = location.hash.match(/^#slide-(\d+)$/);
  setSlide(hashMatch ? Number(hashMatch[1]) - 1 : 0);
})();

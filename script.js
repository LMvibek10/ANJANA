(() => {
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const card = document.querySelector('.card');
  const celebration = document.getElementById('celebration');
  const nextBtn = document.getElementById('nextBtn');
  const storyLineA = document.getElementById('storyLineA');
  const storyLineB = document.getElementById('storyLineB');
  const heartsLayer = document.getElementById('heartsLayer');

  if (!yesBtn || !noBtn || !card || !celebration || !nextBtn || !storyLineA || !storyLineB || !heartsLayer) return;

  // Prevent double-tap zoom quirks in some browsers.
  // (Viewport meta already blocks user scaling; this is an extra safety net.)
  document.addEventListener(
    'gesturestart',
    (e) => {
      e.preventDefault();
    },
    { passive: false }
  );

  const rand = (min, max) => Math.random() * (max - min) + min;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const storyLines = [
    'Anjana… 🌸',
    'You are the most beautiful person in my world 💖',
    'Not just because of how you look,',
    'but because of who you are ✨',
    'Every time I see your face,',
    'my heart feels lighter and happier 😊💓',
    'I know life has been busy lately,',
    'and I truly admire how strong and hardworking you are 💪🌷',
    'Even a small message from you',
    'means more to me, than you know 💌',
    'It simply tells me you’re okay',
    'and that makes my day better ☀️',
    'I love you, deeply and honestly ❤️',
    'And when I think about the future,',
    'I see us smiling,',
    'supporting each other,',
    'and building a peaceful, happy life together 🌈🏡',
    'No matter how busy life gets,',
    'you’ll always have a special place in my heart 💗',
    'I promise to always be there for you,',
    'Always yours,',
    '❤️',
  ];

  let storyIndex = 0;
  let typingTimer = 0;
  let isTyping = false;
  let activeStoryEl = storyLineA;
  let inactiveStoryEl = storyLineB;
  let typingTargetEl = storyLineA;

  function getViewportRect() {
    const w = window.visualViewport?.width ?? window.innerWidth;
    const h = window.visualViewport?.height ?? window.innerHeight;
    return { w, h };
  }

  function moveNoButtonAway(triggerEvent) {
    triggerEvent?.preventDefault?.();

    // Make the No button move within the card bounds first, falling back to viewport.
    // On tiny screens, staying inside the card reduces accidental overflow.
    const cardRect = card.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();

    const withinCard = {
      left: 12,
      top: Math.max(12, (btnRect.top - cardRect.top) - 30),
      right: Math.max(12, cardRect.width - btnRect.width - 12),
      bottom: Math.max(12, cardRect.height - btnRect.height - 12),
    };

    let x;
    let y;

    // Prefer moving inside card when feasible.
    if (cardRect.width - btnRect.width > 60 && cardRect.height - btnRect.height > 60) {
      x = rand(withinCard.left, withinCard.right);
      y = rand(0, withinCard.bottom);

      noBtn.style.position = 'relative';
      noBtn.style.left = `${x}px`;
      noBtn.style.top = `${y}px`;
    } else {
      // Fallback: move absolute within viewport (kept inside safe bounds)
      const { w, h } = getViewportRect();
      const margin = 12;

      const maxX = Math.max(margin, w - btnRect.width - margin);
      const maxY = Math.max(margin, h - btnRect.height - margin);

      x = rand(margin, maxX);
      y = rand(margin, maxY);

      noBtn.style.position = 'fixed';
      noBtn.style.left = `${clamp(x, margin, maxX)}px`;
      noBtn.style.top = `${clamp(y, margin, maxY)}px`;
    }

    noBtn.style.transition = 'left 180ms ease, top 180ms ease, transform 180ms ease';
    noBtn.style.transform = `rotate(${rand(-6, 6)}deg)`;
  }

  function stopTyping() {
    if (typingTimer) {
      window.clearInterval(typingTimer);
      typingTimer = 0;
    }
    isTyping = false;
    storyLineA.classList.remove('is-typing');
    storyLineB.classList.remove('is-typing');
  }

  function updateNextLabel() {
    if (storyIndex >= storyLines.length - 1) {
      nextBtn.textContent = 'Again 💘';
    } else {
      nextBtn.textContent = 'Next ➜';
    }
  }

  function typewriter(targetEl, text) {
    stopTyping();
    isTyping = true;
    typingTargetEl = targetEl;

    targetEl.textContent = '';
    targetEl.classList.add('is-active');
    targetEl.classList.add('is-typing');

    const chars = Array.from(text);
    let i = 0;
    const speed = 18; // ms per character

    typingTimer = window.setInterval(() => {
      if (!isTyping) return;

      if (i >= chars.length) {
        stopTyping();
        return;
      }

      targetEl.textContent += chars[i];
      i++;
    }, speed);
  }

  function showStoryLine(index) {
    stopTyping();
    const nextText = storyLines[index] ?? '';

    // Prepare incoming element
    inactiveStoryEl.classList.remove('is-exit', 'is-enter', 'is-typing');
    inactiveStoryEl.textContent = '';
    inactiveStoryEl.classList.add('is-active', 'is-enter');

    // Animate outgoing element
    activeStoryEl.classList.remove('is-enter');
    activeStoryEl.classList.add('is-exit');

    const outgoingEl = activeStoryEl;
    outgoingEl.addEventListener(
      'animationend',
      () => {
        outgoingEl.classList.remove('is-exit', 'is-active', 'is-typing');
        outgoingEl.textContent = '';
      },
      { once: true }
    );

    // Start typing shortly after the new line starts entering
    window.setTimeout(() => {
      typewriter(inactiveStoryEl, nextText);
      updateNextLabel();
      // Swap active/inactive refs
      const tmp = activeStoryEl;
      activeStoryEl = inactiveStoryEl;
      inactiveStoryEl = tmp;
    }, 80);
  }

  function createHeart({ x, y, size = 18, color = '#ff3b7d', duration = 2600, dx = 0, dy = 1.2 } = {}) {
    const heart = document.createElement('div');
    heart.className = 'heart';

    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.setProperty('--c', color);
    heart.style.setProperty('--dur', `${duration}ms`);
    heart.style.setProperty('--s', `${size / 18}`);
    heart.style.setProperty('--dx', `${dx}px`);
    heart.style.setProperty('--dy', `${dy * 100}vh`);

    heartsLayer.appendChild(heart);

    const cleanup = () => heart.remove();
    heart.addEventListener('animationend', cleanup, { once: true });

    // Safety cleanup in case animationend doesn't fire
    window.setTimeout(cleanup, duration + 200);
  }

  let celebrationTimer = 0;
  function startCelebration() {
    celebration.classList.add('is-on');
    celebration.setAttribute('aria-hidden', 'false');

    // Fade out the card slightly behind
    card.style.opacity = '0.15';
    card.style.transform = 'scale(0.98)';

    // Heart burst + gentle continuous stream
    burstHearts();

    window.clearInterval(celebrationTimer);
    celebrationTimer = window.setInterval(() => {
      streamHearts(6);
    }, 380);

    storyIndex = 0;
    showStoryLine(storyIndex);
  }

  function stopCelebration() {
    window.clearInterval(celebrationTimer);
    celebrationTimer = 0;

    celebration.classList.remove('is-on');
    celebration.setAttribute('aria-hidden', 'true');

    card.style.opacity = '1';
    card.style.transform = 'none';

    // Clear lingering hearts
    heartsLayer.replaceChildren();

    stopTyping();
    storyIndex = 0;
    storyLineA.classList.remove('is-active', 'is-enter', 'is-exit');
    storyLineB.classList.remove('is-active', 'is-enter', 'is-exit');
    storyLineA.textContent = '';
    storyLineB.textContent = '';
    activeStoryEl = storyLineA;
    inactiveStoryEl = storyLineB;
    nextBtn.textContent = 'Next ➜';

    // Reset No button back in stack
    noBtn.style.position = '';
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.transform = '';
    noBtn.style.transition = '';
  }

  function burstHearts() {
    const { w, h } = getViewportRect();
    const colors = ['#ff3b7d', '#ff74a6', '#ff5fa0', '#ff98bf', '#ff2f6a'];

    for (let i = 0; i < 28; i++) {
      const x = rand(10, w - 20);
      const y = rand(h * 0.55, h - 30);
      const size = rand(14, 26);
      const duration = rand(2200, 3600);
      const dx = rand(-60, 60);
      const dy = rand(0.95, 1.35);
      const color = colors[Math.floor(rand(0, colors.length))];

      createHeart({ x, y, size, color, duration, dx, dy });
    }
  }

  function streamHearts(count = 6) {
    const { w, h } = getViewportRect();
    const colors = ['#ff3b7d', '#ff74a6', '#ff98bf', '#ff2f6a'];

    for (let i = 0; i < count; i++) {
      const x = rand(12, w - 24);
      const y = rand(h - 60, h - 10);
      const size = rand(12, 22);
      const duration = rand(2400, 4200);
      const dx = rand(-40, 40);
      const dy = rand(1.05, 1.35);
      const color = colors[Math.floor(rand(0, colors.length))];

      createHeart({ x, y, size, color, duration, dx, dy });
    }
  }

  // Mobile-first: use pointer events (covers touch + mouse), plus click fallback.
  const moveEvents = ['pointerdown', 'touchstart', 'click'];
  moveEvents.forEach((eventName) => {
    noBtn.addEventListener(eventName, moveNoButtonAway, { passive: false });
  });

  yesBtn.addEventListener(
    'click',
    (e) => {
      e.preventDefault();
      startCelebration();
    },
    { passive: false }
  );

  nextBtn.addEventListener(
    'click',
    (e) => {
      e.preventDefault();

      if (isTyping) {
        // If user taps while typing, finish instantly.
        stopTyping();
        const fullText = storyLines[storyIndex] ?? '';
        typingTargetEl.textContent = fullText;
        typingTargetEl.classList.add('is-active');
        updateNextLabel();
        return;
      }

      if (storyIndex >= storyLines.length - 1) {
        storyIndex = 0;
      } else {
        storyIndex += 1;
      }

      showStoryLine(storyIndex);
    },
    { passive: false }
  );

  // If the viewport changes (rotation / address bar), keep runaway No button inside.
  window.addEventListener('resize', () => {
    if (noBtn.style.position === 'fixed') {
      const { w, h } = getViewportRect();
      const btnRect = noBtn.getBoundingClientRect();
      const margin = 12;

      const maxX = Math.max(margin, w - btnRect.width - margin);
      const maxY = Math.max(margin, h - btnRect.height - margin);

      const currentLeft = parseFloat(noBtn.style.left || '0');
      const currentTop = parseFloat(noBtn.style.top || '0');

      noBtn.style.left = `${clamp(currentLeft, margin, maxX)}px`;
      noBtn.style.top = `${clamp(currentTop, margin, maxY)}px`;
    }
  });
})();

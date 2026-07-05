/* ==========================================================================
   Aethelgard — behavior
   1. Reduced-motion check
   2. Custom cursor (pointer:fine only)
   3. Fireflies
   4. Falling petals
   5. Staged text reveal (line 1 immediate, line 2 after 3s)
   6. Scroll parallax + scroll hint
   7. Magnetic contact buttons
   8. Audio manager (autoplay-safe, stops on exit)
   ========================================================================== */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------ */
  /* 2. CUSTOM CURSOR                                                    */
  /* ------------------------------------------------------------------ */
  const cursor = document.getElementById('cursor');
  if (hasFinePointer && !reduceMotion) {
    let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;
    document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });
    (function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      cursor.style.transform = `translate3d(${cursorX - 7}px, ${cursorY - 7}px, 0)`;
      requestAnimationFrame(animateCursor);
    })();
  } else {
    cursor.style.display = 'none';
  }

  /* ------------------------------------------------------------------ */
  /* 3. FIREFLIES                                                        */
  /* ------------------------------------------------------------------ */
  const firefliesLayer = document.getElementById('fireflies-layer');
  function createFirefly() {
    const firefly = document.createElement('div');
    firefly.className = 'firefly';
    firefliesLayer.appendChild(firefly);

    const resetFirefly = () => {
      firefly.style.left = Math.random() * window.innerWidth + 'px';
      firefly.style.top = Math.random() * window.innerHeight + 'px';
      const duration = 10000 + Math.random() * 20000;
      const anim = firefly.animate([
        { opacity: 0, transform: 'translate(0, 0) scale(0)' },
        { opacity: 0.8, transform: `translate(${Math.random() * 100 - 50}px, ${Math.random() * -100}px) scale(1)`, offset: 0.5 },
        { opacity: 0, transform: `translate(${Math.random() * 200 - 100}px, ${Math.random() * -200}px) scale(0)` },
      ], { duration, easing: 'ease-in-out' });
      anim.onfinish = resetFirefly;
    };
    resetFirefly();
  }
  if (!reduceMotion) {
    for (let i = 0; i < 30; i++) createFirefly();
  }

  /* ------------------------------------------------------------------ */
  /* 4. FALLING PETALS                                                   */
  /* ------------------------------------------------------------------ */
  const petalContainer = document.getElementById('petal-container');
  const basePetalInterval = 600;
  let currentIntervalId = null;

  function createPetal() {
    const petal = document.createElement('div');
    petal.className = 'floating-petal';
    const size = Math.random() * 20 + 10;
    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    const colors = ['rgba(255,128,171,0.6)', 'rgba(209,2,53,0.4)', 'rgba(255,179,179,0.5)'];
    petal.style.background = colors[Math.floor(Math.random() * colors.length)];
    petal.style.borderRadius = '100% 0% 100% 0%';
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.top = '-50px';
    petal.style.filter = 'blur(1px)';
    petalContainer.appendChild(petal);

    const duration = Math.random() * 6000 + 6000;
    const drift = Math.random() * 400 - 200;
    const anim = petal.animate([
      { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { transform: `translateY(110vh) translateX(${drift}px) rotate(${Math.random() * 1000}deg)`, opacity: 0 },
    ], { duration, easing: 'linear' });
    anim.onfinish = () => petal.remove();
  }

  function startPetals(interval) {
    if (currentIntervalId) clearInterval(currentIntervalId);
    currentIntervalId = setInterval(createPetal, interval);
  }
  if (!reduceMotion) startPetals(basePetalInterval);

  /* ------------------------------------------------------------------ */
  /* 5. STAGED TEXT REVEAL — line 1 immediate, line 2 three seconds later */
  /* ------------------------------------------------------------------ */
  function wrapTextAndAnimate(elementId, baseDelaySeconds = 0) {
    const element = document.getElementById(elementId);
    const text = element.innerText;
    element.innerHTML = '';
    text.split('').forEach((char, i) => {
      const span = document.createElement('span');
      span.innerText = char === ' ' ? '\u00A0' : char;
      if (!reduceMotion) {
        span.style.animationDelay = `${baseDelaySeconds + i * 0.02}s`;
      } else {
        span.style.opacity = '1';
        span.style.filter = 'none';
        span.style.transform = 'none';
      }
      element.appendChild(span);
    });
  }
  wrapTextAndAnimate('hero-title-1', 0);   // shows immediately
  wrapTextAndAnimate('hero-title-2', 3);   // shows 3 seconds later, same screen

  /* ------------------------------------------------------------------ */
  /* 6. SCROLL PARALLAX + SCROLL HINT                                    */
  /* ------------------------------------------------------------------ */
  const heroImg = document.getElementById('hero-img-wrapper');
  const fog = document.getElementById('fog-layer');

  if (!reduceMotion) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      if (scrollY < vh) {
        const progress = scrollY / vh;
        heroImg.style.transform = `scale(${1 + progress * 0.15}) translateY(${scrollY * 0.2}px)`;
        heroImg.style.filter = `drop-shadow(0 0 ${30 + progress * 100}px rgba(255, 128, 171, ${0.2 + progress * 0.3}))`;
        startPetals(Math.max(100, basePetalInterval - progress * 500));
      }
      fog.style.transform = `scale(2) translate(${scrollY * 0.05}px, ${scrollY * 0.02}px)`;
    }, { passive: true });
  }

  document.getElementById('scrollHint').addEventListener('click', () => {
    document.getElementById('contact').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------ */
  /* 7. MAGNETIC CONTACT BUTTONS                                         */
  /* ------------------------------------------------------------------ */
  if (hasFinePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        cursor.style.transform += ' scale(4)';
        cursor.style.background = 'rgba(255, 128, 171, 0.2)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
        cursor.style.background = 'rgba(255, 128, 171, 0.6)';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 8. AUDIO MANAGER                                                    */
  /* Placeholder track only — replace audio/theme-audio.mp3 with your    */
  /* own licensed file. Autoplay-with-sound is blocked by browsers until */
  /* a user gesture, so the first click/tap/keypress anywhere unlocks it */
  /* automatically, in addition to the explicit toggle button.           */
  /* ------------------------------------------------------------------ */
  const audioMain = document.getElementById('audioMain');
  const soundToggle = document.getElementById('soundToggle');
  let soundEnabled = false;

  function setSoundUI(on) {
    soundToggle.setAttribute('aria-pressed', String(on));
    soundToggle.querySelector('.sound-toggle-label').textContent = on ? 'sound on' : 'tap for sound';
  }

  function playAudio() {
    audioMain.play().catch(() => { /* file not provided yet — ignore silently */ });
  }
  function stopAudio() {
    audioMain.pause();
    audioMain.currentTime = 0;
  }

  soundToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    setSoundUI(soundEnabled);
    soundEnabled ? playAudio() : stopAudio();
  });

  function unlockAudioOnce() {
    if (soundEnabled) return;
    soundEnabled = true;
    setSoundUI(true);
    playAudio();
    window.removeEventListener('pointerdown', unlockAudioOnce);
    window.removeEventListener('keydown', unlockAudioOnce);
  }
  window.addEventListener('pointerdown', unlockAudioOnce, { once: true });
  window.addEventListener('keydown', unlockAudioOnce, { once: true });

  // Audio must never continue playing outside the site.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAudio();
    else if (soundEnabled) playAudio();
  });
  window.addEventListener('pagehide', stopAudio);
  window.addEventListener('beforeunload', stopAudio);

})();

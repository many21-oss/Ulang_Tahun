/**
 * ==========================================================================
 * WEBSITE UCAPAN ULANG TAHUN INTERAKTIF (index.js)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     HELPER: PEMUTAR AUDIO AMAN UNTUK SEMUA BROWSER (HP, TAB & LAPTOP)
     ======================================================================== */
  function safePlayAudio(audioEl, onSuccess, onError) {
    if (!audioEl || typeof audioEl.play !== 'function') return;
    try {
      const playPromise = audioEl.play();
      if (playPromise !== undefined && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (typeof onSuccess === 'function') onSuccess();
          })
          .catch((err) => {
            console.warn('Audio tertahan autoplay browser:', err);
            if (typeof onError === 'function') onError(err);
          });
      } else {
        if (typeof onSuccess === 'function') onSuccess();
      }
    } catch (err) {
      console.warn('Gagal memutar audio:', err);
      if (typeof onError === 'function') onError(err);
    }
  }


  /* ========================================================================
     1. TAHAP 1: HALAMAN LOGIN (SECRET CODE / PIN SCREEN)
     ======================================================================== */
  const CORRECT_PIN = '191208';
  let currentPin = '';

  const stageLogin = document.getElementById('stage-login');
  const stageMenu = document.getElementById('stage-menu');
  const pinDotsContainer = document.getElementById('pin-dots');
  const dots = pinDotsContainer ? pinDotsContainer.querySelectorAll('.dot') : [];
  const keypadButtons = document.querySelectorAll('.key-btn');

  function updatePinDots() {
    dots.forEach((dot, index) => {
      dot.classList.toggle('filled', index < currentPin.length);
    });
  }

  function verifyPin() {
    if (currentPin === CORRECT_PIN) {
      if (stageLogin) {
        stageLogin.classList.add('fade-out');
        setTimeout(() => {
          stageLogin.classList.add('hidden');
          if (stageMenu) stageMenu.classList.remove('hidden');
        }, 600);
      }
    } else {
      if (pinDotsContainer) {
        pinDotsContainer.classList.remove('shake', 'error');
        void pinDotsContainer.offsetWidth;
        pinDotsContainer.classList.add('shake', 'error');
      }

      setTimeout(() => {
        currentPin = '';
        if (pinDotsContainer) {
          pinDotsContainer.classList.remove('shake', 'error');
        }
        updatePinDots();
      }, 480);
    }
  }

  function handleDigitInput(digit) {
    if (currentPin.length >= 6) return;
    currentPin += digit;
    updatePinDots();

    if (currentPin.length === 6) {
      setTimeout(verifyPin, 180);
    }
  }

  function handleDeleteDigit() {
    if (currentPin.length > 0) {
      currentPin = currentPin.slice(0, -1);
      updatePinDots();
    }
  }

  keypadButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      const action = btn.dataset.action;

      if (key !== undefined) {
        handleDigitInput(key);
      } else if (action === 'delete') {
        handleDeleteDigit();
      } else if (action === 'enter') {
        verifyPin();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!stageLogin || stageLogin.classList.contains('hidden')) return;

    if (e.key >= '0' && e.key <= '9') {
      handleDigitInput(e.key);
    } else if (e.key === 'Backspace') {
      handleDeleteDigit();
    } else if (e.key === 'Enter') {
      verifyPin();
    }
  });


  /* ========================================================================
     2. PELACAKAN 4 KEJUTAN + TOGGLE LILIN UNTUK MEMBUKA KOTAK POS
     ======================================================================== */
  const progressState = {
    music: false,
    flowers: false,
    cake: false,
    candleBlown: false,
    words: false
  };

  const cardMusic = document.getElementById('card-music');
  const cardFlowers = document.getElementById('card-flowers');
  const cardCake = document.getElementById('card-cake');
  const cardWords = document.getElementById('card-words');
  const cardPostbox = document.getElementById('card-postbox');
  const floatingPostboxBtn = document.getElementById('floating-postbox-btn');

  function checkUnlockPostbox() {
    if (progressState.music && cardMusic) cardMusic.classList.add('completed');
    if (progressState.flowers && cardFlowers) cardFlowers.classList.add('completed');
    if (progressState.words && cardWords) cardWords.classList.add('completed');
    if (progressState.cake && progressState.candleBlown && cardCake) {
      cardCake.classList.add('completed');
    }

    const isAllCompleted =
      progressState.music &&
      progressState.flowers &&
      progressState.cake &&
      progressState.candleBlown &&
      progressState.words;

    if (isAllCompleted) {
      if (cardPostbox) cardPostbox.classList.remove('hidden');
      const viewPostbox = document.getElementById('view-postbox');
      if (floatingPostboxBtn && viewPostbox && viewPostbox.classList.contains('hidden')) {
        floatingPostboxBtn.classList.remove('hidden');
      }
    }
  }


  /* ========================================================================
     3. NAVIGASI TAHAP 2 (MENU UTAMA) <-> TAHAP 3 (5 HALAMAN FITUR)
     ======================================================================== */
  const menuCards = document.querySelectorAll('.menu-card');
  const backButtons = document.querySelectorAll('.btn-back');
  const views = {
    music: document.getElementById('view-music'),
    flowers: document.getElementById('view-flowers'),
    cake: document.getElementById('view-cake'),
    words: document.getElementById('view-words'),
    postbox: document.getElementById('view-postbox')
  };

  function stopAllAudio() {
    document.querySelectorAll('audio').forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    stopBirthdaySong();
    stopFlowersSong();
    stopCakeSong();
    stopWordsSong();
  }

  function openFeature(target) {
    stopAllAudio();
    stopWords3DScene();

    if (stageMenu) stageMenu.classList.add('hidden');
    Object.values(views).forEach((v) => {
      if (v) v.classList.add('hidden');
    });

    const selectedView = views[target];
    if (!selectedView) return;

    selectedView.classList.remove('hidden');
    window.scrollTo(0, 0);

    if (target === 'music') {
      progressState.music = true;
      startBirthdaySong();
    } else if (target === 'flowers') {
      progressState.flowers = true;
      initFlowersScene();
    } else if (target === 'cake') {
      progressState.cake = true;
      initCakeScene();
    } else if (target === 'words') {
      progressState.words = true;
      initWords3DScene();
    } else if (target === 'postbox') {
      if (floatingPostboxBtn) floatingPostboxBtn.classList.add('hidden');
    }

    checkUnlockPostbox();
  }

  function backToMenu() {
    stopAllAudio();
    clearPetals();
    stopWords3DScene();

    Object.values(views).forEach((v) => {
      if (v) v.classList.add('hidden');
    });

    if (stageMenu) stageMenu.classList.remove('hidden');
    window.scrollTo(0, 0);
    checkUnlockPostbox();
  }

  menuCards.forEach((card) => {
    card.addEventListener('click', () => openFeature(card.dataset.target));
  });

  backButtons.forEach((btn) => {
    btn.addEventListener('click', backToMenu);
  });

  if (floatingPostboxBtn) {
    floatingPostboxBtn.addEventListener('click', () => openFeature('postbox'));
  }


  /* ========================================================================
     4. OPSI A: PEMUTAR MUSIK MP3 & LIRIK SINKRON ALA SPOTIFY
     ======================================================================== */
  const vinylDisc = document.getElementById('vinyl-disc');
  const visualizer = document.getElementById('visualizer');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const musicProgress = document.getElementById('music-progress');
  const lyricsBox = document.getElementById('lyrics-box');
  const lyricsLines = lyricsBox ? lyricsBox.querySelectorAll('.lyrics-line') : [];

  const customAudio = document.getElementById('custom-audio') || new Audio('Firasat - Marcell Lirik Lagu.mp3');
  customAudio.loop = true;

  let isPlaying = false;
  let lastActiveLyric = -1;

  function updatePlayerUI(playing) {
    if (vinylDisc) vinylDisc.classList.toggle('playing', playing);
    if (visualizer) visualizer.classList.toggle('playing', playing);
    if (iconPlay) iconPlay.classList.toggle('hidden', playing);
    if (iconPause) iconPause.classList.toggle('hidden', !playing);
  }

  function setActiveLyric(activeIndex) {
    if (!lyricsLines.length || activeIndex === lastActiveLyric) return;
    lastActiveLyric = activeIndex;

    lyricsLines.forEach((line, idx) => {
      line.classList.remove('highlight');
      line.classList.toggle('passed', idx < activeIndex);
      line.classList.toggle('active', idx === activeIndex);
    });

    const activeEl = lyricsLines[activeIndex];
    if (lyricsBox && activeEl) {
      const targetScroll =
        activeEl.offsetTop -
        lyricsBox.offsetTop -
        lyricsBox.clientHeight / 2 +
        activeEl.clientHeight / 2;

      lyricsBox.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: 'smooth'
      });
    }
  }

  customAudio.addEventListener('timeupdate', () => {
    const currentTime = customAudio.currentTime;

    if (musicProgress && customAudio.duration) {
      const progressPercent = (currentTime / customAudio.duration) * 100;
      musicProgress.style.width = `${progressPercent}%`;
    }

    if (lyricsLines.length > 0) {
      let currentLineIndex = 0;
      lyricsLines.forEach((line, idx) => {
        const lineTime = parseFloat(line.dataset.time) || 0;
        if (currentTime >= lineTime) {
          currentLineIndex = idx;
        }
      });
      setActiveLyric(currentLineIndex);
    }
  });

  lyricsLines.forEach((line, idx) => {
    line.addEventListener('click', () => {
      const targetTime = parseFloat(line.dataset.time);
      if (!isNaN(targetTime)) {
        customAudio.currentTime = targetTime;
        setActiveLyric(idx);
        if (!isPlaying) startBirthdaySong();
      }
    });
  });

  function startBirthdaySong() {
    if (isPlaying) return;

    safePlayAudio(
      customAudio,
      () => {
        isPlaying = true;
        updatePlayerUI(true);
      },
      () => {
        isPlaying = false;
        updatePlayerUI(false);
      }
    );
  }

  function stopBirthdaySong() {
    customAudio.pause();
    customAudio.currentTime = 0;
    isPlaying = false;
    lastActiveLyric = -1;
    if (musicProgress) musicProgress.style.width = '0%';
    updatePlayerUI(false);
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', () => {
      if (isPlaying) {
        customAudio.pause();
        isPlaying = false;
        updatePlayerUI(false);
      } else {
        startBirthdaySong();
      }
    });
  }


  /* ========================================================================
     5. OPSI B: HALAMAN FLOWERS (ANIMASI BUNGA & BACKSOUND FLOWERS.MP3)
     ======================================================================== */
  const petalsContainer = document.getElementById('petals-container');
  const bouquetSvg = document.querySelector('.bouquet-svg');
  const flowersAudio = document.getElementById('flowers-audio') || document.querySelector('#view-flowers audio');
  let petalInterval = null;

  function startFlowersSong() {
    if (!flowersAudio) return;
    flowersAudio.currentTime = 0;
    safePlayAudio(flowersAudio);
  }

  function stopFlowersSong() {
    if (!flowersAudio) return;
    flowersAudio.pause();
    flowersAudio.currentTime = 0;
  }

  function spawnPetal() {
    if (!petalsContainer) return;

    const petal = document.createElement('span');
    petal.classList.add('falling-petal');
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.animationDuration = `${5 + Math.random() * 4}s`;
    petal.style.transform = `scale(${0.7 + Math.random() * 0.6})`;
    petalsContainer.appendChild(petal);

    setTimeout(() => petal.remove(), 9000);
  }

  function initFlowersScene() {
    startFlowersSong();

    if (bouquetSvg) {
      const blooms = bouquetSvg.querySelectorAll('.flower-bloom');
      blooms.forEach((b) => {
        b.style.animation = 'none';
        void b.offsetWidth;
        b.style.animation = '';
      });
    }

    clearPetals();
    for (let i = 0; i < 8; i++) {
      setTimeout(spawnPetal, i * 300);
    }
    petalInterval = setInterval(spawnPetal, 650);
  }

  function clearPetals() {
    clearInterval(petalInterval);
    if (petalsContainer) petalsContainer.innerHTML = '';
  }


  /* ========================================================================
     6. OPSI C: HALAMAN KUE ULANG TAHUN (LAGU HBD.MP3 & TOGGLE LILIN)
     ======================================================================== */
  const cakeAssembly = document.getElementById('cake-assembly');
  const candlesRow = document.querySelector('.candles-row');
  const candleToggle = document.getElementById('candle-toggle');
  const toggleLabelText = document.getElementById('toggle-label-text');
  const celebrationBanner = document.getElementById('celebration-banner');
  const confettiContainer = document.getElementById('confetti-container');
  const cakeAudio = document.getElementById('cake-audio') || document.querySelector('#view-cake audio');

  function startCakeSong() {
    if (!cakeAudio) return;
    cakeAudio.currentTime = 0;
    safePlayAudio(cakeAudio);
  }

  function stopCakeSong() {
    if (!cakeAudio) return;
    cakeAudio.pause();
    cakeAudio.currentTime = 0;
  }

  function initCakeScene() {
    startCakeSong();

    if (candleToggle) candleToggle.checked = true;
    if (candlesRow) candlesRow.classList.remove('blown-out');
    if (toggleLabelText) toggleLabelText.textContent = 'Tiup Lilin';
    if (celebrationBanner) celebrationBanner.classList.remove('visible');
    if (confettiContainer) confettiContainer.innerHTML = '';

    if (cakeAssembly) {
      cakeAssembly.classList.remove('animate-cake');
      void cakeAssembly.offsetWidth;
      cakeAssembly.classList.add('animate-cake');
    }
  }

  function launchConfetti() {
    if (!confettiContainer) return;

    const colors = ['#FF4D6D', '#FF9EBB', '#FFD166', '#06D6A0', '#A06CD5', '#4CC9F0'];
    confettiContainer.innerHTML = '';

    for (let i = 0; i < 65; i++) {
      const piece = document.createElement('span');
      piece.classList.add('confetti-piece');
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = `${2.2 + Math.random() * 2}s`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      confettiContainer.appendChild(piece);

      setTimeout(() => piece.remove(), 4500);
    }
  }

  if (candleToggle) {
    candleToggle.addEventListener('change', () => {
      if (candleToggle.checked) {
        if (candlesRow) candlesRow.classList.remove('blown-out');
        if (toggleLabelText) toggleLabelText.textContent = 'Tiup Lilin';
        if (celebrationBanner) celebrationBanner.classList.remove('visible');
        startCakeSong();
      } else {
        if (candlesRow) candlesRow.classList.add('blown-out');
        if (toggleLabelText) toggleLabelText.textContent = 'Nyalakan Lilin';
        if (celebrationBanner) celebrationBanner.classList.add('visible');
        stopCakeSong();
        launchConfetti();

        progressState.candleBlown = true;
        checkUnlockPostbox();
      }
    });
  }

  const wishTargets = document.querySelectorAll('#birthday-wish-card, .reveal-on-scroll');
  if ('IntersectionObserver' in window && wishTargets.length > 0) {
    const wishObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.2 }
    );

    wishTargets.forEach((el) => {
      if (el instanceof Element) {
        wishObserver.observe(el);
      }
    });
  }


  /* ========================================================================
     7. OPSI D: HALAMAN KATA-KATA 3D NEON (CANVAS LAYAR PENUH SEMUA PERANGKAT)
     ======================================================================== */
  const CUSTOM_3D_MESSAGES = [
    'Happy 18th birthday, Nailull! 🎉',
    'Semoga kamu selalu bahagia 💖',
    'Makasih ya udah jadi orang yang baik',
    'Semoga hari ini menyenangkan buat kamu ✨',
    'dan jangan lupa terus semangat menjalani hari-hari ke depan',
    'dan semua hal baik selalu datang ke kamu',
    'Tetap jadi orang yang ceria 🌸',
    'sehat selalu ya',
    'Panjang umur & tercapai semua impianmu',
    'For You, Nailull 💕',
    'semoga semua doa dan harapan baik selalu bersama kamu',
    'dan semoga semua hal indah selalu menghampiri diri kamu'
  ];

  const viewWordsEl = document.getElementById('view-words');
  let wordsCanvas = document.getElementById('words-3d-canvas');

  if (viewWordsEl) {
    const oldViewport = document.getElementById('words-3d-viewport');
    if (oldViewport) oldViewport.remove();

    if (!wordsCanvas) {
      wordsCanvas = document.createElement('canvas');
      wordsCanvas.id = 'words-3d-canvas';
      viewWordsEl.insertBefore(wordsCanvas, viewWordsEl.firstChild);
    }

    viewWordsEl.style.position = 'fixed';
    viewWordsEl.style.top = '0';
    viewWordsEl.style.left = '0';
    viewWordsEl.style.width = '100vw';
    viewWordsEl.style.height = '100vh';
    viewWordsEl.style.zIndex = '900';
    viewWordsEl.style.overflow = 'hidden';
    viewWordsEl.style.background =
      'radial-gradient(circle at center, #180611 0%, #070105 65%, #000000 100%)';

    wordsCanvas.style.position = 'fixed';
    wordsCanvas.style.top = '0';
    wordsCanvas.style.left = '0';
    wordsCanvas.style.width = '100vw';
    wordsCanvas.style.height = '100vh';
    wordsCanvas.style.display = 'block';
    wordsCanvas.style.zIndex = '901';
    wordsCanvas.style.touchAction = 'none';

    const backBtnWords = viewWordsEl.querySelector('.btn-back');
    if (backBtnWords) backBtnWords.style.zIndex = '999';

    const hintPill = viewWordsEl.querySelector('.drag-hint-pill');
    if (hintPill) hintPill.style.zIndex = '999';
  }

  const wordsCtx = wordsCanvas ? wordsCanvas.getContext('2d') : null;
  const wordsAudio = document.getElementById('words-audio');

  let wordsAnimFrame = null;
  let wordParticles = [];
  let targetRotX = -0.08;
  let targetRotY = -0.15;
  let currentRotX = -0.08;
  let currentRotY = -0.15;
  let isDragging3D = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let canvasLogicalW = 0;
  let canvasLogicalH = 0;

  function startWordsSong() {
    if (!wordsAudio) return;
    wordsAudio.currentTime = 0;
    safePlayAudio(wordsAudio);
  }

  function stopWordsSong() {
    if (!wordsAudio) return;
    wordsAudio.pause();
    wordsAudio.currentTime = 0;
  }

  function resizeWordsCanvas() {
    if (!wordsCanvas || !wordsCtx) return;
    const w = window.innerWidth || document.documentElement.clientWidth || 360;
    const h = window.innerHeight || document.documentElement.clientHeight || 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasLogicalW = w;
    canvasLogicalH = h;
    wordsCanvas.width = Math.round(w * dpr);
    wordsCanvas.height = Math.round(h * dpr);
    wordsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGlossyHeart(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const s = size / 30;
    ctx.scale(s, s);

    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(0, -4, -18, -12, -18, 2);
    ctx.bezierCurveTo(-18, 14, 0, 22, 0, 28);
    ctx.bezierCurveTo(0, 22, 18, 14, 18, 2);
    ctx.bezierCurveTo(18, -12, 0, -4, 0, 8);
    ctx.closePath();

    const grad = ctx.createRadialGradient(-5, 2, 2, 0, 10, 24);
    grad.addColorStop(0, '#FF758F');
    grad.addColorStop(0.55, '#FF1E38');
    grad.addColorStop(1, '#9E001C');

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  function initWords3DScene() {
    if (!wordsCanvas || !wordsCtx) return;
    stopWords3DScene();
    startWordsSong();
    resizeWordsCanvas();

    wordParticles = [];
    targetRotX = -0.08;
    targetRotY = -0.15;
    currentRotX = -0.08;
    currentRotY = -0.15;

    const w = canvasLogicalW || window.innerWidth || 360;
    const h = canvasLogicalH || window.innerHeight || 640;
    const isPortraitOrMobile = w <= 950;

    const spreadX = isPortraitOrMobile ? w * 0.72 : w * 0.65;
    const spreadY = h * 0.85;
    const spreadZ = isPortraitOrMobile ? 340 : 480;

    const totalTexts = isPortraitOrMobile ? 34 : 48;
    const totalHearts = isPortraitOrMobile ? 16 : 22;

    for (let i = 0; i < totalTexts; i++) {
      wordParticles.push({
        isHeart: false,
        text: CUSTOM_3D_MESSAGES[i % CUSTOM_3D_MESSAGES.length],
        x: (Math.random() - 0.5) * spreadX * 2,
        y: (Math.random() - 0.5) * spreadY * 2.2,
        z: (Math.random() - 0.5) * spreadZ * 2,
        baseSize: isPortraitOrMobile ? 15 : 21,
        speed: 0.7 + Math.random() * 1.1
      });
    }

    for (let i = 0; i < totalHearts; i++) {
      wordParticles.push({
        isHeart: true,
        x: (Math.random() - 0.5) * spreadX * 2,
        y: (Math.random() - 0.5) * spreadY * 2.2,
        z: (Math.random() - 0.5) * spreadZ * 2,
        baseSize: isPortraitOrMobile ? 22 : 28,
        speed: 0.8 + Math.random() * 1.2
      });
    }

    function renderWords3D() {
      const liveW = window.innerWidth || document.documentElement.clientWidth || 360;
      const liveH = window.innerHeight || document.documentElement.clientHeight || 640;

      if (liveW !== canvasLogicalW || liveH !== canvasLogicalH || wordsCanvas.width === 0) {
        resizeWordsCanvas();
      }

      const width = canvasLogicalW || 360;
      const height = canvasLogicalH || 640;
      const centerX = width / 2;
      const centerY = height / 2;
      const fov = isPortraitOrMobile ? 420 : 540;
      const cameraZ = isPortraitOrMobile ? 520 : 650;

      if (!isDragging3D) {
        targetRotY += 0.0022;
      }

      currentRotX += (targetRotX - currentRotX) * 0.1;
      currentRotY += (targetRotY - currentRotY) * 0.1;

      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);

      wordsCtx.clearRect(0, 0, width, height);

      const projectedList = [];

      for (let i = 0; i < wordParticles.length; i++) {
        const p = wordParticles[i];
        p.y += p.speed;

        if (p.y > spreadY) {
          p.y = -spreadY;
          p.x = (Math.random() - 0.5) * spreadX * 2;
        }

        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;

        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const depth = cameraZ + z2;
        if (depth <= 50) continue;

        const scale = fov / depth;
        const screenX = centerX + x1 * scale;
        const screenY = centerY + y2 * scale;

        projectedList.push({
          p,
          screenX,
          screenY,
          scale,
          depth
        });
      }

      projectedList.sort((a, b) => b.depth - a.depth);

      for (let i = 0; i < projectedList.length; i++) {
        const item = projectedList[i];
        const { p, screenX, screenY, scale } = item;
        const alpha = Math.max(0.28, Math.min(1, scale * 0.95));

        wordsCtx.globalAlpha = alpha;

        if (p.isHeart) {
          drawGlossyHeart(wordsCtx, screenX, screenY, p.baseSize * scale);
        } else {
          const fontSize = Math.max(10, Math.round(p.baseSize * scale));
          wordsCtx.font = `600 ${fontSize}px sans-serif`;
          wordsCtx.textAlign = 'center';
          wordsCtx.textBaseline = 'middle';

          wordsCtx.lineJoin = 'round';
          wordsCtx.lineWidth = Math.max(1.5, 3 * scale);
          wordsCtx.strokeStyle = 'rgba(255, 30, 122, 0.78)';
          wordsCtx.strokeText(p.text, screenX, screenY);

          wordsCtx.fillStyle = '#FFFFFF';
          wordsCtx.fillText(p.text, screenX, screenY);
        }
      }

      wordsCtx.globalAlpha = 1;
      wordsAnimFrame = requestAnimationFrame(renderWords3D);
    }

    wordsAnimFrame = requestAnimationFrame(renderWords3D);
  }

  function stopWords3DScene() {
    if (wordsAnimFrame) {
      cancelAnimationFrame(wordsAnimFrame);
      wordsAnimFrame = null;
    }
  }

  window.addEventListener('resize', () => {
    if (viewWordsEl && !viewWordsEl.classList.contains('hidden')) {
      resizeWordsCanvas();
    }
  });

  if (wordsCanvas) {
    function startDrag3D(x, y) {
      isDragging3D = true;
      lastPointerX = x;
      lastPointerY = y;
    }

    function moveDrag3D(x, y) {
      if (!isDragging3D) return;
      const dx = x - lastPointerX;
      const dy = y - lastPointerY;
      lastPointerX = x;
      lastPointerY = y;

      targetRotY += dx * 0.008;
      targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX - dy * 0.0065));
    }

    function endDrag3D() {
      isDragging3D = false;
    }

    wordsCanvas.addEventListener('mousedown', (e) => startDrag3D(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => moveDrag3D(e.clientX, e.clientY));
    window.addEventListener('mouseup', endDrag3D);

    wordsCanvas.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length > 0) {
          startDrag3D(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    wordsCanvas.addEventListener(
      'touchmove',
      (e) => {
        if (!isDragging3D || e.touches.length === 0) return;
        e.preventDefault();
        moveDrag3D(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );

    wordsCanvas.addEventListener('touchend', endDrag3D);
    wordsCanvas.addEventListener('touchcancel', endDrag3D);
  }


  /* ========================================================================
     8. OPSI E: ANIMASI PESAN MASUK KE DALAM KOTAK POS (POSTBOX)
     ======================================================================== */
  const replyForm = document.getElementById('reply-form');
  const senderNameInput = document.getElementById('sender-name');
  const replyMessageInput = document.getElementById('reply-message');
  const flyingEnvelope = document.getElementById('flying-envelope');
  const postboxStage = document.getElementById('postbox-stage');
  const postboxHearts = document.getElementById('postbox-hearts');
  const mailSentStatus = document.getElementById('mail-sent-status');
  const sentPreviewText = document.getElementById('sent-preview-text');
  const btnWaForward = document.getElementById('btn-wa-forward');

  function spawnPostboxHearts() {
    if (!postboxHearts) return;
    const icons = ['💕', '💖', '✨', '💌'];
    for (let i = 0; i < 8; i++) {
      const heart = document.createElement('span');
      heart.className = 'mini-heart';
      heart.textContent = icons[i % icons.length];
      heart.style.setProperty('--dx', `${(Math.random() - 0.5) * 90}px`);
      heart.style.animationDelay = `${i * 0.08}s`;
      postboxHearts.appendChild(heart);
      setTimeout(() => heart.remove(), 1600);
    }
  }

  if (replyForm) {
    replyForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const sender = senderNameInput ? senderNameInput.value.trim() : '';
      const message = replyMessageInput ? replyMessageInput.value.trim() : '';
      if (!message) return;

      if (flyingEnvelope) {
        flyingEnvelope.classList.remove('animate-insert');
        void flyingEnvelope.offsetWidth;
        flyingEnvelope.classList.add('animate-insert');
      }

      setTimeout(() => {
        if (postboxStage) {
          postboxStage.classList.remove('bounce-happy');
          void postboxStage.offsetWidth;
          postboxStage.classList.add('bounce-happy');
        }
        spawnPostboxHearts();
      }, 900);

      setTimeout(() => {
        if (mailSentStatus) mailSentStatus.classList.remove('hidden');
        if (sentPreviewText) {
          sentPreviewText.textContent = `"${message}" ${sender ? '— ' + sender : ''}`;
        }
        if (btnWaForward) {
          const fullMessage = `Sudah terima kasih untuk semua ini${sender ? ' — ' + sender : ''}\n\n"${message}"`;
          btnWaForward.href = `https://wa.me/6285161200950?text=${encodeURIComponent(fullMessage)}`;
        }
        if (replyMessageInput) replyMessageInput.value = '';
      }, 1300);
    });
  }
});

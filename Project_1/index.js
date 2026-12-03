/**
 * ==========================================================================
 * WEBSITE UCAPAN ULANG TAHUN INTERAKTIF (SPA + KOTAK POS BALASAN)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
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
     2. PELACAKAN 3 KEJUTAN + TOGGLE LILIN UNTUK MEMBUKA KOTAK POS
     ======================================================================== */
  const progressState = {
    music: false,
    flowers: false,
    cake: false,
    candleBlown: false
  };

  const cardMusic = document.getElementById('card-music');
  const cardFlowers = document.getElementById('card-flowers');
  const cardCake = document.getElementById('card-cake');
  const cardPostbox = document.getElementById('card-postbox');
  const floatingPostboxBtn = document.getElementById('floating-postbox-btn');

  function checkUnlockPostbox() {
    if (progressState.music && cardMusic) cardMusic.classList.add('completed');
    if (progressState.flowers && cardFlowers) cardFlowers.classList.add('completed');
    if (progressState.cake && progressState.candleBlown && cardCake) {
      cardCake.classList.add('completed');
    }

    const isAllCompleted =
      progressState.music &&
      progressState.flowers &&
      progressState.cake &&
      progressState.candleBlown;

    if (isAllCompleted) {
      if (cardPostbox) cardPostbox.classList.remove('hidden');
      const viewPostbox = document.getElementById('view-postbox');
      if (floatingPostboxBtn && viewPostbox && viewPostbox.classList.contains('hidden')) {
        floatingPostboxBtn.classList.remove('hidden');
      }
    }
  }


  /* ========================================================================
     3. NAVIGASI TAHAP 2 (MENU UTAMA) <-> TAHAP 3 (4 HALAMAN FITUR)
     ======================================================================== */
  const menuCards = document.querySelectorAll('.menu-card');
  const backButtons = document.querySelectorAll('.btn-back');
  const views = {
    music: document.getElementById('view-music'),
    flowers: document.getElementById('view-flowers'),
    cake: document.getElementById('view-cake'),
    postbox: document.getElementById('view-postbox')
  };

  // Menghentikan SEMUA audio yang sedang diputar di seluruh halaman
  function stopAllAudio() {
    document.querySelectorAll('audio').forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    stopBirthdaySong();
    stopCakeSong();
  }

  function openFeature(target) {
    stopAllAudio();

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
    } else if (target === 'postbox') {
      if (floatingPostboxBtn) floatingPostboxBtn.classList.add('hidden');
    }

    checkUnlockPostbox();
  }

  function backToMenu() {
    stopAllAudio();
    clearPetals();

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

  const customAudio = document.getElementById('custom-audio') || new Audio('Lagu.mp3');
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

    customAudio.play()
      .then(() => {
        isPlaying = true;
        updatePlayerUI(true);
      })
      .catch((err) => {
        console.warn('Gagal memutar Lagu.mp3:', err);
        isPlaying = false;
        updatePlayerUI(false);
      });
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
    flowersAudio.play().catch((err) => {
      console.warn('Gagal memutar flowers.mp3:', err);
    });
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
    cakeAudio.play().catch((err) => {
      console.warn('Gagal memutar hbd.mp3 (pastikan file hbd.mp3 ada di folder yang sama):', err);
    });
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

  // Saat toggle dipencet: lilin padam & lagu langsung mati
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
     7. OPSI D: ANIMASI PESAN MASUK KE DALAM KOTAK POS (POSTBOX)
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

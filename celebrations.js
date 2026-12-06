const wishes = {
  fir: [
    '愿你走过冷风，也能找到一盏为你留着的灯。',
    '愿你这个冬天吃得暖、睡得香，和喜欢的人见面。',
    '愿你的辛苦有回音，平凡的一天也能收获惊喜。',
  ],
  aurora: [
    '愿今晚的极光，替我把好消息捎给你。',
    '愿这个冬天，有温暖的光等着你。',
    '愿你想做的事，都慢慢遇见好时机。',
  ],
  star: [
    '愿没来得及许的愿望，在明年悄悄实现。',
    '愿你下一次抬头，刚好有流星经过。',
    '愿这一年的小快乐，攒成你明年的好运气。',
  ],
};

function validTheme(theme) {
  return Object.hasOwn(wishes, theme) ? theme : 'aurora';
}

function trimmed(value, maxLength) {
  return [...(value ?? '').trim()].slice(0, maxLength).join('');
}

/* ==================== 动态极光与轻雪氛围背景 ==================== */
let spawnBurst = () => {};

function initAmbientSky() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const stars = [];
  const snow = [];
  const bursts = [];

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!stars.length) {
      const starCount = w < 700 ? 60 : 110;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.78,
          r: 0.5 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.6,
        });
      }
      const snowCount = w < 700 ? 38 : 68;
      for (let i = 0; i < snowCount; i++) {
        snow.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.9 + Math.random() * 2.1,
          vy: 0.25 + Math.random() * 0.55,
          vx: (Math.random() - 0.5) * 0.25,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.22 + Math.random() * 0.5,
        });
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);

  spawnBurst = (x, y, color = '#aef0ff') => {
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
      const spd = 1.4 + Math.random() * 3.8;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.2,
        r: 1.2 + Math.random() * 2.2,
        life: 1,
        decay: 0.016 + Math.random() * 0.015,
        color,
      });
    }
  };

  let t = 0;
  function draw() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);

    // 极光柔雾光带
    const bands = [
      { x: w * (0.25 + 0.08 * Math.sin(t * 0.7)), y: h * 0.12, rx: w * 0.48, ry: h * 0.28, c: 'rgba(58, 198, 224, 0.13)' },
      { x: w * (0.76 + 0.07 * Math.cos(t * 0.6)), y: h * 0.16, rx: w * 0.44, ry: h * 0.26, c: 'rgba(218, 118, 206, 0.11)' },
      { x: w * (0.5 + 0.1 * Math.sin(t * 0.45 + 1.5)), y: h * 0.04, rx: w * 0.52, ry: h * 0.22, c: 'rgba(92, 232, 188, 0.09)' },
    ];
    for (const b of bands) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, Math.max(b.rx, b.ry));
      g.addColorStop(0, b.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // 闪烁微星
    for (const s of stars) {
      const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed * 2 + s.phase));
      ctx.fillStyle = `rgba(225, 242, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 柔光飘雪
    for (const f of snow) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(t * 1.4 + f.phase) * 0.22;
      if (f.y > h + 8) {
        f.y = -8;
        f.x = Math.random() * w;
      }
      if (f.x < -8) f.x = w + 8;
      if (f.x > w + 8) f.x = -8;

      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
      g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
      g.addColorStop(1, 'rgba(200, 235, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 礼盒/贺卡星尘迸发粒子
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(draw);
  }
  draw();
}

/* ==================== 拆礼物交互 ==================== */
function initGifts() {
  const result = document.querySelector('#gift-result');
  const wishText = document.querySelector('#gift-wish');
  const link = document.querySelector('#gift-card');
  const themeColors = { fir: '#c2f2d4', aurora: '#9ce6ff', star: '#f6c2e4' };
  let openedGift;

  document.querySelectorAll('[data-gift]').forEach((gift) => {
    gift.addEventListener('click', () => {
      const theme = gift.dataset.gift;
      const options = wishes[theme];
      const index = Math.floor(Math.random() * options.length);

      openedGift?.classList.remove('is-open');
      openedGift?.setAttribute('aria-expanded', 'false');
      gift.classList.add('is-open');
      gift.setAttribute('aria-expanded', 'true');
      openedGift = gift;

      const rect = gift.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.36, themeColors[theme]);

      result.dataset.theme = theme;
      wishText.textContent = options[index];
      link.href = './card.html?' + new URLSearchParams({ gift: theme, wish: index });
      result.hidden = false;
      result.style.animation = 'none';
      void result.offsetWidth;
      result.style.animation = '';
      wishText.focus({ preventScroll: true });
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    gift.setAttribute('aria-expanded', 'false');
  });
}

/* ==================== 明信片 3D 微倾与高光 ==================== */
function initPostcardTilt(postcard) {
  if (!postcard || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  postcard.addEventListener('pointermove', (e) => {
    const r = postcard.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    postcard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    postcard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    postcard.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
    postcard.style.setProperty('--ry', `${((px - 0.5) * 7).toFixed(2)}deg`);
  });
  postcard.addEventListener('pointerleave', () => {
    postcard.style.setProperty('--rx', '0deg');
    postcard.style.setProperty('--ry', '0deg');
    postcard.style.setProperty('--mx', '50%');
    postcard.style.setProperty('--my', '12%');
  });
}

/* ==================== 贺卡编辑与分享 ==================== */
function initCard() {
  const editor = document.querySelector('#card-editor');
  const layout = document.querySelector('#card-layout');
  const postcard = document.querySelector('#postcard');
  const cardTo = document.querySelector('#card-to');
  const cardMessage = document.querySelector('#card-message');

  initPostcardTilt(postcard);

  const renderCard = ({ to, message, theme }) => {
    cardTo.textContent = '送给 · ' + (to || '你');
    cardMessage.textContent = message || wishes.aurora[1];
    postcard.dataset.theme = theme;
  };

  const fragment = new URLSearchParams(location.hash.slice(1));
  const received = {
    to: trimmed(fragment.get('to'), 24),
    message: trimmed(fragment.get('message'), 140),
    theme: validTheme(fragment.get('theme')),
  };

  if (fragment.get('v') === '1' && received.to && received.message) {
    editor.hidden = true;
    layout.classList.add('is-received');
    document.querySelector('#receiver-actions').hidden = false;
    document.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
    document.title = '送给你的圣诞贺卡 · 海上圣诞';
    renderCard(received);
    return;
  }

  const form = document.querySelector('#card-form');
  const recipient = document.querySelector('#recipient');
  const message = document.querySelector('#message');
  const panel = document.querySelector('#share-panel');
  const shareInput = document.querySelector('#share-link');
  const feedback = document.querySelector('#share-feedback');
  const query = new URLSearchParams(location.search);
  const theme = validTheme(query.get('gift'));

  if (query.has('gift')) {
    const index = query.get('wish');
    message.value = /^[0-2]$/.test(index ?? '') ? wishes[theme][Number(index)] : wishes[theme][0];
  }
  form.elements.theme.value = theme;

  const readCard = () => ({
    to: trimmed(recipient.value, 24),
    message: trimmed(message.value, 140),
    theme: validTheme(form.elements.theme.value),
  });
  renderCard(readCard());

  form.addEventListener('input', (event) => {
    event.target.setCustomValidity?.('');
    panel.hidden = true;
    feedback.textContent = '';
    renderCard(readCard());
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const card = readCard();
    recipient.setCustomValidity(card.to ? '' : '请填写朋友的昵称。');
    message.setCustomValidity(card.message ? '' : '请写一句祝福。');
    if (!form.reportValidity()) return;

    const url = new URL('./card.html', location.href);
    url.hash = new URLSearchParams({ v: '1', ...card });
    shareInput.value = url.href;
    panel.hidden = false;
    feedback.textContent = '专属链接已生成，复制发给 TA 吧 ✦';

    const rect = postcard.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.25, '#c4f0ff');
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  shareInput.addEventListener('focus', () => shareInput.select());
  document.querySelector('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      feedback.textContent = '已复制到剪贴板 ✦';
    } catch {
      shareInput.focus();
      shareInput.select();
      feedback.textContent = '链接已选中，请手动复制。';
    }
  });

  const nativeShare = document.querySelector('#share-native');
  if (navigator.share) {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', async () => {
      try {
        await navigator.share({ title: '送给你的圣诞贺卡', url: shareInput.value });
      } catch (error) {
        if (error.name !== 'AbortError') feedback.textContent = '分享未完成，可以复制链接。';
      }
    });
  }
}

initAmbientSky();
if (document.body.dataset.page === 'gifts') initGifts();
if (document.body.dataset.page === 'card') initCard();

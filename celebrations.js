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

function initGifts() {
  const result = document.querySelector('#gift-result');
  const wishText = document.querySelector('#gift-wish');
  const link = document.querySelector('#gift-card');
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
      result.dataset.theme = theme;
      wishText.textContent = options[index];
      link.href = './card.html?' + new URLSearchParams({ gift: theme, wish: index });
      result.hidden = false;
      wishText.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'nearest' });
    });
    gift.setAttribute('aria-expanded', 'false');
  });
}

function initCard() {
  const editor = document.querySelector('#card-editor');
  const layout = document.querySelector('#card-layout');
  const postcard = document.querySelector('#postcard');
  const cardTo = document.querySelector('#card-to');
  const cardMessage = document.querySelector('#card-message');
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
    document.querySelector('[aria-current="page"]').removeAttribute('aria-current');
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
    feedback.textContent = '链接已生成，可以复制发给朋友。';
    panel.scrollIntoView({ block: 'nearest' });
  });

  shareInput.addEventListener('focus', () => shareInput.select());
  document.querySelector('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      feedback.textContent = '贺卡链接已复制。';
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

if (document.body.dataset.page === 'gifts') initGifts();
if (document.body.dataset.page === 'card') initCard();

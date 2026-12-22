const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      entry.target.classList.remove('is-pending');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  for (const element of document.querySelectorAll('.reveal')) {
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add('is-pending');
      revealObserver.observe(element);
    }
  }
}

const arena = document.querySelector('#arena');
const postcard = document.querySelector('#postcard');
const postcardLabel = document.querySelector('#postcard-label');
const gameHint = document.querySelector('#game-hint');
const wishForm = document.querySelector('#wish-form');
const wishText = document.querySelector('#wish-text');
const wishSuccess = document.querySelector('#wish-success');
const confetti = document.querySelector('#confetti');

let started = false;
let animationFrame = 0;
let lastFrame;
let x;
let y;
let speedX = 225;
let speedY = -180;

function bounceCard(time) {
  const seconds = lastFrame === undefined ? 0 : Math.min((time - lastFrame) / 1000, 0.04);
  lastFrame = time;

  const edge = 8;
  const maxX = Math.max(edge, arena.clientWidth - postcard.offsetWidth - edge);
  const maxY = Math.max(edge, arena.clientHeight - postcard.offsetHeight - edge);
  x += speedX * seconds;
  y += speedY * seconds;

  if (x > maxX || x < edge) {
    x = Math.max(edge, Math.min(maxX, x));
    speedX = x === edge ? Math.abs(speedX) : -Math.abs(speedX);
  }
  if (y > maxY || y < edge) {
    y = Math.max(edge, Math.min(maxY, y));
    speedY = y === edge ? Math.abs(speedY) : -Math.abs(speedY);
  }

  postcard.style.transform = `translate(${x}px, ${y}px)`;
  animationFrame = requestAnimationFrame(bounceCard);
}

postcard.addEventListener('click', () => {
  if (!started) {
    started = true;
    postcardLabel.textContent = 'Поймай меня!';
    postcard.setAttribute('aria-label', 'Поймать открытку');
    gameHint.textContent = reduceMotion.matches ? 'Нажми ещё раз, чтобы поймать открытку.' : 'Лови открытку! Нажми на неё ещё раз.';

    if (!reduceMotion.matches) {
      x = (arena.clientWidth - postcard.offsetWidth) / 2;
      y = (arena.clientHeight - postcard.offsetHeight) / 2;
      postcard.classList.add('is-moving');
      bounceCard(performance.now());
    }
    return;
  }

  cancelAnimationFrame(animationFrame);
  postcard.hidden = true;
  gameHint.textContent = 'Открытка поймана!';
  wishForm.hidden = false;
  wishText.focus();
});

reduceMotion.addEventListener('change', (event) => {
  if (!event.matches || !started || postcard.hidden) return;
  cancelAnimationFrame(animationFrame);
  postcard.classList.remove('is-moving');
  postcard.style.removeProperty('transform');
  gameHint.textContent = 'Нажми ещё раз, чтобы поймать открытку.';
});

wishText.addEventListener('input', () => wishText.setCustomValidity(''));

wishForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!wishText.value.trim()) {
    wishText.setCustomValidity('Напиши своё желание.');
    wishText.reportValidity();
    return;
  }

  wishForm.reset();
  wishForm.hidden = true;
  wishSuccess.hidden = false;
  wishSuccess.focus({ preventScroll: true });

  if (!reduceMotion.matches) {
    const colors = ['#a87ad8', '#5b3b9a', '#ef926f', '#ebba42', '#d0568e'];
    const radius = Math.min(arena.clientWidth / 2, 390);
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('i');
      const angle = i / 36 * Math.PI * 2;
      const distance = radius * (0.4 + Math.random() * 0.6);
      piece.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      piece.style.setProperty('--y', `${Math.sin(angle) * distance + 25}px`);
      piece.style.setProperty('--spin', `${Math.random() * 660 - 330}deg`);
      piece.style.setProperty('--delay', `${Math.random() * 130}ms`);
      piece.style.setProperty('--piece-color', colors[i % colors.length]);
      confetti.append(piece);
    }
    setTimeout(() => confetti.replaceChildren(), 1400);
  }
});

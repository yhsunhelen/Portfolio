const demo = document.querySelector('[data-demo]');
const buttons = [...demo.querySelectorAll('.choices button')];
function select(active) {
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
}

if (demo.dataset.demo === 'memory') {
  const stories = [...demo.querySelectorAll('article')];
  buttons.forEach((button, index) => {
    button.onclick = () => {
      select(button);
      demo.querySelector('.story > p').hidden = true;
      stories.forEach((story, i) => story.hidden = i !== index);
    };
  });
}

if (demo.dataset.demo === 'tiles') {
  const audio = demo.querySelector('audio');
  const replay = demo.querySelector('.action');
  const caption = demo.querySelector('.prompt p');
  const scripts = [...demo.querySelectorAll('template')];
  let active;
  function speak(button) {
    audio.pause();
    active = button;
    select(button);
    caption.textContent = scripts[buttons.indexOf(button)].content.textContent;
    replay.disabled = false;
    replay.textContent = 'Stop';
    audio.src = button.dataset.audio;
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && active === button) {
        replay.textContent = 'Retry';
        caption.textContent += ' (Audio unavailable.)';
      }
    });
  }
  buttons.forEach(button => button.onclick = () => speak(button));
  audio.onended = () => replay.textContent = 'Replay';
  replay.onclick = () => {
    if (audio.paused) speak(active);
    else {
      audio.pause();
      replay.textContent = 'Replay';
    }
  };
  window.addEventListener('pagehide', () => {
    audio.pause();
    replay.textContent = 'Replay';
  });
}

if (demo.dataset.demo === 'lights') {
  const image = demo.querySelector('img');
  buttons.forEach(button => button.onclick = () => {
    select(button);
    image.src = '../assets/sb/led-' + button.dataset.led + '.webp';
    image.alt = 'SafeBeat indicator, ' + button.textContent;
  });
}

if (demo.dataset.demo === 'cook') {
  const scene = demo.querySelector('.scene');
  const image = scene.querySelector('img');
  const ring = scene.querySelector('.aim');
  const cursor = scene.querySelector('.cursor');
  const action = demo.querySelector('.action');
  const status = demo.querySelector('[aria-live]');
  const steps = [
    ['Chop', 'Click the carrot to simulate a blink.', 'Blink to chop', 'hero', 53, 76],
    ['Transfer', 'Move to the pot and blink again to add the pieces.', 'Add to pot', 'hero', 66, 44],
    ['Stir', 'Move your pointer left to stir.', 'Stir left', 'g-left', 24, 55],
    ['Stir', 'Now move right to finish stirring.', 'Stir right', 'g-right', 76, 55],
    ['Simmer', 'Click the center to simulate closing your eyes.', 'Close eyes', 'g-timer', 50, 52],
    ['Ready', 'The soup is ready. You used a blink, a sweep and a pause.', 'Cook again', 'g-timer']
  ];
  let step = 0;
  function render(n) {
    step = n;
    const [name, hint, label, frame, x, y] = steps[n];
    demo.querySelector('.stage').textContent = (n + 1) + ' / 6 · ' + name;
    status.textContent = hint;
    action.textContent = label;
    const source = frame === 'hero' ? '../assets/gc/kitchen.png' : '../assets/gc/' + frame + '.webp';
    if (image.getAttribute('src') !== source) image.src = source;
    image.alt = n < 2 ? 'Kitchen with a cutting board and a pot' : 'Cooking pot · ' + name;
    scene.classList.toggle('closeup', n >= 2);
    scene.classList.toggle('chopped', n === 1);
    scene.classList.toggle('done', n === 5);
    ring.hidden = n === 5;
    ring.style.left = (x || 50) + '%';
    ring.style.top = (y || 50) + '%';
  }
  function advance() { render((step + 1) % steps.length); }
  function point(event) {
    const box = scene.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * 100;
    const y = (event.clientY - box.top) / box.height * 100;
    cursor.hidden = false;
    cursor.style.left = x + '%';
    cursor.style.top = y + '%';
    const stirring = step === 2 || step === 3;
    if (stirring) {
      if ((step === 2 && x <= 33) || (step === 3 && x >= 67)) advance();
    } else if (event.type === 'pointerdown' && step !== 5) {
      const [,hint,,,tx,ty] = steps[step];
      const distance = Math.hypot((x-tx)*box.width/100, (y-ty)*box.height/100);
      if (distance <= Math.max(26, box.width * .09)) advance();
      else status.textContent = 'Aim for the ring. ' + hint;
    }
  }
  scene.onpointermove = scene.onpointerdown = point;
  scene.onpointerleave = scene.onpointerup = () => cursor.hidden = true;
  scene.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) advance();
    }
  };
  action.onclick = advance;
  demo.querySelector('.restart').onclick = () => render(0);
  render(0);
}

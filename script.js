// Navbar toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true' || false;
  navToggle.setAttribute('aria-expanded', !expanded);
  navLinks.classList.toggle('open');
});

// Close mobile menu when link clicked
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
});

// AOS init (animation on scroll)
AOS.init({
  duration: 700,
  offset: 50,
  once: true
});
// Auto-slide testimonials
const slider = document.querySelector('.testimonial-slider');
let scrollAmount = 0;
setInterval(() => {
  scrollAmount += 320;
  if (scrollAmount >= slider.scrollWidth - slider.clientWidth) {
    scrollAmount = 0;
  }
  slider.scrollTo({ left: scrollAmount, behavior: 'smooth' });
}, 4000);

// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Two-layer slideshow crossfade with preload (robust)
(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return console.warn('No .hero element found for slideshow.');

  const slideA = document.querySelector('.bg-slideshow .slide-a');
  const slideB = document.querySelector('.bg-slideshow .slide-b');
  if (!slideA || !slideB) return console.warn('Slides not found inside .bg-slideshow.');

  const images = [
    'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=1600&q=70',
    'https://images.unsplash.com/photo-1546484959-f8a1b3b9f1b6?auto=format&fit=crop&w=1600&q=70',
    'https://images.unsplash.com/photo-1517964103305-6f03a8a0f6f6?auto=format&fit=crop&w=1600&q=70'
  ];

  // preload function that returns a Promise
  const preload = src => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(src);
    img.onerror = () => rej(new Error('Failed to load ' + src));
    img.src = src;
  });

  // preload all initially (best-effort)
  images.forEach(s => { const i = new Image(); i.src = s; });

  // state
  let top = slideA;
  let bottom = slideB;
  let idx = 0;
  const duration = 6000; // ms per image

  // init - show first image (ensure it's loaded first)
  preload(images[0]).then(() => {
    top.style.backgroundImage = `url('${images[0]}')`;
    top.classList.add('visible');
    idx = 1;
    if (images.length > 1) {
      // preload next in background (do not show yet)
      const next = images[1];
      const img = new Image();
      img.src = next;
      bottom.style.backgroundImage = `url('${next}')`;
    }
  }).catch(err => {
    console.warn('Initial image failed to load:', err);
    // fallback: still set image directly (best-effort)
    top.style.backgroundImage = `url('${images[0]}')`;
    top.classList.add('visible');
    idx = 1;
  });

  const tick = async () => {
    const nextSrc = images[idx];
    try {
      // wait for next image to load
      await preload(nextSrc);
      // set hidden slide to next image (already set in init maybe)
      bottom.style.backgroundImage = `url('${nextSrc}')`;

      // crossfade
      bottom.classList.add('visible');
      top.classList.remove('visible');

      // swap references
      [top, bottom] = [bottom, top];

      // advance index
      idx = (idx + 1) % images.length;
    } catch (err) {
      console.warn('Failed to preload image:', nextSrc, err);
      // skip this one, advance index to avoid stuck
      idx = (idx + 1) % images.length;
    }
  };

  let timer = setInterval(tick, duration);

  // pause when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(timer);
      timer = null;
    } else if (!timer) {
      timer = setInterval(tick, duration);
    }
  });
})();
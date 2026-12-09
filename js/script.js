// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');

if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Scroll reveal animations
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Carrousel d'avis : flèches + points, le défilement lui-même est natif (scroll-snap)
const track = document.getElementById('testimonialsTrack');
const tNav = document.getElementById('testimonialsNav');
const tDots = document.getElementById('testimonialsDots');

if (track && tNav && tDots) {
  const arrows = tNav.querySelectorAll('.testimonials-arrow');
  let stops = [];

  // Positions d'arrêt : le début de chaque carte, plafonné à la fin du défilement
  const computeStops = () => {
    const cards = [...track.children];
    const origin = cards[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    const raw = cards.map((c) => Math.min(c.offsetLeft - origin, max));
    stops = raw.filter((v, i) => i === 0 || v - raw[i - 1] > 4);

    tDots.innerHTML = '';
    stops.forEach((pos, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'testimonials-dot';
      dot.setAttribute('aria-label', `Aller à l'avis ${i + 1}`);
      dot.addEventListener('click', () => track.scrollTo({ left: pos }));
      tDots.appendChild(dot);
    });
    tNav.hidden = stops.length < 2;
    update();
  };

  const current = () => {
    let best = 0;
    stops.forEach((pos, i) => {
      if (Math.abs(pos - track.scrollLeft) < Math.abs(stops[best] - track.scrollLeft)) best = i;
    });
    return best;
  };

  const update = () => {
    const i = current();
    tDots.querySelectorAll('.testimonials-dot').forEach((d, k) => {
      d.classList.toggle('is-active', k === i);
      d.setAttribute('aria-current', k === i ? 'true' : 'false');
    });
    arrows[0].disabled = i === 0;
    arrows[1].disabled = i === stops.length - 1;
  };

  // Pendant l'animation, les clics suivants partent de la carte visée (pas de la
  // position intermédiaire), sinon des clics rapides s'arrêtent entre deux cartes
  let pending = null;
  let pendingTimer = 0;
  const clearPending = () => { pending = null; };

  arrows.forEach((btn) => {
    btn.addEventListener('click', () => {
      const base = pending ?? current();
      const next = Math.max(0, Math.min(stops.length - 1, base + Number(btn.dataset.dir)));
      if (next === pending) return; // déjà en route vers cette carte
      pending = next;
      track.scrollTo({ left: stops[pending] });
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(clearPending, 700); // filet si « scrollend » n'existe pas (Safari)
    });
  });
  // Filet de sécurité : si un défilement s'arrête entre deux cartes, recaler sur la plus proche
  track.addEventListener('scrollend', () => {
    clearPending();
    const target = stops[current()];
    if (Math.abs(track.scrollLeft - target) > 2) track.scrollTo({ left: target });
  });

  let raf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(computeStops, 150);
  });

  computeStops();
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Pre-select the matching "Vous souhaitez" option when arriving via the Pack Premium CTA
document.querySelectorAll('.cta-premium').forEach((btn) => {
  btn.addEventListener('click', () => {
    const radio = document.querySelector('input[name="demande"][value="Pack Premium (sur mesure, 3 mois)"]');
    if (radio) radio.checked = true;
  });
});

// Contact form: submit via fetch, show a French status message instead of leaving the page
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    formStatus.textContent = 'Envoi en cours...';
    formStatus.className = 'form-status is-pending';
    if (submitBtn) submitBtn.disabled = true;

    fetch(contactForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(contactForm),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          contactForm.reset();
          if (window.hcaptcha) window.hcaptcha.reset();
          formStatus.textContent = 'Merci ! Votre demande a bien été envoyée, je vous réponds rapidement.';
          formStatus.className = 'form-status is-success';
        } else {
          if (window.hcaptcha) window.hcaptcha.reset();
          formStatus.textContent = "Une erreur est survenue lors de l'envoi. Réessayez, ou contactez-moi directement par WhatsApp ou email.";
          formStatus.className = 'form-status is-error';
        }
      })
      .catch(() => {
        if (window.hcaptcha) window.hcaptcha.reset();
        formStatus.textContent = "Une erreur est survenue lors de l'envoi. Réessayez, ou contactez-moi directement par WhatsApp ou email.";
        formStatus.className = 'form-status is-error';
      })
      .finally(() => {
        if (submitBtn) submitBtn.disabled = false;
      });
  });
}

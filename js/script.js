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

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Pre-select the matching "Vous souhaitez" option when arriving via the Pack Premium CTA
document.querySelectorAll('.cta-premium').forEach((btn) => {
  btn.addEventListener('click', () => {
    const radio = document.querySelector('input[name="demande"][value="Pack Premium (sur mesure, 6 mois)"]');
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

// Mobile navigation toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function closeMenu() {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;

    const clickedInsideNav = navLinks.contains(target) || menuToggle.contains(target);
    if (!clickedInsideNav && navLinks.classList.contains('open')) {
      closeMenu();
    }
  });

  // Close menu on Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

// Highlight the active navigation link based on the section in view
const sections = document.querySelectorAll('main section[id]');
const navAnchors = navLinks ? Array.from(navLinks.querySelectorAll('a[href^="#"]')) : [];

function updateActiveNav() {
  if (!sections.length || !navAnchors.length) return;

  let activeId = '';
  const scrollY = window.scrollY + 120;

  sections.forEach((section) => {
    const id = section.getAttribute('id');
    if (id && section.offsetTop <= scrollY) {
      activeId = id;
    }
  });

  navAnchors.forEach((anchor) => {
    const href = anchor.getAttribute('href');
    const isActive = href === `#${activeId}`;
    anchor.classList.toggle('active', isActive);
    if (isActive) {
      anchor.setAttribute('aria-current', 'true');
    } else {
      anchor.removeAttribute('aria-current');
    }
  });
}

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(updateActiveNav, {
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0,
  });
  sections.forEach((section) => navObserver.observe(section));
} else {
  window.addEventListener('scroll', updateActiveNav, { passive: true });
}
updateActiveNav();

// Subtle reveal-on-scroll animation for cards and content blocks
const revealElements = document.querySelectorAll(
  '.about-grid > *, .skill-card, .card, .contact-grid > *'
);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealElements.forEach((element) => {
    element.classList.add('reveal');
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

// Contact form validation and friendly submission feedback
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

function showError(id, message) {
  const errorEl = document.getElementById(id);
  if (errorEl) errorEl.textContent = message;
}

function clearErrors() {
  showError('error-name', '');
  showError('error-email', '');
  showError('error-message', '');
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.className = 'form-status';
  }
  document.querySelectorAll('.field.has-error').forEach((field) => field.classList.remove('has-error'));
}

function markFieldError(inputId, errorId, message) {
  showError(errorId, message);
  const input = document.getElementById(inputId);
  const field = input ? input.closest('.field') : null;
  if (field) field.classList.add('has-error');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

if (form instanceof HTMLFormElement) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    const name = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : '';
    const email = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : '';
    const message = messageInput instanceof HTMLTextAreaElement ? messageInput.value.trim() : '';

    let hasError = false;

    if (!name) {
      markFieldError('name', 'error-name', 'Please enter your name.');
      hasError = true;
    }

    if (!email) {
      markFieldError('email', 'error-email', 'Please enter your email address.');
      hasError = true;
    } else if (!isValidEmail(email)) {
      markFieldError('email', 'error-email', 'Please enter a valid email address.');
      hasError = true;
    }

    if (!message) {
      markFieldError('message', 'error-message', 'Please write a message.');
      hasError = true;
    } else if (message.length < 10) {
      markFieldError('message', 'error-message', 'Your message is a bit short. Please add a few more details.');
      hasError = true;
    }

    if (hasError) {
      if (statusEl) {
        statusEl.textContent = 'Please fix the highlighted fields and try again.';
        statusEl.className = 'form-status error';
      }
      return;
    }

    // No backend is connected yet. Show success feedback and reset the form.
    form.reset();
    if (statusEl) {
      statusEl.textContent = `Thanks, ${name}! Your message is ready. Connect the form to a backend or form service to receive messages.`;
      statusEl.className = 'form-status success';
    }
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

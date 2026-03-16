/* ============================================
   CLEANING SERVICE WEBSITE — MAIN JS
   Gilbert & Mesa, AZ | ProofPilot Agency
   ============================================ */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
  initStickyHeader();
  initMobileMenu();
  initScrollAnimations();
  initFAQAccordion();
  initMultiStepForm();
  initOptionCards();
  initAnimatedCounters();
});

/* --- Sticky Header with Shadow on Scroll --- */
function initStickyHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  // Add shadow when scrolled past 50px
  window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  });
}

/* --- Mobile Menu Toggle --- */
function initMobileMenu() {
  const menuBtn = document.querySelector('.header__menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!menuBtn || !mobileNav) return;

  menuBtn.addEventListener('click', function() {
    const isOpen = mobileNav.classList.contains('open');
    mobileNav.classList.toggle('open');
    menuBtn.classList.toggle('active');
    menuBtn.setAttribute('aria-expanded', !isOpen);

    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  // Close menu when clicking a link
  mobileNav.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', function() {
      mobileNav.classList.remove('open');
      menuBtn.classList.remove('active');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* --- Scroll Animations (Fade In on Scroll) --- */
function initScrollAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');
  if (!fadeElements.length) return;

  // Use Intersection Observer for smooth, performant scroll animations
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, {
    threshold: 0.1,    // Trigger when 10% visible
    rootMargin: '0px 0px -40px 0px' // Slight offset so elements animate before fully in view
  });

  fadeElements.forEach(function(el) {
    observer.observe(el);
  });
}

/* --- FAQ Accordion --- */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(function(item) {
    const question = item.querySelector('.faq-item__question');
    if (!question) return;

    question.addEventListener('click', function() {
      // Close other open items (accordion behavior)
      faqItems.forEach(function(other) {
        if (other !== item && other.classList.contains('open')) {
          other.classList.remove('open');
        }
      });

      // Toggle current item
      item.classList.toggle('open');
    });
  });
}

/* --- Multi-Step Quote Form --- */
function initMultiStepForm() {
  const form = document.querySelector('.quote-form');
  if (!form) return;

  const panels = form.querySelectorAll('.form-panel');
  const indicators = document.querySelectorAll('.form-step-indicator');
  const nextBtns = form.querySelectorAll('[data-action="next"]');
  const prevBtns = form.querySelectorAll('[data-action="prev"]');
  const submitBtn = form.querySelector('[data-action="submit"]');
  let currentStep = 0;

  // Show a specific step
  function showStep(step) {
    panels.forEach(function(panel, index) {
      panel.classList.toggle('active', index === step);
    });

    indicators.forEach(function(indicator, index) {
      indicator.classList.remove('active', 'completed');
      if (index === step) {
        indicator.classList.add('active');
      } else if (index < step) {
        indicator.classList.add('completed');
      }
    });

    currentStep = step;
  }

  // Validate current step before moving forward
  function validateStep(step) {
    const panel = panels[step];
    if (!panel) return true;

    const requiredFields = panel.querySelectorAll('[required]');
    let valid = true;

    requiredFields.forEach(function(field) {
      // Clear previous errors
      field.classList.remove('form-input--error');
      const errorMsg = field.parentElement.querySelector('.form-error');
      if (errorMsg) errorMsg.remove();

      if (!field.value.trim()) {
        valid = false;
        field.classList.add('form-input--error');
        const error = document.createElement('span');
        error.className = 'form-error';
        error.textContent = 'This field is required';
        field.parentElement.appendChild(error);
      }

      // Email validation
      if (field.type === 'email' && field.value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(field.value)) {
          valid = false;
          field.classList.add('form-input--error');
          const error = document.createElement('span');
          error.className = 'form-error';
          error.textContent = 'Please enter a valid email address';
          field.parentElement.appendChild(error);
        }
      }

      // Phone validation
      if (field.type === 'tel' && field.value.trim()) {
        const phonePattern = /^[\d\s\-\(\)\+]{7,15}$/;
        if (!phonePattern.test(field.value)) {
          valid = false;
          field.classList.add('form-input--error');
          const error = document.createElement('span');
          error.className = 'form-error';
          error.textContent = 'Please enter a valid phone number';
          field.parentElement.appendChild(error);
        }
      }
    });

    // Check if at least one option card is selected (for service type step)
    const optionCards = panel.querySelectorAll('.option-card');
    if (optionCards.length > 0) {
      const hasSelection = panel.querySelector('.option-card.selected');
      if (!hasSelection) {
        valid = false;
        // Add visual feedback
        optionCards.forEach(function(card) {
          card.style.borderColor = 'var(--color-error)';
          setTimeout(function() {
            card.style.borderColor = '';
          }, 2000);
        });
      }
    }

    return valid;
  }

  // Next step buttons
  nextBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (validateStep(currentStep)) {
        showStep(currentStep + 1);
        // Scroll to top of form
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Previous step buttons
  prevBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      showStep(currentStep - 1);
    });
  });

  // Form submission
  if (submitBtn) {
    submitBtn.addEventListener('click', function(e) {
      e.preventDefault();
      if (validateStep(currentStep)) {
        // Show success message
        form.innerHTML = '<div class="text-center" style="padding: var(--space-3xl) 0;">' +
          '<div style="width:64px;height:64px;background:var(--color-success);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-xl);">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>' +
          '</div>' +
          '<h2 style="margin-bottom:var(--space-md);">Quote Request Received!</h2>' +
          '<p style="max-width:480px;margin:0 auto;">Thank you! We\'ll review your request and get back to you within 2 hours during business hours. For immediate assistance, call <a href="tel:+14805551234" style="color:var(--color-accent);font-weight:600;">(480) XXX-XXXX</a>.</p>' +
          '</div>';
      }
    });
  }

  // Initialize first step
  showStep(0);
}

/* --- Option Cards (Radio-style selection) --- */
function initOptionCards() {
  const optionGroups = document.querySelectorAll('.option-cards');

  optionGroups.forEach(function(group) {
    const cards = group.querySelectorAll('.option-card');

    cards.forEach(function(card) {
      card.addEventListener('click', function() {
        // Deselect all in group
        cards.forEach(function(c) {
          c.classList.remove('selected');
          const input = c.querySelector('input');
          if (input) input.checked = false;
        });

        // Select this card
        card.classList.add('selected');
        const input = card.querySelector('input');
        if (input) input.checked = true;
      });
    });
  });
}

/* --- Smooth scroll for anchor links --- */
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* --- Animated Counter Stats --- */
function initAnimatedCounters() {
  var counters = document.querySelectorAll('.stats-bar__number');
  if (!counters.length) return;

  var animated = false;
  var statsBar = document.querySelector('.stats-bar');
  if (!statsBar) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(function(counter) {
          var text = counter.textContent.trim();
          var suffix = text.replace(/[0-9.]/g, '');
          var target = parseFloat(text);
          var isDecimal = text.indexOf('.') !== -1;
          var duration = 1500;
          var startTime = null;

          function animate(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease out cubic
            var ease = 1 - Math.pow(1 - progress, 3);
            var current = ease * target;

            if (isDecimal) {
              counter.textContent = current.toFixed(1) + suffix;
            } else {
              counter.textContent = Math.floor(current) + suffix;
            }

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          }
          counter.textContent = isDecimal ? '0.0' + suffix : '0' + suffix;
          requestAnimationFrame(animate);
        });
      }
    });
  }, { threshold: 0.3 });

  observer.observe(statsBar);
}

document.addEventListener('DOMContentLoaded', () => {
  /* --------------------------------------------------------------------------
     1. Sticky Header & Mobile Burger Menu
     -------------------------------------------------------------------------- */
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  const toggleMenu = (forceState) => {
    if (!burger || !nav) return;
    const isOpen = typeof forceState === 'boolean' ? forceState : !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', isOpen);
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  };

  if (burger) {
    burger.addEventListener('click', () => toggleMenu());
  }

  if (nav) {
    nav.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => toggleMenu(false));
    });
  }

  /* --------------------------------------------------------------------------
     2. Scroll Reveal (IntersectionObserver)
     -------------------------------------------------------------------------- */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* --------------------------------------------------------------------------
     3. Halls Filter Tabs
     -------------------------------------------------------------------------- */
  const tabButtons = document.querySelectorAll('.tab[data-filter]');
  const hallCards = document.querySelectorAll('.hall-card[data-category]');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      hallCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const visible = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  /* --------------------------------------------------------------------------
     4. Booking Modal
     -------------------------------------------------------------------------- */
  const bookingModal = document.getElementById('bookingModal');
  const bookingFormWrap = document.getElementById('bookingFormWrap');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingForm = document.getElementById('bookingForm');
  const hallSelect = document.getElementById('hallSelect');
  const bookingDate = document.getElementById('bookingDate');
  const formError = document.getElementById('formError');
  const bookingSummaryText = document.getElementById('bookingSummaryText');

  if (bookingDate) {
    const today = new Date().toISOString().split('T')[0];
    bookingDate.min = today;
    bookingDate.value = today;
  }

  const openBookingModal = (hallName) => {
    if (!bookingModal) return;
    if (hallSelect && hallName) {
      const optionExists = Array.from(hallSelect.options).some((opt) => opt.value === hallName);
      if (optionExists) hallSelect.value = hallName;
    }
    if (bookingFormWrap && bookingSuccess) {
      bookingFormWrap.hidden = false;
      bookingSuccess.hidden = true;
    }
    if (formError) formError.hidden = true;
    bookingModal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeBookingModal = () => {
    if (!bookingModal) return;
    bookingModal.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.js-open-booking').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBookingModal(btn.dataset.hall);
    });
  });

  document.querySelectorAll('.js-close-modal').forEach((btn) => {
    btn.addEventListener('click', closeBookingModal);
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = bookingForm.name.value.trim();
      const phone = bookingForm.phone.value.trim();
      const hall = bookingForm.hall.value;
      const date = bookingForm.date.value;
      const time = bookingForm.time.value;
      const guests = bookingForm.guests.value;

      const digits = phone.replace(/\D/g, '');
      if (!name || digits.length < 10) {
        if (formError) {
          formError.textContent = 'Пожалуйста, укажите имя и корректный номер телефона.';
          formError.hidden = false;
        }
        return;
      }

      if (formError) formError.hidden = true;
      if (bookingSummaryText) {
        bookingSummaryText.textContent = `${name}, вы выбрали «${hall}» на ${date} в ${time} (гостей: ${guests}). Мы свяжемся с вами по номеру ${phone}.`;
      }
      if (bookingFormWrap && bookingSuccess) {
        bookingFormWrap.hidden = true;
        bookingSuccess.hidden = false;
      }
      bookingForm.reset();
      if (bookingDate) bookingDate.value = new Date().toISOString().split('T')[0];
    });
  }

  /* --------------------------------------------------------------------------
     5. Gallery Lightbox
     -------------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxTriggers = Array.from(document.querySelectorAll('.js-lightbox'));
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentPhotoIndex = 0;

  const renderLightboxPhoto = (index) => {
    if (!lightboxTriggers.length || !lightboxImg || !lightboxCaption) return;
    currentPhotoIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    const item = lightboxTriggers[currentPhotoIndex];
    lightboxImg.src = item.dataset.src || '';
    lightboxImg.alt = item.dataset.caption || '';
    lightboxCaption.textContent = item.dataset.caption || '';
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    renderLightboxPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  lightboxTriggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => openLightbox(idx));
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightboxPhoto(currentPhotoIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightboxPhoto(currentPhotoIndex + 1));
  }

  document.querySelectorAll('.js-close-lightbox').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleMenu(false);
      if (bookingModal && !bookingModal.hidden) closeBookingModal();
      if (lightbox && !lightbox.hidden) closeLightbox();
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') renderLightboxPhoto(currentPhotoIndex - 1);
      if (e.key === 'ArrowRight') renderLightboxPhoto(currentPhotoIndex + 1);
    }
  });

  /* --------------------------------------------------------------------------
     6. Copy Phone Button
     -------------------------------------------------------------------------- */
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', async () => {
      const value = copyPhoneBtn.dataset.copy || '';
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const original = copyPhoneBtn.textContent;
        copyPhoneBtn.textContent = 'Скопировано ✓';
        setTimeout(() => {
          copyPhoneBtn.textContent = original;
        }, 2000);
      } catch {
        copyPhoneBtn.textContent = value;
      }
    });
  }
});

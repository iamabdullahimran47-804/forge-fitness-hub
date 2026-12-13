/* ==========================================================================
   Forge Fitness Hub — Interactive Navigation, Functional Registration & WhatsApp
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Leave blank ('') until you add your own WhatsApp number (e.g., '923001234567')
  const WHATSAPP_NUMBER = '';

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Mobile Navigation Drawer
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const navLinks = document.querySelectorAll('.nav-link');

  function openMobileMenu() {
    sidebar.classList.add('open');
    overlay.classList.add('open');
    mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (mobileToggle && sidebar && overlay) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.contains('open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });

    overlay.addEventListener('click', closeMobileMenu);

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 860) {
          closeMobileMenu();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        closeMobileMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && sidebar.classList.contains('open')) {
        closeMobileMenu();
      }
    });
  }

  // 3. Scrollspy Sync (Sidebar + Vertical Floating Dock)
  const sections = document.querySelectorAll('main .section[id]');
  const dockItems = document.querySelectorAll('.dock-item');

  function updateActiveSection() {
    let currentId = 'home';
    const scrollPos = window.scrollY + 180;

    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === currentId);
    });

    dockItems.forEach((item) => {
      item.classList.toggle('active', item.dataset.section === currentId);
    });
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();

  // 4. Pre-select Membership Plan from Pricing Cards
  const planButtons = document.querySelectorAll('.select-plan-btn');
  const trialPlanSelect = document.getElementById('trialPlan');

  planButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenPlan = btn.dataset.plan;
      if (trialPlanSelect && chosenPlan) {
        trialPlanSelect.value = chosenPlan;
        clearFieldError('trialPlan');
      }
    });
  });

  // 5. Enforce Minimum Date (Today) on Free Trial Date Picker
  const trialDateInput = document.getElementById('trialDate');
  if (trialDateInput) {
    const today = new Date().toISOString().split('T')[0];
    trialDateInput.setAttribute('min', today);
    if (!trialDateInput.value) {
      trialDateInput.value = today;
    }
  }

  // Validation Helpers
  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    if (input) input.classList.add('input-error');
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(inputId) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    if (input) input.classList.remove('input-error');
    if (errEl) errEl.textContent = '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function openWhatsAppChat(text) {
    const encoded = encodeURIComponent(text);
    const url = WHATSAPP_NUMBER
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // Global WhatsApp Trigger Buttons
  document.querySelectorAll('[data-whatsapp-trigger="general"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openWhatsAppChat("Hi Forge Fitness Hub! I'd like to inquire about memberships and a free trial.");
    });
  });

  function downloadTrialCalendarInvite(booking) {
    const dateClean = booking.visitDate.replace(/-/g, '');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Forge Fitness Hub//Free Trial Pass//EN',
      'BEGIN:VEVENT',
      `UID:${booking.refId}@forgefitnesshub`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;VALUE=DATE:${dateClean}`,
      'SUMMARY:Forge Fitness Hub — Free Trial Pass',
      `DESCRIPTION:Reference: ${booking.refId}\nProgram: ${booking.program}\nPlan: ${booking.plan}\nWindow: ${booking.visitTime}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Forge-Fitness-Trial-${booking.refId}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 6. Functional Free Trial Registration Form
  const trialForm = document.getElementById('freeTrialForm');
  const trialStatus = document.getElementById('trialStatus');
  const trialWhatsAppBtn = document.getElementById('trialWhatsAppBtn');

  function validateTrialForm() {
    let valid = true;
    const fields = ['trialFullName', 'trialEmail', 'trialPhone', 'trialProgram', 'trialPlan', 'trialDate'];
    fields.forEach(clearFieldError);

    const fullName = document.getElementById('trialFullName').value.trim();
    const email = document.getElementById('trialEmail').value.trim();
    const phone = document.getElementById('trialPhone').value.trim();
    const program = document.getElementById('trialProgram').value;
    const plan = document.getElementById('trialPlan').value;
    const visitDate = document.getElementById('trialDate').value;

    if (fullName.length < 2) {
      setFieldError('trialFullName', 'Please enter your full name.');
      valid = false;
    }
    if (!isValidEmail(email)) {
      setFieldError('trialEmail', 'Please enter a valid email address.');
      valid = false;
    }
    if (!isValidPhone(phone)) {
      setFieldError('trialPhone', 'Please enter a valid phone or WhatsApp number.');
      valid = false;
    }
    if (!program) {
      setFieldError('trialProgram', 'Please choose a training program.');
      valid = false;
    }
    if (!plan) {
      setFieldError('trialPlan', 'Please select a membership plan.');
      valid = false;
    }
    if (!visitDate) {
      setFieldError('trialDate', 'Please pick your preferred start date.');
      valid = false;
    }

    return valid;
  }

  function getTrialFormData() {
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    return {
      refId: `FFH-${randomCode}`,
      fullName: document.getElementById('trialFullName').value.trim(),
      email: document.getElementById('trialEmail').value.trim(),
      phone: document.getElementById('trialPhone').value.trim(),
      program: document.getElementById('trialProgram').value,
      plan: document.getElementById('trialPlan').value,
      visitDate: document.getElementById('trialDate').value,
      visitTime: document.getElementById('trialTime').value,
      experience: document.getElementById('trialExperience').value,
      message: document.getElementById('trialMessage').value.trim(),
      submittedAt: new Date().toISOString()
    };
  }

  function formatTrialWhatsAppMessage(data) {
    return [
      `Hi Forge Fitness Hub! I'd like to register my Free Trial Pass:`,
      `• Ref: ${data.refId}`,
      `• Name: ${data.fullName}`,
      `• Phone: ${data.phone}`,
      `• Program: ${data.program}`,
      `• Plan: ${data.plan}`,
      `• Start Date: ${data.visitDate} (${data.visitTime})`,
      `• Level: ${data.experience}`,
      data.message ? `• Notes: ${data.message}` : ''
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (trialForm) {
    trialForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('trialWebsite').value !== '') return;

      if (!validateTrialForm()) {
        trialStatus.className = 'form-status error';
        trialStatus.textContent = 'Please correct the highlighted fields above to complete your registration.';
        return;
      }

      const booking = getTrialFormData();

      try {
        const existing = JSON.parse(localStorage.getItem('forge_trial_registrations') || '[]');
        existing.push(booking);
        localStorage.setItem('forge_trial_registrations', JSON.stringify(existing));
      } catch (err) {}

      trialStatus.className = 'form-status success';
      trialStatus.innerHTML = `
        <strong>Registration Confirmed! Pass ID: ${booking.refId}</strong>
        <div class="booking-receipt">
          <div><strong>Member:</strong> ${booking.fullName} (${booking.email})</div>
          <div><strong>Program &amp; Plan:</strong> ${booking.program} • ${booking.plan}</div>
          <div><strong>Start Date:</strong> ${booking.visitDate} — ${booking.visitTime}</div>
          <div class="booking-receipt-actions">
            <button type="button" class="btn btn-whatsapp btn-sm" id="receiptWhatsAppBtn">
              Confirm Pass on WhatsApp
            </button>
            <button type="button" class="btn btn-pill-outline btn-sm" id="downloadIcsBtn">
              Add to Calendar (.ics)
            </button>
          </div>
        </div>
      `;

      const receiptWaBtn = document.getElementById('receiptWhatsAppBtn');
      if (receiptWaBtn) {
        receiptWaBtn.addEventListener('click', () => openWhatsAppChat(formatTrialWhatsAppMessage(booking)));
      }

      const icsBtn = document.getElementById('downloadIcsBtn');
      if (icsBtn) {
        icsBtn.addEventListener('click', () => downloadTrialCalendarInvite(booking));
      }

      trialForm.reset();
      if (trialDateInput) {
        trialDateInput.value = new Date().toISOString().split('T')[0];
      }
    });

    if (trialWhatsAppBtn) {
      trialWhatsAppBtn.addEventListener('click', () => {
        if (!validateTrialForm()) {
          trialStatus.className = 'form-status error';
          trialStatus.textContent = 'Please fill in your name, contact details, program, and date before sending via WhatsApp.';
          return;
        }
        const booking = getTrialFormData();
        openWhatsAppChat(formatTrialWhatsAppMessage(booking));
      });
    }
  }

  // 7. Functional Contact Form + WhatsApp Direct Send
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  const contactWhatsAppBtn = document.getElementById('contactWhatsAppBtn');

  function validateContactForm() {
    let valid = true;
    ['contactFullName', 'contactEmail', 'contactPhone', 'contactSubject', 'contactMessage'].forEach(clearFieldError);

    const fullName = document.getElementById('contactFullName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (fullName.length < 2) {
      setFieldError('contactFullName', 'Please enter your name.');
      valid = false;
    }
    if (!isValidEmail(email)) {
      setFieldError('contactEmail', 'Please enter a valid email address.');
      valid = false;
    }
    if (!isValidPhone(phone)) {
      setFieldError('contactPhone', 'Please enter a valid phone number.');
      valid = false;
    }
    if (subject.length < 2) {
      setFieldError('contactSubject', 'Please enter a subject.');
      valid = false;
    }
    if (message.length < 5) {
      setFieldError('contactMessage', 'Please enter a brief message.');
      valid = false;
    }

    return valid;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('contactWebsite').value !== '') return;

      if (!validateContactForm()) {
        contactStatus.className = 'form-status error';
        contactStatus.textContent = 'Please complete all required fields highlighted above.';
        return;
      }

      const payload = {
        fullName: document.getElementById('contactFullName').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        phone: document.getElementById('contactPhone').value.trim(),
        subject: document.getElementById('contactSubject').value.trim(),
        message: document.getElementById('contactMessage').value.trim(),
        sentAt: new Date().toISOString()
      };

      try {
        const inbox = JSON.parse(localStorage.getItem('forge_contact_messages') || '[]');
        inbox.push(payload);
        localStorage.setItem('forge_contact_messages', JSON.stringify(inbox));
      } catch (err) {}

      const waText = `Hi Forge Fitness Hub! (${payload.subject})\nName: ${payload.fullName}\nPhone: ${payload.phone}\nMessage: ${payload.message}`;

      contactStatus.className = 'form-status success';
      contactStatus.innerHTML = `
        Thank you, <strong>${payload.fullName}</strong>! Your message regarding "<em>${payload.subject}</em>" has been logged.
        <div class="booking-receipt-actions">
          <button type="button" class="btn btn-whatsapp btn-sm" id="contactReceiptWaBtn">
            Also Send via WhatsApp
          </button>
        </div>
      `;

      const contactReceiptWaBtn = document.getElementById('contactReceiptWaBtn');
      if (contactReceiptWaBtn) {
        contactReceiptWaBtn.addEventListener('click', () => openWhatsAppChat(waText));
      }

      contactForm.reset();
    });

    if (contactWhatsAppBtn) {
      contactWhatsAppBtn.addEventListener('click', () => {
        const fullName = document.getElementById('contactFullName').value.trim();
        const subject = document.getElementById('contactSubject').value.trim();
        const message = document.getElementById('contactMessage').value.trim();

        const text = fullName || message
          ? `Hi Forge Fitness Hub!${subject ? ` (${subject})` : ''}\nName: ${fullName || 'Prospective Member'}\n${message}`
          : `Hi Forge Fitness Hub! I have a question about memberships and classes.`;

        openWhatsAppChat(text);
      });
    }
  }
});

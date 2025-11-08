const themeToggle = document.querySelector('.theme-toggle');
const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') || (prefersDarkScheme.matches ? 'dark' : 'light');
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

const savedTheme = localStorage.getItem('theme') || (prefersDarkScheme.matches ? 'dark' : 'light');
setTheme(savedTheme);

const accordionToggles = document.querySelectorAll('.accordion-toggle');

accordionToggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    
    toggle.setAttribute('aria-expanded', !isExpanded);
    panel.setAttribute('aria-hidden', isExpanded);
    
    if (!isExpanded) {
      panel.style.display = 'block';
      localStorage.setItem(`accordion-${toggle.id}`, 'open');
    } else {
      panel.style.display = 'none';
      localStorage.removeItem(`accordion-${toggle.id}`);
    }
  });

  if (localStorage.getItem(`accordion-${toggle.id}`)) {
    toggle.setAttribute('aria-expanded', 'true');
    document.getElementById(toggle.getAttribute('aria-controls')).setAttribute('aria-hidden', 'false');
    document.getElementById(toggle.getAttribute('aria-controls')).style.display = 'block';
  }
});

const tabButtons = document.querySelectorAll('[role="tab"]');
const tabPanels = document.querySelectorAll('[role="tabpanel"]');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    tabButtons.forEach(btn => {
      btn.setAttribute('aria-selected', 'false');
    });
    tabPanels.forEach(panel => {
      panel.setAttribute('aria-hidden', 'true');
      panel.style.display = 'none';
    });

    button.setAttribute('aria-selected', 'true');
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.setAttribute('aria-hidden', 'false');
    panel.style.display = 'block';

    localStorage.setItem('activeTab', button.id);
  });

  button.addEventListener('keydown', e => {
    const index = Array.from(tabButtons).indexOf(button);
    let nextIndex;

    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabButtons.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
    } else if (e.key === 'Enter' || e.key === 'Space') {
      e.preventDefault();
      button.click();
    }

    if (nextIndex !== undefined) {
      tabButtons[nextIndex].focus();
    }
  });
});

const activeTabId = localStorage.getItem('activeTab') || 'tab1';
const activeTab = document.getElementById(activeTabId);
if (activeTab) {
  activeTab.click();
}

const modal = document.getElementById('photo-modal');
const modalImage = document.getElementById('modal-image');
const modalClose = document.querySelector('.modal-close');
let modalTrigger = null;

document.querySelectorAll('.photo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    modalImage.src = btn.dataset.photo;
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = 'flex';
    modalClose.focus();
    modalTrigger = btn;
  });
});

modalClose.addEventListener('click', () => {
  modal.setAttribute('aria-hidden', 'true');
  modal.style.display = 'none';
  modalTrigger.focus();
});

modal.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    modalClose.click();
  }
});

modal.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

const form = document.getElementById('feedback-form');
const submitButton = form.querySelector('button[type="submit"]');
const resultDiv = document.getElementById('form-result');

function validateField(field) {
  const errorElement = document.getElementById(`${field.id}-error`);
  let isValid = true;
  let error = '';

  if (field.name === 'name') {
    if (!field.value.trim()) {
      isValid = false;
      error = 'Имя обязательно';
    }
  } else if (field.name === 'email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!field.value.trim()) {
      isValid = false;
      error = 'E-mail обязателен';
    } else if (!emailRegex.test(field.value)) {
      isValid = false;
      error = 'Введите корректный e-mail';
    }
  } else if (field.name === 'message') {
    if (!field.value.trim()) {
      isValid = false;
      error = 'Сообщение обязательно';
    } else if (field.value.length < 20) {
      isValid = false;
      error = 'Сообщение должно быть не менее 20 символов';
    }
  }

  errorElement.textContent = error;
  return isValid;
}

function validateForm() {
  const fields = form.querySelectorAll('input, textarea');
  let isValid = true;
  fields.forEach(field => {
    if (!validateField(field)) {
      isValid = false;
    }
  });
  submitButton.disabled = !isValid;
}

form.querySelectorAll('input, textarea').forEach(field => {
  field.addEventListener('input', () => {
    validateField(field);
    validateForm();
  });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!submitButton.disabled) {
    resultDiv.textContent = 'Форма успешно отправлена!';
    form.reset();
    submitButton.disabled = true;
    form.querySelectorAll('.error').forEach(error => (error.textContent = ''));
  }
});

const cardList = document.getElementById('card-list');

cardList.addEventListener('click', e => {
  if (e.target.classList.contains('like-btn')) {
    const card = e.target.closest('.card');
    const id = card.dataset.id;
    e.target.classList.toggle('liked');
    localStorage.setItem(`like-${id}`, e.target.classList.contains('liked'));
  } else if (e.target.classList.contains('delete-btn')) {
    const card = e.target.closest('.card');
    card.remove();
  }
});

// Restore likes
document.querySelectorAll('.card').forEach(card => {
  const id = card.dataset.id;
  if (localStorage.getItem(`like-${id}`) === 'true') {
    card.querySelector('.like-btn').classList.add('liked');
  }
});
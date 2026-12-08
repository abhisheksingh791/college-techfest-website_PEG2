document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.menu-btn');
  const links = document.querySelector('.links');

  if (menu && links) {
    menu.addEventListener('click', () => {
      links.classList.toggle('open');
      menu.setAttribute('aria-expanded', links.classList.contains('open'));
      menu.textContent = links.classList.contains('open') ? '✕' : '☰';
      menu.setAttribute('aria-label', links.classList.contains('open') ? 'Close menu' : 'Open menu');
    });
  }

  document.querySelectorAll('.links a').forEach((a) => {
    a.addEventListener('click', () => links?.classList.remove('open'));
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code')?.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied ✓';
      } catch {
        const codeElement = btn.parentElement.querySelector('code');
        if (codeElement) {
          const range = document.createRange();
          range.selectNodeContents(codeElement);
          const selection = getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          btn.textContent = 'Press Ctrl+C';
        }
      }
      setTimeout(() => {
        btn.textContent = 'Copy';
      }, 1600);
    });
  });

  const registrationForm = document.querySelector('#registration-form');
  if (registrationForm) {
    registrationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = document.querySelector('#form-message');
      message.textContent = 'Thanks! This is a front-end demo. Your details have not been saved because the project has no database yet.';
      message.className = 'form-note ok';
      registrationForm.reset();
    });
  }

  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      document.querySelector('#contact-message').textContent = 'Message preview submitted locally. No data was stored.';
      contactForm.reset();
    });
  }

  const taskGrid = document.querySelector('#task-grid');
  if (taskGrid) {
    const cards = [...taskGrid.querySelectorAll('.task')];
    const search = document.querySelector('#task-search');
    const filters = [...document.querySelectorAll('[data-filter]')];
    let active = 'all';

    const update = () => {
      const query = (search?.value || '').toLowerCase();
      cards.forEach((card) => {
        const show = (active === 'all' || card.dataset.category === active) &&
          card.innerText.toLowerCase().includes(query);
        card.hidden = !show;
      });

      const visible = cards.some((card) => !card.hidden);
      let emptyMessage = document.querySelector('.empty');

      if (!visible && !emptyMessage) {
        emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty';
        emptyMessage.textContent = 'No tasks match your search.';
        taskGrid.appendChild(emptyMessage);
      } else if (visible && emptyMessage) {
        emptyMessage.remove();
      }
    };

    search?.addEventListener('input', update);
    filters.forEach((filter) => {
      filter.addEventListener('click', () => {
        active = filter.dataset.filter;
        filters.forEach((item) => item.classList.toggle('active', item === filter));
        update();
      });
    });

    const boxes = [...document.querySelectorAll('.task-check')];
    const key = 'techfest-task-checks-v1';
    let saved = {};

    try {
      saved = JSON.parse(localStorage.getItem(key) || '{}');
    } catch {
      saved = {};
    }

    const render = () => {
      let completed = 0;
      boxes.forEach((box) => {
        box.checked = !!saved[box.value];
        box.closest('.task').classList.toggle('done', box.checked);
        if (box.checked) completed++;
      });

      const count = document.querySelector('#done-count');
      if (count) count.textContent = `${completed} / 34 completed`;

      const bar = document.querySelector('#progress-bar');
      if (bar) bar.style.width = (completed / 34 * 100) + '%';
    };

    boxes.forEach((box) => {
      box.addEventListener('change', () => {
        saved[box.value] = box.checked;
        localStorage.setItem(key, JSON.stringify(saved));
        render();
      });
    });

    render();
  }

  document.querySelectorAll('[data-event]').forEach((card) => {
    card.addEventListener('click', () => {
      const select = document.querySelector('#event');
      if (select) select.value = card.dataset.event;
    });
  });

  const countdown = document.querySelector('#countdown');
  if (countdown) {
    const targetDate = new Date(2026, 11, 15, 9, 0, 0);
    const daysElement = document.querySelector('#countdown-days');
    const hoursElement = document.querySelector('#countdown-hours');
    const minutesElement = document.querySelector('#countdown-minutes');
    const secondsElement = document.querySelector('#countdown-seconds');
    const message = document.querySelector('#countdown-message');

    const updateCountdown = () => {
      const remaining = targetDate.getTime() - Date.now();

      if (remaining <= 0) {
        countdown.hidden = true;
        message.textContent = 'TechFest is now underway. Have an amazing event!';
        return false;
      }

      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      daysElement.textContent = String(days).padStart(2, '0');
      hoursElement.textContent = String(hours).padStart(2, '0');
      minutesElement.textContent = String(minutes).padStart(2, '0');
      secondsElement.textContent = String(seconds).padStart(2, '0');
      return true;
    };

    if (updateCountdown()) {
      const countdownInterval = setInterval(() => {
        if (!updateCountdown()) clearInterval(countdownInterval);
      }, 1000);
    }
  }

  const spy = [...document.querySelectorAll('.links a[href^="#"]')];
  if (spy.length && 'IntersectionObserver' in window) {
    const map = new Map(spy.map((a) => [a.getAttribute('href').slice(1), a]));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          spy.forEach((a) => a.classList.remove('active'));
          map.get(entry.target.id)?.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    map.forEach((a, id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
  }

  const backToTop = document.createElement('button');
  backToTop.className = 'backtop';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.textContent = '↑';
  backToTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(backToTop);

  addEventListener('scroll', () => {
    backToTop.classList.toggle('show', scrollY > 700);
  }, { passive: true });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links?.classList.contains('open')) {
      links.classList.remove('open');
      menu?.focus();
    }
  });
});
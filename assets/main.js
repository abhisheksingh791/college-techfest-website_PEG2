
document.addEventListener('DOMContentLoaded', () => {

  // 1. Mobile navigation
  const menu = document.querySelector('.menu-btn');
  const links = document.querySelector('.links');

  const closeMenu = () => {
    if (menu && links) {
      links.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open menu');
      menu.textContent = '☰';
    }
  };

  if (menu && links) {
    menu.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');

      menu.setAttribute('aria-expanded', String(isOpen));
      menu.setAttribute(
        'aria-label',
        isOpen ? 'Close menu' : 'Open menu'
      );
      menu.textContent = isOpen ? '✕' : '☰';
    });

    // Close menu after selecting a navigation link
    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close menu with Escape key
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && links.classList.contains('open')) {
        closeMenu();
        menu.focus();
      }
    });
  }

  // 2. Copy buttons with accessible feedback
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.className = 'small-muted';
    btn.insertAdjacentElement('afterend', status);

    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code');
      if (!code) return;

      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = 'Copied ✓';
        status.textContent = 'Code copied to clipboard.';
      } catch {
        status.textContent = 'Clipboard unavailable. Select the code and press Ctrl+C.';
        btn.textContent = 'Select code';
      }

      setTimeout(() => {
        btn.textContent = 'Copy';
        status.textContent = '';
      }, 2500);
    });
  });

  // 3. Registration form
  const reg = document.querySelector('#registration-form');

  if (reg) {
    reg.addEventListener('submit', event => {
      event.preventDefault();

      const msg = document.querySelector('#form-message');

      if (msg) {
        msg.textContent =
          'Thanks! This is a front-end demo. Your details have not been saved because the project has no database yet.';
        msg.className = 'form-note ok';
      }

      reg.reset();
    });
  }

  // 4. Contact form
  const contact = document.querySelector('#contact-form');

  if (contact) {
    contact.addEventListener('submit', event => {
      event.preventDefault();

      const msg = document.querySelector('#contact-message');

      if (msg) {
        msg.textContent = 'Message preview submitted locally. No data was stored.';
        msg.className = 'form-note ok';
      }

      contact.reset();
    });
  }

  // 5. Task search and filters
  const taskGrid = document.querySelector('#task-grid');

  if (taskGrid) {
    const cards = [...taskGrid.querySelectorAll('.task')];
    const search = document.querySelector('#task-search');
    const filters = [...document.querySelectorAll('[data-filter]')];

    let active = 'all';

    const update = () => {
      const query = (search?.value || '').toLowerCase();

      cards.forEach(card => {
        const show =
          (active === 'all' || card.dataset.category === active) &&
          card.innerText.toLowerCase().includes(query);

        card.hidden = !show;
      });

      const visible = cards.some(card => !card.hidden);
      let empty = document.querySelector('.empty');

      if (!visible && !empty) {
        empty = document.createElement('div');
        empty.className = 'empty';
        empty.setAttribute('role', 'status');
        empty.textContent = 'No tasks match your search.';
        taskGrid.appendChild(empty);
      } else if (visible && empty) {
        empty.remove();
      }
    };

    search?.addEventListener('input', update);

    filters.forEach(filter => {
      filter.setAttribute(
        'aria-pressed',
        String(filter.dataset.filter === active)
      );

      filter.addEventListener('click', () => {
        active = filter.dataset.filter;

        filters.forEach(item => {
          const selected = item === filter;
          item.classList.toggle('active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });

        update();
      });
    });

    // Save task completion status
    const boxes = [...document.querySelectorAll('.task-check')];
    const key = 'techfest-task-checks-v1';

    let saved = {};

    try {
      saved = JSON.parse(localStorage.getItem(key) || '{}');
    } catch {
      saved = {};
    }

    const render = () => {
      let count = 0;

      boxes.forEach(box => {
        box.checked = !!saved[box.value];
        box.closest('.task')?.classList.toggle('done', box.checked);

        if (box.checked) count++;
      });

      const countText = document.querySelector('#done-count');

      if (countText) {
        countText.textContent = `${count} / 34 completed`;
      }

      const bar = document.querySelector('#progress-bar');

      if (bar) {
        bar.style.width = (count / 34 * 100) + '%';
      }
    };

    boxes.forEach(box => {
      box.addEventListener('change', () => {
        saved[box.value] = box.checked;

        try {
          localStorage.setItem(key, JSON.stringify(saved));
        } catch {
          // Progress still updates for the current page session.
        }

        render();
      });
    });

    render();
  }

  // 6. Preselect event from event card
  document.querySelectorAll('[data-event]').forEach(card => {
    card.addEventListener('click', () => {
      const select = document.querySelector('#event');

      if (select) {
        select.value = card.dataset.event;
      }
    });
  });

  // 7. Homepage navigation scroll indicator
  const spy = [...document.querySelectorAll('.links a[href^="#"]')];

  if (spy.length && 'IntersectionObserver' in window) {
    const map = new Map(
      spy.map(link => [
        link.getAttribute('href').slice(1),
        link
      ])
    );

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          spy.forEach(link => link.classList.remove('active'));
          map.get(entry.target.id)?.classList.add('active');
        }
      });
    }, {
      rootMargin: '-45% 0px -50% 0px'
    });

    map.forEach((link, id) => {
      const section = document.getElementById(id);

      if (section) observer.observe(section);
    });
  }

  // 8. Back to top button
  const backTop = document.createElement('button');

  backTop.type = 'button';
  backTop.className = 'backtop';
  backTop.setAttribute('aria-label', 'Back to top');
  backTop.textContent = '↑';

  backTop.addEventListener('click', () => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  });

  document.body.appendChild(backTop);

  window.addEventListener('scroll', () => {
    backTop.classList.toggle('show', window.scrollY > 700);
  }, { passive: true });

});

// Мінімум JS: меню, акордеон, модалка й перевірка форм. Дані нікуди не надсилаються.
document.documentElement.classList.remove('no-js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const menu = $('.menu-btn'), nav = $('nav');
if (menu) menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
if (nav) nav.addEventListener('click', e => {
  if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); }
});

// Посилання #level-N відкриває потрібний пункт акордеона
const openHash = () => {
  const d = location.hash && document.getElementById(location.hash.slice(1));
  if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); }
};
addEventListener('hashchange', openHash); openHash();

const modal = $('#modal');
$$('[data-modal]').forEach(b => b.addEventListener('click', () => modal.showModal()));
$$('[data-close]').forEach(b => b.addEventListener('click', () => modal.close()));

// Заявка: модуль з адреси (?m=08), поля для стоматологів
const pre = new URLSearchParams(location.search).get('m');
if (pre) { const c = $(`input[name="module"][value="${CSS.escape(pre)}"]`); if (c) c.checked = true; }
const spec = $('#spec');
if (spec) {
  const sync = () => {
    const dentist = spec.value === 'Лікар-стоматолог';
    $$('.dentist').forEach(f => { f.hidden = !dentist; $('input,select', f).disabled = !dentist; });
    const y = $('#year'); if (y) y.required = dentist;
  };
  spec.addEventListener('change', sync); sync();
}

$$('form[data-check]').forEach(form => {
  form.noValidate = true;
  const message = el => {
    if (el.type === 'checkbox') return 'Потрібна ваша згода, щоб ми могли зв’язатися з вами.';
    if (el.validity.valueMissing) return 'Заповніть це поле.';
    if (el.type === 'tel') return 'Перевірте номер телефону.';
    if (el.type === 'email') return 'Перевірте адресу email.';
    return 'Перевірте значення.';
  };
  const show = (box, el, text) => {
    let p = $(':scope > .err', box);
    if (!p) { p = document.createElement('p'); p.className = 'err'; p.id = el.id + '-err'; box.append(p); }
    p.textContent = text; p.hidden = !text;
    el.setAttribute('aria-invalid', !!text);
    el.setAttribute('aria-describedby', p.id);
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    $$('input,select,textarea', form).filter(el => el.willValidate && el.name !== 'module').forEach(el => {
      const ok = el.checkValidity();
      show(el.closest('.field'), el, ok ? '' : message(el));
      if (!ok) first ||= el;
    });
    const group = $('fieldset', form);
    if (group) {
      const box = $('input', group), ok = !!$('input:checked', group);
      show(group, box, ok ? '' : 'Оберіть хоча б один модуль.');
      if (!ok) first ||= box;
    }
    if (first) return first.focus();
    form.hidden = true;
    const t = $('[data-thanks]', form.parentElement) || $('#thanks');
    t.hidden = false; t.tabIndex = -1; t.focus();
  });
});

/* =====================================================
   إعدادات تقدر تعدلها
   ===================================================== */
const LIGHT_MODE_ENABLED = false;   // true = يشغّل مود اللايت (وشيل disabled من زرار Light في index.html)
const ICONS_URL = 'https://cdn.jsdelivr.net/npm/simple-icons@11.14.0/icons/';   // مصدر أيقونات السوشيال
const MAIL_FORM_ENABLED = true;    // false = يخفي قسم "ارسل لي رسالة" بالكامل
const MAIL_FORM_URL = 'https://formsubmit.co/ajax/megoalshikh@gmail.com';       // الرسائل بتوصل على الإيميل ده

// الرسالة الجاهزة لما حد يفتح شات واتس أو تليجرام
const CHAT_MESSAGE = {
  en: 'Hello,\nAmjad Al-Sheikh. Do you have some time to talk?',
  ar: 'مرحبا\nأمجد الشيخ هل لديك بعض الوقت للتحدث معك؟'
};

// رسائل حالة نموذج الإرسال
const FORM_TEXT = {
  sending: { en: 'Sending…', ar: 'جاري الإرسال…' },
  ok:      { en: 'Message sent. Thank you!', ar: 'تم إرسال الرسالة. شكراً لك!' },
  activate:{ en: 'Almost there: open the FormSubmit email in the inbox of megoalshikh@gmail.com, confirm it, then send again.',
             ar: 'قربنا: افتح رسالة FormSubmit في إيميل megoalshikh@gmail.com وأكّد التفعيل، وبعدها ابعت تاني.' },
  fail:    { en: 'Could not send. Open the site from its real web address (not a file on your computer) and try again.',
             ar: 'تعذّر الإرسال. افتح الموقع من رابطه على الإنترنت (مش كملف على الجهاز) وجرّب تاني.' }
};


/* =====================================================
   مساعدات صغيرة
   ===================================================== */
const $  = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');

// حفظ واسترجاع اختيارات المستخدم (اللغة والمظهر)
function load(key) { try { return localStorage.getItem(key) || 'system'; } catch { return 'system'; } }
function save(key, value) { try { localStorage.setItem(key, value); } catch {} }

const pref = { lang: load('lang'), theme: load('theme') };
if (!LIGHT_MODE_ENABLED && pref.theme === 'light') pref.theme = 'system';


/* =====================================================
   1) اللغة والمظهر  (الافتراضي = النظام)
   ===================================================== */
function getLang() {
  if (pref.lang !== 'system') return pref.lang;
  return navigator.language.startsWith('ar') ? 'ar' : 'en';
}

function getTheme() {
  if (!LIGHT_MODE_ENABLED) return 'dark';
  if (pref.theme !== 'system') return pref.theme;
  return systemDark.matches ? 'dark' : 'light';
}

function applySettings() {
  const lang = getLang();
  const theme = getTheme();

  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  root.dataset.theme = theme;
  $('#fav').href = `images/head_${theme === 'dark' ? 'd' : 'l'}.svg`;

  // ترجمة النصوص وكلام الخانات
  $$('[data-en]').forEach(el => { el.textContent = el.dataset[lang] || el.dataset.en; });
  $$('[data-ph-en]').forEach(el => { el.placeholder = el.dataset[`ph${lang === 'ar' ? 'Ar' : 'En'}`]; });

  // لينكات الشات بتاخد الرسالة الجاهزة بلغة الموقع
  $$('[data-chat]').forEach(a => { a.href = `${a.dataset.chat}?text=${encodeURIComponent(CHAT_MESSAGE[lang])}`; });

  // تمييز الزرار المختار في نافذة الإعدادات
  $$('[data-set]').forEach(btn => btn.classList.toggle('on', pref[btn.dataset.set] === btn.dataset.val));

  showFormStatus();
  checkNav();
}

$$('[data-set]').forEach(btn => btn.addEventListener('click', () => {
  pref[btn.dataset.set] = btn.dataset.val;
  save(btn.dataset.set, btn.dataset.val);
  applySettings();
}));
systemDark.addEventListener('change', applySettings);


/* =====================================================
   2) البار: يتحول لـ 3 خطوط بس لما مفيش مكان كفاية
   ===================================================== */
const nav = $('.nav');
const settings = $('.settings');
let lastWidth = 0;

function checkNav() {
  document.body.classList.add('preload');      // نوقف الحركات وقت القياس علشان القائمة مترفرفش
  nav.classList.remove('compact');
  if (nav.scrollWidth > nav.clientWidth) nav.classList.add('compact');
  if (!nav.classList.contains('compact')) document.body.classList.remove('menu-open');
  nav.offsetWidth;                             // بيجبر المتصفح يطبق التغيير فوراً
  requestAnimationFrame(() => document.body.classList.remove('preload'));
}

// نقيس بس لما عرض الشاشة يتغير فعلاً (مش مع كل سكرول في الموبايل)
addEventListener('resize', () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; settings.classList.remove('open'); checkNav(); } });
document.fonts.ready.then(checkNav);

// فتح وقفل القائمة الجانبية
$('.burger').addEventListener('click', () => { settings.classList.remove('open'); document.body.classList.toggle('menu-open'); });
$$('.menu a').forEach(link => link.addEventListener('click', () => document.body.classList.remove('menu-open')));

// نافذة الإعدادات (الترس)
$('.gear').addEventListener('click', event => {
  event.stopPropagation();
  placeSettings();
  settings.classList.toggle('open');
});

// بتحط نافذة الإعدادات تحت الترس، وجوه حدود الشاشة (في الموبايل والكمبيوتر)
function placeSettings() {
  const gear = $('.gear').getBoundingClientRect();
  const width = settings.offsetWidth;
  const left = gear.left + gear.width / 2 - width / 2;
  settings.style.top = `${gear.bottom + 10}px`;
  settings.style.left = `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`;
}
document.addEventListener('click', event => { if (!event.target.closest('.settings')) settings.classList.remove('open'); });


/* =====================================================
   3) نافذة Contact
   ===================================================== */
const contact = $('#contact');
$$('[data-open=contact]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); contact.showModal(); }));
$('.close').addEventListener('click', () => contact.close());
contact.addEventListener('click', event => { if (event.target === contact) contact.close(); });   // الضغط برا النافذة يقفلها

// تحميل أيقونة كل موقع
$$('.icons a').forEach(a => a.style.setProperty('--icon', `url(${ICONS_URL}${a.dataset.i}.svg)`));


/* =====================================================
   4) الأزرار اللي ملهاش لينك (href فاضي) بتبقى معتمة
   ===================================================== */
$$('a.btn').forEach(btn => {
  if (!btn.getAttribute('href')) { btn.classList.add('off'); btn.removeAttribute('href'); }
});


/* =====================================================
   5) السلايدر: تغيير تلقائي حسب data-interval
      ويقف طول ما الماوس على السلايدر (الصورة أو الأسهم)
   ===================================================== */
$$('[data-slider]').forEach(slider => {
  const slides = $$('.slide', slider);
  const delay = Number(slider.dataset.interval) || 5000;
  let current = 0;
  let paused = false;

  function show(index) {
    slides[current].classList.remove('on');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('on');
  }

  $$('.arrow', slider).forEach(arrow => arrow.addEventListener('click', () => show(current + Number(arrow.dataset.dir))));
  slider.addEventListener('mouseenter', () => { paused = true; });
  slider.addEventListener('mouseleave', () => { paused = false; });
  setInterval(() => { if (!paused) show(current + 1); }, delay);
});


/* =====================================================
   6) نموذج إرسال الرسالة (بيتبعت على الإيميل)
   ===================================================== */
if (!MAIL_FORM_ENABLED) $('#message').hidden = true;
const form = $('#mail-form');
const formStatus = $('#form-status');
let statusKey = '';

function showFormStatus() {
  formStatus.textContent = statusKey ? FORM_TEXT[statusKey][getLang()] : '';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  statusKey = 'sending'; showFormStatus();
  try {
    const response = await fetch(MAIL_FORM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && String(data.success) === 'true') {
      form.reset();
      statusKey = 'ok';
    } else {
      statusKey = /activat/i.test(data.message || '') ? 'activate' : 'fail';
    }
  } catch {
    statusKey = 'fail';
  }
  showFormStatus();
});


/* ===================================================== */
lastWidth = innerWidth;
applySettings();
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('preload')));

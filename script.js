var lightModeOn = true;

var iconsUrl = 'https://cdn.jsdelivr.net/npm/simple-icons@11.14.0/icons/';

var mailFormOn = true;

var mailFormUrl = 'https://formsubmit.co/ajax/megoalshikh@gmail.com';

var chatMessage = {
  en: 'Hello,\nAmgad Al-Shikh. Do you have some time to talk?',
  ar: 'مرحبا\nأمجد الشيخ هل لديك بعض الوقت للتحدث معك؟'
};

var formTexts = {
  sending: { en: 'Sending…', ar: 'جاري الإرسال…' },
  ok: { en: 'Message sent. Thank you!', ar: 'تم إرسال الرسالة. شكراً لك!' },
  activate: {
    en: 'Almost there: open the FormSubmit email in the inbox of megoalshikh@gmail.com, confirm it, then send again.',
    ar: 'قربنا: افتح رسالة FormSubmit في إيميل megoalshikh@gmail.com وأكّد التفعيل، وبعدها ابعت تاني.'
  },
  fail: {
    en: 'Could not send. Open the site from its real web address (not a file on your computer) and try again.',
    ar: 'تعذّر الإرسال. افتح الموقع من رابطه على الإنترنت (مش كملف على الجهاز) وجرّب تاني.'
  }
};

var html = document.documentElement;
var nav = document.getElementById('nav');
var logo = document.querySelector('.logo');
var menu = document.querySelector('.menu');
var burger = document.getElementById('burger');
var gear = document.getElementById('gear');
var settingsBox = document.getElementById('settings');
var contactBox = document.getElementById('contact');
var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getSaved(key, defaultValue) {
  try {
    var value = localStorage.getItem(key);
    if (value) {
      return value;
    }
    return defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

function saveValue(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
  }
}

var current = {
  lang: getSaved('lang', 'en'),
  theme: getSaved('theme', 'dark')
};

if (lightModeOn == false && current.theme == 'light') {
  current.theme = 'system';
}

document.getElementById('devClose').addEventListener('click', function () {
  document.getElementById('devNotice').style.display = 'none';
});

function getLanguage() {
  if (current.lang != 'system') {
    return current.lang;
  }
  if (navigator.language.startsWith('ar')) {
    return 'ar';
  }
  return 'en';
}

function getTheme() {
  if (lightModeOn == false) {
    return 'dark';
  }
  if (current.theme != 'system') {
    return current.theme;
  }
  if (darkQuery.matches) {
    return 'dark';
  }
  return 'light';
}

function applySettings() {
  var lang = getLanguage();
  var theme = getTheme();

  html.lang = lang;
  if (lang == 'ar') {
    html.dir = 'rtl';
  } else {
    html.dir = 'ltr';
  }

  html.dataset.theme = theme;

  if (theme == 'dark') {
    document.getElementById('favicon').href = 'images/head_d.svg';
  } else {
    document.getElementById('favicon').href = 'images/head_l.svg';
  }

  var texts = document.querySelectorAll('[data-en]');
  for (var i = 0; i < texts.length; i++) {
    if (lang == 'ar') {
      texts[i].textContent = texts[i].dataset.ar;
    } else {
      texts[i].textContent = texts[i].dataset.en;
    }
  }

  var inputs = document.querySelectorAll('[data-ph-en]');
  for (var j = 0; j < inputs.length; j++) {
    if (lang == 'ar') {
      inputs[j].placeholder = inputs[j].dataset.phAr;
    } else {
      inputs[j].placeholder = inputs[j].dataset.phEn;
    }
  }

  var chats = document.querySelectorAll('[data-chat]');
  for (var k = 0; k < chats.length; k++) {
    chats[k].href = chats[k].dataset.chat + '?text=' + encodeURIComponent(chatMessage[lang]);
  }

  markButtons(current);
  showFormStatus();
  checkNav();
}

function markButtons(choice) {
  var buttons = document.querySelectorAll('[data-type]');
  for (var i = 0; i < buttons.length; i++) {
    var type = buttons[i].dataset.type;
    if (choice[type] == buttons[i].dataset.value) {
      buttons[i].classList.add('on');
    } else {
      buttons[i].classList.remove('on');
    }
  }
}

darkQuery.addEventListener('change', applySettings);

var lastWidth = window.innerWidth;

function checkNav() {
  document.body.classList.add('measuring');

  nav.classList.remove('small');

  var style = getComputedStyle(nav);
  var padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  var needed = logo.offsetWidth + menu.offsetWidth + padding + 30;

  if (needed > nav.clientWidth) {
    nav.classList.add('small');
  } else {
    document.body.classList.remove('menu-open');
  }

  nav.offsetWidth;

  document.body.classList.remove('measuring');
}

function placeSettings() {
  var rect = gear.getBoundingClientRect();
  var width = settingsBox.offsetWidth;
  var left = rect.left + rect.width / 2 - width / 2;

  if (left < 60) {
    left = 60;
  }
  if (left > window.innerWidth - width - 60) {
    left = window.innerWidth - width - 60;
  }

  settingsBox.style.top = (rect.bottom + 25) + 'px';
  settingsBox.style.left = left + 'px';
}

var draft = { lang: current.lang, theme: current.theme };

function closeSettings(apply) {
  if (!settingsBox.classList.contains('open')) {
    return;
  }
  settingsBox.classList.remove('open');
  gear.classList.remove('open');

  if (apply) {
    current.lang = draft.lang;
    current.theme = draft.theme;
    saveValue('lang', draft.lang);
    saveValue('theme', draft.theme);
    applySettings();
  }
}

gear.addEventListener('click', function () {
  if (settingsBox.classList.contains('open')) {
    closeSettings(false);
  } else {
    draft = { lang: current.lang, theme: current.theme };
    markButtons(draft);
    placeSettings();
    settingsBox.classList.add('open');
    gear.classList.add('open');
  }
});

document.getElementById('saveSettings').addEventListener('click', function () {
  closeSettings(true);
});

var settingButtons = document.querySelectorAll('[data-type]');
for (var i = 0; i < settingButtons.length; i++) {
  settingButtons[i].addEventListener('click', function () {
    draft[this.dataset.type] = this.dataset.value;
    markButtons(draft);
  });
}

window.addEventListener('resize', function () {
  if (window.innerWidth != lastWidth) {
    lastWidth = window.innerWidth;
    closeSettings(false);
    checkNav();
  }
});

document.fonts.ready.then(checkNav);

burger.addEventListener('click', function () {
  closeSettings(false);
  document.body.classList.toggle('menu-open');
});

var menuLinks = document.querySelectorAll('.menu a');
for (var m = 0; m < menuLinks.length; m++) {
  menuLinks[m].addEventListener('click', function () {
    closeSettings(false);
    document.body.classList.remove('menu-open');
  });
}

document.getElementById('openContact').addEventListener('click', function (event) {
  event.preventDefault();
  contactBox.showModal();
});

document.getElementById('closeContact').addEventListener('click', function () {
  contactBox.close();
});

contactBox.addEventListener('click', function (event) {
  if (event.target == contactBox) {
    contactBox.close();
  }
});

var iconLinks = document.querySelectorAll('.icons a');
for (var n = 0; n < iconLinks.length; n++) {
  var iconImage = 'url(' + iconsUrl + iconLinks[n].dataset.icon + '.svg)';
  iconLinks[n].style.webkitMaskImage = iconImage;
  iconLinks[n].style.maskImage = iconImage;
}

var allButtons = document.querySelectorAll('a.btn');
for (var b = 0; b < allButtons.length; b++) {
  if (!allButtons[b].getAttribute('href')) {
    allButtons[b].classList.add('off');
    allButtons[b].removeAttribute('href');
  }
}

function makeSlider(slider) {
  var slides = slider.querySelectorAll('.slide');
  var arrows = slider.querySelectorAll('.arrow');
  var delay = Number(slider.dataset.time);
  var now = 0;
  var stopped = false;

  function showSlide(number) {
    slides[now].classList.remove('on');
    now = (number + slides.length) % slides.length;
    slides[now].classList.add('on');
  }

  for (var i = 0; i < arrows.length; i++) {
    arrows[i].addEventListener('click', function () {
      showSlide(now + Number(this.dataset.dir));
    });
  }

  slider.addEventListener('mouseenter', function () {
    stopped = true;
  });
  slider.addEventListener('mouseleave', function () {
    stopped = false;
  });

  setInterval(function () {
    if (stopped == false) {
      showSlide(now + 1);
    }
  }, delay);
}

var allSliders = document.querySelectorAll('.slider');
for (var s = 0; s < allSliders.length; s++) {
  makeSlider(allSliders[s]);
}

if (mailFormOn == false) {
  document.getElementById('message').hidden = true;
}

var mailForm = document.getElementById('mailForm');
var formStatus = document.getElementById('formStatus');

var statusKey = '';

function showFormStatus() {
  if (statusKey == '') {
    formStatus.textContent = '';
  } else {
    formStatus.textContent = formTexts[statusKey][getLanguage()];
  }
}

mailForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  statusKey = 'sending';
  showFormStatus();

  try {
    var formData = new FormData(mailForm);
    var data = {};
    formData.forEach(function (value, key) {
      data[key] = value;
    });

    var response = await fetch(mailFormUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });

    var result = await response.json().catch(function () {
      return {};
    });

    if (response.ok && String(result.success) == 'true') {
      mailForm.reset();
      statusKey = 'ok';
    } else if (/activat/i.test(result.message || '')) {
      statusKey = 'activate';
    } else {
      statusKey = 'fail';
    }
  } catch (error) {
    statusKey = 'fail';
  }

  showFormStatus();
});

var scrollBar = document.getElementById('scrollBar');
var hideTimer;

function updateScrollBar() {
  var scrollable = html.scrollHeight - window.innerHeight;

  if (scrollable <= 0) {
    scrollBar.classList.remove('show');
    return;
  }

  var barHeight = window.innerHeight * window.innerHeight / html.scrollHeight;
  if (barHeight < 40) {
    barHeight = 40;
  }

  var barTop = (window.scrollY / scrollable) * (window.innerHeight - barHeight);

  scrollBar.style.height = barHeight + 'px';
  scrollBar.style.transform = 'translateY(' + barTop + 'px)';

  scrollBar.classList.add('show');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(function () {
    scrollBar.classList.remove('show');
  }, 1200);
}

window.addEventListener('scroll', updateScrollBar);
window.addEventListener('resize', updateScrollBar);

applySettings();

window.addEventListener('load', function () {
  document.body.classList.remove('loading');
});
// The page an invite link shows when the app is not installed (SCRUM-17): the code, the store
// buttons and "copy code", in the 7 app languages by the browser's language. It sends nothing
// anywhere: no API calls, no tracking, no cookies (the page's CSP blocks any other request).
// Every text is set with textContent, so a code in the address bar can never become markup.
(function () {
  'use strict';

  var APP_STORE = 'https://apps.apple.com/app/id6841007490';
  var GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.buddywidget.mobile';

  var TEXTS = {
    en: {
      friendTitle: 'You’re invited to be friends on Buddy Widget',
      homeTitle: 'You’re invited to raise a pet together on Buddy Widget',
      generalBody: 'Raise a pet with your friends, right on your home screen.',
      notFound: 'This page doesn’t exist.',
      codeLabel: 'Invite code',
      copy: 'Copy code',
      copied: 'Copied!',
      step1: 'Get the app.',
      step2: 'Open this link again, or enter the code in the app.',
    },
    tr: {
      friendTitle: 'Buddy Widget’ta arkadaşlık daveti',
      homeTitle: 'Buddy Widget’ta birlikte dost büyütme daveti',
      generalBody: 'Arkadaşlarınla birlikte dost büyüt, hem de ana ekranında.',
      notFound: 'Bu sayfa bulunamadı.',
      codeLabel: 'Davet kodu',
      copy: 'Kodu kopyala',
      copied: 'Kopyalandı!',
      step1: 'Uygulamayı indir.',
      step2: 'Bu bağlantıyı yeniden aç ya da kodu uygulamaya gir.',
    },
    de: {
      friendTitle: 'Einladung zur Freundschaft in Buddy Widget',
      homeTitle: 'Einladung, in Buddy Widget gemeinsam ein Haustier großzuziehen',
      generalBody: 'Zieh gemeinsam ein Haustier groß, direkt auf deinem Startbildschirm.',
      notFound: 'Diese Seite gibt es nicht.',
      codeLabel: 'Einladungscode',
      copy: 'Code kopieren',
      copied: 'Kopiert!',
      step1: 'Hol dir die App.',
      step2: 'Öffne diesen Link noch einmal oder gib den Code in der App ein.',
    },
    fr: {
      friendTitle: 'Invitation d’amitié sur Buddy Widget',
      homeTitle: 'Invitation à élever un compagnon ensemble sur Buddy Widget',
      generalBody: 'Élève un compagnon à plusieurs, directement sur ton écran d’accueil.',
      notFound: 'Cette page n’existe pas.',
      codeLabel: 'Code d’invitation',
      copy: 'Copier le code',
      copied: 'Copié !',
      step1: 'Télécharge l’app.',
      step2: 'Rouvre ce lien ou saisis le code dans l’app.',
    },
    es: {
      friendTitle: 'Invitación de amistad en Buddy Widget',
      homeTitle: 'Invitación para criar una mascota en equipo en Buddy Widget',
      generalBody: 'Cría una mascota en equipo, directamente en tu pantalla de inicio.',
      notFound: 'Esta página no existe.',
      codeLabel: 'Código de invitación',
      copy: 'Copiar código',
      copied: '¡Copiado!',
      step1: 'Descarga la app.',
      step2: 'Vuelve a abrir este enlace o escribe el código en la app.',
    },
    ro: {
      friendTitle: 'Invitație la prietenie în Buddy Widget',
      homeTitle: 'Invitație să creșteți împreună un animăluț în Buddy Widget',
      generalBody: 'Crește un animăluț împreună cu cei dragi, chiar pe ecranul principal.',
      notFound: 'Această pagină nu există.',
      codeLabel: 'Cod de invitație',
      copy: 'Copiază codul',
      copied: 'Copiat!',
      step1: 'Descarcă aplicația.',
      step2: 'Deschide din nou acest link sau introdu codul în aplicație.',
    },
    ar: {
      friendTitle: 'دعوة صداقة في Buddy Widget',
      homeTitle: 'دعوة لتربية حيوان أليف معًا في Buddy Widget',
      generalBody: 'تربية حيوان أليف مع الأصدقاء، على الشاشة الرئيسية مباشرة.',
      notFound: 'هذه الصفحة غير موجودة.',
      codeLabel: 'رمز الدعوة',
      copy: 'نسخ الرمز',
      copied: 'تم النسخ!',
      step1: 'تنزيل التطبيق.',
      step2: 'فتح هذا الرابط مرة أخرى، أو إدخال الرمز في التطبيق.',
    },
  };

  function pickLanguage() {
    var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < wanted.length; i++) {
      var base = String(wanted[i] || '').toLowerCase().split('-')[0];
      if (TEXTS[base]) return base;
    }
    return 'en';
  }

  /** Same rules as the app (src/features/invites/links.ts): friend codes 8, home codes 6 characters. */
  function parsePath(path) {
    var m = /^\/(f|j)\/([A-Za-z0-9-]{1,32})\/?$/i.exec(path);
    if (!m) return null;
    var code = m[2].replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    var kind = m[1].toLowerCase() === 'f' ? 'friend' : 'home';
    if (kind === 'friend' && code.length !== 8) return null;
    if (kind === 'home' && code.length !== 6) return null;
    return { kind: kind, code: code };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function storeLink(label, href) {
    var a = el('a', 'store', label);
    a.href = href;
    a.rel = 'noopener noreferrer';
    return a;
  }

  function render() {
    var lang = pickLanguage();
    var t = TEXTS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    var path = window.location.pathname;
    var invite = parsePath(path);
    var main = document.getElementById('app');
    main.textContent = '';
    main.appendChild(el('div', 'paw', '🐾'));

    if (!invite) {
      main.appendChild(el('h1', '', 'Buddy Widget'));
      main.appendChild(el('p', '', path === '/' || path === '/index.html' ? t.generalBody : t.notFound));
      main.appendChild(storeLink('App Store', APP_STORE));
      main.appendChild(storeLink('Google Play', GOOGLE_PLAY));
      return;
    }

    document.title = (invite.kind === 'friend' ? t.friendTitle : t.homeTitle);
    main.appendChild(el('h1', '', invite.kind === 'friend' ? t.friendTitle : t.homeTitle));

    var card = el('div', 'card');
    card.appendChild(el('p', 'label', t.codeLabel));
    var shown = invite.kind === 'friend' ? invite.code.slice(0, 4) + ' ' + invite.code.slice(4) : invite.code;
    card.appendChild(el('p', 'code', shown));
    var copy = el('button', '', t.copy);
    copy.type = 'button';
    copy.addEventListener('click', function () {
      var done = function () {
        copy.textContent = t.copied;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(invite.code).then(done, function () {});
      }
    });
    card.appendChild(copy);
    main.appendChild(card);

    var steps = el('ol');
    steps.appendChild(el('li', '', t.step1));
    steps.appendChild(el('li', '', t.step2));
    main.appendChild(steps);
    main.appendChild(storeLink('App Store', APP_STORE));
    main.appendChild(storeLink('Google Play', GOOGLE_PLAY));
  }

  render();
})();

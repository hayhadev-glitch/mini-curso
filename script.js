/* ============================================
   CYBER ACADEMY · script.js
   ============================================ */

(() => {
  'use strict';

  /* ---------- 1) Menu mobile ---------- */
  const toggle  = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  const closeMenu = () => {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
  };
  const openMenu = () => {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
  };

  toggle.addEventListener('click', () => {
    sidebar.classList.contains('active') ? closeMenu() : openMenu();
  });
  overlay.addEventListener('click', closeMenu);

  // Fecha ao clicar num link (mobile)
  sidebar.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      if (window.innerWidth <= 768) closeMenu();
    });
  });

  /* ---------- 2) Barra de progresso de leitura ---------- */
  const bar = document.getElementById('reading-progress');
  const updateProgress = () => {
    const h = document.documentElement;
    const total = h.scrollHeight - h.clientHeight;
    const pct = total > 0 ? (h.scrollTop / total) * 100 : 0;
    bar.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- 3) IntersectionObserver — reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- 4) Syntax highlight simples ---------- */
  const KW = {
    js:   ['const','let','var','function','return','if','else','for','while','do','switch','case','break','default','class','extends','new','async','await','import','export','from','of','in','try','catch','finally','throw'],
    python:['def','return','if','elif','else','for','while','in','import','from','as','class','with','try','except','finally','lambda','pass','yield','True','False','None','and','or','not','is'],
    html: [],
    css:  [],
    sql:  ['SELECT','FROM','WHERE','INSERT','INTO','VALUES','UPDATE','SET','DELETE','CREATE','TABLE','ALTER','DROP','JOIN','INNER','LEFT','RIGHT','ON','AND','OR','NOT','NULL','PRIMARY','KEY','FOREIGN','REFERENCES','ORDER','BY','GROUP','HAVING','AS','TRUE','FALSE','AUTO_INCREMENT','VARCHAR','INT'],
    bash: ['sudo','cd','ls','pwd','mkdir','rm','cp','mv','chmod','chown','cat','grep','echo','export','if','then','fi','for','do','done','FROM','RUN','WORKDIR','COPY','EXPOSE','CMD','on','jobs','runs-on','steps','uses','name'],
    cpp:  ['#include','using','namespace','class','public','private','protected','int','void','float','double','char','bool','string','return','if','else','for','while','new','delete','const','static','struct','virtual'],
    cs:   ['using','namespace','class','interface','public','private','static','void','int','string','var','new','return','if','else','for','while','Console'],
    java: ['public','private','protected','class','interface','static','void','int','String','new','return','if','else','for','while','extends','implements','import','package','System'],
    php:  ['function','return','if','else','elseif','foreach','as','new','class','public','private','echo','use','namespace']
  };

  const escapeHTML = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  function highlight(code, lang) {
    // já vem escapado do HTML (usamos &lt; &gt; no fonte)
    let s = code;

    // HTML: destaca tags
    if (lang === 'html') {
      s = s.replace(/(&lt;\/?)([a-zA-Z0-9-]+)([^&]*?)(\/?&gt;)/g,
        (m, o, tag, attrs, c) => {
          const attrsH = attrs.replace(/([a-zA-Z-]+)=(&quot;[^&]*?&quot;|"[^"]*")/g,
            '<span class="tk-attr">$1</span>=<span class="tk-str">$2</span>');
          return `<span class="tk-op">${o}</span><span class="tk-tag">${tag}</span>${attrsH}<span class="tk-op">${c}</span>`;
        });
      return s;
    }

    // CSS
    if (lang === 'css') {
      s = s.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tk-com">$1</span>');
      s = s.replace(/(@[a-z-]+)/g, '<span class="tk-kw">$1</span>');
      s = s.replace(/([.#][a-zA-Z_-][\w-]*)/g, '<span class="tk-tag">$1</span>');
      s = s.replace(/(-?\d+\.?\d*(?:px|em|rem|%|s|ms|deg)?)/g, '<span class="tk-num">$1</span>');
      s = s.replace(/(#[0-9a-fA-F]{3,8})/g, '<span class="tk-str">$1</span>');
      return s;
    }

    // Comentários primeiro (para evitar highlight interno)
    const commentRegex = lang === 'python' || lang === 'bash'
      ? /(#[^\n]*)/g
      : lang === 'sql'
        ? /(--[^\n]*)/g
        : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g;
    s = s.replace(commentRegex, '§§C§§$1§§C§§');

    // Strings
    s = s.replace(/(&quot;[^&]*?&quot;|"[^"\n]*"|'[^'\n]*'|`[^`\n]*`)/g, '§§S§§$1§§S§§');

    // Números
    s = s.replace(/\b(\d+\.?\d*)\b/g, '<span class="tk-num">$1</span>');

    // Palavras-chave
    const kws = KW[lang] || [];
    if (kws.length) {
      const re = new RegExp('\\b(' + kws.map(k => k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|') + ')\\b', 'g');
      s = s.replace(re, '<span class="tk-kw">$1</span>');
    }

    // Funções (nome seguido de parêntese)
    s = s.replace(/\b([a-zA-Z_][\w]*)\s*(\()/g, '<span class="tk-fn">$1</span>$2');

    // Devolve strings e comentários
    s = s.replace(/§§S§§(.*?)§§S§§/g, '<span class="tk-str">$1</span>');
    s = s.replace(/§§C§§(.*?)§§C§§/g, '<span class="tk-com">$1</span>');

    return s;
  }

  document.querySelectorAll('pre > code').forEach(code => {
    const cls = (code.className || '').match(/lang-(\w+)/);
    const lang = cls ? cls[1] : 'js';
    // Salva versão sem HTML para copiar
    const raw = code.textContent;
    code.dataset.raw = raw;
    // Aplica highlight sobre o HTML já escapado
    code.innerHTML = highlight(code.innerHTML, lang);
  });

  /* ---------- 5) Botão Copiar ---------- */
  document.querySelectorAll('pre').forEach(pre => {
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Copiar';
    btn.setAttribute('aria-label', 'Copiar código');

    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code');
      const text = code?.dataset.raw ?? code?.textContent ?? '';
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
          document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); document.body.removeChild(ta);
        }
        btn.textContent = '✓ Copiado';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copiar'; btn.classList.remove('copied'); }, 1800);
      } catch (err) {
        btn.textContent = 'Erro';
        setTimeout(() => btn.textContent = 'Copiar', 1800);
      }
    });

    pre.appendChild(btn);
  });

  /* ---------- 6) Destaque do link ativo na sidebar ---------- */
  const navLinks = [...sidebar.querySelectorAll('a[href^="#"]')];
  const setActive = () => {
    let currentId = '';
    document.querySelectorAll('article[id], section[id]').forEach(sec => {
      const r = sec.getBoundingClientRect();
      if (r.top <= 120) currentId = sec.id;
    });
    navLinks.forEach(a => {
      a.style.color = a.getAttribute('href') === '#' + currentId ? 'var(--cyan)' : '';
    });
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  console.log('%c⚡ Cyber Academy · Bem-vindo(a) ao console!', 'color:#22d3ee;font-size:14px;font-weight:bold');
})();

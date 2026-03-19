/* ═══════════════════════════════════════════════════
   CO3ER · assets/js/transitions.js
   Page transitions, loading screen, shared utilities
═══════════════════════════════════════════════════ */

/* ─── PAGE TRANSITION OVERLAY ─── */
(function() {
  // Inject overlay into DOM immediately
  const overlay = document.createElement('div');
  overlay.id = 'page-transition';
  overlay.innerHTML = `
    <div class="pt-inner">
      <div class="pt-logo">
        <div class="pt-mark">C3</div>
        <div class="pt-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>`;
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:99999;
    background:#0a0a0a;
    display:flex;align-items:center;justify-content:center;
    opacity:0;pointer-events:none;
    transition:opacity 0.2s ease;
  `;
  document.documentElement.appendChild(overlay);

  const style = document.createElement('style');
  style.textContent = `
    #page-transition { font-family: 'DM Sans', sans-serif; }
    .pt-inner { display:flex;flex-direction:column;align-items:center;gap:24px; }
    .pt-mark {
      width:44px;height:44px;background:#e8ff4d;color:#0a0a0a;
      border-radius:10px;display:flex;align-items:center;justify-content:center;
      font-size:15px;font-weight:800;font-family:monospace;letter-spacing:-.02em;
      animation:pt-pulse 1.2s ease-in-out infinite;
    }
    .pt-dots { display:flex;gap:6px; }
    .pt-dots span {
      width:6px;height:6px;background:#333;border-radius:50%;
      animation:pt-bounce 1.2s ease-in-out infinite;
    }
    .pt-dots span:nth-child(2){animation-delay:.2s;}
    .pt-dots span:nth-child(3){animation-delay:.4s;}
    @keyframes pt-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.92);opacity:.7}}
    @keyframes pt-bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-8px);background:#e8ff4d}}
    body.pt-animating { pointer-events:none; }
  `;
  document.head.appendChild(style);

  // Show overlay
  window.showPageTransition = function() {
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'all';
    document.body.classList.add('pt-animating');
  };

  // Hide overlay
  window.hidePageTransition = function() {
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
    document.body.classList.remove('pt-animating');
  };

  // Navigate with transition
  window.navigateTo = function(url, delay = 320) {
    showPageTransition();
    setTimeout(() => { window.location.href = url; }, delay);
  };

  // Intercept all internal links
  document.addEventListener('click', function(e) {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || a.target === '_blank') return;
    // Only intercept same-origin HTML page links
    if (href.endsWith('.html') || href.startsWith('/') || !href.includes('.')) {
      e.preventDefault();
      navigateTo(href);
    }
  });

  // Hide on page load (fade in)
  window.addEventListener('load', function() {
    // Small delay for smoothness
    setTimeout(hidePageTransition, 100);
  });

  // Show immediately on unload
  window.addEventListener('beforeunload', function() {
    showPageTransition();
  });
})();

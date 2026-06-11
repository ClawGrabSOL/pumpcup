// THE PUMP CUP — atmosphere only.
// All trader/match/leaderboard data is empty until Season 1 goes live and
// the backend is wired up. Keep this file lean: no fake @handles, no fake PnL.

(function(){
  const $  = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const rnd = (a,b) => a + Math.random()*(b-a);

  // ---------- year ----------
  const y = $('#year'); if(y) y.textContent = new Date().getFullYear();

  // ============== PARTICLES (green dust + gold sparks) ==============
  (function particles(){
    const c = $('#particles'); if(!c) return;
    const ctx = c.getContext('2d');
    let W, H, parts = [];
    function resize(){ W = c.width = innerWidth; H = c.height = innerHeight; }
    resize(); addEventListener('resize', resize);

    for (let i=0;i<70;i++){
      parts.push({
        x: Math.random(), y: Math.random(),
        vx: rnd(-0.05,0.05), vy: rnd(-0.15,-0.04),
        r: rnd(0.6, 2.4),
        hue: Math.random() < 0.65 ? 'green' : 'gold',
        a: rnd(0.2, 0.7),
      });
    }
    function step(){
      ctx.clearRect(0,0,W,H);
      for (const p of parts){
        p.x += p.vx/200; p.y += p.vy/300;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        const px = p.x * W, py = p.y * H;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.hue === 'green' ? '#5DFFAB' : '#FFD24A';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI*2); ctx.fill();
      }
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    }
    step();
  })();

  // ============== BACKGROUND CANDLES (subtle scrolling chart) ==============
  (function candles(){
    const c = $('#candles'); if(!c) return;
    const ctx = c.getContext('2d');
    let W, H, candles = [], cw = 18, gap = 6;
    function resize(){
      W = c.width = innerWidth; H = c.height = innerHeight;
      const need = Math.ceil(W / (cw+gap)) + 2;
      candles = [];
      let last = H*0.55;
      for (let i=0;i<need;i++){
        const change = rnd(-30, 30);
        const open = last;
        const close = Math.min(Math.max(open + change, H*0.2), H*0.85);
        const high = Math.min(open, close) - rnd(2, 16);
        const low  = Math.max(open, close) + rnd(2, 16);
        candles.push({open, close, high, low});
        last = close;
      }
    }
    resize(); addEventListener('resize', resize);
    let off = 0;
    function step(){
      ctx.clearRect(0,0,W,H);
      ctx.globalAlpha = 0.10;
      off -= 0.4;
      if (off < -(cw+gap)){
        off += (cw+gap);
        candles.shift();
        const last = candles[candles.length-1].close;
        const change = rnd(-30, 30);
        const open = last;
        const close = Math.min(Math.max(open + change, H*0.2), H*0.85);
        const high = Math.min(open, close) - rnd(2, 16);
        const low  = Math.max(open, close) + rnd(2, 16);
        candles.push({open, close, high, low});
      }
      candles.forEach((c, i) => {
        const x = i*(cw+gap) + off;
        const up = c.close < c.open; // y inverted
        ctx.strokeStyle = up ? '#5DFFAB' : '#ff5a5a';
        ctx.fillStyle = up ? 'rgba(93,255,171,0.5)' : 'rgba(255,90,90,0.5)';
        ctx.beginPath();
        ctx.moveTo(x+cw/2, c.high); ctx.lineTo(x+cw/2, c.low); ctx.stroke();
        const top = Math.min(c.open, c.close), bot = Math.max(c.open, c.close);
        ctx.fillRect(x, top, cw, Math.max(2, bot-top));
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    }
    step();
  })();

  // ============== BRACKET REGION TABS (cosmetic only) ==============
  (function tabs(){
    const ts = $$('.bracket-tabs .tab');
    ts.forEach(t => t.addEventListener('click', () => {
      ts.forEach(x => x.classList.remove('active'));
      t.classList.add('active');
    }));
  })();

  // ============== LEADERBOARD TABS (cosmetic only) ==============
  (function lbTabs(){
    const ts = $$('.lb-tab');
    const titleEl = $('#lbEmptyTitle');
    const titles = {
      pnl:    'No tournament PnL recorded yet',
      wins:   'No tournament wins recorded yet',
      streak: 'No win streaks recorded yet',
      sol:    'No SOL prizes awarded yet',
      upsets: 'No upsets recorded yet',
    };
    ts.forEach(t => t.addEventListener('click', () => {
      ts.forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      if (titleEl && titles[t.dataset.lb]) titleEl.textContent = titles[t.dataset.lb];
    }));
  })();
})();

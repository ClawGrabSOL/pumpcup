// $PUMPCUP — animations, bracket, live matches, leaderboard, dossier.

(function(){
  const $  = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const rnd  = (a,b) => a + Math.random()*(b-a);
  const irnd = (a,b) => Math.floor(rnd(a,b+1));
  const pick = a => a[irnd(0,a.length-1)];

  // ---------- year ----------
  const y = $('#year'); if(y) y.textContent = new Date().getFullYear();

  // ============== PARTICLES (Solana logos + light dust) ==============
  (function particles(){
    const c = $('#particles'); if(!c) return;
    const ctx = c.getContext('2d');
    let W, H, parts = [];
    function resize(){ W = c.width = innerWidth; H = c.height = innerHeight; }
    resize(); addEventListener('resize', resize);

    for (let i=0;i<70;i++){
      parts.push({
        x: Math.random()*1, y: Math.random()*1,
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

  // ============== COUNTERS (hero stats) ==============
  (function counters(){
    const els = $$('.hs-num[data-count]');
    function inView(el){
      const r = el.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0;
    }
    function fmt(n){ return n.toLocaleString('en-US') }
    function animate(el){
      const target = parseInt(el.dataset.count, 10);
      const dur = 1800; const start = performance.now();
      function frame(t){
        const p = Math.min(1, (t-start)/dur);
        const eased = 1 - Math.pow(1-p, 3);
        el.textContent = fmt(Math.floor(target * eased));
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = fmt(target);
      }
      requestAnimationFrame(frame);
    }
    let done = new WeakSet();
    function tick(){ els.forEach(el => { if (!done.has(el) && inView(el)) { done.add(el); animate(el); } }); }
    addEventListener('scroll', tick, {passive:true}); tick();

    // countdown
    const cd = $$('.countdown');
    cd.forEach(el => {
      const days = parseInt(el.dataset.deadline||'7',10);
      let target = Date.now() + days*86400000 - irnd(0, 60*60*1000);
      function paint(){
        let s = Math.max(0, Math.floor((target - Date.now())/1000));
        const d = Math.floor(s/86400); s -= d*86400;
        const h = Math.floor(s/3600); s -= h*3600;
        const m = Math.floor(s/60);
        el.textContent = `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`;
      }
      paint(); setInterval(paint, 30000);
    });
    const nextT = $('#nextTourney');
    if (nextT){
      const target = Date.now() + 7*86400000 - 12*3600*1000;
      function paint(){
        let s = Math.max(0, Math.floor((target - Date.now())/1000));
        const d = Math.floor(s/86400); s -= d*86400;
        const h = Math.floor(s/3600); s -= h*3600;
        const m = Math.floor(s/60);
        nextT.textContent = `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`;
      }
      paint(); setInterval(paint, 30000);
    }
    // pool drift
    const pv = $('#poolVal');
    if (pv){
      let val = 1432;
      setInterval(() => {
        val += rnd(-0.6, 1.8);
        pv.innerHTML = `${val.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>SOL</span>`;
      }, 3500);
    }
  })();

  // ============== TRADER DATA ==============
  const HANDLES = [
    'degenking','solbender','printergobrr','wickwizard','floorhugger','bagholder','rugproof','curvechad',
    'pillpopper','exitliquid','moonmath','candlechef','tapereader','memeplumber','sniperlife','smartmoney',
    'baselayer','liquidlou','glassdoor','solomon','holderhater','feedwhale','silentbid','perpdaddy',
    'fartcoin','bonkstein','jeetslayer','bondingbob','curve404','degenbros','goonfinance','rektroyale',
    'solanasensei','printergoblin','airfork','onchain_ari','pnlpilot','toastbid','liquidlloyd','redcandle'
  ];
  const REGIONS = {
    americas: '🌎 Americas',
    europe: '🌍 Europe',
    asia: '🌏 Asia',
    oceania: '🏝 Oceania',
    wild: '🃏 Wild Card'
  };
  function initials(h){
    h = h.replace(/^@/,'');
    return h.slice(0,2).toUpperCase();
  }
  function makeWallet(){
    const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789';
    let s=''; for (let i=0;i<6;i++) s += a[irnd(0,a.length-1)];
    let s2=''; for (let i=0;i<4;i++) s2 += a[irnd(0,a.length-1)];
    return `${s}…${s2}`;
  }

  // ============== BRACKET TREE ==============
  (function bracket(){
    const tree = $('#bracketTree');
    const tabs = $$('.bracket-tabs .tab');
    const vp   = $('#bracketViewport');
    if (!tree) return;

    const ROUND_LABELS = ['Round of 16','Quarterfinals','Semifinals','Final'];
    // cache per-region so re-tabbing doesn't reshuffle wildly
    const cache = {};

    function gen(region){
      if (cache[region]) return cache[region];
      const pool = HANDLES.slice().sort(() => Math.random()-0.5);
      // Round of 16 = 8 matches; then 4, 2, 1
      const R1 = [];
      for (let i=0;i<8;i++){
        const a = pool[i*2], b = pool[i*2+1];
        const pnlA = rnd(-20, 80), pnlB = rnd(-20, 80);
        const decided = i < 6; // most decided, last 2 live
        const winner = pnlA > pnlB ? 'a' : 'b';
        R1.push({a,b,pnlA,pnlB,winner,decided,live: !decided && i===6});
      }
      function nextRound(prev){
        const out = [];
        for (let i=0;i<prev.length;i+=2){
          const m1 = prev[i], m2 = prev[i+1];
          const aDecided = m1.decided, bDecided = m2.decided;
          const a = aDecided ? (m1.winner==='a'?m1.a:m1.b) : null;
          const b = bDecided ? (m2.winner==='a'?m2.a:m2.b) : null;
          const decided = aDecided && bDecided && Math.random() < 0.4;
          const pnlA = decided ? rnd(-10, 70) : (a ? rnd(-10, 70) : null);
          const pnlB = decided ? rnd(-10, 70) : (b ? rnd(-10, 70) : null);
          const winner = (pnlA != null && pnlB != null) ? (pnlA > pnlB ? 'a' : 'b') : null;
          out.push({a,b,pnlA,pnlB,decided,winner});
        }
        return out;
      }
      const R2 = nextRound(R1);
      const R3 = nextRound(R2);
      const RF = nextRound(R3);
      cache[region] = [R1, R2, R3, RF];
      return cache[region];
    }

    function pillSlot(name, pnl, isWinner, decided){
      const cls = decided ? (isWinner ? 'winner' : 'loser') : '';
      const seed = name ? `<span class="slot-seed">#${irnd(1,16)}</span>` : '';
      const pnlStr = pnl != null ? `${pnl >= 0 ? '+' : ''}${pnl.toFixed(1)}%` : '—';
      return `<div class="slot ${cls}" data-handle="${name||''}">
        <div class="slot-name">${seed} @${name||'TBD'}</div>
        <div class="slot-pnl">${name ? pnlStr : ''}</div>
      </div>`;
    }

    function render(region){
      const rounds = gen(region);
      tree.innerHTML = '';
      rounds.forEach((round, ri) => {
        const col = document.createElement('div');
        col.className = 'bracket-round';
        const lbl = document.createElement('div');
        lbl.className = 'bracket-round-label';
        lbl.textContent = ROUND_LABELS[ri] || `Round ${ri+1}`;
        col.appendChild(lbl);
        round.forEach((m, mi) => {
          const el = document.createElement('div');
          el.className = 'match' + (m.live ? ' live' : '');
          const aWin = m.winner === 'a';
          el.innerHTML =
            pillSlot(m.a, m.pnlA, aWin, m.decided) +
            pillSlot(m.b, m.pnlB, !aWin, m.decided);
          col.appendChild(el);
        });
        tree.appendChild(col);
      });
      // attach clicks
      $$('.slot[data-handle]', tree).forEach(s => {
        s.addEventListener('click', () => {
          const h = s.dataset.handle;
          if (h) openDossier(h, region);
        });
      });
    }

    // tabs
    tabs.forEach(t => {
      t.addEventListener('click', () => {
        tabs.forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        render(t.dataset.tab);
      });
    });
    render('americas');

    // zoom & pan
    let scale = 1, tx = 0, ty = 0;
    const zoomVal = $('.zoom-val');
    function apply(){ tree.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${scale})`; if (zoomVal) zoomVal.textContent = Math.round(scale*100)+'%'; }
    $$('.zoom-btn').forEach(b => b.addEventListener('click', () => {
      scale += (b.dataset.zoom === '+' ? 0.1 : -0.1);
      scale = Math.max(0.4, Math.min(1.8, scale));
      apply();
    }));
    vp.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 8) return;
      e.preventDefault();
      scale += (e.deltaY < 0 ? 0.06 : -0.06);
      scale = Math.max(0.4, Math.min(1.8, scale));
      apply();
    }, {passive:false});

    let dragging = false, sx = 0, sy = 0;
    vp.addEventListener('mousedown', (e) => {
      if (e.target.closest('.slot')) return;
      dragging = true; vp.classList.add('dragging');
      sx = e.clientX - tx; sy = e.clientY - ty;
    });
    addEventListener('mousemove', (e) => {
      if (!dragging) return;
      tx = e.clientX - sx; ty = e.clientY - sy;
      apply();
    });
    addEventListener('mouseup', () => { dragging = false; vp.classList.remove('dragging'); });

    // touch
    let pinchD = 0;
    vp.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1){ dragging = true; sx = e.touches[0].clientX - tx; sy = e.touches[0].clientY - ty; }
      else if (e.touches.length === 2){
        const a = e.touches[0], b = e.touches[1];
        pinchD = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
      }
    }, {passive:true});
    vp.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && dragging){
        tx = e.touches[0].clientX - sx; ty = e.touches[0].clientY - sy; apply();
      } else if (e.touches.length === 2){
        const a = e.touches[0], b = e.touches[1];
        const d = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
        if (pinchD){
          scale *= d / pinchD;
          scale = Math.max(0.4, Math.min(1.8, scale));
          apply();
        }
        pinchD = d;
      }
    }, {passive:true});
    vp.addEventListener('touchend', () => { dragging = false; pinchD = 0; });
  })();

  // ============== LIVE MATCHES ==============
  (function liveMatches(){
    const grid = $('#liveGrid'); if (!grid) return;
    const matches = [];
    const regionList = Object.keys(REGIONS);
    const used = new Set();
    const pool = HANDLES.slice().sort(() => Math.random()-0.5);
    function nextHandle(){ return pool.find(h => !used.has(h)) || pick(HANDLES); }
    for (let i=0;i<6;i++){
      const a = nextHandle(); used.add(a);
      const b = nextHandle(); used.add(b);
      const pnlA = rnd(-15, 60), pnlB = rnd(-15, 60);
      matches.push({
        id: i, a, b, pnlA, pnlB,
        walletA: makeWallet(), walletB: makeWallet(),
        endsAt: Date.now() + irnd(8*60, 110*60) * 1000,
        region: pick(regionList),
        feed: [],
      });
    }

    function render(){
      grid.innerHTML = '';
      matches.forEach(m => {
        const leading = m.pnlA >= m.pnlB ? 'a' : 'b';
        const probA = Math.min(96, Math.max(4, 50 + (m.pnlA - m.pnlB) * 1.6));
        let s = Math.max(0, Math.floor((m.endsAt - Date.now())/1000));
        const mins = Math.floor(s/60), secs = s % 60;
        const timeStr = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
        const feedHTML = m.feed.slice(-5).reverse().map(f =>
          `<div class="feed-row ${f.side}">
            <span>${f.time}</span><span>@${f.who}</span>
            <span>${f.side === 'buy' ? 'BUY' : 'SELL'} ${f.ticker}</span>
            <span>${f.size}</span>
          </div>`).join('');

        const el = document.createElement('div');
        el.className = 'live-match glass';
        el.dataset.id = m.id;
        el.innerHTML = `
          <div class="lm-head">
            <div class="lm-live">LIVE</div>
            <div class="lm-region">${REGIONS[m.region]}</div>
            <div class="lm-time">⏱ ${timeStr}</div>
          </div>
          <div class="lm-body">
            <div class="lm-trader ${leading==='a'?'leading':'losing'}" data-handle="${m.a}">
              <div class="lm-avatar">${initials(m.a)}</div>
              <div class="lm-handle">@${m.a}</div>
              <div class="lm-pnl">${m.pnlA>=0?'+':''}${m.pnlA.toFixed(1)}%</div>
              <div class="lm-wallet">${m.walletA}</div>
            </div>
            <div class="lm-vs">VS</div>
            <div class="lm-trader ${leading==='b'?'leading':'losing'}" data-handle="${m.b}">
              <div class="lm-avatar">${initials(m.b)}</div>
              <div class="lm-handle">@${m.b}</div>
              <div class="lm-pnl">${m.pnlB>=0?'+':''}${m.pnlB.toFixed(1)}%</div>
              <div class="lm-wallet">${m.walletB}</div>
            </div>
          </div>
          <div class="lm-prob">
            <div class="lm-prob-val">${(100-probA).toFixed(0)}%</div>
            <div class="lm-prob-bar"><div class="lm-prob-pin" style="left:${probA}%"></div></div>
            <div class="lm-prob-val">${probA.toFixed(0)}%</div>
          </div>
          <div class="lm-feed">${feedHTML || '<div class="feed-row"><span>—</span><span>warming up</span></div>'}</div>
        `;
        // click handlers
        el.querySelectorAll('[data-handle]').forEach(t => {
          t.addEventListener('click', (e) => { e.stopPropagation(); openDossier(t.dataset.handle, m.region); });
        });
        grid.appendChild(el);
      });
    }
    render();

    // tape
    const TICKERS = ['PILL','PUMP','TRENCH','MOTH','SAGE','FOLD','OAK','HUSH','LANT','RAKU','DOJO','PINE','VOLT','BLOOM','DUST'];
    setInterval(() => {
      matches.forEach(m => {
        m.pnlA += rnd(-1.6, 1.8);
        m.pnlB += rnd(-1.6, 1.8);
        if (Math.random() < 0.7){
          const who = Math.random() < 0.5 ? m.a : m.b;
          const side = Math.random() < 0.58 ? 'buy' : 'sell';
          const d = new Date();
          m.feed.push({
            time: `${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`,
            who, side,
            ticker: pick(TICKERS),
            size: '$' + rnd(0.04, 1.6).toFixed(2),
          });
          if (m.feed.length > 12) m.feed.shift();
        }
      });
      render();
    }, 3000);
  })();

  // ============== LEADERBOARDS ==============
  (function lb(){
    const table = $('#lbTable'); if (!table) return;
    const tabs = $$('.lb-tab');

    const data = {
      pnl:    HANDLES.slice(0,10).map(h => ({h, v: `+${rnd(180, 560).toFixed(0)}%`, meta: `${pick(Object.values(REGIONS))}`, extra: `S${irnd(0,1)}` })),
      wins:   HANDLES.slice(0,10).map(h => ({h, v: `${irnd(3,9)} W`, meta: `${pick(Object.values(REGIONS))}`, extra: `${irnd(5,12)} apps.` })),
      streak: HANDLES.slice(0,10).map(h => ({h, v: `${irnd(4,12)} 🔥`, meta: `${pick(Object.values(REGIONS))}`, extra: `Active` })),
      sol:    HANDLES.slice(0,10).map(h => ({h, v: `${rnd(80, 420).toFixed(1)} SOL`, meta: `${pick(Object.values(REGIONS))}`, extra: `Lifetime` })),
      upsets: HANDLES.slice(0,10).map(h => ({h, v: `+${rnd(40, 180).toFixed(0)}% gap`, meta: `vs #${irnd(1,4)} seed`, extra: `S${irnd(0,1)} R${irnd(1,4)}` })),
    };
    Object.keys(data).forEach(k => {
      data[k].sort(() => Math.random()-0.5);
    });

    function render(key){
      const rows = data[key];
      const head = `<div class="lb-row lb-head">
        <div>Rank</div><div>Trader</div><div>Value</div><div>Region</div><div>Notes</div>
      </div>`;
      table.innerHTML = head + rows.map((r,i) => `
        <div class="lb-row">
          <div class="lb-rank">${i+1}</div>
          <div class="lb-trader">
            <div class="lb-avatar">${initials(r.h)}</div>
            <span data-handle="${r.h}" class="lb-link">@${r.h}</span>
          </div>
          <div class="lb-value">${r.v}</div>
          <div class="lb-region">${r.meta}</div>
          <div class="lb-meta">${r.extra}</div>
        </div>
      `).join('');
      $$('.lb-link', table).forEach(l => l.addEventListener('click', () => openDossier(l.dataset.handle, 'americas')));
    }
    render('pnl');
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      render(t.dataset.lb);
    }));
  })();

  // ============== DOSSIER MODAL ==============
  const dossier = $('#dossier');
  function openDossier(handle, region){
    if (!dossier) return;
    $('#dossierHandle').textContent = '@' + handle;
    $('#dossierWallet').textContent = makeWallet() + ' · ' + (REGIONS[region]||REGIONS.americas);
    $('#dossierAvatar').textContent = initials(handle);
    $('#dossierRank').textContent = '#' + irnd(1, 32);

    const pnl = rnd(40, 380);
    const winRate = irnd(55, 85);
    const matches = irnd(6, 30);
    const sol = rnd(12, 220).toFixed(1);
    $('#dossierStats').innerHTML = `
      <div><strong>+${pnl.toFixed(0)}%</strong><small>Tourn. PnL</small></div>
      <div><strong>${winRate}%</strong><small>Win rate</small></div>
      <div><strong>${matches}</strong><small>Matches</small></div>
      <div><strong>${sol} SOL</strong><small>Lifetime</small></div>
    `;
    const tickers = ['PILL','PUMP','TRENCH','MOTH','SAGE','FOLD','OAK','HUSH','RAKU'];
    const posHTML = Array.from({length: 4}, () => {
      const t = pick(tickers); const p = rnd(-22, 84);
      return `<div class="pos-row">
        <span>${t}/SOL</span>
        <span>$${rnd(0.04, 1.2).toFixed(2)}</span>
        <span class="${p>=0?'pnl-up':'pnl-down'}">${p>=0?'+':''}${p.toFixed(1)}%</span>
      </div>`;
    }).join('');
    $('#dossierPos').innerHTML = posHTML;

    const recHTML = Array.from({length: 5}, (_,i) => {
      const opp = pick(HANDLES);
      const w = Math.random() < (winRate/100);
      const score = `${rnd(8, 92).toFixed(0)}% vs ${rnd(-12, 70).toFixed(0)}%`;
      return `<div class="rec-row">
        <span>R${5-i} · vs @${opp}</span>
        <span>${score}</span>
        <span class="${w?'rec-w':'rec-l'}">${w?'W':'L'}</span>
      </div>`;
    }).join('');
    $('#dossierRecord').innerHTML = recHTML;

    dossier.classList.add('open');
    dossier.setAttribute('aria-hidden','false');
  }
  function closeDossier(){
    if (!dossier) return;
    dossier.classList.remove('open');
    dossier.setAttribute('aria-hidden','true');
  }
  $('#dossierClose')?.addEventListener('click', closeDossier);
  $('#dossier .dossier-bg')?.addEventListener('click', closeDossier);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeDossier(); });

  // ============== SMOOTH-IN ANIMATIONS ==============
  // already handled by --i stagger CSS in steps/prizes
})();

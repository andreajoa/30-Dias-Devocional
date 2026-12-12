// 30 Dias de Oração — interações. Leve: nada roda fora da tela, tudo respeita "reduzir movimento".
(() => {
  const H = document.documentElement; H.classList.add('js');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = parseFloat(getComputedStyle(H).getPropertyValue('--t')) || 0;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const feitos = new Set(store.get('dev:feitos', []));
  const toast = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3200); };

  // Progresso da jornada (só neste aparelho)
  function marcar() {
    $$('a[data-d]').forEach(a => a.classList.toggle('ok', feitos.has(+a.dataset.d)));
    const prox = [...Array(30)].map((_, i) => i + 1).find(n => !feitos.has(n)) || 30;
    const c = $('[data-continuar]'); if (c && feitos.size) { c.href = `/dia/${prox}/`; c.textContent = feitos.size >= 30 ? 'Jornada concluída! Rever o Dia 30 →' : `Continuar no Dia ${prox} →`; }
    const h = $('[data-hud-prog]'); if (h) h.textContent = feitos.size ? `DIA ${String(feitos.size).padStart(2, '0')}/30 CONCLUÍDOS` : '30 DIAS · GRÁTIS';
    const r = $('[data-resumo-prog]'); if (r) r.textContent = feitos.size ? `Você já concluiu ${feitos.size} de 30 dias.` : '';
  }
  marcar();
  $$('[data-concluir]').forEach(cb => {
    const n = +cb.dataset.concluir; cb.checked = feitos.has(n);
    cb.addEventListener('change', () => {
      cb.checked ? feitos.add(n) : feitos.delete(n); store.set('dev:feitos', [...feitos]); marcar();
      if (cb.checked) { faiscas(cb); toast(feitos.size >= 30 ? '🎉 Você completou os 30 dias! Glória a Deus!' : `Dia ${n} concluído. ${30 - feitos.size} para terminar a jornada.`); }
    });
  });

  // Barra de leitura no topo
  const bar = $('.prog span');
  const onScroll = () => { const m = H.scrollHeight - innerHeight; if (bar) bar.style.width = (m > 0 ? scrollY / m * 100 : 0) + '%'; verso(); };
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });

  // Revelar blocos
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // Versículo palavra a palavra conforme a rolagem (leitura meditativa)
  const vb = $('.verso blockquote'), ws = vb ? $$('.w', vb) : [];
  function verso() {
    if (!ws.length) return; if (reduce) { ws.forEach(w => w.classList.add('on')); return; }
    const r = vb.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .92 - r.top) / (innerHeight * .55)));
    const k = Math.ceil(p * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < k));
  }
  onScroll();

  // Ouvir a oração (voz do próprio aparelho, sem custo)
  const btnOuvir = $('[data-ouvir]'), txt = $('[data-texto]');
  if (btnOuvir && txt && 'speechSynthesis' in window) {
    let tocando = false;
    const voz = () => { const vs = speechSynthesis.getVoices(); return vs.find(v => /pt-BR/i.test(v.lang) && /Luciana|Francisca|Google|Felipe/i.test(v.name)) || vs.find(v => /pt-BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)); };
    const parar = () => { speechSynthesis.cancel(); tocando = false; btnOuvir.textContent = '▶ Ouvir oração'; btnOuvir.setAttribute('aria-pressed', 'false'); $$('p', txt).forEach(p => p.classList.remove('lendo')); };
    btnOuvir.addEventListener('click', () => {
      if (tocando) return parar();
      tocando = true; btnOuvir.textContent = '❚❚ Parar'; btnOuvir.setAttribute('aria-pressed', 'true');
      const ps = $$('p', txt), v = voz();
      ps.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.textContent); u.lang = 'pt-BR'; if (v) u.voice = v; u.rate = .92; u.pitch = 1;
        u.onstart = () => { ps.forEach(x => x.classList.remove('lendo')); p.classList.add('lendo'); };
        if (i === ps.length - 1) u.onend = parar; speechSynthesis.speak(u); });
    });
    addEventListener('pagehide', () => speechSynthesis.cancel());
  } else if (btnOuvir) btnOuvir.hidden = true;

  $$('[data-copiar]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('[data-texto]').innerText.trim() + '\n\n' + location.href); toast('Oração copiada.'); } catch {} }));
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const d = { title: b.dataset.title, text: b.dataset.title, url: b.dataset.url };
    if (navigator.share) { try { await navigator.share(d); } catch {} } else { try { await navigator.clipboard.writeText(d.url); toast('Link copiado.'); } catch {} }
  }));

  function faiscas(el) {
    if (reduce) return; const r = el.getBoundingClientRect();
    for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.className = 'faisca'; document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 120;
      s.animate([{ transform: `translate(${r.left + 10}px,${r.top + 10}px) scale(1)`, opacity: 1 }, { transform: `translate(${r.left + 10 + Math.cos(a) * d}px,${r.top + 10 + Math.sin(a) * d - 60}px) scale(0)`, opacity: 0 }], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove(); }
  }

  // Céu em WebGL: raios de luz atravessando nuvens; a cor caminha da madrugada para a alvorada.
  const cv = $('canvas.ceu');
  if (cv) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power', premultipliedAlpha: false });
    if (gl) {
      const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform float d;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
      void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=(gl_FragCoord.xy-.5*r)/r.y;
        vec2 src=vec2(0.,.62);vec2 dv=q-src;float ang=atan(dv.x,-dv.y);float dist=length(dv);
        float rays=pow(max(0.,fbm(vec2(ang*3.2,t*.05))*1.25-.25),2.)*smoothstep(1.4,.0,dist)*1.4;
        float cl=fbm(q*2.2+vec2(t*.018,-t*.01));float cl2=fbm(q*4.+vec2(-t*.03,t*.012)+cl);
        vec3 night=vec3(.03,.04,.11),mid=mix(vec3(.12,.15,.38),vec3(.78,.42,.24),d),gold=mix(vec3(.55,.6,1.),vec3(1.,.84,.5),d);
        vec3 c=mix(night,mid,smoothstep(.0,1.,uv.y)*.55+cl*.25);
        c+=gold*rays*(.55+.45*cl2);c+=gold*.35*exp(-dist*3.5);
        float st=step(.996,h(floor(gl_FragCoord.xy/2.)))*(1.-d)*smoothstep(.4,1.,uv.y)*(.5+.5*sin(t*2.+h(floor(gl_FragCoord.xy))*40.));
        c+=st*.8;c*=1.-smoothstep(.5,1.25,length(q*vec2(.8,1.1)))*.6;
        gl_FragColor=vec4(c,1.);}`;
      const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uD = gl.getUniformLocation(pr, 'd');
      const escala = Math.min(1, (devicePixelRatio || 1)) * (innerWidth < 700 ? .5 : .66);
      const tam = () => { cv.width = Math.max(2, cv.clientWidth * escala | 0); cv.height = Math.max(2, cv.clientHeight * escala | 0); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); };
      tam(); addEventListener('resize', tam);
      // Na home a luz "amanhece" conforme o leitor desce; nas outras páginas segue o dia.
      let visivel = true, ult = 0; const t0 = performance.now();
      new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) requestAnimationFrame(loop); }).observe(cv);
      function loop(now) {
        if (!visivel || document.hidden) return;
        if (now - ult > 33) { ult = now; const d = Math.min(1, T + scrollY / (innerHeight * 2.2)); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform1f(uD, d); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        if (!reduce) requestAnimationFrame(loop);
      }
      document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(loop); });
      requestAnimationFrame(loop);
    }
  }

  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
})();

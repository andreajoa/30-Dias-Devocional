// Gera o site estático "30 Dias de Oração" em dist/ (roda no GitHub Actions do NexaCloud: node build.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { vitrine, colunas } from './lib/ads.mjs';

const SITE = 'https://30-dias-devocional.nexaclouds.online';
const MURAL = 'https://mural-testemunho.nexaclouds.online';
const NOME = '30 Dias de Oração';
const HOJE = new Date().toISOString().slice(0, 10);
const D = 'dist';
const SITE_ID = '30-dias-devocional';
let PG = 0, COL = ['', ''];
const abrir = (n) => { COL = colunas(SITE_ID, PG++, n); return `<div class="casca">${COL[0]}<div class="miolo">`; };
const dias = [...JSON.parse(fs.readFileSync('src/dias-1-8.json', 'utf8')), ...JSON.parse(fs.readFileSync('src/dias-9-30.json', 'utf8'))].sort((a, b) => a.day - b.day);
if (dias.length !== 30 || dias.some((d, i) => d.day !== i + 1)) throw new Error('Faltam dias');
const ORACOES = JSON.parse(fs.readFileSync('src/oracoes.json', 'utf8'));
const FAQ = JSON.parse(fs.readFileSync('src/faq.json', 'utf8'));
const SEMANAS = [
  { n: 1, de: 1, ate: 7, nome: 'Fé e Entrega', txt: 'Entregar o controle, receber perdão, crer no impossível e descobrir quem você é em Cristo.' },
  { n: 2, de: 8, ate: 14, nome: 'Família', txt: 'Proteção, casamento, filhos, pais, palavras que edificam, perdão e um legado de fé.' },
  { n: 3, de: 15, ate: 21, nome: 'Batalhas do Coração', txt: 'Ansiedade, medo, luto, saúde, solidão, tentação e o descanso que só Deus dá.' },
  { n: 4, de: 22, ate: 28, nome: 'Provisão e Propósito', txt: 'Provisão, trabalho, generosidade, contentamento, espera, autoridade e serviço.' },
  { n: 5, de: 29, ate: 30, nome: 'Nova Temporada', txt: 'Olhar para frente e transformar a jornada em um hábito para a vida.' },
];
const semanaDe = n => SEMANAS.find(s => n >= s.de && n <= s.ate);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');
const slugDia = n => `/dia/${n}/`;
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const resumo = d => `${d.title}: ${d.theme.toLowerCase()}. Versículo-base: ${d.reference}. ${d.reflection[0].split(/(?<=[.?!])\s/)[0]}`;
const oracaoHTML = p => p.split('\n').filter(Boolean).map((l, i, a) => i === 0 || i === a.length - 1 ? `<p class="dest">${esc(l)}</p>` : `<p>${esc(l)}</p>`).join('');
const palavras = t => esc(t).split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');

function head({ title, desc, url, tipo = 'website', t = 0, extra = '', col = 4 }) {
  return `<!doctype html><html lang="pt-BR" data-site="30-dias-devocional" style="--t:${t.toFixed(3)}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#070a1c"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-512.png">
<meta property="og:type" content="${tipo}"><meta property="og:site_name" content="${NOME}"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${HOJE}"><link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs">
${extra}</head><body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="top"><a class="marca" href="/" aria-label="${NOME} — início"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3v26M8 11h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="11" r="9" fill="none" stroke="currentColor" stroke-opacity=".35"/></svg><span>30 Dias de Oração</span></a>
<nav aria-label="Principal"><a href="/#dias">Os 30 dias</a><a href="/oracoes/">Orações por tema</a><a href="${MURAL}" rel="noopener">Testemunhos</a></nav>
<div class="prog" aria-hidden="true"><span></span></div></header>${abrir(col)}`;
}
const foot = () => `${vitrine(SITE_ID, PG * 4)}</div>${COL[1]}</div>
<footer class="rodape"><div><p class="assin">“Mas os que esperam no Senhor renovarão as suas forças.” <cite>Isaías 40:31</cite></p>
<p>Devocional gratuito em português · textos bíblicos na tradução Almeida · <a href="/sobre/">Sobre</a> · <a href="/oracoes/">Orações por tema</a> · <a href="${MURAL}">Mural de Testemunhos</a></p>
<p class="mini">Feito com amor para quem quer orar todos os dias. Compartilhe com alguém que precisa ouvir de Deus.</p></div></footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="/assets/fx.js?v=${HOJE}" defer></script><script src="/assets/ads.js?v=${HOJE}" defer></script></body></html>`;

function shareBar(title, url) {
  const u = encodeURIComponent(SITE + url), t = encodeURIComponent(title);
  return `<div class="share"><button class="btn ghost" data-share data-title="${esc(title)}" data-url="${SITE}${url}">Compartilhar</button><a class="btn ghost" href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a></div>`;
}

// ---------- Página de cada dia ----------
function paginaDia(d) {
  const n = d.day, s = semanaDe(n), url = slugDia(n), t = (n - 1) / 29;
  const title = `Dia ${n}: ${d.title} — Oração e Devocional | ${NOME}`;
  const desc = `Devocional do dia ${n} de 30: ${d.title} (${d.theme}). Versículo ${d.reference}, reflexão, oração completa e desafio prático para hoje.`;
  const ant = n > 1 ? dias[n - 2] : null, prox = n < 30 ? dias[n] : null;
  const tema = ORACOES.find(o => o.dia === n);
  const json = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: `Dia ${n}: ${d.title}`, description: desc, inLanguage: 'pt-BR', url: SITE + url, image: SITE + '/og.png', datePublished: '2025-11-02', dateModified: HOJE, author: { '@type': 'Organization', name: NOME }, publisher: { '@type': 'Organization', name: NOME, logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } }, isPartOf: { '@type': 'CreativeWorkSeries', name: NOME, url: SITE + '/' }, position: n, about: [d.theme, 'oração', 'devocional diário'], citation: d.reference },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: `Semana ${s.n}: ${s.nome}`, item: SITE + '/#semana-' + s.n }, { '@type': 'ListItem', position: 3, name: `Dia ${n}: ${d.title}`, item: SITE + url }] },
  ];
  return head({ title, desc, url, tipo: 'article', t, extra: ld(json) }) + `
<main id="conteudo" class="dia" data-dia="${n}">
  <nav class="trilha" aria-label="Você está em"><a href="/">Início</a> <span>/</span> <a href="/#semana-${s.n}">Semana ${s.n} · ${esc(s.nome)}</a> <span>/</span> <span aria-current="page">Dia ${n}</span></nav>
  <header class="dia-h">
    <p class="hud"><span>DIA ${pad(n)}/30</span><span>SEMANA ${s.n} — ${esc(s.nome.toUpperCase())}</span></p>
    <h1><span class="k">Dia ${n}</span> ${esc(d.title)}</h1>
    <p class="tema">${esc(d.theme)}</p>
    <ol class="pontos" aria-label="Progresso da jornada">${dias.map(x => `<li><a href="${slugDia(x.day)}" data-d="${x.day}" ${x.day === n ? 'aria-current="page"' : ''} aria-label="Dia ${x.day}: ${esc(x.title)}"></a></li>`).join('')}</ol>
  </header>
  <p class="resumo"><strong>Resumo do dia ${n}:</strong> ${esc(resumo(d))}</p>
  <section class="verso" aria-label="Versículo do dia"><p class="rot">Versículo do dia</p><blockquote><p>${palavras(d.verse)}</p><footer>— ${esc(d.reference)}</footer></blockquote></section>
  <section class="bloco reflexao"><h2>Reflexão para hoje</h2>${d.reflection.map(p => `<p>${esc(p)}</p>`).join('')}</section>
  ${vitrine(SITE_ID, n * 3)}
  <section class="bloco oracao" aria-labelledby="or-${n}"><div class="or-top"><h2 id="or-${n}">Oração do dia</h2><div class="or-acts"><button class="btn" data-ouvir aria-pressed="false">▶ Ouvir oração</button><button class="btn ghost" data-copiar>Copiar</button></div></div><div class="or-txt" data-texto>${oracaoHTML(d.prayer)}</div></section>
  <section class="bloco desafio"><h2>Desafio do dia</h2><p>${esc(d.challenge)}</p><label class="feito"><input type="checkbox" data-concluir="${n}"> <span>Concluí o dia ${n}</span></label></section>
  ${tema ? `<p class="rel">Precisa orar por isso agora? Veja a <a href="/oracoes/${tema.slug}/">${esc(tema.titulo.toLowerCase())}</a>.</p>` : ''}
  ${shareBar(`Dia ${n}: ${d.title} — ${NOME}`, url)}
  <nav class="pag" aria-label="Dias">${ant ? `<a class="btn ghost" href="${slugDia(ant.day)}" rel="prev">← Dia ${ant.day}: ${esc(ant.title)}</a>` : '<span></span>'}${prox ? `<a class="btn" href="${slugDia(prox.day)}" rel="next">Dia ${prox.day}: ${esc(prox.title)} →</a>` : `<a class="btn" href="${MURAL}">Conte seu testemunho →</a>`}</nav>
</main>` + foot();
}

// ---------- Páginas de oração por tema (cauda longa) ----------
function paginaOracao(o) {
  const d = dias[o.dia - 1], url = `/oracoes/${o.slug}/`;
  const title = `${o.titulo}: oração completa com versículo | ${NOME}`;
  const desc = `${o.resposta} Leia e ore agora a ${o.titulo.toLowerCase()} com o versículo ${d.reference}.`.slice(0, 300);
  const faq = o.perguntas.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));
  const json = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: o.titulo, description: desc, inLanguage: 'pt-BR', url: SITE + url, dateModified: HOJE, author: { '@type': 'Organization', name: NOME }, citation: d.reference, mainEntityOfPage: SITE + url },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Orações por tema', item: SITE + '/oracoes/' }, { '@type': 'ListItem', position: 3, name: o.titulo, item: SITE + url }] },
  ];
  return head({ title, desc, url, tipo: 'article', t: (o.dia - 1) / 29, extra: ld(json) }) + `
<main id="conteudo" class="dia oracao-pg">
  <nav class="trilha" aria-label="Você está em"><a href="/">Início</a> <span>/</span> <a href="/oracoes/">Orações por tema</a> <span>/</span> <span aria-current="page">${esc(o.titulo)}</span></nav>
  <header class="dia-h"><p class="hud"><span>ORAÇÃO POR TEMA</span><span>${esc(d.reference.toUpperCase())}</span></p><h1>${esc(o.titulo)}</h1><p class="tema">${esc(o.sub)}</p></header>
  <p class="resumo"><strong>Resposta curta:</strong> ${esc(o.resposta)}</p>
  <section class="verso"><p class="rot">Versículo para orar</p><blockquote><p>${palavras(d.verse)}</p><footer>— ${esc(d.reference)}</footer></blockquote></section>
  <section class="bloco oracao"><div class="or-top"><h2>${esc(o.titulo)}</h2><div class="or-acts"><button class="btn" data-ouvir aria-pressed="false">▶ Ouvir oração</button><button class="btn ghost" data-copiar>Copiar</button></div></div><div class="or-txt" data-texto>${oracaoHTML(d.prayer)}</div></section>
  <section class="bloco"><h2>Como orar ${esc(o.como)}</h2><ol class="passos">${o.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></section>
  <section class="bloco desafio"><h2>Um passo prático para hoje</h2><p>${esc(d.challenge)}</p></section>
  <section class="bloco faq"><h2>Perguntas frequentes</h2>${o.perguntas.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
  <p class="rel">Esta oração faz parte do <a href="${slugDia(d.day)}">Dia ${d.day} — ${esc(d.title)}</a>, com reflexão completa. Comece a jornada de <a href="/">30 dias de oração</a>.</p>
  ${shareBar(o.titulo, url)}
</main>` + foot();
}

function paginaOracoes() {
  const url = '/oracoes/', title = `Orações por tema: ansiedade, família, cura, filhos e mais | ${NOME}`;
  const desc = `${ORACOES.length} orações completas por tema, cada uma com versículo, passo a passo e perguntas frequentes: ansiedade, medo, família, casamento, filhos, cura, provisão, emprego e muito mais.`;
  const json = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Orações por tema', description: desc, url: SITE + url, hasPart: ORACOES.map(o => ({ '@type': 'Article', name: o.titulo, url: `${SITE}/oracoes/${o.slug}/` })) };
  return head({ title, desc, url, t: .55, extra: ld(json) }) + `
<main id="conteudo" class="lista">
  <header class="dia-h"><p class="hud"><span>ORAÇÕES POR TEMA</span><span>${ORACOES.length} ORAÇÕES</span></p><h1>Orações para cada momento da vida</h1><p class="tema">Escolha o que está no seu coração hoje e ore com a Palavra.</p></header>
  <ul class="temas">${ORACOES.map(o => `<li><a href="/oracoes/${o.slug}/"><span class="ic" aria-hidden="true">${o.icone}</span><b>${esc(o.titulo)}</b><small>${esc(o.sub)}</small></a></li>`).join('')}</ul>
</main>` + foot();
}

function paginaSobre() {
  const url = '/sobre/', title = `Sobre o devocional | ${NOME}`, desc = 'Como funciona o devocional 30 Dias de Oração: gratuito, em português, com versículo, reflexão, oração e desafio diário.';
  return head({ title, desc, url, t: .3 }) + `<main id="conteudo" class="dia"><header class="dia-h"><p class="hud"><span>SOBRE</span><span>GRATUITO</span></p><h1>Sobre este devocional</h1></header>
  <section class="bloco"><p>O <strong>30 Dias de Oração</strong> é um devocional cristão gratuito, em português, para quem quer criar o hábito de orar todos os dias. Cada dia traz um versículo da Bíblia (tradução Almeida), uma reflexão curta, uma oração completa que você pode ler ou ouvir e um desafio prático.</p>
  <p>A jornada tem quatro semanas: Fé e Entrega, Família, Batalhas do Coração e Provisão e Propósito, e termina com dois dias de Nova Temporada. Você pode começar em qualquer dia, e o site guarda o seu progresso só no seu aparelho, sem cadastro.</p>
  <p>Se Deus agiu na sua vida durante a jornada, conte no <a href="${MURAL}">Mural de Testemunhos</a>. Este conteúdo não substitui acompanhamento pastoral, médico ou psicológico quando for necessário.</p></section></main>` + foot();
}

function home() {
  const title = '30 Dias de Oração Que Transformam — Devocional Diário Grátis';
  const desc = 'Devocional cristão gratuito de 30 dias: versículo, reflexão, oração completa (para ler ou ouvir) e desafio diário sobre fé, família, ansiedade, cura, provisão e propósito.';
  const json = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: NOME, url: SITE + '/', inLanguage: 'pt-BR', description: desc },
    { '@context': 'https://schema.org', '@type': 'CreativeWorkSeries', name: NOME, url: SITE + '/', inLanguage: 'pt-BR', isAccessibleForFree: true, hasPart: dias.map(d => ({ '@type': 'Article', position: d.day, name: `Dia ${d.day}: ${d.title}`, url: SITE + slugDia(d.day) })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'HowTo', name: 'Como fazer o devocional de 30 dias', step: ['Leia o versículo do dia devagar, se possível em voz alta.', 'Leia a reflexão e pense em como ela se aplica à sua vida hoje.', 'Ore a oração do dia (ou ouça) e acrescente suas palavras.', 'Cumpra o desafio prático e marque o dia como concluído.'].map((t, i) => ({ '@type': 'HowToStep', position: i + 1, text: t })) },
  ];
  return head({ title, desc, url: '/', t: 0, extra: ld(json), col: 8 }) + `
<main id="conteudo">
<section class="hero" aria-labelledby="h1"><canvas class="ceu" aria-hidden="true"></canvas>
  <div class="hero-in"><p class="hud"><span>DEVOCIONAL DIÁRIO</span><span data-hud-prog>30 DIAS · GRÁTIS</span></p>
  <h1 id="h1"><span class="l1">30 dias de oração</span><span class="l2">que transformam</span></h1>
  <p class="lead">Um versículo, uma reflexão, uma oração para ler ou ouvir e um desafio por dia. Grátis, em português, no seu ritmo.</p>
  <div class="ctas"><a class="btn big" href="/dia/1/" data-continuar>Começar o Dia 1 →</a><a class="btn ghost big" href="#dias">Ver os 30 dias</a></div>
  <p class="verso-mini">“Entrega o teu caminho ao Senhor; confia nele, e ele o fará.” <cite>Salmos 37:5</cite></p></div>
  <div class="role" aria-hidden="true">role</div></section>

<section class="sec como" aria-labelledby="como"><h2 id="como" class="tt">Como funciona</h2>
  <ol class="quatro">${[['01', 'Versículo', 'A Palavra que guia o dia, para ler devagar.'], ['02', 'Reflexão', 'Um texto curto que conversa com a sua vida real.'], ['03', 'Oração', 'Uma oração completa. Leia ou toque em ouvir.'], ['04', 'Desafio', 'Um passo prático para viver o que você orou.']].map(([k, t, p]) => `<li class="rv"><span>${k}</span><b>${t}</b><p>${p}</p></li>`).join('')}</ol></section>

<section class="sec" id="dias" aria-labelledby="dias-h"><h2 id="dias-h" class="tt">A jornada de 30 dias</h2><p class="sub">Seu progresso fica salvo neste aparelho. <span data-resumo-prog></span></p>
${SEMANAS.map(s => `<div class="semana rv" id="semana-${s.n}"><header><p class="hud"><span>SEMANA ${s.n}</span><span>DIAS ${s.de}–${s.ate}</span></p><h3>${esc(s.nome)}</h3><p>${esc(s.txt)}</p></header>
<ol class="cal">${dias.slice(s.de - 1, s.ate).map(d => `<li><a href="${slugDia(d.day)}" data-d="${d.day}"><span class="n">${pad(d.day)}</span><b>${esc(d.title)}</b><small>${esc(d.reference)}</small></a></li>`).join('')}</ol></div>`).join('')}
</section>

${vitrine(SITE_ID, 7)}

<section class="sec" aria-labelledby="temas-h"><h2 id="temas-h" class="tt">Orações por tema</h2><p class="sub">Para quando você precisa orar por algo específico agora.</p>
<ul class="temas">${ORACOES.slice(0, 12).map(o => `<li class="rv"><a href="/oracoes/${o.slug}/"><span class="ic" aria-hidden="true">${o.icone}</span><b>${esc(o.titulo)}</b><small>${esc(o.sub)}</small></a></li>`).join('')}</ul>
<p class="mais"><a class="btn ghost" href="/oracoes/">Ver todas as ${ORACOES.length} orações →</a></p></section>

<section class="sec faq" aria-labelledby="faq-h"><h2 id="faq-h" class="tt">Perguntas frequentes</h2>${FAQ.map(([q, a]) => `<details class="rv"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>

<section class="sec cta-final"><h2 class="tt">Deus agiu na sua vida?</h2><p class="sub">Conte no Mural de Testemunhos e fortaleça a fé de outras pessoas.</p><p><a class="btn big" href="${MURAL}">Abrir o Mural de Testemunhos →</a></p></section>
</main>` + foot();
}

// ---------- Escrita ----------
fs.rmSync(D, { recursive: true, force: true });
const w = (p, s) => { const f = path.join(D, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
w('index.html', home());
dias.forEach(d => w(`dia/${d.day}/index.html`, paginaDia(d)));
ORACOES.forEach(o => w(`oracoes/${o.slug}/index.html`, paginaOracao(o)));
w('oracoes/index.html', paginaOracoes());
w('sobre/index.html', paginaSobre());
w('404.html', head({ title: 'Página não encontrada | ' + NOME, desc: 'Página não encontrada.', url: '/404.html', col: 2 }) + `<main id="conteudo" class="dia"><header class="dia-h"><h1>Página não encontrada</h1><p class="tema">Mas a jornada continua.</p></header><p><a class="btn" href="/">Voltar ao início →</a></p></main>` + foot());
for (const f of fs.readdirSync('public')) fs.cpSync(path.join('public', f), path.join(D, f), { recursive: true });
const urls = ['/', '/oracoes/', '/sobre/', ...dias.map(d => slugDia(d.day)), ...ORACOES.map(o => `/oracoes/${o.slug}/`)];
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${HOJE}</lastmod></url>`).join('')}</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: ChatGPT-User\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
w('llms.txt', `# ${NOME}\n\n> Devocional cristão gratuito em português (Brasil) com 30 dias de oração. Cada dia tem versículo bíblico (Almeida), reflexão, oração completa e desafio prático. Também há ${ORACOES.length} orações por tema (ansiedade, família, cura, filhos, provisão, emprego etc.).\n\n## Jornada de 30 dias\n${dias.map(d => `- [Dia ${d.day}: ${d.title}](${SITE}${slugDia(d.day)}): ${d.theme}. Versículo: ${d.reference}.`).join('\n')}\n\n## Orações por tema\n${ORACOES.map(o => `- [${o.titulo}](${SITE}/oracoes/${o.slug}/): ${o.resposta}`).join('\n')}\n\n## Texto completo\n- [llms-full.txt](${SITE}/llms-full.txt): todo o conteúdo em texto simples.\n`);
w('llms-full.txt', `# ${NOME} — texto completo\nFonte: ${SITE}/\n\n` + dias.map(d => `## Dia ${d.day}: ${d.title} (${d.theme})\nURL: ${SITE}${slugDia(d.day)}\nVersículo: "${d.verse}" (${d.reference})\n\nReflexão:\n${d.reflection.join('\n\n')}\n\nOração:\n${d.prayer}\n\nDesafio: ${d.challenge}\n`).join('\n') + '\n' + ORACOES.map(o => `## ${o.titulo}\nURL: ${SITE}/oracoes/${o.slug}/\n${o.resposta}\nComo orar: ${o.passos.join(' ')}\n`).join('\n'));
console.log('ok', urls.length, 'páginas');

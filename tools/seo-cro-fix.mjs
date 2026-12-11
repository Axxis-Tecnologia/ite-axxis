import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve('dist');
const icon = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23075f59'/%3E%3Cpath d='M16 46 30 16h8l12 30h-9l-2-6H27l-3 6h-8Zm14-14h7l-3-9-4 9Z' fill='%23c8f135'/%3E%3C/svg%3E">`;
const dimensions = {
  'logo-axxis.webp': [600, 494],
  'selo-totvs.png': [128, 57],
  'tela-pdv-varejonline.webp': [1200, 1141],
  'checkout-mobile-varejonline.webp': [1200, 965],
  'vo-mobile-indicadores.webp': [759, 750],
};

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const item = path.join(dir, entry.name);
    return entry.isDirectory() ? files(item) : [item];
  });
}

function mobileCssHref(file) {
  const depth = path.relative(root, path.dirname(file)).split(path.sep).filter(Boolean).length;
  return `${'../'.repeat(depth)}mobile-first.css`;
}

function improveHtml(file, source) {
  let html = source;
  if (!/rel="icon"/i.test(html)) html = html.replace('</head>', `${icon}</head>`);
  if (!/mobile-first\.css/i.test(html)) html = html.replace('</head>', `<link rel="stylesheet" href="${mobileCssHref(file)}"></head>`);
  html = html.replace(/<script\s+src="([^"]+)"(?![^>]*\bdefer\b)([^>]*)><\/script>/gi, '<script src="$1" defer$2></script>');
  html = html.replace(/<img\b([^>]*)>/gi, (tag, attrs) => {
    const src = (attrs.match(/\bsrc="([^"]+)"/i) || [])[1] || '';
    const name = path.basename(src);
    let out = tag;
    if (!/\balt="/i.test(out)) out = out.replace(/>$/, ' alt="">');
    if (dimensions[name] && !/\bwidth="/i.test(out)) {
      const [width, height] = dimensions[name];
      out = out.replace(/>$/, ` width="${width}" height="${height}">`);
    }
    if (!/\bdecoding="/i.test(out)) out = out.replace(/>$/, ' decoding="async">');
    if (!/logo-axxis|selo-totvs/i.test(src) && !/\bloading="/i.test(out)) out = out.replace(/>$/, ' loading="lazy">');
    return out;
  });
  html = html.replace(/<a\b([^>]*href="https?:\/\/[^>]+)>/gi, (tag) => {
    let out = tag;
    if (!/\btarget="_blank"/i.test(out)) out = out.replace(/>$/, ' target="_blank">');
    if (!/\brel="[^"]*noopener/i.test(out)) out = out.replace(/>$/, ' rel="noopener noreferrer">');
    return out;
  });
  return html;
}

// Pre-render segment pages so search engines and no-JS visitors receive complete content.
const segmentScript = fs.readFileSync(path.join(root, 'segmentos/segment.js'), 'utf8');
const objectSource = segmentScript.match(/const segments=(\{[\s\S]*?\n\});\nconst key=/)[1];
const context = {};
vm.runInNewContext(`segments=${objectSource}`, context);
const segments = context.segments;

for (const [key, s] of Object.entries(segments)) {
  const file = path.join(root, 'segmentos', key, 'index.html');
  let existing = fs.readFileSync(file, 'utf8');
  const head = existing.slice(0, existing.indexOf('</head>') + 7);
  const products = s.products.map((p) => `<article><b>${p[0]}</b><span>${p[1]}</span></article>`).join('');
  const benefits = s.benefits.map((b) => `<article><i aria-hidden="true">${b[0]}</i><h3>${b[1]}</h3><p>${b[2]}</p></article>`).join('');
  const features = s.features.map((f) => `<span>✓ ${f}</span>`).join('');
  const message = encodeURIComponent(`Olá, quero conhecer o VarejOnline para ${s.name}.`);
  const body = `<body data-segment="${key}"><header class="seg-head"><div class="wrap seg-nav"><a href="../../" aria-label="Axxis Tecnologia — início"><img class="seg-logo" src="../../logo-axxis.webp" alt="Axxis Tecnologia"></a><nav class="seg-links" aria-label="Navegação principal"><a href="../">Segmentos</a><a href="../../#solucoes">Soluções</a><a class="contact" href="https://wa.me/5551996558394?text=${message}">Falar com especialista</a></nav></div></header><main><section class="seg-hero"><div class="wrap seg-hero-grid"><div><div class="crumb">Início / Segmentos / ${s.name}</div><h1>Sistema para <span>${s.name.toLowerCase()}</span></h1><p class="lead">${s.title} ${s.lead}</p><div class="actions"><a class="btn primary" href="../../demonstracao/">Agendar demonstração</a><a class="btn secondary" href="#recursos">Ver funcionalidades</a></div></div><div class="retail-scene" aria-label="Exemplo de tela de vendas"><div class="scene-bar"><b>PDV · Nova venda</b><span><i></i> Caixa aberto</span></div><div class="scene-grid"><div class="catalog">${products}</div><div class="checkout"><small>VENDA ATUAL</small><strong class="checkout-total">R$ 269,80</strong><p>2 itens adicionados</p><button type="button">Receber pagamento</button></div></div></div></div></section><section class="benefits"><div class="wrap"><div class="section-title"><span class="kicker">Pensado para ${s.accent}</span><h2>Recursos que acompanham a rotina do seu segmento</h2><p>Menos controles separados e mais informação disponível para vender e decidir.</p></div><div class="benefit-grid">${benefits}</div></div></section><section class="real-product" id="recursos"><div class="wrap real-grid"><div class="content-copy"><span class="kicker">VarejOnline by TOTVS</span><h2>PDV, retaguarda e gestão no mesmo sistema.</h2><p>Acompanhe sua operação no computador ou no celular e mantenha vendas, produtos, clientes e estoque sempre conectados.</p><div class="feature-list">${features}</div></div><figure><img src="../../tela-pdv-varejonline.webp" alt="Tela do sistema VarejOnline com catálogo de produtos"><figcaption>Tela do PDV VarejOnline</figcaption></figure></div></section><section class="seg-cta"><div class="wrap cta-inner"><h2>Quer ver como funciona<br>na sua operação?</h2><a class="btn primary" href="../../demonstracao/">Solicitar demonstração</a></div></section></main><footer class="seg-footer"><div class="wrap footer-in"><img src="../../logo-axxis.webp" alt="Axxis Tecnologia"><p>Axxis Tecnologia · Canal Homologado TOTVS<br>Atendemos empresas em todo o Brasil</p></div></footer></body></html>`;
  fs.writeFileSync(file, improveHtml(file, `${head}${body}`));
}

for (const file of files(root).filter((item) => item.endsWith('.html'))) {
  let html = fs.readFileSync(file, 'utf8');
  if (path.relative(root, file) === 'index.html') {
    html = html.replace('Sistema PDV, ERP e CRM para lojas, redes e franquias. Controle vendas, estoque, financeiro, notas fiscais, TEF, PIX, cashback e fidelização com a Axxis Tecnologia.', 'Sistema PDV, ERP e CRM para lojas, redes e franquias. Controle vendas, estoque, financeiro, notas fiscais, TEF, PIX e fidelização com a Axxis.');
  }
  if (path.relative(root, file) === 'segmentos/index.html') {
    html = html.replace('https://www.axxistecnologia.com.br/segmentos/">| Axxis Tecnologia</title>', 'https://www.axxistecnologia.com.br/segmentos/">');
  }
  fs.writeFileSync(file, improveHtml(file, html));
}

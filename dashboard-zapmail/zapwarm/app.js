/* =====================================================================
   [INICIO] JS COMPONENTE 1: CONTADOR ANIMADO KPI
   ---------------------------------------------------------------------
   Cómo funciona: usa requestAnimationFrame y easing cúbico inverso
   (1 - (1-p)^3) para desacelerar suavemente al llegar al valor final.
   Limitación: si reutilizas el mismo elemento para actualizar un dato en
   vivo, guarda el valor anterior como punto de partida en vez de 0.
   ===================================================================== */
function runKpiCounters() {
  document.querySelectorAll('.kpi-value[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 900; // ms
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * ease).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
/* [FIN] JS COMPONENTE 1 */

/* =====================================================================
   [INICIO] JS COMPONENTE 2: MEDIDOR RADIAL (GAUGE)
   ---------------------------------------------------------------------
   Cómo funciona: mide el arco SVG con getTotalLength(), lo oculta con
   strokeDashoffset y en el siguiente frame lo desplaza proporcionalmente
   a (1 - score/100).
   Reutilización: pásale score entre 0 y 100; si quieres cambiar color
   según umbral, actualiza el color de #gauge-lbl o el gradiente.
   ===================================================================== */
function renderGauge(score = 85) {
  const arc = document.getElementById('gauge-arc');
  const valText = document.getElementById('gauge-val');
  const length = arc.getTotalLength();

  arc.style.strokeDasharray = length;
  arc.style.strokeDashoffset = length;

  requestAnimationFrame(() => {
    const clamped = Math.max(0, Math.min(100, score));
    arc.style.strokeDashoffset = length * (1 - clamped / 100);
    valText.textContent = clamped;
  });
}
/* [FIN] JS COMPONENTE 2 */

/* =====================================================================
   [INICIO] JS COMPONENTE 3: SANKEY SIMPLE
   ---------------------------------------------------------------------
   Cómo funciona: calcula alturas proporcionales a `total` (sent) y
   construye cintas con curvas cúbicas (C) entre columnas X fijas.
   Limitación: es un layout de 3 etapas pensado para demos/prototipos;
   si tienes ramas dinámicas o cruces complejos, mejor usa d3-sankey.
   ===================================================================== */
function renderSankey() {
  const svg = document.getElementById('sankey-svg');
  const data = { sent: 64, inbox: 51, spam: 9 };
  const total = data.sent || 1;

  const maxH = 190, topY = 35;
  const inboxH = (data.inbox / total) * maxH;
  const spamH  = (data.spam / total) * maxH;
  const gap = 16;

  svg.innerHTML = `
    <defs>
      <linearGradient id="sk-g1" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#10b981" stop-opacity="0.35"/>
      </linearGradient>
      <linearGradient id="sk-g2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#f43f5e" stop-opacity="0.35"/>
      </linearGradient>
    </defs>

    <path class="sankey-flow" fill="url(#sk-g1)"
      d="M 48 ${topY} C 200 ${topY}, 240 ${topY}, 400 ${topY} L 400 ${topY + inboxH} C 240 ${topY + inboxH}, 200 ${topY + inboxH}, 48 ${topY + inboxH} Z" />

    <path class="sankey-flow" fill="url(#sk-g2)"
      d="M 48 ${topY + inboxH} C 200 ${topY + inboxH}, 240 ${topY + inboxH + gap}, 400 ${topY + inboxH + gap} L 400 ${topY + inboxH + gap + spamH} C 240 ${topY + inboxH + gap + spamH}, 200 ${topY + maxH}, 48 ${topY + maxH} Z" />

    <path class="sankey-flow" fill="url(#sk-g1)" opacity="0.8"
      d="M 408 ${topY} L 740 ${topY} L 740 ${topY + inboxH} L 408 ${topY + inboxH} Z" />

    <path class="sankey-flow" fill="#f59e0b" opacity="0.25"
      d="M 408 ${topY + inboxH + gap} L 740 ${topY + inboxH + gap} L 740 ${topY + inboxH + gap + spamH} L 408 ${topY + inboxH + gap + spamH} Z" />

    <rect x="40"  y="${topY}" width="8" height="${maxH}" rx="4" fill="#2563eb"/>
    <rect x="400" y="${topY}" width="8" height="${inboxH}" rx="4" fill="#059669"/>
    <rect x="400" y="${topY + inboxH + gap}" width="8" height="${spamH}" rx="4" fill="#e11d48"/>
    <rect x="740" y="${topY}" width="8" height="${inboxH}" rx="4" fill="#7c3aed"/>
    <rect x="740" y="${topY + inboxH + gap}" width="8" height="${spamH}" rx="4" fill="#d97706"/>

    <text x="58"  y="${topY + maxH / 2}" font-size="13" font-weight="600" fill="#111827">Sent: ${data.sent}</text>
    <text x="418" y="${topY + inboxH / 2}" font-size="13" font-weight="600" fill="#059669">Inbox: ${data.inbox}</text>
    <text x="418" y="${topY + inboxH + gap + spamH / 2 + 4}" font-size="12" font-weight="600" fill="#e11d48">Spam: ${data.spam}</text>
    <text x="730" y="${topY + inboxH / 2}" text-anchor="end" font-size="13" font-weight="600" fill="#7c3aed">Opened: ${data.inbox}</text>
    <text x="730" y="${topY + inboxH + gap + spamH / 2 + 4}" text-anchor="end" font-size="12" font-weight="600" fill="#d97706">Rescued: ${data.spam}</text>
  `;
}
/* [FIN] JS COMPONENTE 3 */

/* =====================================================================
   [INICIO] JS COMPONENTE 4: FUNNEL HORIZONTAL
   ---------------------------------------------------------------------
   Cómo funciona: divide el ancho en N segmentos iguales y conecta cada
   altura (h1) con la del siguiente paso (h2) usando una transición
   suave en el último 35% del segmento. El mínimo de 12px evita que un
   valor cercano a 0 desaparezca del todo.
   ===================================================================== */
function renderFunnel() {
  const svg = document.getElementById('funnel-svg');
  const steps = [
    { label: 'SENT',      value: 64 },
    { label: 'DELIVERED', value: 60 },
    { label: 'INBOX',     value: 60 },
    { label: 'OPENED',    value: 57 },
    { label: 'REPLIED',   value: 2 }
  ];

  const max = steps[0].value || 1;
  const w = 800, segW = w / steps.length;
  const midY = 128, maxH = 120;

  let paths = '', labels = '';

  steps.forEach((s, i) => {
    const x1 = i * segW;
    const x2 = x1 + segW;
    const h1 = Math.max((s.value / max) * maxH, 12);
    const nextVal = steps[i + 1] ? steps[i + 1].value : s.value;
    const h2 = Math.max((nextVal / max) * maxH, 12);
    const cx = x1 + segW * 0.65;

    const d = `M ${x1} ${midY - h1/2}
               L ${cx} ${midY - h1/2}
               C ${x1 + segW*0.85} ${midY - h1/2}, ${x1 + segW*0.85} ${midY - h2/2}, ${x2} ${midY - h2/2}
               L ${x2} ${midY + h2/2}
               C ${x1 + segW*0.85} ${midY + h2/2}, ${x1 + segW*0.85} ${midY + h1/2}, ${cx} ${midY + h1/2}
               L ${x1} ${midY + h1/2} Z`;

    paths += `<path d="${d}" fill="url(#funnelGrad)" opacity="0.92" />`;
    if (i > 0) {
      paths += `<line x1="${x1}" y1="${midY - h1/2}" x2="${x1}" y2="${midY + h1/2}" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>`;
    }

    const pct = ((s.value / max) * 100).toFixed(1) + '%';
    labels += `
      <text x="${x1 + segW/2}" y="28" text-anchor="middle" font-size="11" fill="#94a3b8" font-weight="600">${s.label}</text>
      <text x="${x1 + segW/2}" y="48" text-anchor="middle" font-size="18" fill="#111827" font-weight="700">${s.value}</text>
      ${i > 0 ? `<text x="${x1 + segW/2}" y="${midY + 4}" text-anchor="middle" font-size="12" fill="#fff" font-weight="600">${pct}</text>` : ''}
    `;
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="funnelGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#4f46e5"/>
        <stop offset="50%" stop-color="#0d9488"/>
        <stop offset="100%" stop-color="#9333ea"/>
      </linearGradient>
    </defs>
    ${paths}
    ${labels}
  `;
}
/* [FIN] JS COMPONENTE 4 */

/* =====================================================================
   [INICIO] JS COMPONENTE 5: CALENDARIO HEATMAP
   ---------------------------------------------------------------------
   Cómo funciona: mapea un diccionario { dia: claseCSS } sobre los días
   1..31. Para un calendario real con mes/año, calcula el offset del
   primer día de la semana e inserta celdas vacías antes del día 1.
   ===================================================================== */
function renderCalendar() {
  const container = document.getElementById('calendar-grid');
  const daysHeader = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const activeDays = { 22: 'lvl-good', 23: 'lvl-warn' };

  let html = daysHeader.map(d => `<div class="cal-head">${d}</div>`).join('');
  for (let d = 1; d <= 31; d++) {
    const cls = activeDays[d] || '';
    html += `<div class="cal-cell ${cls}" title="Día ${d}">${d}</div>`;
  }
  container.innerHTML = html;
}
/* [FIN] JS COMPONENTE 5 */

/* =====================================================================
   [INICIO] JS COMPONENTE 6: BARRAS DE ESTADO POR PROVEEDOR
   ---------------------------------------------------------------------
   Cómo funciona: cada proveedor lleva un array `history` de 30 estados
   ('', 'good', 'warn', 'bad'). Si tu API devuelve menos días, rellena
   a la izquierda para mantener alineado el "Hoy" a la derecha.
   ===================================================================== */
function renderProviders() {
  const container = document.getElementById('providers-container');
  const providers = [
    { name: 'Gmail', pct: '82.4%', history: [...Array(28).fill(''), 'warn', 'warn'] },
    { name: 'Microsoft 365', pct: '100.0%', history: [...Array(28).fill(''), 'good', 'good'] }
  ];

  container.innerHTML = providers.map(p => `
    <div class="prov-row">
      <div class="prov-meta">
        <div class="prov-name">${p.name}</div>
        <div class="prov-pct">${p.pct}</div>
      </div>
      <div class="prov-cells">
        ${p.history.map(s => `<div class="prov-cell ${s}"></div>`).join('')}
      </div>
    </div>
  `).join('');
}
/* [FIN] JS COMPONENTE 6 */

/* =====================================================================
   [INICIO] JS COMPONENTE 7: GRÁFICA MIXTA (BARRAS + LÍNEA)
   ---------------------------------------------------------------------
   Cómo funciona: apila dos <rect> por categoría usando `maxVal` como
   techo del eje izquierdo, y en paralelo calcula los puntos de la
   polilínea (`rate` en 0..100) para superponer la tendencia.
   ===================================================================== */
function renderComboChart() {
  const svg = document.getElementById('combo-svg');
  const data = [
    { label: 'Día 1', inbox: 26, rescued: 4, rate: 87 },
    { label: 'Día 2', inbox: 24, rescued: 6, rate: 80 },
    { label: 'Día 3', inbox: 29, rescued: 3, rate: 91 },
    { label: 'Día 4', inbox: 27, rescued: 2, rate: 93 }
  ];

  const h = 180, padX = 60, padY = 20, maxVal = 35;
  const stepX = 700 / data.length;

  let bars = '', linePts = [];

  data.forEach((d, i) => {
    const x = padX + i * stepX + stepX * 0.35;
    const barW = 28;
    const inboxH = (d.inbox / maxVal) * h;
    const rescH  = (d.rescued / maxVal) * h;
    const yInbox = padY + h - inboxH;
    const yResc  = yInbox - rescH;

    bars += `
      <rect x="${x}" y="${yInbox}" width="${barW}" height="${inboxH}" rx="3" fill="#059669"/>
      <rect x="${x}" y="${yResc}"  width="${barW}" height="${rescH}"  rx="3" fill="#d97706"/>
      <text x="${x + barW/2}" y="${padY + h + 18}" text-anchor="middle" class="axis-label">${d.label}</text>
    `;

    const ly = padY + h - (d.rate / 100) * h;
    linePts.push(`${x + barW/2},${ly}`);
  });

  svg.innerHTML = `
    <line x1="${padX}" y1="${padY + h}" x2="760" y2="${padY + h}" stroke="#e5e7eb"/>
    <line x1="${padX}" y1="${padY}" x2="760" y2="${padY}" class="grid-line"/>
    <line x1="${padX}" y1="${padY + h/2}" x2="760" y2="${padY + h/2}" class="grid-line"/>
    ${bars}
    <polyline points="${linePts.join(' ')}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
    ${linePts.map(pt => {
      const [cx, cy] = pt.split(',');
      return `<circle cx="${cx}" cy="${cy}" r="4" fill="#fff" stroke="#2563eb" stroke-width="2"/>`;
    }).join('')}
  `;
}
/* [FIN] JS COMPONENTE 7 */

/* =====================================================================
   [INICIO] ARRANQUE (Ejecuta solo los componentes que uses)
   ===================================================================== */
runKpiCounters();
renderGauge(85);
renderSankey();
renderFunnel();
renderCalendar();
renderProviders();
renderComboChart();
/* [FIN] ARRANQUE */

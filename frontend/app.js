'use strict';

/* =========================================================
   IntelAgro — Aplicação (JS puro, sem dependências)
   ========================================================= */

const TYPE_LABEL = { cow: 'Bovinos', goat: 'Caprinos', sheep: 'Ovinos', pig: 'Suínos', other: 'Outros' };
const TYPE_LABEL_ONE = { cow: 'Bovino', goat: 'Caprino', sheep: 'Ovino', pig: 'Suíno', other: 'Outro' };
const STATUS_LABEL = { active: 'Ativo', sold: 'Vendido', dead: 'Morto' };
const STATUS_BADGE = { active: 'badge-success', sold: 'badge-info', dead: 'badge-neutral' };
const COST_CAT = { feed: 'Ração/Alimento', vaccine: 'Vacina', medicine: 'Remédio', animal: 'Compra de animal', other: 'Outro' };
const HEALTH_KIND = { vaccine: 'Vacina', deworming: 'Vermifugação', treatment: 'Tratamento', checkup: 'Exame', other: 'Outro' };
const HEALTH_ICON = { vaccine: 'shield', deworming: 'pill', treatment: 'heart', checkup: 'clipboard', other: 'health' };
const HEALTH_TONE = { vaccine: 'tone-info', deworming: 'tone-amber', treatment: 'tone-rose', checkup: 'tone-green', other: 'tone-neutral' };
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

/* ---------- Ícones de interface (monoline, traço arredondado) ---------- */
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>',
  herds: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
  horse: '<path d="M12 10.25c-2.1 0-3.8 1.7-3.8 3.75 0 1.9 1.55 3.15 3.8 3.15s3.8-1.25 3.8-3.15c0-2.05-1.7-3.75-3.8-3.75z"/><ellipse cx="7.3" cy="8.7" rx="1.3" ry="1.65" transform="rotate(-24 7.3 8.7)"/><ellipse cx="10.3" cy="6.3" rx="1.3" ry="1.7" transform="rotate(-8 10.3 6.3)"/><ellipse cx="13.7" cy="6.3" rx="1.3" ry="1.7" transform="rotate(8 13.7 6.3)"/><ellipse cx="16.7" cy="8.7" rx="1.3" ry="1.65" transform="rotate(24 16.7 8.7)"/>',
  health: '<path d="M2.5 12h4l2.2-5.5 3.2 11 2.3-5.5h7.3"/>',
  heart: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1Z"/>',
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M21 12h-6a2 2 0 0 0 0 4h6v-4Z"/><path d="M3 7h15"/>',
  download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.6L20 16"/><path d="M20 20v-4h-4"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r=".7" fill="currentColor" stroke="none"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  scale: '<path d="M12 3v18"/><path d="M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7a3.5 3.5 0 0 0 6 0L5 7Z"/><path d="m19 7-3 7a3.5 3.5 0 0 0 6 0l-3-7Z"/>',
  trendUp: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  trendDown: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  shield: '<path d="M12 3 5 6v5c0 4.4 3 8.2 7 10 4-1.8 7-5.6 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  pill: '<path d="m10.5 20.5-7-7a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7Z"/><path d="m8.5 8.5 7 7"/>',
  clipboard: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.2"/><path d="M9 12h6M9 16h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  leaf: '<path d="M5 20c0-8 5-14 15-15-1 10-7 15-15 15Z"/><path d="M5 20c3-5 7-8 11-10"/>'
};

function icon(name, size = 18, cls = '') {
  const body = ICONS[name] || ICONS.info;
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 18);
  });
}

/* ---------- Helpers gerais ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (v) => brl.format(Number(v) || 0);
const num = (v, digits = 1) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(Number(v) || 0);
const compactMoney = (v) => {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 1000000) return `R$ ${num(n / 1000000, 1)} mi`;
  if (Math.abs(n) >= 1000) return `R$ ${num(n / 1000, 1)} mil`;
  return `R$ ${num(n, 0)}`;
};

function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function fmtDate(iso) {
  if (!iso) return '—';
  const s = String(iso).slice(0, 10);
  const [y, m, d] = s.split('-');
  return y && m && d ? `${d}/${m}/${y}` : '—';
}
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function daysUntil(iso) {
  const d = parseISODate(iso);
  if (!d) return null;
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - base) / 86400000);
}
function fmtAge(months) {
  if (months === null || months === undefined) return '—';
  if (months < 1) return 'Menos de 1 mês';
  if (months < 12) return `${months} ${months === 1 ? 'mês' : 'meses'}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  let out = `${years} ${years === 1 ? 'ano' : 'anos'}`;
  if (rem) out += ` e ${rem} ${rem === 1 ? 'mês' : 'meses'}`;
  return out;
}
function plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }
function todayLong() {
  const d = new Date();
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
}
function safeType(type) { return ['cow', 'goat', 'sheep', 'pig', 'horse', 'other'].includes(type) ? type : 'other'; }
function typeIcon(type, cls = 'animal-icon') {
  return `<img class="${cls}" src="/static/icons/other.svg" alt="">`;
}
function statusBadge(status) {
  return `<span class="badge ${STATUS_BADGE[status] || 'badge-neutral'}">${STATUS_LABEL[status] || status}</span>`;
}
function debounce(fn, wait = 220) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}
function setBusy(btn, busy, busyLabel = 'Aguarde...') {
  if (!btn) return;
  if (busy) {
    if (!btn.dataset.originalHtml) btn.dataset.originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner spinner-sm"></span>${esc(busyLabel)}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.originalHtml) { btn.innerHTML = btn.dataset.originalHtml; delete btn.dataset.originalHtml; }
  }
}

/* ---------- API ---------- */
function translateValidation(detail) {
  const arr = Array.isArray(detail) ? detail : [detail];
  const first = arr[0] || {};
  const field = Array.isArray(first.loc) ? first.loc.filter((x) => x !== 'body' && x !== 'query').pop() : '';
  const msg = String(first.msg || 'Dados inválidos');
  let text = msg;
  if (/Field required/i.test(msg)) text = 'campo obrigatório';
  else if (/at least 1 character/i.test(msg)) text = 'não pode ficar em branco';
  else if (/greater than 0/i.test(msg)) text = 'deve ser maior que zero';
  else if (/greater than or equal to 0/i.test(msg)) text = 'não pode ser negativo';
  else if (/valid date/i.test(msg)) text = 'data inválida';
  else if (/valid number|finite number/i.test(msg)) text = 'valor numérico inválido';
  else if (/valid string/i.test(msg)) text = 'texto inválido';
  else if (/at most \d+ characters/i.test(msg)) text = 'texto muito longo';
  return field ? `Campo "${field}": ${text}` : text;
}

async function api(path, { method = 'GET', body, formData } = {}) {
  const opts = { method, headers: {} };
  if (formData) opts.body = formData;
  else if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, opts);
  } catch (err) {
    throw new Error('Não foi possível conectar ao servidor. Verifique se ele está em execução.');
  }
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).detail; } catch (err) { /* sem corpo JSON */ }
    if (!detail) detail = `Erro ${res.status} ao processar a solicitação.`;
    else if (typeof detail !== 'string') detail = translateValidation(detail);
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  const ct = res.headers.get('content-type') || '';
  return ct.includes('json') ? res.json() : res.text();
}

/* ---------- Toasts ---------- */
function toast(message, type = 'success') {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <div class="toast-msg">${esc(message)}</div>
    <button class="toast-close" type="button" aria-label="Fechar aviso">${icon('close', 14)}</button>`;
  const remove = () => {
    if (!el.isConnected) return;
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 230);
  };
  el.querySelector('.toast-close').addEventListener('click', remove);
  root.appendChild(el);
  setTimeout(remove, 4600);
  while (root.children.length > 4) root.firstElementChild.remove();
}
const toastError = (err) => toast(err && err.message ? err.message : 'Algo deu errado.', 'error');

/* ---------- Modal ---------- */
function openModal(innerHtml, { size = '', onMount, closable = true } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-card ${size}" role="dialog" aria-modal="true">
        ${innerHtml}
      </div>
    </div>`;
  const backdrop = root.firstElementChild;
  backdrop.addEventListener('mousedown', (e) => {
    if (closable && e.target === backdrop) closeModal();
  });
  hydrateIcons(root);
  document.body.classList.add('no-scroll');
  const first = root.querySelector('input:not([type="hidden"]):not([type="file"]), select, textarea');
  if (first) setTimeout(() => first.focus(), 60);
  if (onMount) onMount(root);
}
function closeModal() {
  const root = $('#modal-root');
  if (root) root.innerHTML = '';
  if (!state.drawer && document.body.classList.contains('no-scroll')) document.body.classList.remove('no-scroll');
}
function confirmDialog({ title, message, confirmLabel = 'Confirmar', tone = 'danger', onConfirm }) {
  const ico = tone === 'danger' ? 'trash' : 'alert';
  openModal(
    `
    <div class="modal-head">
      <div><h3>${esc(title)}</h3></div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <div class="confirm-body">
        <span class="confirm-icon ${tone === 'danger' ? 'tone-rose' : ''}">${icon(ico, 20)}</span>
        <p>${message}</p>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
        <button type="button" class="btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${esc(confirmLabel)}</button>
      </div>
    </div>`,
    { size: 'modal-sm', onMount(root) {
      $('#confirm-ok', root).addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        setBusy(btn, true);
        try {
          await onConfirm();
          setBusy(btn, false);
          closeModal();
        } catch (err) {
          setBusy(btn, false);
          toastError(err);
        }
      });
    } }
  );
}

/* ---------- Componentes visuais reutilizáveis ---------- */
function emptyState({ title, text = '', action = '' }) {
  return `<div class="empty">
    <h4>${esc(title)}</h4>
    ${text ? `<p>${esc(text)}</p>` : ''}
    ${action}
  </div>`;
}

function kpiCard({ label, value, sub = '', valueClass = '' }) {
  return `<div class="kpi">
    <div class="kpi-label">${esc(label)}</div>
    <div class="kpi-value ${valueClass}">${value}</div>
    <div class="kpi-sub">${sub}</div>
  </div>`;
}

function dueBadge(days) {
  if (days === null || days === undefined) return '';
  if (days < 0) return `<span class="badge badge-danger">Atrasado ${Math.abs(days)}d</span>`;
  if (days === 0) return '<span class="badge badge-warning">Vence hoje</span>';
  if (days <= 7) return `<span class="badge badge-warning">Em ${days}d</span>`;
  return `<span class="badge badge-info">Em ${days} dias</span>`;
}

function monthLabel(key) {
  const [y, m] = String(key).split('-').map(Number);
  return `${MONTHS_SHORT[(m || 1) - 1]}/${String(y).slice(2)}`;
}

function niceMax(value) {
  if (value <= 0) return 100;
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const candidates = [1, 2, 2.5, 5, 10];
  for (const c of candidates) if (c * power >= value) return c * power;
  return 10 * power;
}

/* ---------- Gráfico de fluxo de caixa (SVG) ---------- */
function cashflowChart(monthly) {
  const data = Array.isArray(monthly) ? monthly : [];
  const maxValue = Math.max(0, ...data.map((d) => Math.max(Number(d.expenses) || 0, Number(d.revenue) || 0)));
  if (!data.length || maxValue <= 0) {
    return emptyState({
      iconName: 'wallet',
      title: 'Sem movimentações nos últimos 6 meses',
      text: 'Registre gastos ou vendas para acompanhar o fluxo de caixa.'
    });
  }
  const W = 560, H = 236, left = 52, right = 10, top = 14, bottom = 30;
  const plotW = W - left - right, plotH = H - top - bottom, baseY = top + plotH;
  const max = niceMax(maxValue);
  const ticks = [0, 0.5, 1];
  const groupW = plotW / data.length;
  const barW = Math.min(18, groupW * 0.24);
  const gap = Math.min(6, groupW * 0.06);

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Fluxo de caixa dos últimos 6 meses">`;
  ticks.forEach((t) => {
    const y = baseY - t * plotH;
    svg += `<line class="chart-grid" x1="${left}" y1="${y}" x2="${W - right}" y2="${y}"/>`;
    svg += `<text class="chart-axis" x="${left - 8}" y="${y + 3}" text-anchor="end">${esc(compactMoney(max * t))}</text>`;
  });
  data.forEach((d, i) => {
    const cx = left + groupW * i + groupW / 2;
    const rev = Number(d.revenue) || 0;
    const exp = Number(d.expenses) || 0;
    const hRev = (rev / max) * plotH;
    const hExp = (exp / max) * plotH;
    const xRev = cx - barW - gap / 2;
    const xExp = cx + gap / 2;
    svg += `<g class="bar-group">
      <title>${esc(monthLabel(d.month))} — Receitas ${esc(money(rev))} • Despesas ${esc(money(exp))}</title>
      <rect x="${cx - groupW / 2}" y="${top}" width="${groupW}" height="${plotH}" fill="transparent"/>
      ${rev > 0 ? `<rect class="bar-revenue" x="${xRev.toFixed(1)}" y="${(baseY - hRev).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(hRev, 1).toFixed(1)}" rx="3"/>` : ''}
      ${exp > 0 ? `<rect class="bar-expense" x="${xExp.toFixed(1)}" y="${(baseY - hExp).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(hExp, 1).toFixed(1)}" rx="3"/>` : ''}
      <text class="chart-axis" x="${cx}" y="${H - 10}" text-anchor="middle">${esc(monthLabel(d.month))}</text>
    </g>`;
  });
  svg += `<line x1="${left}" y1="${baseY}" x2="${W - right}" y2="${baseY}" stroke="var(--line-strong)" stroke-width="1"/>`;
  svg += '</svg>';
  return svg;
}

/* ---------- Composição do rebanho ---------- */
function renderTypeBreakdown(types, activeTotal) {
  if (!types || !types.length) {
    return emptyState({
      iconName: 'herds',
      title: 'Nenhum animal ativo',
      text: 'Cadastre animais para ver a distribuição por espécie.'
    });
  }
  const max = Math.max(...types.map((t) => t.count), 1);
  const rows = types.map((t) => {
    const label = TYPE_LABEL[t.animal_type] || 'Outros';
    const pct = Math.round((t.count / max) * 100);
    return `<div class="type-row">
      <div class="type-head">
        <span class="type-ico">${typeIcon(t.animal_type)}</span>
        <span class="type-name">${esc(label)}</span>
        <span class="type-count"><strong>${t.count}</strong> ${t.count === 1 ? 'animal' : 'animais'}</span>
      </div>
      <div class="type-bar"><div class="type-bar-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');
  const total = activeTotal ?? types.reduce((acc, t) => acc + t.count, 0);
  return `<div class="type-list">${rows}</div>
    <div class="type-foot"><span>Total de animais ativos</span><strong>${total}</strong></div>`;
}

/* ---------- Visão geral (dashboard) ---------- */
function dashAlertRow(a) {
  const subject = `${a.subject_name}${a.subject_type === 'horse' ? ' (cavalo)' : ''}${a.herd_name ? ` · ${a.herd_name}` : ''}`;
  return `<div class="list-row">
    <div class="row-main">
      <div class="row-title">${esc(a.description)}</div>
      <div class="row-sub">${esc(subject)} · ${esc(HEALTH_KIND[a.kind] || a.kind)} · dose em ${fmtDate(a.next_due)}</div>
    </div>
    <div class="row-end">${dueBadge(a.days_left)}</div>
    <div class="row-actions">
      <button type="button" class="btn-icon" data-action="complete-health" data-id="${a.id}" title="Marcar dose como concluída" aria-label="Concluir dose"></button>
    </div>
  </div>`;
}

function recentRow(item) {
  const isSale = item.kind === 'sale';
  const amountCls = isSale ? 'amount amount-pos' : 'amount amount-neg';
  return `<div class="list-row">
    <div class="row-main">
      <div class="row-title">${esc(item.description)}</div>
      <div class="row-sub">${esc(item.context || '—')} · ${fmtDate(item.date)}</div>
    </div>
    <div class="row-end"><span class="${amountCls}">${isSale ? '+' : '−'} ${esc(money(item.amount))}</span></div>
  </div>`;
}

async function renderDashboard() {
  $('#dash-date').textContent = todayLong();
  const ov = await api('/overview');
  const setMeta = (sel, text) => {
    const el = $(sel);
    if (el) el.textContent = text;
  };
  setMeta('#home-meta-herds', `${plural(ov.herd_count, 'rebanho', 'rebanhos')} · ${plural(ov.animal_count, 'animal', 'animais')}`);
  setMeta('#home-meta-horses', `${ov.active_horse_count} ${ov.active_horse_count === 1 ? 'ativo' : 'ativos'} de ${plural(ov.horse_count, 'cavalo', 'cavalos')}`);
  setMeta('#home-meta-health', ov.alerts.length
    ? plural(ov.alerts.length, 'alerta sanitário', 'alertas sanitários')
    : 'Nenhum alerta sanitário');
  setMeta('#home-meta-finance', `Resultado ${money(ov.total_profit)}`);
}

/* =========================================================
   Estado da aplicação
   ========================================================= */
const state = {
  view: 'dashboard',
  currentHerdId: null,
  herdDetail: null,
  herdTab: 'animals',
  herdsFilter: { type: 'all', search: '' },
  animalFilter: { status: 'all', search: '' },
  horseFilter: { status: 'all', search: '' },
  healthFilter: { status: 'all', search: '' },
  financeFilter: 'all',
  financeLimit: 30,
  drawer: null,
  _herds: []
};

const VIEW_META = {
  dashboard: { title: 'Início' },
  herds: { title: 'Rebanhos' },
  herd: { title: 'Rebanho' },
  horses: { title: 'Cavalos' },
  health: { title: 'Sanidade' },
  finance: { title: 'Financeiro' }
};

function setTopbar(title) {
  $('#page-title').textContent = title;
  document.title = `${title} — IntelAgro`;
}
function closeSidebar() { document.body.classList.remove('sidebar-open'); }

async function navigate(view, opts = {}) {
  if (view === 'herd' && opts.herdId) state.currentHerdId = opts.herdId;
  if (view === 'herd' && !state.currentHerdId) { view = 'herds'; }
  if (state.drawer) closeDrawer(false);
  state.view = view;
  closeSidebar();
  $$('.section').forEach((s) => s.classList.toggle('active', s.id === `section-${view}`));
  const meta = VIEW_META[view] || VIEW_META.dashboard;
  setTopbar(meta.title);
  const activeNav = view === 'herd' ? 'herds' : view;
  $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.nav === activeNav));
  try {
    if (view === 'dashboard') await renderDashboard();
    else if (view === 'herds') await renderHerds();
    else if (view === 'herd') await renderHerdDetail(state.currentHerdId);
    else if (view === 'horses') await renderHorses();
    else if (view === 'health') await renderHealth();
    else if (view === 'finance') await renderFinance();
  } catch (err) {
    toastError(err);
  }
  window.scrollTo(0, 0);
}

/* =========================================================
   Rebanhos — listagem
   ========================================================= */
function herdCard(h, fin) {
  const f = fin || { animal_count: h.animal_count, active_count: 0, sold_count: 0, expenses: 0, revenue: 0, profit: 0 };
  const sold = f.sold_count > 0 ? ` · ${f.sold_count} ${f.sold_count === 1 ? 'vendido' : 'vendidos'}` : '';
  return `<article class="herd-card">
    <div class="herd-card-top">
      <span class="herd-type">${typeIcon(h.animal_type)}${esc(TYPE_LABEL[h.animal_type] || 'Outros')}</span>
      <div class="herd-card-menu">
        <button type="button" class="btn-icon" data-action="edit-herd" data-id="${h.id}" title="Editar rebanho" aria-label="Editar ${esc(h.name)}">${icon('edit', 15)}</button>
        <button type="button" class="btn-icon btn-icon-danger" data-action="delete-herd" data-id="${h.id}" title="Excluir rebanho" aria-label="Excluir ${esc(h.name)}">${icon('trash', 15)}</button>
      </div>
    </div>
    <h3 class="herd-name">${esc(h.name)}</h3>
    <p class="herd-notes">${h.notes ? esc(h.notes) : 'Sem observações'}</p>
    <div class="herd-stats">
      <div>
        <span>Animais</span>
        <strong>${f.animal_count}</strong>
        <small>${f.active_count} ${f.active_count === 1 ? 'ativo' : 'ativos'}${sold}</small>
      </div>
      <div>
        <span>Resultado</span>
        <strong class="${f.profit >= 0 ? 'pos' : 'neg'}">${esc(money(f.profit))}</strong>
        <small>Receita ${esc(money(f.revenue))}</small>
      </div>
    </div>
    <button type="button" class="btn btn-ghost btn-block" data-action="open-herd" data-id="${h.id}">Abrir rebanho</button>
  </article>`;
}

async function renderHerds() {
  const [herds, ov] = await Promise.all([api('/herds'), api('/overview')]);
  state._herds = herds;
  const finMap = new Map(ov.herds.map((f) => [f.id, f]));

  const typeCounts = {};
  herds.forEach((h) => { typeCounts[h.animal_type] = (typeCounts[h.animal_type] || 0) + 1; });
  const types = ['cow', 'goat', 'sheep', 'pig', 'other'].filter((t) => typeCounts[t]);
  if (state.herdsFilter.type !== 'all' && !typeCounts[state.herdsFilter.type]) state.herdsFilter.type = 'all';
  const chips = [
    `<button type="button" class="chip ${state.herdsFilter.type === 'all' ? 'active' : ''}" data-action="herd-type-filter" data-type="all">Todos <span>${herds.length}</span></button>`,
    ...types.map((t) => `<button type="button" class="chip ${state.herdsFilter.type === t ? 'active' : ''}" data-action="herd-type-filter" data-type="${t}">${esc(TYPE_LABEL[t])} <span>${typeCounts[t]}</span></button>`)
  ].join('');
  $('#herd-type-filters').innerHTML = chips;

  const term = state.herdsFilter.search.trim().toLowerCase();
  const filtered = herds.filter((h) => {
    if (state.herdsFilter.type !== 'all' && h.animal_type !== state.herdsFilter.type) return false;
    if (term && !(`${h.name} ${h.notes || ''}`.toLowerCase().includes(term))) return false;
    return true;
  });
  $('#herd-search').value = state.herdsFilter.search;

  if (!herds.length) {
    $('#herds-grid').innerHTML = emptyState({
      title: 'Nenhum rebanho cadastrado',
      text: 'Use "Novo rebanho" para cadastrar o primeiro.'
    });
    return;
  }
  if (!filtered.length) {
    $('#herds-grid').innerHTML = emptyState({
      iconName: 'search',
      title: 'Nenhum rebanho encontrado',
      text: 'Ajuste a busca ou o filtro de espécie.'
    });
    return;
  }
  $('#herds-grid').innerHTML = filtered.map((h) => herdCard(h, finMap.get(h.id))).join('');
}

/* ---------- Modal de rebanho (criar / editar) ---------- */
function openHerdModal(herd = null) {
  const editing = Boolean(herd);
  const typeOptions = ['cow', 'goat', 'sheep', 'pig', 'other'].map((t) =>
    `<option value="${t}" ${herd && herd.animal_type === t ? 'selected' : ''}>${esc(TYPE_LABEL[t])} (${TYPE_LABEL_ONE[t].toLowerCase()})</option>`
  ).join('');
  openModal(`
    <div class="modal-head">
      <div>
        <h3>${editing ? 'Editar rebanho' : 'Novo rebanho'}</h3>
        <p>${editing ? 'Atualize as informações do rebanho.' : 'Agrupe os animais por espécie e propriedade.'}</p>
      </div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="herd" id="herd-form" autocomplete="off">
        <input type="hidden" name="id" value="${editing ? herd.id : ''}">
        <div class="field">
          <label for="herd-name">Nome do rebanho</label>
          <input class="input" id="herd-name" name="name" type="text" required maxlength="100" placeholder="Ex: Gado Nelore, Pasto do Rio..." value="${editing ? esc(herd.name) : ''}">
        </div>
        <div class="field">
          <label for="herd-type">Espécie do rebanho</label>
          <select class="input" id="herd-type" name="animal_type">${typeOptions}</select>
          <span class="form-hint">Cavalos possuem cadastro próprio e independente de rebanhos.</span>
        </div>
        <div class="field">
          <label for="herd-notes">Observações (opcional)</label>
          <textarea class="input" id="herd-notes" name="notes" rows="3" maxlength="500" placeholder="Localização, finalidade (corte/leite), manejos...">${editing && herd.notes ? esc(herd.notes) : ''}</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">${editing ? 'Salvar alterações' : 'Criar rebanho'}</button>
        </div>
      </form>
    </div>`);
}

async function submitHerdForm(form) {
  const fd = new FormData(form);
  const id = fd.get('id');
  const name = String(fd.get('name') || '').trim();
  const notes = String(fd.get('notes') || '').trim();
  if (!name) { toast('Informe o nome do rebanho.', 'error'); return; }
  const payload = { name, animal_type: fd.get('animal_type'), notes: notes || null };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    if (id) {
      await api(`/herds/${id}`, { method: 'PUT', body: payload });
      toast('Rebanho atualizado.');
      closeModal();
      if (state.view === 'herd' && Number(id) === Number(state.currentHerdId)) await renderHerdDetail(Number(id));
      else if (state.view === 'herds') await renderHerds();
      else if (state.view === 'dashboard') await renderDashboard();
    } else {
      const created = await api('/herds', { method: 'POST', body: payload });
      toast(`Rebanho "${created.name}" criado.`);
      closeModal();
      await navigate('herd', { herdId: created.id });
    }
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteHerd(id) {
  const known = (state.herdDetail && state.herdDetail.herd.id === id ? state.herdDetail.herd : null)
    || state._herds.find((h) => h.id === id)
    || null;
  const name = known ? known.name : 'este rebanho';
  const count = known && known.animal_count ? Number(known.animal_count) : null;
  const extra = count ? ` e ${plural(count, 'animal cadastrado', 'animais cadastrados')}` : '';
  confirmDialog({
    title: 'Excluir rebanho',
    message: `Tem certeza que deseja excluir <strong>${esc(name)}</strong>? Todos os gastos, vendas, pesagens e registros sanitários${extra} serão removidos permanentemente. Esta ação não pode ser desfeita.`,
    confirmLabel: 'Excluir rebanho',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/herds/${id}`, { method: 'DELETE' });
      toast('Rebanho excluído.');
      state.herdDetail = null;
      if (state.view === 'herd') await navigate('herds');
      else await renderHerds();
    }
  });
}

/* =========================================================
   Detalhe do rebanho
   ========================================================= */
function currentHerdData() { return state.herdDetail; }

function switchHerdTab(tab) {
  state.herdTab = tab;
  $$('#herd-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  ['animals', 'costs', 'sales'].forEach((t) => {
    const panel = $(`#herd-panel-${t}`);
    if (panel) panel.classList.toggle('active', t === tab);
  });
}

async function renderHerdDetail(herdId) {
  if (!herdId) { await navigate('herds'); return; }
  let herd, animals, costs, salesAll, fin;
  try {
    [herd, animals, costs, salesAll, fin] = await Promise.all([
      api(`/herds/${herdId}`),
      api(`/animals?herd_id=${herdId}`),
      api(`/costs?herd_id=${herdId}`),
      api('/sales'),
      api(`/financial/${herdId}`)
    ]);
  } catch (err) {
    toastError(err);
    await navigate('herds');
    return;
  }
  const ids = new Set(animals.map((a) => a.id));
  const sales = salesAll.filter((s) => ids.has(s.animal_id));
  state.herdDetail = { herd, animals, costs, sales, fin };
  state.currentHerdId = herdId;
  setTopbar('Rebanho');

  const editHerdBtn = $('#btn-edit-herd');
  const deleteHerdBtn = $('#btn-delete-herd');
  if (editHerdBtn) editHerdBtn.dataset.id = herd.id;
  if (deleteHerdBtn) deleteHerdBtn.dataset.id = herd.id;

  $('#herd-detail-icon').innerHTML = typeIcon(herd.animal_type);
  $('#herd-detail-name').textContent = herd.name;
  $('#herd-detail-chip').innerHTML = `<span class="badge badge-neutral">${esc(TYPE_LABEL[herd.animal_type] || 'Outros')}</span>`;
  $('#herd-detail-meta').innerHTML = `Criado em ${fmtDate(herd.created_at)} · ${plural(herd.animal_count, 'animal cadastrado', 'animais cadastrados')}${herd.notes ? ` · ${esc(herd.notes)}` : ''}`;

  $('#herd-kpis').innerHTML = [
    kpiCard({
      label: 'Animais ativos', value: fin.active_count, iconName: 'herds', tone: '',
      sub: `${fin.animal_count} no total • ${fin.sold_count} ${fin.sold_count === 1 ? 'vendido' : 'vendidos'}`
    }),
    kpiCard({
      label: 'Receita', value: esc(money(fin.total_revenue)), iconName: 'trendUp', tone: 'tone-info',
      sub: `${plural(sales.length, 'venda registrada', 'vendas registradas')}`
    }),
    kpiCard({
      label: 'Despesas', value: esc(money(fin.total_expenses)), iconName: 'wallet', tone: 'tone-earth',
      sub: `${plural(costs.length, 'lançamento', 'lançamentos')} (inclui compras de animais)`
    }),
    kpiCard({
      label: 'Resultado', value: esc(money(fin.profit)), iconName: fin.profit >= 0 ? 'trendUp' : 'trendDown',
      tone: fin.profit >= 0 ? '' : 'tone-rose', valueClass: fin.profit >= 0 ? 'pos' : 'neg',
      sub: 'Receitas menos despesas do rebanho'
    })
  ].join('');

  $('#tab-count-animals').textContent = animals.length;
  $('#tab-count-costs').textContent = costs.length;
  $('#tab-count-sales').textContent = sales.length;

  const costDate = $('#cost-date');
  if (costDate && !costDate.value) costDate.value = todayISO();
  const costAnimal = $('#cost-animal');
  if (costAnimal) {
    costAnimal.innerHTML = `<option value="">Todo o rebanho</option>` + animals.map((a) =>
      `<option value="${a.id}">${esc(a.name)}${a.status !== 'active' ? ` (${STATUS_LABEL[a.status] || a.status})` : ''}</option>`
    ).join('');
    costAnimal.value = '';
  }

  renderHerdAnimals();
  renderHerdCosts();
  renderHerdSales();
  switchHerdTab(state.herdTab);
  hydrateIcons($('#section-herd'));
}

function herdAnimalRow(a, herd) {
  const thumb = a.photo_path
    ? `<span class="animal-thumb"><img class="thumb-img" src="${esc(a.photo_path)}" alt="Foto de ${esc(a.name)}"></span>`
    : `<span class="animal-thumb">${typeIcon(herd.animal_type)}</span>`;
  const meta = [
    `<span>Peso: <strong>${a.latest_weight != null ? `${num(a.latest_weight)} kg` : '—'}</strong></span>`,
    `<span>Idade: <strong>${esc(fmtAge(a.age_months))}</strong></span>`,
    a.purchase_date ? `<span>Compra: <strong>${fmtDate(a.purchase_date)}</strong></span>` : '',
    Number(a.purchase_cost) > 0 ? `<span>Custo: <strong>${esc(money(a.purchase_cost))}</strong>${a.related_cost_id ? ' (lançado no financeiro)' : ''}</span>` : ''
  ].filter(Boolean).join('<span class="meta-sep">·</span>');
  const sold = a.status === 'sold'
    ? `<div class="sold-note">Vendido${a.sold_date ? ` em ${fmtDate(a.sold_date)}` : ''}${a.sold_price != null ? ` por ${esc(money(a.sold_price))}` : ''}${a.buyer ? ` · Comprador: ${esc(a.buyer)}` : ''}</div>`
    : '';
  return `<article class="animal-card">
    ${thumb}
    <div class="animal-info">
      <div class="animal-title-row">
        <h4>${esc(a.name)}</h4>
        ${statusBadge(a.status)}
      </div>
      <div class="animal-sub">${a.breed ? esc(a.breed) : 'Raça não informada'}</div>
      <div class="animal-meta">${meta}</div>
      ${sold}
    </div>
    <div class="animal-actions">
      <button type="button" class="btn btn-ghost btn-sm" data-action="open-animal" data-id="${a.id}">Abrir ficha</button>
      ${a.status === 'active' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="sell-animal" data-id="${a.id}" data-name="${esc(a.name)}">Vender</button>` : ''}
      <button type="button" class="btn-icon" data-action="edit-animal" data-id="${a.id}" title="Editar animal" aria-label="Editar ${esc(a.name)}">${icon('edit', 15)}</button>
      <button type="button" class="btn-icon btn-icon-danger" data-action="delete-animal" data-id="${a.id}" title="Excluir animal" aria-label="Excluir ${esc(a.name)}">${icon('trash', 15)}</button>
    </div>
  </article>`;
}

function renderHerdAnimals() {
  const data = state.herdDetail;
  if (!data) return;
  const { herd, animals } = data;
  const counts = {
    all: animals.length,
    active: animals.filter((a) => a.status === 'active').length,
    sold: animals.filter((a) => a.status === 'sold').length,
    dead: animals.filter((a) => a.status === 'dead').length
  };
  const chips = [
    ['all', 'Todos'], ['active', 'Ativos'], ['sold', 'Vendidos'], ['dead', 'Mortos']
  ].map(([key, label]) =>
    `<button type="button" class="chip ${state.animalFilter.status === key ? 'active' : ''}" data-action="animal-status-filter" data-status="${key}">${label} <span>${counts[key]}</span></button>`
  ).join('');
  $('#animal-status-filters').innerHTML = chips;
  $('#animal-search').value = state.animalFilter.search;

  if (!animals.length) {
    $('#herd-animals').innerHTML = emptyState({
      title: 'Nenhum animal neste rebanho',
      text: 'Use "Novo animal" para cadastrar o primeiro.'
    });
    return;
  }
  const term = state.animalFilter.search.trim().toLowerCase();
  const filtered = animals.filter((a) => {
    if (state.animalFilter.status !== 'all' && a.status !== state.animalFilter.status) return false;
    if (term && !(`${a.name} ${a.breed || ''}`.toLowerCase().includes(term))) return false;
    return true;
  });
  $('#herd-animals').innerHTML = filtered.length
    ? filtered.map((a) => herdAnimalRow(a, herd)).join('')
    : emptyState({ title: 'Nenhum animal encontrado', text: 'Ajuste o filtro ou a busca.' });
}

function renderHerdCosts() {
  const data = state.herdDetail;
  if (!data) return;
  const { animals, costs } = data;
  const linked = new Set(animals.filter((a) => a.related_cost_id).map((a) => a.related_cost_id));
  const names = new Map(animals.map((a) => [a.id, a.name]));
  if (!costs.length) {
    $('#herd-costs').innerHTML = `<div class="mini-empty">Nenhum gasto registrado neste rebanho. Use o formulário ao lado para lançar ração, vacinas, remédios e outros custos.</div>`;
    return;
  }
  $('#herd-costs').innerHTML = `<div class="list-stack">${costs.map((c) => {
    const isLinked = linked.has(c.id);
    const catLabel = COST_CAT[c.category] || c.category;
    const animalName = c.animal_id ? names.get(c.animal_id) : null;
    return `<div class="list-row">
      <div class="row-main">
        <div class="row-title">${esc(c.description)}${isLinked ? ' <span class="badge badge-neutral">Automático</span>' : ''}</div>
        <div class="row-sub">${fmtDate(c.date)} · ${esc(catLabel)}${animalName ? ` · ${esc(animalName)}` : ''}${c.notes ? ` · ${esc(c.notes)}` : ''}</div>
      </div>
      <div class="row-end"><span class="amount amount-neg">− ${esc(money(c.amount))}</span></div>
      ${isLinked ? '' : `<div class="row-actions">
        <button type="button" class="btn-icon" data-action="edit-cost" data-id="${c.id}" title="Editar gasto" aria-label="Editar gasto">${icon('edit', 15)}</button>
        <button type="button" class="btn-icon btn-icon-danger" data-action="delete-cost" data-id="${c.id}" data-label="${esc(c.description)}" title="Excluir gasto" aria-label="Excluir gasto">${icon('trash', 15)}</button>
      </div>`}
    </div>`;
  }).join('')}</div>`;
}

function renderHerdSales() {
  const data = state.herdDetail;
  if (!data) return;
  const { animals, sales } = data;
  const names = new Map(animals.map((a) => [a.id, a.name]));
  if (!sales.length) {
    $('#herd-sales').innerHTML = emptyState({
      iconName: 'tag',
      title: 'Nenhuma venda neste rebanho',
      text: 'Abra a ficha de um animal ativo e use Vender para registrar uma venda.'
    });
    return;
  }
  $('#herd-sales').innerHTML = `<div class="list-stack">${sales.map((s) => {
    const name = names.get(s.animal_id) || 'Animal';
    return `<div class="list-row">
      <div class="row-main">
        <div class="row-title">Venda de ${esc(name)}</div>
        <div class="row-sub">${fmtDate(s.date)}${s.buyer ? ` · Comprador: ${esc(s.buyer)}` : ''}${s.notes ? ` · ${esc(s.notes)}` : ''}</div>
      </div>
      <div class="row-end"><span class="amount amount-pos">+ ${esc(money(s.amount))}</span></div>
      <div class="row-actions">
        <button type="button" class="btn-icon btn-icon-danger" data-action="delete-sale" data-id="${s.id}" data-label="Venda de ${esc(name)}" title="Excluir venda" aria-label="Excluir venda">${icon('trash', 15)}</button>
      </div>
    </div>`;
  }).join('')}</div>`;
}

async function refreshCurrentView() {
  if (state.drawer) return; // drawer aberto: quem chamou já atualiza o drawer e recarrega a base
  await reloadBaseView();
}

async function reloadBaseView() {
  const v = state.view;
  if (v === 'dashboard') await renderDashboard();
  else if (v === 'herds') await renderHerds();
  else if (v === 'herd' && state.currentHerdId) await renderHerdDetail(state.currentHerdId);
  else if (v === 'horses') await renderHorses();
  else if (v === 'health') await renderHealth();
  else if (v === 'finance') await renderFinance();
}

/* =========================================================
   Animais — modal, venda, exclusão
   ========================================================= */
function ensureHerdDetail() {
  if (!state.herdDetail || state.herdDetail.herd.id !== state.currentHerdId) {
    toast('Abra um rebanho antes de cadastrar animais.', 'error');
    return null;
  }
  return state.herdDetail;
}

async function openAnimalModal(animal = null, herdOverride = null) {
  const editing = Boolean(animal);
  let herd = herdOverride;
  if (!herd) {
    if (animal) {
      try { herd = await api(`/herds/${animal.herd_id}`); } catch (err) { toastError(err); return; }
    } else {
      const data = ensureHerdDetail();
      if (!data) return;
      herd = data.herd;
    }
  }
  const isSold = editing && animal.status === 'sold';
  const statusField = editing && !isSold
    ? `<div class="field">
        <label for="an-status">Status</label>
        <select class="input" id="an-status" name="status">
          <option value="active" ${animal.status === 'active' ? 'selected' : ''}>Ativo</option>
          <option value="dead" ${animal.status === 'dead' ? 'selected' : ''}>Morto</option>
        </select>
        <span class="form-hint">Para vendas, use o botão "Vender" na ficha do animal.</span>
      </div>`
    : isSold ? `<p class="form-hint">Animal vendido. O status é controlado pela venda; para alterá-lo, exclua a venda na aba Vendas do rebanho.</p>` : '';
  openModal(`
    <div class="modal-head">
      <div>
        <h3>${editing ? 'Editar animal' : 'Novo animal'}</h3>
        <p>${esc(herd.name)} • ${esc(TYPE_LABEL[herd.animal_type] || 'Outros')}</p>
      </div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="animal" autocomplete="off">
        <input type="hidden" name="id" value="${editing ? animal.id : ''}">
        <div class="form-grid">
          <div class="field">
            <label for="an-name">Nome *</label>
            <input class="input" id="an-name" name="name" type="text" required maxlength="100" placeholder="Ex: Mimosa" value="${editing ? esc(animal.name) : ''}">
          </div>
          <div class="field">
            <label for="an-breed">Raça</label>
            <input class="input" id="an-breed" name="breed" type="text" maxlength="100" placeholder="Ex: Nelore, Girolando" value="${editing && animal.breed ? esc(animal.breed) : ''}">
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="an-birth">Data de nascimento</label>
            <input class="input" id="an-birth" name="birth_date" type="date" value="${editing && animal.birth_date ? animal.birth_date : ''}">
          </div>
          <div class="field">
            <label for="an-pdate">Data de compra</label>
            <input class="input" id="an-pdate" name="purchase_date" type="date" value="${editing && animal.purchase_date ? animal.purchase_date : ''}">
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="an-cost">Custo de compra (R$)</label>
            <div class="input-prefix">
              <span>R$</span>
              <input class="input" id="an-cost" name="purchase_cost" type="number" step="0.01" min="0" placeholder="0,00" value="${editing ? Number(animal.purchase_cost) || 0 : ''}">
            </div>
            <span class="form-hint">Lança uma despesa "Compra de animal" no rebanho automaticamente${editing ? '; zerar o valor remove o lançamento' : ''}.</span>
          </div>
          ${statusField || `<div class="field"><label>Status inicial</label><div class="input input-static">${statusBadge('active')} <span class="form-hint">O animal entra como ativo.</span></div></div>`}
        </div>
        <div class="field">
          <label for="an-notes">Observações</label>
          <textarea class="input" id="an-notes" name="notes" rows="2" placeholder="Características, origem, histórico...">${editing && animal.notes ? esc(animal.notes) : ''}</textarea>
        </div>
        <div class="field">
          <label for="an-photo">Foto do animal (opcional)</label>
          <input class="photo-input" id="an-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
          ${editing && animal.photo_path ? `<span class="form-hint">Já existe uma foto cadastrada — enviar outra substitui a atual.</span>` : `<span class="form-hint">JPG, PNG, WEBP ou GIF. A foto aparece na ficha e na lista de animais.</span>`}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">${editing ? 'Salvar alterações' : 'Cadastrar animal'}</button>
        </div>
      </form>
    </div>`, { size: 'modal-lg' });
}

async function uploadPhoto(path, file) {
  const fd = new FormData();
  fd.append('file', file);
  return api(path, { method: 'POST', formData: fd });
}

async function submitAnimalForm(form) {
  const fd = new FormData(form);
  const id = fd.get('id') ? Number(fd.get('id')) : null;
  let herd = null;
  if (!id) {
    const data = ensureHerdDetail();
    if (!data) return;
    herd = data.herd;
  }
  const existing = id
    ? (state.herdDetail?.animals.find((a) => a.id === id)
      || (state.drawer?.kind === 'animal' && state.drawer.data?.animal.id === id ? state.drawer.data.animal : null))
    : null;
  const name = String(fd.get('name') || '').trim();
  const costRaw = String(fd.get('purchase_cost') || '').trim();
  const purchaseCost = costRaw === '' ? 0 : Number(costRaw.replace(',', '.'));
  if (!name) { toast('Informe o nome do animal.', 'error'); return; }
  if (!Number.isFinite(purchaseCost) || purchaseCost < 0) { toast('O custo de compra não pode ser negativo.', 'error'); return; }

  const payload = {
    name,
    breed: String(fd.get('breed') || '').trim() || null,
    birth_date: fd.get('birth_date') || null,
    purchase_date: fd.get('purchase_date') || null,
    purchase_cost: purchaseCost,
    notes: String(fd.get('notes') || '').trim() || null
  };
  if (!id) payload.herd_id = herd.id;
  if (id && existing && existing.status !== 'sold' && fd.get('status')) payload.status = fd.get('status');
  const photo = form.querySelector('input[type="file"]')?.files?.[0] || null;
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    let saved;
    if (id) saved = await api(`/animals/${id}`, { method: 'PUT', body: payload });
    else saved = await api('/animals', { method: 'POST', body: payload });
    let photoFailed = false;
    if (photo) {
      try { await uploadPhoto(`/animals/${saved.id}/photo`, photo); }
      catch (err) { photoFailed = true; }
    }
    if (id) {
      toast(photoFailed ? 'Animal atualizado, mas não foi possível enviar a foto.' : 'Animal atualizado.');
    } else {
      toast(`Animal "${saved.name}" cadastrado.${purchaseCost > 0 ? ' Despesa de compra lançada no financeiro.' : ''}`);
    }
    closeModal();
    if (state.drawer && state.drawer.kind === 'animal' && state.drawer.id === saved.id) await openAnimalDrawer(saved.id, true);
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function openSellModal(kind, id, name) {
  const isHorse = kind === 'horse';
  const noun = isHorse ? 'cavalo' : 'animal';
  const suggested = '';
  openModal(`
    <div class="modal-head">
      <div>
        <h3>Vender ${noun}</h3>
        <p>${esc(name)}</p>
      </div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="sell" autocomplete="off">
        <input type="hidden" name="kind" value="${kind}">
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="label" value="${esc(name)}">
        <div class="form-grid">
          <div class="field">
            <label for="sell-amount">Valor da venda (R$) *</label>
            <div class="input-prefix">
              <span>R$</span>
              <input class="input" id="sell-amount" name="amount" type="number" step="0.01" min="0.01" required placeholder="0,00" value="${suggested}">
            </div>
          </div>
          <div class="field">
            <label for="sell-date">Data da venda *</label>
            <input class="input" id="sell-date" name="date" type="date" required value="${todayISO()}">
          </div>
        </div>
        <div class="field">
          <label for="sell-buyer">Comprador</label>
          <input class="input" id="sell-buyer" name="buyer" type="text" maxlength="100" placeholder="Nome do comprador ou frigorífico">
        </div>
        <div class="field">
          <label for="sell-notes">Observações</label>
          <textarea class="input" id="sell-notes" name="notes" rows="2" placeholder="Condições de pagamento, transporte..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Confirmar venda</button>
        </div>
      </form>
    </div>`, { size: '' });
}

async function submitSellForm(form) {
  const fd = new FormData(form);
  const kind = fd.get('kind');
  const id = Number(fd.get('id'));
  const label = String(fd.get('label') || '').trim();
  const amount = Number(String(fd.get('amount') || '').replace(',', '.'));
  const date = fd.get('date');
  if (!Number.isFinite(amount) || amount <= 0) { toast('Informe um valor de venda maior que zero.', 'error'); return; }
  if (!date) { toast('Informe a data da venda.', 'error'); return; }
  const payload = {
    amount,
    date,
    buyer: String(fd.get('buyer') || '').trim() || null,
    notes: String(fd.get('notes') || '').trim() || null
  };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    if (kind === 'animal') {
      await api('/sales', { method: 'POST', body: { ...payload, animal_id: id } });
    } else {
      await api(`/horses/${id}/sales`, { method: 'POST', body: { ...payload, horse_id: id } });
    }
    toast(`Venda registrada! ${label || 'O animal'} foi marcado como vendido.`);
    closeModal();
    if (state.drawer && state.drawer.kind === kind && state.drawer.id === id) {
      if (kind === 'animal') await openAnimalDrawer(id, true);
      else await openHorseDrawer(id, true);
    }
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteAnimal(id) {
  const animal = state.herdDetail ? state.herdDetail.animals.find((a) => a.id === id) : null;
  const name = animal ? animal.name : 'este animal';
  const hasCost = animal && Number(animal.purchase_cost) > 0;
  confirmDialog({
    title: 'Excluir animal',
    message: `Tem certeza que deseja excluir <strong>${esc(name)}</strong>? Pesagens, registros sanitários e vendas vinculadas também serão removidos${hasCost ? ', assim como a <strong>despesa automática de compra</strong> lançada no financeiro' : ''}.`,
    confirmLabel: 'Excluir animal',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/animals/${id}`, { method: 'DELETE' });
      toast(`Animal "${name}" excluído.`);
      if (state.drawer && state.drawer.kind === 'animal' && state.drawer.id === id) closeDrawer(false);
      await reloadBaseView();
    }
  });
}

/* =========================================================
   Gastos e vendas — ações
   ========================================================= */
async function submitHerdCost(form) {
  const data = state.herdDetail;
  if (!data) return;
  const desc = $('#cost-desc').value.trim();
  const amount = Number(String($('#cost-amount').value || '').replace(',', '.'));
  const date = $('#cost-date').value;
  const category = $('#cost-cat').value;
  const animalVal = $('#cost-animal').value;
  if (!desc) { toast('Descreva o gasto.', 'error'); return; }
  if (!Number.isFinite(amount) || amount <= 0) { toast('Informe um valor maior que zero para o gasto.', 'error'); return; }
  if (!date) { toast('Informe a data do gasto.', 'error'); return; }
  const payload = {
    herd_id: data.herd.id,
    description: desc,
    category,
    amount,
    date,
    animal_id: animalVal ? Number(animalVal) : null
  };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    await api('/costs', { method: 'POST', body: payload });
    toast(`Gasto "${desc}" registrado.`);
    $('#cost-desc').value = '';
    $('#cost-amount').value = '';
    await renderHerdDetail(data.herd.id);
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function openCostEditModal(cost) {
  const catOptions = ['feed', 'vaccine', 'medicine', 'other'].map((c) =>
    `<option value="${c}" ${cost.category === c ? 'selected' : ''}>${esc(COST_CAT[c])}</option>`
  ).join('');
  openModal(`
    <div class="modal-head">
      <div><h3>Editar gasto</h3><p>Atualize os dados do lançamento financeiro.</p></div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="cost-edit" autocomplete="off">
        <input type="hidden" name="id" value="${cost.id}">
        <div class="field">
          <label for="ce-desc">Descrição *</label>
          <input class="input" id="ce-desc" name="description" type="text" required maxlength="200" value="${esc(cost.description)}">
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ce-cat">Categoria</label>
            <select class="input" id="ce-cat" name="category">${catOptions}</select>
          </div>
          <div class="field">
            <label for="ce-amount">Valor (R$) *</label>
            <div class="input-prefix">
              <span>R$</span>
              <input class="input" id="ce-amount" name="amount" type="number" step="0.01" min="0.01" required value="${Number(cost.amount)}">
            </div>
          </div>
        </div>
        <div class="field">
          <label for="ce-date">Data *</label>
          <input class="input" id="ce-date" name="date" type="date" required value="${cost.date}">
        </div>
        <div class="field">
          <label for="ce-notes">Observações</label>
          <textarea class="input" id="ce-notes" name="notes" rows="2">${cost.notes ? esc(cost.notes) : ''}</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar alterações</button>
        </div>
      </form>
    </div>`);
}

async function submitCostEditForm(form) {
  const fd = new FormData(form);
  const id = Number(fd.get('id'));
  const amount = Number(String(fd.get('amount') || '').replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0) { toast('Informe um valor maior que zero.', 'error'); return; }
  const payload = {
    description: String(fd.get('description') || '').trim(),
    category: fd.get('category'),
    amount,
    date: fd.get('date'),
    notes: String(fd.get('notes') || '').trim() || null
  };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    await api(`/costs/${id}`, { method: 'PUT', body: payload });
    toast('Gasto atualizado.');
    closeModal();
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteCost(id, label) {
  confirmDialog({
    title: 'Excluir gasto',
    message: `Tem certeza que deseja excluir <strong>${esc(label || 'este gasto')}</strong>? O valor será removido das despesas do rebanho.`,
    confirmLabel: 'Excluir gasto',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/costs/${id}`, { method: 'DELETE' });
      toast('Gasto excluído.');
      await refreshAfterDataChange();
    }
  });
}

function handleDeleteSale(id, label) {
  confirmDialog({
    title: 'Excluir venda',
    message: `Tem certeza que deseja excluir <strong>${esc(label || 'esta venda')}</strong>? O valor sai do financeiro e o animal volta ao status <strong>Ativo</strong> (se não houver outra venda registrada).`,
    confirmLabel: 'Excluir venda',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/sales/${id}`, { method: 'DELETE' });
      toast('Venda excluída. O animal voltou ao status Ativo.');
      await refreshAfterDataChange();
    }
  });
}

/* ---------- Modal de novo gasto (a partir do Financeiro) ---------- */
async function openCostModal() {
  let herds = [];
  try { herds = await api('/herds'); } catch (err) { toastError(err); return; }
  if (!herds.length) {
    toast('Cadastre um rebanho antes de lançar gastos.', 'info');
    return;
  }
  const herdOpts = herds.map((h) => `<option value="${h.id}">${esc(h.name)} — ${esc(TYPE_LABEL[h.animal_type] || 'Outros')}</option>`).join('');
  const catOpts = ['feed', 'vaccine', 'medicine', 'other'].map((c) => `<option value="${c}">${esc(COST_CAT[c])}</option>`).join('');
  openModal(`
    <div class="modal-head">
      <div><h3>Novo gasto</h3><p>Lance uma despesa no financeiro de um rebanho.</p></div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="cost-new" autocomplete="off">
        <div class="form-grid">
          <div class="field">
            <label for="cn-herd">Rebanho *</label>
            <select class="input" id="cn-herd" name="herd_id" required>${herdOpts}</select>
          </div>
          <div class="field">
            <label for="cn-animal">Animal (opcional)</label>
            <select class="input" id="cn-animal" name="animal_id"><option value="">Todo o rebanho</option></select>
          </div>
        </div>
        <div class="field">
          <label for="cn-desc">Descrição *</label>
          <input class="input" id="cn-desc" name="description" type="text" required maxlength="200" placeholder="Ex: Ração do mês, vacina contra aftosa...">
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="cn-cat">Categoria</label>
            <select class="input" id="cn-cat" name="category">${catOpts}</select>
          </div>
          <div class="field">
            <label for="cn-amount">Valor (R$) *</label>
            <div class="input-prefix">
              <span>R$</span>
              <input class="input" id="cn-amount" name="amount" type="number" step="0.01" min="0.01" required placeholder="0,00">
            </div>
          </div>
        </div>
        <div class="field">
          <label for="cn-date">Data *</label>
          <input class="input" id="cn-date" name="date" type="date" required value="${todayISO()}">
        </div>
        <div class="field">
          <label for="cn-notes">Observações</label>
          <input class="input" id="cn-notes" name="notes" type="text" maxlength="300" placeholder="Nota fiscal, fornecedor...">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Registrar gasto</button>
        </div>
      </form>
    </div>`, {
    onMount(root) {
      const herdSel = $('#cn-herd', root);
      const animalSel = $('#cn-animal', root);
      const loadAnimals = async () => {
        animalSel.innerHTML = '<option value="">Todo o rebanho</option>';
        try {
          const animals = await api(`/animals?herd_id=${herdSel.value}`);
          animalSel.innerHTML += animals.map((a) => `<option value="${a.id}">${esc(a.name)}${a.status !== 'active' ? ` (${STATUS_LABEL[a.status] || a.status})` : ''}</option>`).join('');
        } catch (err) { toastError(err); }
      };
      herdSel.addEventListener('change', loadAnimals);
      loadAnimals();
    }
  });
}

async function submitCostNewForm(form) {
  const fd = new FormData(form);
  const amount = Number(String(fd.get('amount') || '').replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0) { toast('Informe um valor maior que zero.', 'error'); return; }
  const payload = {
    herd_id: Number(fd.get('herd_id')),
    animal_id: fd.get('animal_id') ? Number(fd.get('animal_id')) : null,
    description: String(fd.get('description') || '').trim(),
    category: fd.get('category'),
    amount,
    date: fd.get('date'),
    notes: String(fd.get('notes') || '').trim() || null
  };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    await api('/costs', { method: 'POST', body: payload });
    toast(`Gasto "${payload.description}" registrado.`);
    closeModal();
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

/* =========================================================
   Drawer lateral — primitivas
   ========================================================= */
function loadingHtml(label = 'Carregando...') {
  return `<div class="loading-inline"><span class="spinner"></span>${esc(label)}</div>`;
}

function showDrawer(html) {
  const drawer = $('#drawer');
  const content = $('#drawer-content');
  content.innerHTML = html;
  content.scrollTop = 0;
  hydrateIcons(content);
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  $('#drawer-backdrop').classList.add('open');
  document.body.classList.add('no-scroll');
}

function updateDrawerSilently(html) {
  const content = $('#drawer-content');
  const sc = content.scrollTop;
  content.innerHTML = html;
  hydrateIcons(content);
  content.scrollTop = sc;
}

function closeDrawer(clear = true) {
  const drawer = $('#drawer');
  const wasOpen = drawer.classList.contains('open');
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  $('#drawer-backdrop').classList.remove('open');
  state.drawer = null;
  const modalOpen = $('#modal-root').innerHTML.trim() !== '';
  if (!modalOpen) document.body.classList.remove('no-scroll');
  if (clear) setTimeout(() => { if (!state.drawer) $('#drawer-content').innerHTML = ''; }, 320);
  return wasOpen;
}

async function refreshAfterDataChange() {
  state.healthRecords = null;
  if (state.drawer) {
    const d = state.drawer;
    if (d.kind === 'animal') await openAnimalDrawer(d.id, true);
    else if (d.kind === 'horse') await openHorseDrawer(d.id, true);
  }
  await reloadBaseView();
}

/* =========================================================
   Pesagens — gráfico, lista e formulário
   ========================================================= */
function weightChartSVG(weighings) {
  const ws = [...weighings].sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.id - b.id);
  if (!ws.length) return '';
  const W = 520, H = 170, l = 52, r = 18, t = 16, b = 28;
  const pw = W - l - r, ph = H - t - b, base = t + ph;
  const vals = ws.map((w) => Number(w.weight_kg));
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const pad = mx === mn ? Math.max(10, mx * 0.05) : (mx - mn) * 0.25;
  const lo = Math.max(0, mn - pad), hi = mx + pad;
  const px = (i) => (ws.length === 1 ? l + pw / 2 : l + (pw * i) / (ws.length - 1));
  const py = (v) => base - ((v - lo) / (hi - lo)) * ph;
  const pts = ws.map((w, i) => [px(i), py(Number(w.weight_kg))]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z`;
  const mid = (lo + hi) / 2;
  let svg = `<div class="weight-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do peso">`;
  [lo, mid, hi].forEach((tick, idx) => {
    const gy = base - idx * 0.5 * ph;
    svg += `<line class="weight-grid" x1="${l}" y1="${gy.toFixed(1)}" x2="${W - r}" y2="${gy.toFixed(1)}"/>`;
    svg += `<text class="weight-axis" x="${l - 8}" y="${(gy + 3).toFixed(1)}" text-anchor="end">${esc(num(tick, 0))} kg</text>`;
  });
  svg += `<path class="weight-area" d="${area}"/>`;
  svg += `<path class="weight-line" d="${line}"/>`;
  pts.forEach((p, i) => {
    svg += `<circle class="weight-dot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"><title>${fmtDate(ws[i].date)} — ${num(ws[i].weight_kg)} kg</title></circle>`;
  });
  const idxs = ws.length === 1 ? [0] : ws.length === 2 ? [0, 1] : [0, Math.floor((ws.length - 1) / 2), ws.length - 1];
  [...new Set(idxs)].forEach((i) => {
    const anchor = ws.length === 1 ? 'middle' : i === 0 ? 'start' : i === ws.length - 1 ? 'end' : 'middle';
    svg += `<text class="weight-axis" x="${pts[i][0].toFixed(1)}" y="${H - 8}" text-anchor="${anchor}">${fmtDate(ws[i].date).slice(0, 5)}</text>`;
  });
  svg += '</svg></div>';
  return svg;
}

function weighingListHtml(weighings) {
  const ws = [...weighings].sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.id - b.id);
  if (!ws.length) return '';
  return `<div class="list-stack">${[...ws].reverse().map((w) => {
    const idx = ws.findIndex((x) => x.id === w.id);
    const delta = idx > 0 ? Number(w.weight_kg) - Number(ws[idx - 1].weight_kg) : null;
    let deltaHtml = '<span class="badge badge-neutral">1ª pesagem</span>';
    if (delta !== null) {
      if (Math.abs(delta) < 0.05) deltaHtml = '<span class="badge badge-neutral">Sem variação</span>';
      else if (delta > 0) deltaHtml = `<span class="badge badge-success">+${num(delta)} kg</span>`;
      else deltaHtml = `<span class="badge badge-danger">−${num(Math.abs(delta))} kg</span>`;
    }
    return `<div class="list-row">
      <div class="row-main">
        <div class="row-title">${num(w.weight_kg)} kg ${deltaHtml}</div>
        <div class="row-sub">${fmtDate(w.date)}${w.notes ? ` · ${esc(w.notes)}` : ''}</div>
      </div>
      <div class="row-actions">
        <button type="button" class="btn-icon btn-icon-danger" data-action="delete-weighing" data-id="${w.id}" title="Excluir pesagem" aria-label="Excluir pesagem">${icon('trash', 15)}</button>
      </div>
    </div>`;
  }).join('')}</div>`;
}

async function submitWeighingForm(form) {
  const fd = new FormData(form);
  const kind = fd.get('kind');
  const ownerId = Number(fd.get('id'));
  const date = fd.get('date');
  const weight = Number(String(fd.get('weight_kg') || '').replace(',', '.'));
  if (!date) { toast('Informe a data da pesagem.', 'error'); return; }
  if (!Number.isFinite(weight) || weight <= 0) { toast('Informe um peso maior que zero (kg).', 'error'); return; }
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    const path = kind === 'animal' ? `/animals/${ownerId}/weighings` : `/horses/${ownerId}/weighings`;
    await api(path, { method: 'POST', body: { date, weight_kg: weight } });
    toast(`Pesagem de ${num(weight)} kg registrada.`);
    if (state.drawer && state.drawer.kind === kind && state.drawer.id === ownerId) {
      if (kind === 'animal') await openAnimalDrawer(ownerId, true);
      else await openHorseDrawer(ownerId, true);
    }
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteWeighing(id) {
  confirmDialog({
    title: 'Excluir pesagem',
    message: 'Remover esta pesagem do histórico de peso? O peso atual será recalculado com base nas pesagens restantes.',
    confirmLabel: 'Excluir pesagem',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/weighings/${id}`, { method: 'DELETE' });
      toast('Pesagem excluída.');
      await refreshAfterDataChange();
    }
  });
}

/* =========================================================
   Sanidade — linha, seção, modal e ações
   ========================================================= */
function healthRow(r, opts = {}) {
  const due = r.next_due ? daysUntil(r.next_due) : null;
  const subject = opts.showSubject
    ? ` · ${esc(r.subject_name || '—')}${r.subject_type === 'horse' ? ' (cavalo)' : ''}${r.herd_name ? ` · ${esc(r.herd_name)}` : ''}`
    : '';
  const dueLine = r.next_due
    ? `Próxima dose: ${fmtDate(r.next_due)} ${dueBadge(due)}`
    : '<span class="text-muted">Sem próxima dose</span>';
  return `<div class="list-row">
    <div class="row-main">
      <div class="row-title">${esc(r.description)}</div>
      <div class="row-sub">${esc(HEALTH_KIND[r.kind] || r.kind)} · Aplicado em ${fmtDate(r.date)}${r.product ? ` · ${esc(r.product)}` : ''}${subject}${r.notes ? ` · ${esc(r.notes)}` : ''}</div>
      <div class="row-sub">${dueLine}</div>
    </div>
    <div class="row-actions">
      ${r.next_due ? `<button type="button" class="btn-icon" data-action="complete-health" data-id="${r.id}" title="Marcar dose como concluída" aria-label="Concluir dose">${icon('check', 15)}</button>` : ''}
      <button type="button" class="btn-icon" data-action="edit-health" data-id="${r.id}" title="Editar registro" aria-label="Editar registro">${icon('edit', 15)}</button>
      <button type="button" class="btn-icon btn-icon-danger" data-action="delete-health" data-id="${r.id}" title="Excluir registro" aria-label="Excluir registro">${icon('trash', 15)}</button>
    </div>
  </div>`;
}

function healthSectionHtml(records, subjectKind, subjectId, subjectName) {
  const noun = subjectKind === 'horse' ? 'cavalo' : 'animal';
  return `<section class="drawer-section">
    <div class="drawer-section-head">
      <div><h4>Sanidade</h4><p>Vacinas, vermifugações e tratamentos</p></div>
      <button type="button" class="btn btn-ghost btn-sm" data-action="new-health" data-kind="${subjectKind}" data-id="${subjectId}" data-name="${esc(subjectName)}">${icon('plus', 14)}Registrar</button>
    </div>
    ${records.length
      ? `<div class="list-stack">${records.map((r) => healthRow(r)).join('')}</div>`
      : `<div class="mini-empty">Nenhum registro sanitário para este ${noun}.</div>`}
  </section>`;
}

async function findHealthRecord(id) {
  if (state.drawer && state.drawer.data && state.drawer.data.health) {
    const found = state.drawer.data.health.find((r) => r.id === id);
    if (found) return found;
  }
  if (state.healthRecords) {
    const found = state.healthRecords.find((r) => r.id === id);
    if (found) return found;
  }
  const list = await api('/health-records');
  state.healthRecords = list;
  return list.find((r) => r.id === id) || null;
}

async function openHealthModal(record = null, preset = null) {
  const editing = Boolean(record);
  let animals = [], horses = [];
  try {
    [animals, horses] = await Promise.all([api('/animals'), api('/horses')]);
  } catch (err) { toastError(err); return; }
  if (!editing && !preset && !animals.length && !horses.length) {
    toast('Cadastre um animal ou cavalo antes de registrar eventos sanitários.', 'info');
    return;
  }
  const fixedKind = preset ? preset.subjectKind : editing ? (record.horse_id ? 'horse' : 'animal') : null;
  const fixedId = preset ? preset.id : editing ? (record.horse_id || record.animal_id) : null;
  const fixedName = preset ? preset.name : editing ? (record.subject_name || '') : '';
  let subjectField;
  if (fixedKind) {
    subjectField = `<input type="hidden" name="subject_kind" value="${fixedKind}">
      <input type="hidden" name="subject_id" value="${fixedId}">
      <div class="field">
        <label>${fixedKind === 'horse' ? 'Cavalo' : 'Animal'}</label>
        <div class="input input-static">${fixedKind === 'horse' ? icon('horse', 16) : icon('herds', 16)}<strong>${esc(fixedName)}</strong></div>
      </div>`;
  } else {
    const options = [
      animals.length ? `<optgroup label="Animais">${animals.map((a) => `<option value="animal:${a.id}">${esc(a.name)}${a.herd_name ? ` — ${esc(a.herd_name)}` : ''}${a.status !== 'active' ? ` (${STATUS_LABEL[a.status] || a.status})` : ''}</option>`).join('')}</optgroup>` : '',
      horses.length ? `<optgroup label="Cavalos">${horses.map((h) => `<option value="horse:${h.id}">${esc(h.name)}${h.status !== 'active' ? ` (${STATUS_LABEL[h.status] || h.status})` : ''}</option>`).join('')}</optgroup>` : ''
    ].join('');
    subjectField = `<div class="field">
      <label for="hl-subject">Animal ou cavalo *</label>
      <select class="input" id="hl-subject" name="subject" required>${options}</select>
    </div>`;
  }
  const kindOpts = Object.keys(HEALTH_KIND).map((k) =>
    `<option value="${k}" ${(editing ? record.kind : 'vaccine') === k ? 'selected' : ''}>${esc(HEALTH_KIND[k])}</option>`
  ).join('');
  const val = (key) => (editing && record[key] != null ? esc(record[key]) : '');
  openModal(`
    <div class="modal-head">
      <div>
        <h3>${editing ? 'Editar registro sanitário' : 'Registro sanitário'}</h3>
        <p>Vacinas, vermifugações, tratamentos e exames.</p>
      </div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="health" autocomplete="off">
        <input type="hidden" name="record_id" value="${editing ? record.id : ''}">
        ${subjectField}
        <div class="form-grid">
          <div class="field">
            <label for="hl-kind">Tipo de evento</label>
            <select class="input" id="hl-kind" name="kind">${kindOpts}</select>
          </div>
          <div class="field">
            <label for="hl-date">Data de aplicação *</label>
            <input class="input" id="hl-date" name="date" type="date" required value="${editing ? record.date : todayISO()}">
          </div>
        </div>
        <div class="field">
          <label for="hl-desc">Descrição *</label>
          <input class="input" id="hl-desc" name="description" type="text" required maxlength="200" placeholder="Ex: Vacina contra febre aftosa, vermifugação..." value="${val('description')}">
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="hl-product">Produto / marca</label>
            <input class="input" id="hl-product" name="product" type="text" maxlength="120" placeholder="Ex: Aftovax, Ivermectina" value="${val('product')}">
          </div>
          <div class="field">
            <label for="hl-next">Próxima dose (opcional)</label>
            <input class="input" id="hl-next" name="next_due" type="date" value="${val('next_due')}">
            <span class="form-hint">Gera alerta se estiver atrasada ou nos próximos 30 dias.</span>
          </div>
        </div>
        <div class="field">
          <label for="hl-notes">Observações</label>
          <textarea class="input" id="hl-notes" name="notes" rows="2" placeholder="Dose, lote, responsável técnico...">${val('notes')}</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">${editing ? 'Salvar alterações' : 'Registrar evento'}</button>
        </div>
      </form>
    </div>`, { size: 'modal-lg' });
}

async function submitHealthForm(form) {
  const fd = new FormData(form);
  const recordId = fd.get('record_id') ? Number(fd.get('record_id')) : null;
  const kind = fd.get('kind');
  const description = String(fd.get('description') || '').trim();
  const date = fd.get('date');
  if (!description) { toast('Informe a descrição do evento.', 'error'); return; }
  if (!date) { toast('Informe a data de aplicação.', 'error'); return; }
  const payload = {
    kind,
    description,
    product: String(fd.get('product') || '').trim() || null,
    date,
    next_due: fd.get('next_due') || null,
    notes: String(fd.get('notes') || '').trim() || null
  };
  if (!recordId) {
    let sKind, sId;
    if (fd.get('subject_kind')) {
      sKind = String(fd.get('subject_kind'));
      sId = Number(fd.get('subject_id'));
    } else {
      const parts = String(fd.get('subject') || '').split(':');
      sKind = parts[0];
      sId = Number(parts[1]);
    }
    if (!sKind || !sId) { toast('Selecione o animal ou cavalo.', 'error'); return; }
    payload.animal_id = sKind === 'animal' ? sId : null;
    payload.horse_id = sKind === 'horse' ? sId : null;
  }
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    if (recordId) await api(`/health-records/${recordId}`, { method: 'PUT', body: payload });
    else await api('/health-records', { method: 'POST', body: payload });
    toast(recordId ? 'Registro sanitário atualizado.' : 'Evento sanitário registrado.');
    closeModal();
    await refreshAfterDataChange();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

async function handleCompleteHealth(id) {
  let rec = null;
  try { rec = await findHealthRecord(id); } catch (err) { /* segue com mensagem genérica */ }
  const desc = rec ? esc(rec.description) : 'esta dose';
  const subject = rec ? ` de <strong>${esc(rec.subject_name || '')}</strong>` : '';
  confirmDialog({
    title: 'Concluir dose',
    message: `Marcar a próxima dose de <strong>${desc}</strong>${subject} como concluída? O alerta sairá da agenda sanitária.`,
    confirmLabel: 'Concluir dose',
    tone: 'info',
    onConfirm: async () => {
      await api(`/health-records/${id}`, { method: 'PUT', body: { next_due: null } });
      toast('Dose concluída. Alerta removido da agenda.');
      await refreshAfterDataChange();
    }
  });
}

async function handleEditHealth(id) {
  try {
    const rec = await findHealthRecord(id);
    if (!rec) { toast('Registro sanitário não encontrado.', 'error'); return; }
    await openHealthModal(rec);
  } catch (err) { toastError(err); }
}

async function handleDeleteHealth(id) {
  let rec = null;
  try { rec = await findHealthRecord(id); } catch (err) { /* genérico */ }
  const desc = rec ? `${esc(rec.description)} (${esc(rec.subject_name || '')})` : 'este registro sanitário';
  confirmDialog({
    title: 'Excluir registro sanitário',
    message: `Tem certeza que deseja excluir <strong>${desc}</strong>? O histórico e os alertas vinculados serão removidos.`,
    confirmLabel: 'Excluir registro',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/health-records/${id}`, { method: 'DELETE' });
      toast('Registro sanitário excluído.');
      await refreshAfterDataChange();
    }
  });
}

/* =========================================================
   Drawer do animal
   ========================================================= */
function animalDrawerHtml(animal, herd, weighings, health) {
  const type = herd ? herd.animal_type : 'other';
  const photo = animal.photo_path
    ? `<img class="thumb-img" src="${esc(animal.photo_path)}" alt="Foto de ${esc(animal.name)}">`
    : typeIcon(type);
  const soldBox = animal.status === 'sold'
    ? `<div class="sold-box">${icon('info', 16)}<div>Vendido${animal.sold_date ? ` em ${fmtDate(animal.sold_date)}` : ''}${animal.sold_price != null ? ` por <strong>${esc(money(animal.sold_price))}</strong>` : ''}${animal.buyer ? ` para <strong>${esc(animal.buyer)}</strong>` : ''}. Para registrar outra venda, exclua a venda atual na aba <strong>Vendas</strong> do rebanho.</div></div>`
    : '';
  const deadBox = animal.status === 'dead'
    ? `<div class="sold-box">${icon('info', 16)}<div>Animal registrado como <strong>morto</strong>. Pesagens e registros sanitários continuam disponíveis para consulta.</div></div>`
    : '';
  const purchaseBox = Number(animal.purchase_cost) > 0
    ? `<section class="drawer-section">
        <div class="drawer-section-head"><div><h4>Compra do animal</h4><p>Integração automática com o financeiro do rebanho</p></div></div>
        <div class="notes-box"><strong>${esc(money(animal.purchase_cost))}</strong>${animal.purchase_date ? ` em ${fmtDate(animal.purchase_date)}` : ''} — lançado como despesa <strong>"Compra de animal: ${esc(animal.name)}"</strong> no rebanho <strong>${esc(animal.herd_name || (herd && herd.name) || '')}</strong>. Para alterar ou remover o valor, edite o custo de compra na ficha do animal.</div>
      </section>`
    : '';
  return `
    <div class="drawer-hero">
      <div class="drawer-close-row">
        <span class="badge ${STATUS_BADGE[animal.status] || 'badge-neutral'}">${STATUS_LABEL[animal.status] || animal.status}</span>
        <button type="button" class="btn-icon" data-action="close-drawer" aria-label="Fechar ficha">${icon('close', 16)}</button>
      </div>
      <div class="drawer-ident">
        <div class="drawer-photo">${photo}</div>
        <div>
          <div class="drawer-title">${esc(animal.name)}</div>
          <div class="drawer-sub">${esc(animal.herd_name || (herd && herd.name) || 'Rebanho')} • ${esc(herd ? (TYPE_LABEL_ONE[herd.animal_type] || 'Animal') : 'Animal')}${animal.breed ? ` • ${esc(animal.breed)}` : ''}</div>
        </div>
      </div>
    </div>
    <div class="drawer-body">
      <div class="drawer-actions">
        <button type="button" class="btn btn-ghost" data-action="edit-animal" data-id="${animal.id}">Editar</button>
        ${animal.status === 'active' ? `<button type="button" class="btn btn-primary" data-action="sell-animal" data-id="${animal.id}" data-name="${esc(animal.name)}">Vender</button>` : ''}
        <button type="button" class="btn btn-ghost" data-action="open-herd" data-id="${animal.herd_id}">Abrir rebanho</button>
        <button type="button" class="btn btn-danger-soft" data-action="delete-animal" data-id="${animal.id}">Excluir</button>
      </div>
      <div class="mini-stats">
        <div class="mini-stat"><span>Peso atual</span><strong>${animal.latest_weight != null ? `${num(animal.latest_weight)} kg` : '—'}</strong></div>
        <div class="mini-stat"><span>Idade</span><strong>${esc(fmtAge(animal.age_months))}</strong></div>
        <div class="mini-stat"><span>Custo de compra</span><strong>${Number(animal.purchase_cost) > 0 ? esc(money(animal.purchase_cost)) : '—'}</strong></div>
      </div>
      ${soldBox}${deadBox}
      ${animal.notes ? `<div class="notes-box">${esc(animal.notes)}</div>` : ''}
      <section class="drawer-section">
        <div class="drawer-section-head">
          <div><h4>Pesagens</h4><p>Evolução de peso do animal</p></div>
        </div>
        ${weighings.length ? weightChartSVG(weighings) : '<div class="mini-empty">Nenhuma pesagem registrada. Registre a primeira abaixo.</div>'}
        <form class="inline-form" data-form="weighing" autocomplete="off">
          <input type="hidden" name="kind" value="animal">
          <input type="hidden" name="id" value="${animal.id}">
          <div class="field"><label>Data</label><input class="input" type="date" name="date" required value="${todayISO()}"></div>
          <div class="field"><label>Peso (kg)</label><input class="input" type="number" name="weight_kg" step="0.1" min="0.1" required placeholder="Ex: 420"></div>
          <button type="submit" class="btn btn-primary">Adicionar</button>
        </form>
        ${weighingListHtml(weighings)}
      </section>
      ${healthSectionHtml(health, 'animal', animal.id, animal.name)}
      ${purchaseBox}
    </div>`;
}

async function openAnimalDrawer(id, silent = false) {
  if (!silent) {
    state.drawer = { kind: 'animal', id };
    showDrawer(`<div class="drawer-hero"><div class="drawer-close-row"><span></span><button type="button" class="btn-icon" data-action="close-drawer" aria-label="Fechar ficha">${icon('close', 16)}</button></div></div><div class="drawer-body">${loadingHtml('Carregando ficha do animal...')}</div>`);
  }
  try {
    const [animal, weighings, health] = await Promise.all([
      api(`/animals/${id}`),
      api(`/animals/${id}/weighings`),
      api(`/health-records?animal_id=${id}`)
    ]);
    let herd = null;
    try { herd = await api(`/herds/${animal.herd_id}`); } catch (err) { herd = null; }
    if (!state.drawer || state.drawer.kind !== 'animal' || state.drawer.id !== id) return;
    state.drawer.data = { animal, weighings, health, herd };
    const html = animalDrawerHtml(animal, herd, weighings, health);
    if (silent) updateDrawerSilently(html);
    else showDrawer(html);
  } catch (err) {
    if (!silent) closeDrawer();
    toastError(err);
  }
}

/* =========================================================
   Cavalos — listagem, modal, exclusão
   ========================================================= */
function horseCard(h) {
  const cover = h.photo_path
    ? `<img class="horse-photo" src="${esc(h.photo_path)}" alt="Foto de ${esc(h.name)}">`
    : typeIcon('horse');
  const sold = h.status === 'sold' && h.sold_price != null
    ? `<div class="sold-note">Vendido${h.sold_date ? ` em ${fmtDate(h.sold_date)}` : ''} por ${esc(money(h.sold_price))}${h.buyer ? ` • ${esc(h.buyer)}` : ''}</div>`
    : '';
  return `<article class="horse-card">
    <div class="horse-cover">
      ${cover}
      <span class="badge ${STATUS_BADGE[h.status] || 'badge-neutral'}">${STATUS_LABEL[h.status] || h.status}</span>
    </div>
    <div class="horse-body">
      <h3>${esc(h.name)}</h3>
      <div class="horse-meta">
        <span>${h.breed ? esc(h.breed) : 'Sem raça'}</span>
        <span>${h.latest_weight != null ? `${num(h.latest_weight)} kg` : 'Sem pesagem'}</span>
        <span>${esc(fmtAge(h.age_months))}</span>
      </div>
      ${sold}
    </div>
    <div class="horse-actions">
      <button type="button" class="btn btn-ghost btn-sm" data-action="open-horse" data-id="${h.id}">Abrir ficha</button>
      ${h.status === 'active' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="sell-horse" data-id="${h.id}" data-name="${esc(h.name)}">Vender</button>` : ''}
      <button type="button" class="btn-icon" data-action="edit-horse" data-id="${h.id}" title="Editar cavalo" aria-label="Editar ${esc(h.name)}">${icon('edit', 15)}</button>
      <button type="button" class="btn-icon btn-icon-danger" data-action="delete-horse" data-id="${h.id}" title="Excluir cavalo" aria-label="Excluir ${esc(h.name)}">${icon('trash', 15)}</button>
    </div>
  </article>`;
}

async function renderHorses() {
  const horses = await api('/horses');
  state._horses = horses;
  const counts = {
    all: horses.length,
    active: horses.filter((h) => h.status === 'active').length,
    sold: horses.filter((h) => h.status === 'sold').length,
    dead: horses.filter((h) => h.status === 'dead').length
  };
  $('#horse-status-filters').innerHTML = [['all', 'Todos'], ['active', 'Ativos'], ['sold', 'Vendidos'], ['dead', 'Mortos']]
    .map(([key, label]) => `<button type="button" class="chip ${state.horseFilter.status === key ? 'active' : ''}" data-action="horse-status-filter" data-status="${key}">${label} <span>${counts[key]}</span></button>`)
    .join('');
  $('#horse-search').value = state.horseFilter.search;

  if (!horses.length) {
    $('#horses-grid').innerHTML = emptyState({
      title: 'Nenhum cavalo cadastrado',
      text: 'Use "Novo cavalo" para cadastrar o primeiro.'
    });
    return;
  }
  const term = state.horseFilter.search.trim().toLowerCase();
  const filtered = horses.filter((h) => {
    if (state.horseFilter.status !== 'all' && h.status !== state.horseFilter.status) return false;
    if (term && !(`${h.name} ${h.breed || ''}`.toLowerCase().includes(term))) return false;
    return true;
  });
  $('#horses-grid').innerHTML = filtered.length
    ? filtered.map(horseCard).join('')
    : emptyState({ title: 'Nenhum cavalo encontrado', text: 'Ajuste o filtro ou a busca.' });
}

function openHorseModal(horse = null) {
  const editing = Boolean(horse);
  const isSold = editing && horse.status === 'sold';
  const statusField = editing && !isSold
    ? `<div class="field">
        <label for="ho-status">Status</label>
        <select class="input" id="ho-status" name="status">
          <option value="active" ${horse.status === 'active' ? 'selected' : ''}>Ativo</option>
          <option value="dead" ${horse.status === 'dead' ? 'selected' : ''}>Morto</option>
        </select>
        <span class="form-hint">Para vendas, use o botão "Vender" na ficha do cavalo.</span>
      </div>`
    : isSold
      ? `<p class="form-hint">Cavalo vendido. O status é controlado pela venda; para alterá-lo, exclua a venda na ficha do cavalo.</p>`
      : `<div class="field"><label>Status inicial</label><div class="input input-static">${statusBadge('active')}<span class="form-hint">O cavalo entra como ativo.</span></div></div>`;
  openModal(`
    <div class="modal-head">
      <div>
        <h3>${editing ? 'Editar cavalo' : 'Novo cavalo'}</h3>
        <p>Cadastro independente dos rebanhos.</p>
      </div>
      <button type="button" class="btn-icon" data-action="close-modal" aria-label="Fechar">${icon('close', 16)}</button>
    </div>
    <div class="modal-body">
      <form class="form-stack" data-form="horse" autocomplete="off">
        <input type="hidden" name="id" value="${editing ? horse.id : ''}">
        <p class="form-hint">Cadastro independente dos rebanhos. O custo de compra é apenas cadastral e não gera despesa automática.</p>
        <div class="form-grid">
          <div class="field">
            <label for="ho-name">Nome *</label>
            <input class="input" id="ho-name" name="name" type="text" required maxlength="100" placeholder="Ex: Relâmpago" value="${editing ? esc(horse.name) : ''}">
          </div>
          <div class="field">
            <label for="ho-breed">Raça</label>
            <input class="input" id="ho-breed" name="breed" type="text" maxlength="100" placeholder="Ex: Mangalarga Marchador" value="${editing && horse.breed ? esc(horse.breed) : ''}">
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ho-birth">Data de nascimento</label>
            <input class="input" id="ho-birth" name="birth_date" type="date" value="${editing && horse.birth_date ? horse.birth_date : ''}">
          </div>
          <div class="field">
            <label for="ho-pdate">Data de compra</label>
            <input class="input" id="ho-pdate" name="purchase_date" type="date" value="${editing && horse.purchase_date ? horse.purchase_date : ''}">
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ho-cost">Custo de compra (R$)</label>
            <div class="input-prefix">
              <span>R$</span>
              <input class="input" id="ho-cost" name="purchase_cost" type="number" step="0.01" min="0" placeholder="0,00" value="${editing ? Number(horse.purchase_cost) || 0 : ''}">
            </div>
          </div>
          ${statusField}
        </div>
        <div class="field">
          <label for="ho-notes">Observações</label>
          <textarea class="input" id="ho-notes" name="notes" rows="2" placeholder="Pelagem, temperamento, ferrageamento, origem...">${editing && horse.notes ? esc(horse.notes) : ''}</textarea>
        </div>
        <div class="field">
          <label for="ho-photo">Foto do cavalo (opcional)</label>
          <input class="photo-input" id="ho-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
          ${editing && horse.photo_path ? `<span class="form-hint">Já existe uma foto cadastrada — enviar outra substitui a atual.</span>` : `<span class="form-hint">JPG, PNG, WEBP ou GIF. A foto aparece na ficha e no card do cavalo.</span>`}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">${editing ? 'Salvar alterações' : 'Cadastrar cavalo'}</button>
        </div>
      </form>
    </div>`, { size: 'modal-lg' });
}

async function submitHorseForm(form) {
  const fd = new FormData(form);
  const id = fd.get('id') ? Number(fd.get('id')) : null;
  const name = String(fd.get('name') || '').trim();
  const costRaw = String(fd.get('purchase_cost') || '').trim();
  const purchaseCost = costRaw === '' ? 0 : Number(costRaw.replace(',', '.'));
  if (!name) { toast('Informe o nome do cavalo.', 'error'); return; }
  if (!Number.isFinite(purchaseCost) || purchaseCost < 0) { toast('O custo de compra não pode ser negativo.', 'error'); return; }
  const existing = id ? (state.drawer && state.drawer.kind === 'horse' && state.drawer.id === id ? state.drawer.data.horse : (state._horses || []).find((h) => h.id === id)) : null;
  const payload = {
    name,
    breed: String(fd.get('breed') || '').trim() || null,
    birth_date: fd.get('birth_date') || null,
    purchase_date: fd.get('purchase_date') || null,
    purchase_cost: purchaseCost,
    notes: String(fd.get('notes') || '').trim() || null
  };
  if (id && existing && existing.status !== 'sold' && fd.get('status')) payload.status = fd.get('status');
  const photo = form.querySelector('input[type="file"]')?.files?.[0] || null;
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    const saved = id
      ? await api(`/horses/${id}`, { method: 'PUT', body: payload })
      : await api('/horses', { method: 'POST', body: payload });
    let photoFailed = false;
    if (photo) {
      try { await uploadPhoto(`/horses/${saved.id}/photo`, photo); }
      catch (err) { photoFailed = true; }
    }
    toast(id
      ? (photoFailed ? 'Cavalo atualizado, mas não foi possível enviar a foto.' : 'Cavalo atualizado.')
      : `Cavalo "${saved.name}" cadastrado.`);
    closeModal();
    if (state.drawer && state.drawer.kind === 'horse' && state.drawer.id === saved.id) await openHorseDrawer(saved.id, true);
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteHorse(id) {
  const known = (state.drawer && state.drawer.kind === 'horse' && state.drawer.id === id && state.drawer.data ? state.drawer.data.horse : null)
    || (state._horses || []).find((h) => h.id === id)
    || null;
  const name = known ? known.name : 'este cavalo';
  confirmDialog({
    title: 'Excluir cavalo',
    message: `Tem certeza que deseja excluir <strong>${esc(name)}</strong>? Pesagens, registros sanitários, gastos e vendas vinculadas serão removidos permanentemente.`,
    confirmLabel: 'Excluir cavalo',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/horses/${id}`, { method: 'DELETE' });
      toast(`Cavalo "${name}" excluído.`);
      if (state.drawer && state.drawer.kind === 'horse' && state.drawer.id === id) closeDrawer(false);
      await reloadBaseView();
    }
  });
}

/* =========================================================
   Drawer do cavalo
   ========================================================= */
function horseDrawerHtml(horse, weighings, costs, sales, health) {
  const photo = horse.photo_path
    ? `<img class="thumb-img" src="${esc(horse.photo_path)}" alt="Foto de ${esc(horse.name)}">`
    : typeIcon('horse');
  const totalCosts = costs.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const totalSales = sales.reduce((acc, s) => acc + Number(s.amount || 0), 0);
  const soldBox = horse.status === 'sold'
    ? `<div class="sold-box">${icon('info', 16)}<div>Vendido${horse.sold_date ? ` em ${fmtDate(horse.sold_date)}` : ''}${horse.sold_price != null ? ` por <strong>${esc(money(horse.sold_price))}</strong>` : ''}${horse.buyer ? ` para <strong>${esc(horse.buyer)}</strong>` : ''}. Para registrar outra venda, exclua a venda na seção <strong>Vendas</strong> abaixo.</div></div>`
    : '';
  const deadBox = horse.status === 'dead'
    ? `<div class="sold-box">${icon('info', 16)}<div>Cavalo registrado como <strong>morto</strong>. O histórico de pesagens, gastos e sanidade continua disponível.</div></div>`
    : '';

  const costRows = costs.length
    ? `<div class="list-stack">${costs.map((c) => `<div class="list-row">
        <div class="row-main">
          <div class="row-title">${esc(c.description)}</div>
          <div class="row-sub">${fmtDate(c.date)} · ${esc(COST_CAT[c.category] || c.category)}${c.notes ? ` · ${esc(c.notes)}` : ''}</div>
        </div>
        <div class="row-end"><span class="amount amount-neg">− ${esc(money(c.amount))}</span></div>
        <div class="row-actions">
          <button type="button" class="btn-icon btn-icon-danger" data-action="delete-horse-cost" data-id="${c.id}" data-label="${esc(c.description)}" title="Excluir gasto" aria-label="Excluir gasto">${icon('trash', 15)}</button>
        </div>
      </div>`).join('')}</div>`
    : '<div class="mini-empty">Nenhum gasto registrado para este cavalo.</div>';

  const saleRows = sales.length
    ? `<div class="list-stack">${sales.map((s) => `<div class="list-row">
        <div class="row-main">
          <div class="row-title">Venda do cavalo</div>
          <div class="row-sub">${fmtDate(s.date)}${s.buyer ? ` · Comprador: ${esc(s.buyer)}` : ''}${s.notes ? ` · ${esc(s.notes)}` : ''}</div>
        </div>
        <div class="row-end"><span class="amount amount-pos">+ ${esc(money(s.amount))}</span></div>
        <div class="row-actions">
          <button type="button" class="btn-icon btn-icon-danger" data-action="delete-horse-sale" data-id="${s.id}" data-label="Venda de ${esc(horse.name)}" title="Excluir venda" aria-label="Excluir venda">${icon('trash', 15)}</button>
        </div>
      </div>`).join('')}</div>`
    : '<div class="mini-empty">Nenhuma venda registrada. Use o botão "Vender" acima.</div>';

  return `
    <div class="drawer-hero tone-horse">
      <div class="drawer-close-row">
        <span class="badge ${STATUS_BADGE[horse.status] || 'badge-neutral'}">${STATUS_LABEL[horse.status] || horse.status}</span>
        <button type="button" class="btn-icon" data-action="close-drawer" aria-label="Fechar ficha">${icon('close', 16)}</button>
      </div>
      <div class="drawer-ident">
        <div class="drawer-photo tone-earth">${photo}</div>
        <div>
          <div class="drawer-title">${esc(horse.name)}</div>
          <div class="drawer-sub">Cavalo${horse.breed ? ` • ${esc(horse.breed)}` : ' • Sem raça informada'}</div>
        </div>
      </div>
    </div>
    <div class="drawer-body">
      <div class="drawer-actions">
        <button type="button" class="btn btn-ghost" data-action="edit-horse" data-id="${horse.id}">Editar</button>
        ${horse.status === 'active' ? `<button type="button" class="btn btn-primary" data-action="sell-horse" data-id="${horse.id}" data-name="${esc(horse.name)}">Vender</button>` : ''}
        <button type="button" class="btn btn-danger-soft" data-action="delete-horse" data-id="${horse.id}">Excluir</button>
      </div>
      <div class="mini-stats">
        <div class="mini-stat"><span>Peso atual</span><strong>${horse.latest_weight != null ? `${num(horse.latest_weight)} kg` : '—'}</strong></div>
        <div class="mini-stat"><span>Idade</span><strong>${esc(fmtAge(horse.age_months))}</strong></div>
        <div class="mini-stat"><span>Custo de compra</span><strong>${Number(horse.purchase_cost) > 0 ? esc(money(horse.purchase_cost)) : '—'}</strong></div>
      </div>
      ${soldBox}${deadBox}
      ${horse.notes ? `<div class="notes-box">${esc(horse.notes)}</div>` : ''}

      <section class="drawer-section">
        <div class="drawer-section-head">
          <div><h4>Pesagens</h4><p>Evolução de peso do cavalo</p></div>
        </div>
        ${weighings.length ? weightChartSVG(weighings) : '<div class="mini-empty">Nenhuma pesagem registrada. Registre a primeira abaixo.</div>'}
        <form class="inline-form" data-form="weighing" autocomplete="off">
          <input type="hidden" name="kind" value="horse">
          <input type="hidden" name="id" value="${horse.id}">
          <div class="field"><label>Data</label><input class="input" type="date" name="date" required value="${todayISO()}"></div>
          <div class="field"><label>Peso (kg)</label><input class="input" type="number" name="weight_kg" step="0.1" min="0.1" required placeholder="Ex: 450"></div>
          <button type="submit" class="btn btn-primary">Adicionar</button>
        </form>
        ${weighingListHtml(weighings)}
      </section>

      <section class="drawer-section">
        <div class="drawer-section-head">
          <div>
            <h4>Gastos do cavalo</h4>
            <p>${costs.length ? `${plural(costs.length, 'lançamento', 'lançamentos')} • Total ${esc(money(totalCosts))}` : 'Ração, ferrageamento, vacinas, veterinário...'}</p>
          </div>
        </div>
        <form class="inline-form" data-form="horse-cost" autocomplete="off">
          <input type="hidden" name="id" value="${horse.id}">
          <div class="field field-wide"><label>Descrição</label><input class="input" name="description" type="text" maxlength="200" required placeholder="Ex: Ração, ferrageamento..."></div>
          <div class="field"><label>Categoria</label>
            <select class="input" name="category">
              <option value="feed">Ração/Alimento</option>
              <option value="vaccine">Vacina</option>
              <option value="medicine">Remédio</option>
              <option value="other">Outro</option>
            </select>
          </div>
          <div class="field"><label>Valor (R$)</label><input class="input" name="amount" type="number" step="0.01" min="0.01" required placeholder="0,00"></div>
          <div class="field"><label>Data</label><input class="input" name="date" type="date" required value="${todayISO()}"></div>
          <button type="submit" class="btn btn-primary">Adicionar</button>
        </form>
        ${costRows}
      </section>

      ${healthSectionHtml(health, 'horse', horse.id, horse.name)}

      <section class="drawer-section">
        <div class="drawer-section-head">
          <div>
            <h4>Vendas</h4>
            <p>${sales.length ? `${plural(sales.length, 'venda', 'vendas')} • Total ${esc(money(totalSales))}` : 'Receita de vendas do cavalo'}</p>
          </div>
        </div>
        ${saleRows}
      </section>
    </div>`;
}

async function openHorseDrawer(id, silent = false) {
  if (!silent) {
    state.drawer = { kind: 'horse', id };
    showDrawer(`<div class="drawer-hero tone-horse"><div class="drawer-close-row"><span></span><button type="button" class="btn-icon" data-action="close-drawer" aria-label="Fechar ficha">${icon('close', 16)}</button></div></div><div class="drawer-body">${loadingHtml('Carregando ficha do cavalo...')}</div>`);
  }
  try {
    const [horse, weighings, costs, sales, health] = await Promise.all([
      api(`/horses/${id}`),
      api(`/horses/${id}/weighings`),
      api(`/horses/${id}/costs`),
      api(`/horses/${id}/sales`),
      api(`/health-records?horse_id=${id}`)
    ]);
    if (!state.drawer || state.drawer.kind !== 'horse' || state.drawer.id !== id) return;
    state.drawer.data = { horse, weighings, costs, sales, health };
    const html = horseDrawerHtml(horse, weighings, costs, sales, health);
    if (silent) updateDrawerSilently(html);
    else showDrawer(html);
  } catch (err) {
    if (!silent) closeDrawer();
    toastError(err);
  }
}

async function submitHorseCostForm(form) {
  const fd = new FormData(form);
  const horseId = Number(fd.get('id'));
  const description = String(fd.get('description') || '').trim();
  const amount = Number(String(fd.get('amount') || '').replace(',', '.'));
  const date = fd.get('date');
  if (!description) { toast('Descreva o gasto do cavalo.', 'error'); return; }
  if (!Number.isFinite(amount) || amount <= 0) { toast('Informe um valor maior que zero.', 'error'); return; }
  if (!date) { toast('Informe a data do gasto.', 'error'); return; }
  const payload = { horse_id: horseId, description, category: fd.get('category'), amount, date };
  const btn = form.querySelector('[type="submit"]');
  setBusy(btn, true);
  try {
    await api(`/horses/${horseId}/costs`, { method: 'POST', body: payload });
    toast(`Gasto "${description}" registrado no cavalo.`);
    if (state.drawer && state.drawer.kind === 'horse' && state.drawer.id === horseId) await openHorseDrawer(horseId, true);
    await reloadBaseView();
  } catch (err) {
    setBusy(btn, false);
    toastError(err);
  }
}

function handleDeleteHorseCost(id, label) {
  confirmDialog({
    title: 'Excluir gasto do cavalo',
    message: `Tem certeza que deseja excluir <strong>${esc(label || 'este gasto')}</strong>? O valor sai das despesas dos cavalos.`,
    confirmLabel: 'Excluir gasto',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/horse-costs/${id}`, { method: 'DELETE' });
      toast('Gasto do cavalo excluído.');
      await refreshAfterDataChange();
    }
  });
}

function handleDeleteHorseSale(id, label) {
  confirmDialog({
    title: 'Excluir venda do cavalo',
    message: `Tem certeza que deseja excluir <strong>${esc(label || 'esta venda')}</strong>? O valor sai do financeiro e o cavalo volta ao status <strong>Ativo</strong> (se não houver outra venda registrada).`,
    confirmLabel: 'Excluir venda',
    tone: 'danger',
    onConfirm: async () => {
      await api(`/horse-sales/${id}`, { method: 'DELETE' });
      toast('Venda do cavalo excluída. O cavalo voltou ao status Ativo.');
      await refreshAfterDataChange();
    }
  });
}

/* =========================================================
   Sanidade — página
   ========================================================= */
function localDaysUntil(iso) {
  const d = parseISODate(iso);
  if (!d) return null;
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - base) / 86400000);
}

function healthCounts(records) {
  const overdue = records.filter((r) => r.next_due && localDaysUntil(r.next_due) < 0);
  const upcoming = records.filter((r) => {
    if (!r.next_due) return false;
    const d = localDaysUntil(r.next_due);
    return d >= 0 && d <= 30;
  });
  const pending = records.filter((r) => r.next_due);
  const done = records.filter((r) => !r.next_due);
  return { all: records.length, overdue, upcoming, pending, done };
}

function healthMatchesFilter(r, status, term) {
  const days = r.next_due ? localDaysUntil(r.next_due) : null;
  if (status === 'overdue' && !(days !== null && days < 0)) return false;
  if (status === 'upcoming' && !(days !== null && days >= 0 && days <= 30)) return false;
  if (status === 'pending' && !r.next_due) return false;
  if (status === 'done' && r.next_due) return false;
  if (term) {
    const hay = `${r.description} ${r.product || ''} ${r.subject_name || ''} ${r.herd_name || ''} ${HEALTH_KIND[r.kind] || ''}`.toLowerCase();
    if (!hay.includes(term)) return false;
  }
  return true;
}

async function renderHealth() {
  const records = await api('/health-records');
  state.healthRecords = records;
  const c = healthCounts(records);
  $('#health-kpis').innerHTML = [
    kpiCard({ label: 'Em atraso', value: c.overdue.length, iconName: 'alert', tone: 'tone-rose', sub: 'Doses vencidas sem aplicação' }),
    kpiCard({ label: 'Próximos 30 dias', value: c.upcoming.length, iconName: 'calendar', tone: 'tone-amber', sub: 'Doses a aplicar até 30 dias' }),
    kpiCard({ label: 'Doses pendentes', value: c.pending.length, iconName: 'clock', tone: 'tone-info', sub: 'Atrasadas + próximas dos próximos dias' }),
    kpiCard({ label: 'Eventos registrados', value: c.all, iconName: 'shield', tone: '', sub: `${c.done.length} sem próxima dose agendada` })
  ].join('');

  const chips = [
    ['all', 'Todos', c.all],
    ['overdue', 'Atrasados', c.overdue.length],
    ['upcoming', 'Próximos 30 dias', c.upcoming.length],
    ['pending', 'Pendentes', c.pending.length],
    ['done', 'Sem pendência', c.done.length]
  ].map(([key, label, count]) =>
    `<button type="button" class="chip ${state.healthFilter.status === key ? 'active' : ''}" data-action="health-filter" data-status="${key}">${label} <span>${count}</span></button>`
  ).join('');
  $('#health-filters').innerHTML = chips;
  $('#health-search').value = state.healthFilter.search;
  const term = state.healthFilter.search.trim().toLowerCase();
  const status = state.healthFilter.status;

  if (!records.length) {
    $('#health-list').innerHTML = emptyState({
      title: 'Nenhum evento sanitário registrado',
      text: 'Use "Registrar evento" para adicionar vacinas, vermifugações, tratamentos e exames.'
    });
    return;
  }
  let filtered = records.filter((r) => healthMatchesFilter(r, status, term));
  if (status === 'overdue' || status === 'upcoming' || status === 'pending') {
    filtered = [...filtered].sort((a, b) => String(a.next_due).localeCompare(String(b.next_due)));
  }
  if (!filtered.length) {
    $('#health-list').innerHTML = emptyState({
      iconName: 'search',
      title: 'Nenhum registro encontrado',
      text: 'Ajuste o filtro ou a busca.'
    });
    return;
  }
  $('#health-list').innerHTML = filtered.map((r) => healthRow(r, { showSubject: true })).join('');
}

/* =========================================================
   Financeiro — visão consolidada
   ========================================================= */
function txRow(t) {
  const isSale = t.kind === 'sale';
  const auto = t.linked ? ' <span class="badge badge-neutral">Automático</span>' : '';
  const parts = [fmtDate(t.date), esc(t.context || '—')];
  if (t.animalName) parts.push(`Animal: ${esc(t.animalName)}`);
  if (isSale && t.buyer) parts.push(`Comprador: ${esc(t.buyer)}`);
  if (t.notes) parts.push(esc(t.notes));
  const kindLabel = isSale ? 'Receita' : esc(COST_CAT[t.category] || 'Gasto');
  const label = `data-label="${esc(t.description)}"`;
  let actionBtn = '';
  if (t.ref_kind === 'cost' && !t.linked) {
    actionBtn = `<button type="button" class="btn-icon btn-icon-danger" data-action="delete-cost" data-id="${t.ref_id}" ${label} title="Excluir gasto" aria-label="Excluir gasto">${icon('trash', 15)}</button>`;
  } else if (t.ref_kind === 'sale') {
    actionBtn = `<button type="button" class="btn-icon btn-icon-danger" data-action="delete-sale" data-id="${t.ref_id}" ${label} title="Excluir venda" aria-label="Excluir venda">${icon('trash', 15)}</button>`;
  } else if (t.ref_kind === 'horse-cost') {
    actionBtn = `<button type="button" class="btn-icon btn-icon-danger" data-action="delete-horse-cost" data-id="${t.ref_id}" ${label} title="Excluir gasto do cavalo" aria-label="Excluir gasto do cavalo">${icon('trash', 15)}</button>`;
  } else if (t.ref_kind === 'horse-sale') {
    actionBtn = `<button type="button" class="btn-icon btn-icon-danger" data-action="delete-horse-sale" data-id="${t.ref_id}" ${label} title="Excluir venda do cavalo" aria-label="Excluir venda do cavalo">${icon('trash', 15)}</button>`;
  }
  return `<div class="list-row">
    <div class="row-main">
      <div class="row-title">${esc(t.description)}${auto}</div>
      <div class="row-sub">${kindLabel} · ${parts.join(' · ')}</div>
    </div>
    <div class="row-end"><span class="amount ${isSale ? 'amount-pos' : 'amount-neg'}">${isSale ? '+' : '−'} ${esc(money(t.amount))}</span></div>
    ${actionBtn ? `<div class="row-actions">${actionBtn}</div>` : ''}
  </div>`;
}

async function renderFinance() {
  const [ov, herds, costs, sales, horses, animals] = await Promise.all([
    api('/overview'), api('/herds'), api('/costs'), api('/sales'), api('/horses'), api('/animals')
  ]);
  const horseExtras = await Promise.all(horses.map(async (h) => {
    try {
      const [hc, hs] = await Promise.all([api(`/horses/${h.id}/costs`), api(`/horses/${h.id}/sales`)]);
      return { horse: h, costs: hc, sales: hs };
    } catch (err) {
      return { horse: h, costs: [], sales: [] };
    }
  }));

  const herdNames = new Map(herds.map((h) => [h.id, h.name]));
  const animalMap = new Map(animals.map((a) => [a.id, a]));
  const linkedCostIds = new Set(animals.filter((a) => a.related_cost_id).map((a) => a.related_cost_id));

  const txs = [];
  costs.forEach((c) => {
    const a = c.animal_id ? animalMap.get(c.animal_id) : null;
    txs.push({
      kind: 'cost', origin: 'herd', description: c.description, amount: c.amount, date: c.date,
      context: herdNames.get(c.herd_id) || 'Rebanho', ref_id: c.id, ref_kind: 'cost', category: c.category,
      linked: linkedCostIds.has(c.id), notes: c.notes, animalName: a ? a.name : null
    });
  });
  sales.forEach((s) => {
    const a = animalMap.get(s.animal_id);
    txs.push({
      kind: 'sale', origin: 'herd', description: `Venda de ${a ? a.name : 'animal'}`, amount: s.amount, date: s.date,
      context: a ? (herdNames.get(a.herd_id) || 'Rebanho') : 'Rebanho', ref_id: s.id, ref_kind: 'sale',
      buyer: s.buyer, notes: s.notes
    });
  });
  horseExtras.forEach(({ horse, costs: hc, sales: hs }) => {
    hc.forEach((c) => txs.push({
      kind: 'cost', origin: 'horse', description: c.description, amount: c.amount, date: c.date,
      context: `Cavalo ${horse.name}`, ref_id: c.id, ref_kind: 'horse-cost', category: c.category, notes: c.notes
    }));
    hs.forEach((s) => txs.push({
      kind: 'sale', origin: 'horse', description: `Venda de ${horse.name}`, amount: s.amount, date: s.date,
      context: 'Cavalos', ref_id: s.id, ref_kind: 'horse-sale', buyer: s.buyer, notes: s.notes
    }));
  });
  txs.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.ref_id - a.ref_id);

  // KPIs
  const margin = ov.total_revenue > 0 ? (ov.total_profit / ov.total_revenue) * 100 : 0;
  $('#finance-kpis').innerHTML = [
    kpiCard({
      label: 'Receitas totais', value: esc(money(ov.total_revenue)), iconName: 'trendUp', tone: 'tone-info',
      sub: `Rebanhos ${esc(money(ov.herd_revenue))} • Cavalos ${esc(money(ov.horse_revenue))}`
    }),
    kpiCard({
      label: 'Despesas totais', value: esc(money(ov.total_expenses)), iconName: 'wallet', tone: 'tone-earth',
      sub: `Rebanhos ${esc(money(ov.herd_expenses))} • Cavalos ${esc(money(ov.horse_expenses))}`
    }),
    kpiCard({
      label: 'Resultado líquido', value: esc(money(ov.total_profit)), iconName: ov.total_profit >= 0 ? 'trendUp' : 'trendDown',
      tone: ov.total_profit >= 0 ? '' : 'tone-rose', valueClass: ov.total_profit >= 0 ? 'pos' : 'neg',
      sub: `Margem de ${esc(num(margin))}% sobre as receitas`
    }),
    kpiCard({
      label: 'Resultado dos cavalos', value: esc(money(ov.horse_profit)), iconName: 'horse', tone: 'tone-earth',
      valueClass: ov.horse_profit >= 0 ? 'pos' : 'neg',
      sub: `Receita ${esc(money(ov.horse_revenue))} • Gastos ${esc(money(ov.horse_expenses))}`
    })
  ].join('');

  $('#finance-chart').innerHTML = cashflowChart(ov.monthly);

  $('#finance-horses').innerHTML = `
    <div class="card-head">
      <div><h3>Cavalos</h3><p class="card-sub">Gestão independente dos rebanhos</p></div>
    </div>
    <div class="mini-stats">
      <div class="mini-stat"><span>Receita</span><strong>${esc(money(ov.horse_revenue))}</strong></div>
      <div class="mini-stat"><span>Gastos</span><strong>${esc(money(ov.horse_expenses))}</strong></div>
      <div class="mini-stat"><span>Saldo</span><strong class="${ov.horse_profit >= 0 ? 'pos' : 'neg'}">${esc(money(ov.horse_profit))}</strong></div>
    </div>
    <div class="hf-foot">
      <span>${ov.active_horse_count} ${ov.active_horse_count === 1 ? 'ativo' : 'ativos'} · ${plural(ov.horse_count, 'cadastrado', 'cadastrados')}</span>
    </div>`;

  // Tabela por rebanho
  if (!ov.herds.length) {
    $('#finance-herds').innerHTML = `<tr><td colspan="6"><div class="mini-empty">Nenhum rebanho cadastrado. Crie um rebanho para acompanhar o resultado financeiro.</div></td></tr>`;
  } else {
    const rowsHtml = ov.herds.map((h) => `<tr>
      <td>
        <div class="cell-strong">${esc(h.name)}</div>
        <div class="cell-muted">${esc(TYPE_LABEL[h.animal_type] || 'Outros')}</div>
      </td>
      <td class="num">${h.animal_count} <span class="cell-muted">(${h.active_count} ativos)</span></td>
      <td class="num pos">${esc(money(h.revenue))}</td>
      <td class="num neg">${esc(money(h.expenses))}</td>
      <td class="num"><strong class="${h.profit >= 0 ? 'pos' : 'neg'}">${esc(money(h.profit))}</strong></td>
      <td class="num"><button type="button" class="btn-icon" data-action="open-herd" data-id="${h.id}" title="Abrir rebanho" aria-label="Abrir ${esc(h.name)}">${icon('arrowRight', 15)}</button></td>
    </tr>`).join('');
    const totAnimals = ov.herds.reduce((acc, h) => acc + h.animal_count, 0);
    const totalRow = `<tr class="table-total">
      <td>Total dos rebanhos</td>
      <td class="num">${totAnimals}</td>
      <td class="num pos">${esc(money(ov.herd_revenue))}</td>
      <td class="num neg">${esc(money(ov.herd_expenses))}</td>
      <td class="num"><strong class="${ov.herd_profit >= 0 ? 'pos' : 'neg'}">${esc(money(ov.herd_profit))}</strong></td>
      <td></td>
    </tr>`;
    $('#finance-herds').innerHTML = rowsHtml + totalRow;
  }

  // Filtros e lançamentos
  const filterDefs = [
    ['all', 'Todos', txs.length],
    ['revenue', 'Receitas', txs.filter((t) => t.kind === 'sale').length],
    ['expense', 'Despesas', txs.filter((t) => t.kind === 'cost').length],
    ['horses', 'Cavalos', txs.filter((t) => t.origin === 'horse').length],
    ['herds', 'Rebanhos', txs.filter((t) => t.origin === 'herd').length]
  ];
  $('#finance-filters').innerHTML = filterDefs.map(([key, label, count]) =>
    `<button type="button" class="chip ${state.financeFilter === key ? 'active' : ''}" data-action="finance-filter" data-filter="${key}">${label} <span>${count}</span></button>`
  ).join('');

  const passes = (t) => state.financeFilter === 'all'
    || (state.financeFilter === 'revenue' && t.kind === 'sale')
    || (state.financeFilter === 'expense' && t.kind === 'cost')
    || (state.financeFilter === 'horses' && t.origin === 'horse')
    || (state.financeFilter === 'herds' && t.origin === 'herd');
  const filtered = txs.filter(passes);
  const box = $('#finance-transactions');
  if (!filtered.length) {
    box.innerHTML = emptyState({
      iconName: 'wallet',
      title: txs.length ? 'Nenhum lançamento neste filtro' : 'Nenhum lançamento financeiro',
      text: txs.length
        ? 'Escolha outro filtro.'
        : 'Gastos, custos de cavalos e vendas aparecem aqui.'
    });
    return;
  }
  const visible = filtered.slice(0, state.financeLimit);
  const rest = filtered.length - visible.length;
  box.innerHTML = visible.map(txRow).join('') + (rest > 0
    ? `<div class="tx-more"><button type="button" class="btn btn-ghost btn-sm" data-action="finance-more">Carregar mais ${rest} lançamento${rest === 1 ? '' : 's'}</button></div>`
    : '');
}

/* ---------- Backup completo (JSON) ---------- */
async function exportBackup() {
  try {
    const res = await fetch('/export/backup.json');
    if (!res.ok) throw new Error('Não foi possível gerar o backup.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `intelagro_backup_${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    toast('Backup completo exportado em JSON.');
  } catch (err) {
    toastError(err);
  }
}

/* =========================================================
   Ações (delegação de eventos)
   ========================================================= */
async function handleAction(action, el, e) {
  const id = el.dataset.id ? Number(el.dataset.id) : null;
  switch (action) {
    case 'nav': await navigate(el.dataset.nav); break;
    case 'close-modal': closeModal(); break;
    case 'close-drawer': closeDrawer(); break;

    case 'new-herd': openHerdModal(); break;
    case 'edit-herd': {
      const herd = (state.herdDetail && state.herdDetail.herd.id === id ? state.herdDetail.herd : null)
        || (state._herds || []).find((h) => h.id === id);
      if (herd) openHerdModal(herd);
      else toast('Rebanho não encontrado. Atualize a página.', 'error');
      break;
    }
    case 'delete-herd': handleDeleteHerd(id); break;
    case 'open-herd': await navigate('herd', { herdId: id }); break;
    case 'herd-type-filter':
      state.herdsFilter.type = el.dataset.type;
      await renderHerds();
      break;
    case 'herd-tab': switchHerdTab(el.dataset.tab); break;

    case 'new-animal': await openAnimalModal(); break;
    case 'edit-animal': {
      let animal = (state.herdDetail?.animals.find((a) => a.id === id))
        || (state.drawer?.kind === 'animal' && state.drawer.data?.animal.id === id ? state.drawer.data.animal : null);
      if (!animal) {
        try { animal = await api(`/animals/${id}`); } catch (err) { toastError(err); break; }
      }
      await openAnimalModal(animal);
      break;
    }
    case 'delete-animal': handleDeleteAnimal(id); break;
    case 'open-animal': await openAnimalDrawer(id); break;
    case 'sell-animal': {
      const name = el.dataset.name
        || (state.drawer?.kind === 'animal' && state.drawer.data?.animal.id === id ? state.drawer.data.animal.name : '')
        || state.herdDetail?.animals.find((a) => a.id === id)?.name
        || 'Animal';
      openSellModal('animal', id, name);
      break;
    }
    case 'animal-status-filter':
      state.animalFilter.status = el.dataset.status;
      renderHerdAnimals();
      break;

    case 'edit-cost': {
      const cost = state.herdDetail?.costs.find((c) => c.id === id);
      if (cost) openCostEditModal(cost);
      else toast('Gasto não encontrado. Atualize a página.', 'error');
      break;
    }
    case 'delete-cost': handleDeleteCost(id, el.dataset.label); break;
    case 'delete-sale': handleDeleteSale(id, el.dataset.label); break;
    case 'new-cost': await openCostModal(); break;

    case 'new-horse': openHorseModal(); break;
    case 'edit-horse': {
      let horse = (state.drawer?.kind === 'horse' && state.drawer.data?.horse.id === id ? state.drawer.data.horse : null)
        || (state._horses || []).find((h) => h.id === id);
      if (!horse) {
        try { horse = await api(`/horses/${id}`); } catch (err) { toastError(err); break; }
      }
      openHorseModal(horse);
      break;
    }
    case 'delete-horse': handleDeleteHorse(id); break;
    case 'open-horse': await openHorseDrawer(id); break;
    case 'sell-horse': {
      const name = el.dataset.name
        || (state.drawer?.kind === 'horse' && state.drawer.data?.horse.id === id ? state.drawer.data.horse.name : '')
        || (state._horses || []).find((h) => h.id === id)?.name
        || 'Cavalo';
      openSellModal('horse', id, name);
      break;
    }
    case 'horse-status-filter':
      state.horseFilter.status = el.dataset.status;
      await renderHorses();
      break;
    case 'delete-horse-cost': handleDeleteHorseCost(id, el.dataset.label); break;
    case 'delete-horse-sale': handleDeleteHorseSale(id, el.dataset.label); break;

    case 'new-health': {
      if (el.dataset.kind) {
        await openHealthModal(null, { subjectKind: el.dataset.kind, id: Number(el.dataset.id), name: el.dataset.name || '' });
      } else {
        await openHealthModal();
      }
      break;
    }
    case 'edit-health': await handleEditHealth(id); break;
    case 'delete-health': await handleDeleteHealth(id); break;
    case 'complete-health': await handleCompleteHealth(id); break;
    case 'delete-weighing': handleDeleteWeighing(id); break;
    case 'health-filter':
      state.healthFilter.status = el.dataset.status;
      await renderHealth();
      break;

    case 'finance-filter':
      state.financeFilter = el.dataset.filter;
      state.financeLimit = 30;
      await renderFinance();
      break;
    case 'finance-more':
      state.financeLimit += 30;
      await renderFinance();
      break;

    case 'export-backup': await exportBackup(); break;

    default:
      console.warn('Ação não tratada:', action);
  }
}

async function onDelegatedClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.tagName === 'A' && el.getAttribute('href')) return; // links de exportação reais
  e.preventDefault();
  try {
    await handleAction(el.dataset.action, el, e);
  } catch (err) {
    toastError(err);
  }
}

async function onDelegatedSubmit(e) {
  const form = e.target.closest('form');
  if (!form) return;
  const kind = form.dataset.form || (form.id === 'cost-form' ? 'herd-cost' : '');
  if (!kind) return;
  e.preventDefault();
  try {
    switch (kind) {
      case 'herd': await submitHerdForm(form); break;
      case 'herd-cost': await submitHerdCost(form); break;
      case 'animal': await submitAnimalForm(form); break;
      case 'horse': await submitHorseForm(form); break;
      case 'sell': await submitSellForm(form); break;
      case 'weighing': await submitWeighingForm(form); break;
      case 'health': await submitHealthForm(form); break;
      case 'horse-cost': await submitHorseCostForm(form); break;
      case 'cost-edit': await submitCostEditForm(form); break;
      case 'cost-new': await submitCostNewForm(form); break;
      default: console.warn('Formulário não tratado:', kind);
    }
  } catch (err) {
    toastError(err);
  }
}

function bindLiveFilters() {
  const bind = (sel, handler) => {
    const el = $(sel);
    if (el) el.addEventListener('input', debounce((e) => handler(e.target.value), 220));
  };
  bind('#herd-search', (v) => { state.herdsFilter.search = v; renderHerds().catch(toastError); });
  bind('#animal-search', (v) => { state.animalFilter.search = v; renderHerdAnimals(); });
  bind('#horse-search', (v) => { state.horseFilter.search = v; renderHorses().catch(toastError); });
  bind('#health-search', (v) => { state.healthFilter.search = v; renderHealth().catch(toastError); });
}

/* =========================================================
   Inicialização
   ========================================================= */
async function init() {
  hydrateIcons(document);
  const costSubmit = $('#cost-submit');
  if (costSubmit) costSubmit.textContent = 'Registrar gasto';
  const sideDate = $('#sidebar-date');
  if (sideDate) sideDate.textContent = new Date().toLocaleDateString('pt-BR');

  $('#menu-toggle').addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
  $('#sidebar-backdrop').addEventListener('click', closeSidebar);
  $('#drawer-backdrop').addEventListener('click', () => closeDrawer());

  bindLiveFilters();
  document.addEventListener('click', onDelegatedClick);
  document.addEventListener('submit', onDelegatedSubmit);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('#modal-root').innerHTML.trim()) { closeModal(); return; }
    if (state.drawer) { closeDrawer(); return; }
    if (document.body.classList.contains('sidebar-open')) closeSidebar();
  });

  await navigate('dashboard');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();


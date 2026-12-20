const API = "";

// Tradução dos tipos de animal para exibição em português
const TIPO_LABEL = {
  cow: "Vaca",
  goat: "Cabra",
  sheep: "Ovelha",
  pig: "Porco",
  horse: "Cavalo",
  other: "Outro"
};

const TIPO_ICON = {
  cow: "🐄",
  goat: "🐐",
  sheep: "🐑",
  pig: "🐷",
  horse: "🐎",
  other: "🐾"
};

function tipoLabel(tipo) {
  return TIPO_LABEL[tipo] || tipo;
}

function tipoIcon(tipo) {
  return TIPO_ICON[tipo] || "🐾";
}

const CATEGORIA_LABEL = {
  feed: "🌾 Ração / Alimento",
  vaccine: "💉 Vacina",
  medicine: "💊 Remédio",
  animal: "🐄 Compra de animal",
  other: "📦 Outro"
};

function categoriaLabel(cat) {
  return CATEGORIA_LABEL[cat] || cat;
}

const app = {
  currentHerdId: null,
  editingId: null,
  editType: null,

  init() {
    this.showSection("dashboard");
    this.bindForms();
  },

  // ---------- Navegação ----------
  showSection(id) {
    document.querySelectorAll("section").forEach(s => s.classList.add("hidden"));
    const section = document.getElementById("section-" + id);
    if (section) section.classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(n => {
      n.classList.remove("bg-emerald-50", "text-emerald-700", "border-emerald-200", "shadow-sm");
      n.classList.add("bg-white", "text-slate-600", "border-transparent");
    });
    const btn = document.getElementById("nav-" + id);
    if (btn) {
      btn.classList.remove("bg-white", "text-slate-600", "border-transparent");
      btn.classList.add("bg-emerald-50", "text-emerald-700", "border-emerald-200", "shadow-sm");
    }

    if (id === "dashboard") this.loadDashboard();
    if (id === "herds") this.loadHerds();
    if (id === "cavalos") this.loadCavalos();
    if (id === "finance") this.loadFinance();
  },

  // ---------- Utils ----------
  async fetchJSON(path, opts = {}) {
    const res = await fetch(API + path, {
      headers: { "Content-Type": "application/json", ...opts.headers },
      ...opts,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  money(v) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
  },

  dateBR(iso) {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString("pt-BR");
  },

  toast(msg, type = "success") {
    const t = document.getElementById("toast");
    if (!t) {
      const el = document.createElement("div");
      el.id = "toast";
      el.className = `fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl text-white font-medium z-50 transform transition-all duration-300 translate-y-10 opacity-0 ${type === "success" ? "bg-emerald-600" : "bg-rose-600"}`;
      el.textContent = msg;
      document.body.appendChild(el);
      requestAnimationFrame(() => {
        el.classList.remove("translate-y-10", "opacity-0");
      });
      setTimeout(() => {
        el.classList.add("translate-y-10", "opacity-0");
        setTimeout(() => el.remove(), 300);
      }, 3500);
      return;
    }
    t.textContent = msg;
    t.className = `fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl text-white font-medium z-50 transform transition-all duration-300 translate-y-10 opacity-0 ${type === "success" ? "bg-emerald-600" : "bg-rose-600"}`;
    requestAnimationFrame(() => {
      t.classList.remove("translate-y-10", "opacity-0");
    });
    setTimeout(() => {
      t.classList.add("translate-y-10", "opacity-0");
    }, 3500);
  },

  // ---------- Dashboard ----------
  async loadDashboard() {
    try {
      const herds = await this.fetchJSON("/herds");
      const animals = await this.fetchJSON("/animals");
      const horses = await this.fetchJSON("/horses");
      const sales = await this.fetchJSON("/sales");
      const costs = await this.fetchJSON("/costs");

      document.getElementById("stat-herds").textContent = herds.length;
      document.getElementById("stat-animals").textContent = animals.length + horses.length;
      document.getElementById("stat-horses").textContent = horses.length;

      const revenue = sales.reduce((s, x) => s + x.amount, 0);
      const expenses = costs.reduce((s, x) => s + x.amount, 0);
      const profit = revenue - expenses;

      document.getElementById("stat-profit").textContent = this.money(profit);
      const label = document.getElementById("stat-profit-label");
      if (profit >= 0) {
        label.textContent = "Positivo — saldo azul";
        label.className = "text-xs font-medium mt-2 text-emerald-600 flex items-center gap-1";
      } else {
        label.textContent = "Negativo — prejuízo";
        label.className = "text-xs font-medium mt-2 text-rose-600 flex items-center gap-1";
      }

      const list = document.getElementById("dashboard-herds-list");
      list.innerHTML = "";
      if (herds.length === 0) {
        list.innerHTML = `<p class="text-slate-400 text-sm text-center py-8">Nenhum rebanho cadastrado.</p>`;
      }
      herds.slice(0, 5).forEach(h => {
        const div = document.createElement("div");
        div.className = "flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-white fade-in";
        div.innerHTML = `
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold text-lg">${tipoIcon(h.animal_type)}</div>
            <div>
              <div class="font-semibold text-slate-900 text-sm">${h.name}</div>
              <div class="text-xs text-slate-500 capitalize">${tipoLabel(h.animal_type)}</div>
            </div>
          </div>
          <button onclick="app.openHerd(${h.id})" class="text-emerald-600 text-sm font-medium hover:text-emerald-500 transition">Abrir →</button>
        `;
        list.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar dashboard: " + e.message, "error");
    }
  },

  async refreshDashboard() {
    this.loadDashboard();
    this.toast("Dados atualizados");
  },

  // ---------- Herds ----------
  async loadHerds() {
    try {
      const herds = await this.fetchJSON("/herds");
      const grid = document.getElementById("herds-grid");
      grid.innerHTML = "";
      if (herds.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-16">
          <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl">🐄</div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">Nenhum rebanho ainda</h3>
          <p class="text-slate-500 text-sm">Clique em "Novo Rebanho" para começar.</p>
        </div>`;
        return;
      }
      herds.forEach(h => {
        const div = document.createElement("div");
        div.className = "herd-card bg-white rounded-2xl shadow-sm border border-slate-100 p-6 fade-in group hover:shadow-md transition-shadow";
        div.innerHTML = `
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold text-xl">${tipoIcon(h.animal_type)}</div>
            <button onclick="app.deleteHerd(${h.id}, '${h.name}')" class="text-slate-300 hover:text-rose-500 transition" title="Excluir rebanho">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
          <div class="font-playfair font-bold text-xl text-slate-900 mb-1">${h.name}</div>
          <div class="flex items-center gap-1 text-xs text-slate-500 capitalize mb-3">
            <span class="flex-shrink-0">${tipoIcon(h.animal_type)}</span>
            ${tipoLabel(h.animal_type)}
          </div>
          ${h.notes ? `<div class="text-sm text-slate-600 mb-4 line-clamp-1">${h.notes}</div>` : ""}
          <div class="flex gap-2">
            <button onclick="app.openHerd(${h.id})" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-sm font-medium shadow-sm transition">Ver detalhes</button>
            <button onclick="app.editHerd(${h.id}, '${h.name}', '${h.animal_type}', ${JSON.stringify(h.notes)})" class="w-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
          </div>
        `;
        grid.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar rebanhos: " + e.message, "error");
    }
  },

  async deleteHerd(id, name) {
    if (!confirm(`Tem certeza que deseja excluir o rebanho "${name}"? Todos os animais e custos serão removidos permanentemente.`)) return;
    try {
      await this.fetchJSON(`/herds/${id}`, { method: "DELETE" });
      this.loadHerds();
      if (this.currentHerdId === id) {
        this.showSection("herds");
        this.currentHerdId = null;
      }
      this.toast("Rebanho excluído com sucesso");
    } catch (e) {
      this.toast("Erro ao excluir rebanho: " + e.message, "error");
    }
  },

  openHerd(id) {
    this.currentHerdId = id;
    this.showSection("herd-detail");
    this.loadHerdDetail(id);
  },

  async loadHerdDetail(id) {
    try {
      const herd = await this.fetchJSON(`/herds/${id}`);
      const summary = await this.fetchJSON(`/financial/${id}`);
      const animals = await this.fetchJSON("/animals?herd_id=" + id);
      const costs = await this.fetchJSON("/costs?herd_id=" + id);

      document.getElementById("herd-detail-title").textContent = herd.name;
      document.getElementById("hd-expenses").textContent = this.money(summary.total_expenses);
      document.getElementById("hd-revenue").textContent = this.money(summary.total_revenue);
      document.getElementById("hd-profit").textContent = this.money(summary.profit);
      document.getElementById("hd-count").textContent = summary.animal_count;

      const profitEl = document.getElementById("hd-profit");
      profitEl.className = summary.profit >= 0 ? "text-3xl font-bold text-emerald-600 font-playfair" : "text-3xl font-bold text-rose-600 font-playfair";

      document.getElementById("cost-herd-id").value = id;

      // animais
      const list = document.getElementById("herd-animals-list");
      list.innerHTML = "";
      if (animals.length === 0) {
        list.innerHTML = `<div class="text-center py-12">
          <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 text-3xl">${tipoIcon(herd.animal_type)}</div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">Nenhum animal cadastrado</h3>
          <p class="text-slate-500 text-sm">Clique em "Novo Animal" para adicionar.</p>
        </div>`;
      }
      animals.forEach(a => {
        const div = document.createElement("div");
        div.className = "bg-white rounded-2xl shadow-sm border border-slate-100 p-4 fade-in flex items-center gap-4 group hover:border-emerald-200 transition-border";
        const photo = a.photo_path
          ? API + a.photo_path
          : API + "/icons/" + herd.animal_type;
        const statusSold = a.status === "sold";
        div.innerHTML = `
          <div class="w-24 h-24 rounded-xl overflow-hidden relative bg-slate-100 flex-shrink-0">
            <img src="${photo}" alt="${a.name}" class="w-full h-full object-cover" onerror="this.src='${API}/icons/${herd.animal_type}'">
            ${statusSold ? `<div class="absolute top-2 right-2 bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded uppercase">Vendido</div>` : ""}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-slate-900 text-sm truncate">${a.name}</div>
            <div class="text-xs text-slate-500 mb-1">${a.breed || 'Sem raça definida'}</div>
            <div class="text-xs text-slate-500 mb-1">Compra: ${this.dateBR(a.purchase_date)} · ${this.money(a.purchase_cost)}</div>
            ${a.notes ? `<div class="text-xs text-slate-400 italic mt-1">${a.notes}</div>` : ""}
          </div>
          <div class="flex gap-2">
            <button onclick="app.editAnimal(${a.id}, ${JSON.stringify(a)})" class="w-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2 flex items-center justify-center transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
            <button onclick="app.deleteAnimal(${a.id}, '${a.name}')" class="w-10 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg py-2 flex items-center justify-center transition" title="Excluir animal">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        `;
        list.appendChild(div);
      });

      // custos
      const costList = document.getElementById("herd-costs-list");
      costList.innerHTML = "";
      if (costs.length === 0) {
        costList.innerHTML = `<p class="text-slate-400 text-sm text-center py-6">Nenhum gasto registrado.</p>`;
      }
      costs.slice(0, 8).forEach(c => {
        const div = document.createElement("div");
        div.className = "flex justify-between items-center p-3 rounded-xl border border-slate-100 bg-slate-50 text-sm";
        div.innerHTML = `
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs">
              ${categoriaLabel(c.category).charAt(0)}
            </div>
            <div>
              <div class="font-semibold text-slate-900">${c.description}</div>
              <div class="text-xs text-slate-500 capitalize">${categoriaLabel(c.category).replace(/^[🌾💉💊🐄📦] /, '')}</div>
            </div>
          </div>
          <div class="text-right">
            <div class="font-semibold text-slate-900">-${this.money(c.amount)}</div>
            <div class="text-xs text-slate-500">${this.dateBR(c.date)}</div>
          </div>
        `;
        costList.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar detalhe do rebanho: " + e.message, "error");
    }
  },

  // ---------- Modal ----------
  openModal(type) {
    this.editType = type;
    this.editingId = null;
    const body = document.getElementById("modal-body");
    const title = document.getElementById("modal-title");
    const modal = document.getElementById("modal");
    modal.classList.remove("hidden");

    if (type === "herd") {
      title.textContent = "Novo Rebanho";
      body.innerHTML = `
        <form id="form-herd" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nome do rebanho</label>
            <input type="text" id="h-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Rebanho Leiteiro" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de animal</label>
            <select id="h-type" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
              <option value="cow">${tipoIcon('cow')} Vaca</option>
              <option value="goat">${tipoIcon('goat')} Cabra</option>
              <option value="sheep">${tipoIcon('sheep')} Ovelha</option>
              <option value="pig">${tipoIcon('pig')} Porco</option>
              <option value="other">${tipoIcon('other')} Outro</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Observações</label>
            <textarea id="h-notes" rows="3" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Vacas Holandesas..."></textarea>
          </div>
          <div class="flex gap-3 pt-4">
            <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar</button>
            <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
          </div>
        </form>
      `;
      document.getElementById("form-herd").onsubmit = (e) => {
        e.preventDefault();
        this.saveHerd();
      };
    } else if (type === "animal") {
      title.textContent = "Novo Animal";
      body.innerHTML = `
        <form id="form-animal" class="space-y-5">
          <input type="hidden" id="a-herd-id" value="${this.currentHerdId || ''}">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nome do animal</label>
            <input type="text" id="a-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
            <input type="text" id="a-breed" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Nelore, Girolando...">
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
              <input type="date" id="a-birth" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
              <input type="date" id="a-purchase" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">R$</span>
              <input type="number" step="0.01" id="a-purchase-cost" class="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" value="0">
            </div>
            <p class="text-xs text-slate-400 mt-1">Este valor será lançado automaticamente como despesa do rebanho.</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Foto (opcional)</label>
            <input type="file" id="a-photo" accept="image/*" class="w-full block text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
          </div>
          <div class="flex gap-3 pt-4">
            <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar Animal</button>
            <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
          </div>
        </form>
      `;
      document.getElementById("form-animal").onsubmit = (e) => {
        e.preventDefault();
        this.saveAnimal();
      };
    } else if (type === "horse") {
      title.textContent = "Novo Cavalo";
      body.innerHTML = `
        <form id="form-horse" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nome do cavalo</label>
            <input type="text" id="horse-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
            <input type="text" id="horse-breed" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Mangalarga Marchador, Quarter Horse...">
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
              <input type="date" id="horse-birth" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
              <input type="date" id="horse-purchase" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">R$</span>
              <input type="number" step="0.01" id="horse-purchase-cost" class="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" value="0">
            </div>
            <p class="text-xs text-slate-400 mt-1">Cavalos são gerenciados independentemente dos rebanhos.</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Foto (opcional)</label>
            <input type="file" id="horse-photo" accept="image/*" class="w-full block text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
          </div>
          <div class="flex gap-3 pt-4">
            <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar Cavalo</button>
            <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
          </div>
        </form>
      `;
      document.getElementById("form-horse").onsubmit = (e) => {
        e.preventDefault();
        this.saveHorse();
      };
    }
  },

  editHerd(id, name, type, notes) {
    this.editType = "herd";
    this.editingId = id;
    const body = document.getElementById("modal-body");
    const title = document.getElementById("modal-title");
    const modal = document.getElementById("modal");
    modal.classList.remove("hidden");
    title.textContent = "Editar Rebanho";
    body.innerHTML = `
      <form id="form-herd" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nome do rebanho</label>
          <input type="text" id="h-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${name}" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de animal</label>
          <select id="h-type" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
            <option value="cow" ${type === 'cow' ? 'selected' : ''}>${tipoIcon('cow')} Vaca</option>
            <option value="goat" ${type === 'goat' ? 'selected' : ''}>${tipoIcon('goat')} Cabra</option>
            <option value="sheep" ${type === 'sheep' ? 'selected' : ''}>${tipoIcon('sheep')} Ovelha</option>
            <option value="pig" ${type === 'pig' ? 'selected' : ''}>${tipoIcon('pig')} Porco</option>
            <option value="other" ${type === 'other' ? 'selected' : ''}>${tipoIcon('other')} Outro</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Observações</label>
          <textarea id="h-notes" rows="3" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none">${notes || ''}</textarea>
        </div>
        <div class="flex gap-3 pt-4">
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar</button>
          <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
        </div>
      </form>
    `;
    document.getElementById("form-herd").onsubmit = (e) => {
      e.preventDefault();
      this.saveHerd();
    };
  },

  editAnimal(id, a) {
    this.editType = "animal";
    this.editingId = id;
    const body = document.getElementById("modal-body");
    const title = document.getElementById("modal-title");
    const modal = document.getElementById("modal");
    modal.classList.remove("hidden");
    title.textContent = "Editar Animal";
    body.innerHTML = `
      <form id="form-animal" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nome do animal</label>
          <input type="text" id="a-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.name}" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
          <input type="text" id="a-breed" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.breed || ''}">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
            <input type="date" id="a-birth" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.birth_date ? a.birth_date.split('T')[0] : ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
            <input type="date" id="a-purchase" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.purchase_date ? a.purchase_date.split('T')[0] : ''}">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">R$</span>
            <input type="number" step="0.01" id="a-purchase-cost" class="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" value="${a.purchase_cost || 0}">
          </div>
        </div>
        <div class="flex gap-3 pt-4">
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar Alterações</button>
          <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
        </div>
      </form>
    `;
    document.getElementById("form-animal").onsubmit = (e) => {
      e.preventDefault();
      this.saveAnimal();
    };
  },

  editHorse(id, horse) {
    this.editType = "horse";
    this.editingId = id;
    const body = document.getElementById("modal-body");
    const title = document.getElementById("modal-title");
    const modal = document.getElementById("modal");
    modal.classList.remove("hidden");
    title.textContent = "Editar Cavalo";
    body.innerHTML = `
      <form id="form-horse" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nome do cavalo</label>
          <input type="text" id="horse-name" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${horse.name}" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
          <input type="text" id="horse-breed" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${horse.breed || ''}">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
            <input type="date" id="horse-birth" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${horse.birth_date ? horse.birth_date.split('T')[0] : ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
            <input type="date" id="horse-purchase" class="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none" value="${horse.purchase_date ? horse.purchase_date.split('T')[0] : ''}">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">R$</span>
            <input type="number" step="0.01" id="horse-purchase-cost" class="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" value="${horse.purchase_cost || 0}">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Foto (opcional)</label>
          <input type="file" id="horse-photo" accept="image/*" class="w-full block text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
        </div>
        <div class="flex gap-3 pt-4">
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium shadow-sm transition">Salvar Alterações</button>
          <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-3 flex items-center justify-center">&times;</button>
        </div>
      </form>
    `;
    document.getElementById("form-horse").onsubmit = (e) => {
      e.preventDefault();
      this.saveHorse();
    };
  },

  closeModal() {
    document.getElementById("modal").classList.add("hidden");
    this.editingId = null;
    this.editType = null;
  },

  // ---------- Salvamentos ----------
  async saveHerd() {
    const payload = {
      name: document.getElementById("h-name").value,
      animal_type: document.getElementById("h-type").value,
      notes: document.getElementById("h-notes").value,
    };
    try {
      if (this.editingId) {
        await this.fetchJSON(`/herds/${this.editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await this.fetchJSON("/herds", { method: "POST", body: JSON.stringify(payload) });
      }
      this.closeModal();
      this.loadHerds();
      this.loadDashboard();
      this.toast("Rebanho salvo com sucesso");
    } catch (e) {
      this.toast("Erro: " + e.message, "error");
    }
  },

  async saveAnimal() {
    const payload = {
      herd_id: parseInt(document.getElementById("a-herd-id").value) || this.currentHerdId,
      name: document.getElementById("a-name").value,
      breed: document.getElementById("a-breed").value || null,
      birth_date: document.getElementById("a-birth").value || null,
      purchase_date: document.getElementById("a-purchase").value || null,
      purchase_cost: parseFloat(document.getElementById("a-purchase-cost").value) || 0,
    };
    const file = document.getElementById("a-photo").files[0];
    try {
      let animal;
      if (this.editingId) {
        animal = await this.fetchJSON(`/animals/${this.editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        animal = await this.fetchJSON("/animals", { method: "POST", body: JSON.stringify(payload) });
      }
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        await fetch(API + `/animals/${animal.id}/photo`, { method: "POST", body: fd });
      }
      this.closeModal();
      this.loadHerdDetail(this.currentHerdId);
      this.loadDashboard();
      this.toast("Animal salvo com sucesso");
    } catch (e) {
      this.toast("Erro: " + e.message, "error");
    }
  },

  async saveHorse() {
    const payload = {
      name: document.getElementById("horse-name").value,
      breed: document.getElementById("horse-breed").value || null,
      birth_date: document.getElementById("horse-birth").value || null,
      purchase_date: document.getElementById("horse-purchase").value || null,
      purchase_cost: parseFloat(document.getElementById("horse-purchase-cost").value) || 0,
    };
    const file = document.getElementById("horse-photo").files[0];
    try {
      let horse;
      if (this.editingId) {
        horse = await this.fetchJSON(`/horses/${this.editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        horse = await this.fetchJSON("/horses", { method: "POST", body: JSON.stringify(payload) });
      }
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        await fetch(API + `/horses/${horse.id}/photo`, { method: "POST", body: fd });
      }
      this.closeModal();
      this.loadCavalos();
      this.toast("Cavalo salvo com sucesso");
    } catch (e) {
      this.toast("Erro: " + e.message, "error");
    }
  },

  async deleteAnimal(id, name) {
    if (!confirm(`Tem certeza que deseja excluir o animal "${name}"?`)) return;
    try {
      await this.fetchJSON(`/animals/${id}`, { method: "DELETE" });
      this.loadHerdDetail(this.currentHerdId);
      this.loadDashboard();
      this.toast("Animal excluído com sucesso");
    } catch (e) {
      this.toast("Erro ao excluir animal: " + e.message, "error");
    }
  },

  async deleteHorse(id) {
    if (!confirm("Tem certeza que deseja excluir este cavalo?")) return;
    try {
      await this.fetchJSON(`/horses/${id}`, { method: "DELETE" });
      this.loadCavalos();
      this.toast("Cavalo excluído com sucesso");
    } catch (e) {
      this.toast("Erro ao excluir cavalo: " + e.message, "error");
    }
  },

  bindForms() {
    document.getElementById("cost-form").onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        herd_id: parseInt(document.getElementById("cost-herd-id").value),
        description: document.getElementById("cost-desc").value,
        category: document.getElementById("cost-cat").value,
        amount: parseFloat(document.getElementById("cost-amount").value),
        date: document.getElementById("cost-date").value,
        notes: "",
      };
      try {
        await this.fetchJSON("/costs", { method: "POST", body: JSON.stringify(payload) });
        e.target.reset();
        document.getElementById("cost-herd-id").value = this.currentHerdId;
        if (this.currentHerdId) {
          this.loadHerdDetail(this.currentHerdId);
          this.loadDashboard();
        }
        this.toast("Gasto registrado com sucesso");
      } catch (err) {
        this.toast("Erro: " + err.message, "error");
      }
    };

    document.getElementById("sale-form").onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        animal_id: parseInt(document.getElementById("sale-animal-id").value),
        amount: parseFloat(document.getElementById("sale-amount").value),
        buyer: document.getElementById("sale-buyer").value || null,
        date: document.getElementById("sale-date").value,
      };
      try {
        await this.fetchJSON("/sales", { method: "POST", body: JSON.stringify(payload) });
        e.target.reset();
        if (this.currentHerdId) {
          this.loadHerdDetail(this.currentHerdId);
          this.loadDashboard();
        }
        this.toast("Venda registrada com sucesso");
      } catch (err) {
        this.toast("Erro: " + err.message, "error");
      }
    };
  },

  // ---------- Animals ----------
  async loadAnimals() {
    try {
      const animals = await this.fetchJSON("/animals");
      const grid = document.getElementById("animals-grid");
      grid.innerHTML = "";
      const herds = await this.fetchJSON("/herds");
      const herdMap = {};
      herds.forEach(h => herdMap[h.id] = h);
      animals.forEach(a => {
        const herd = herdMap[a.herd_id];
        const div = document.createElement("div");
        div.className = "animal-card bg-white rounded-2xl shadow-sm border border-slate-100 p-4 fade-in flex flex-col";
        const photo = a.photo_path ? API + a.photo_path : API + "/icons/" + (herd ? herd.animal_type : "other");
        div.innerHTML = `
          <div class="w-full h-48 rounded-xl overflow-hidden mb-3 relative bg-slate-100">
            <img src="${photo}" alt="${a.name}" class="w-full h-full object-cover" onerror="this.src='${API}/icons/${herd ? herd.animal_type : 'other'}'">
          </div>
          <div class="flex-1">
            <div class="font-bold text-slate-900 text-sm">${a.name}</div>
            <div class="text-xs text-slate-500 capitalize">${tipoLabel(herd ? herd.animal_type : 'other')}</div>
            <div class="text-xs text-slate-500 mb-2">${a.breed || 'Sem raça'}</div>
            <div class="text-xs text-slate-500">Compra: ${this.money(a.purchase_cost)}</div>
          </div>
        `;
        grid.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar animais: " + e.message, "error");
    }
  },

  // ---------- Horses ----------
  async loadCavalos() {
    try {
      const horses = await this.fetchJSON("/horses");
      const grid = document.getElementById("cavalos-grid");
      grid.innerHTML = "";
      if (horses.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-16">
          <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl">🐎</div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">Nenhum cavalo cadastrado</h3>
          <p class="text-slate-500 text-sm">Clique em "Novo Cavalo" para começar.</p>
        </div>`;
        return;
      }
      horses.forEach(h => {
        const div = document.createElement("div");
        div.className = "animal-card bg-white rounded-2xl shadow-sm border border-slate-100 p-4 fade-in flex items-center gap-4 group hover:border-emerald-200 transition-border";
        const photo = h.photo_path ? API + h.photo_path : API + "/icons/horse";
        div.innerHTML = `
          <div class="w-24 h-24 rounded-xl overflow-hidden relative bg-slate-100 flex-shrink-0">
            <img src="${photo}" alt="${h.name}" class="w-full h-full object-cover" onerror="this.src='${API}/icons/horse'">
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-slate-900 text-sm truncate">${h.name}</div>
            <div class="text-xs text-slate-500 mb-1">${h.breed || 'Sem raça definida'}</div>
            <div class="text-xs text-slate-500 mb-1">Compra: ${this.dateBR(h.purchase_date)} · ${this.money(h.purchase_cost)}</div>
            ${h.notes ? `<div class="text-xs text-slate-400 italic mt-1">${h.notes}</div>` : ""}
          </div>
          <div class="flex gap-2">
            <button onclick="app.editHorse(${h.id}, ${JSON.stringify(h)})" class="w-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2 flex items-center justify-center transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
            <button onclick="app.deleteHorse(${h.id})" class="w-10 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg py-2 flex items-center justify-center transition" title="Excluir cavalo">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        `;
        grid.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar cavalos: " + e.message, "error");
    }
  },

  // ---------- Financeiro ----------
  async loadFinance() {
    try {
      const herds = await this.fetchJSON("/herds");
      const list = document.getElementById("finance-list");
      list.innerHTML = "";
      if (herds.length === 0) {
        list.innerHTML = `<div class="text-center py-16">
          <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl">💰</div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">Nenhum dado financeiro</h3>
          <p class="text-slate-500 text-sm">Cadastre rebanhos, adicione gastos e registre vendas.</p>
        </div>`;
        return;
      }
      for (const h of herds) {
        const s = await this.fetchJSON(`/financial/${h.id}`);
        const div = document.createElement("div");
        div.className = "bg-white rounded-2xl shadow-sm border border-slate-100 p-6 fade-in";
        const lucroClass = s.profit >= 0 ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50";
        const lucroIcon = s.profit >= 0 ? "📈" : "📉";
        div.innerHTML = `
          <div class="mb-4">
            <div class="font-playfair font-bold text-xl text-slate-900 mb-1">${h.name}</div>
            <div class="text-xs text-slate-500 capitalize flex items-center gap-1">
              <span>${tipoIcon(h.animal_type)}</span> ${tipoLabel(h.animal_type)}
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="p-4 rounded-xl bg-slate-50">
              <div class="text-xs text-slate-400 uppercase font-medium mb-1">Despesas</div>
              <div class="text-lg font-bold text-slate-900">-${this.money(s.total_expenses)}</div>
            </div>
            <div class="p-4 rounded-xl bg-emerald-50">
              <div class="text-xs text-emerald-600 uppercase font-medium mb-1">Faturamento</div>
              <div class="text-lg font-bold text-emerald-600">+${this.money(s.total_revenue)}</div>
            </div>
            <div class="p-4 rounded-xl ${lucroClass}">
              <div class="text-xs ${s.profit >= 0 ? 'text-emerald-700' : 'text-rose-700'} uppercase font-medium mb-1">Lucro</div>
              <div class="text-lg font-bold ${s.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${s.profit >= 0 ? '+' : ''}${this.money(s.profit)}</div>
            </div>
            <div class="p-4 rounded-xl bg-blue-50">
              <div class="text-xs text-blue-600 uppercase font-medium mb-1">Animais</div>
              <div class="text-lg font-bold text-blue-600">${s.animal_count}</div>
            </div>
          </div>
          <div class="flex justify-between items-center pt-4 border-t border-slate-100">
            <span class="text-sm text-slate-500">${s.sold_count} vendido(s) · ${s.active_count} ativo(s)</span>
            <button onclick="app.openHerd(${h.id})" class="text-emerald-600 text-sm font-medium hover:text-emerald-500 transition flex items-center gap-1">
              Ver detalhes →
            </button>
          </div>
        `;
        list.appendChild(div);
      }
    } catch (e) {
      this.toast("Erro ao carregar financeiro: " + e.message, "error");
    }
  },
};

app.init();

const API = "";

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
    document.getElementById("section-" + id).classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(n => {
      n.classList.remove("bg-emerald-50", "text-emerald-700");
      n.classList.add("bg-white", "text-slate-600");
    });
    const btn = document.getElementById("nav-" + id);
    if (btn) {
      btn.classList.remove("bg-white", "text-slate-600");
      btn.classList.add("bg-emerald-50", "text-emerald-700");
    }
    if (id === "dashboard") this.loadDashboard();
    if (id === "herds") this.loadHerds();
    if (id === "animals") this.loadAnimals();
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

  toast(msg) {
    const t = document.getElementById("toast");
    if (!t) {
      const el = document.createElement("div");
      el.id = "toast";
      el.className = "show";
      el.textContent = msg;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
      return;
    }
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 3000);
  },

  // ---------- Dashboard ----------
  async loadDashboard() {
    try {
      const herds = await this.fetchJSON("/herds");
      const animals = await this.fetchJSON("/animals");
      const sales = await this.fetchJSON("/sales");

      document.getElementById("stat-herds").textContent = herds.length;
      document.getElementById("stat-animals").textContent = animals.length;

      const revenue = sales.reduce((s, x) => s + x.amount, 0);
      const costs = await this.fetchJSON("/costs");
      const expenses = costs.reduce((s, x) => s + x.amount, 0);
      document.getElementById("stat-profit").textContent = this.money(revenue - expenses);

      const list = document.getElementById("dashboard-herds-list");
      list.innerHTML = "";
      herds.slice(0, 5).forEach(h => {
        const div = document.createElement("div");
        div.className = "flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-white fade-in";
        div.innerHTML = `
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">${h.name[0]}</div>
            <div>
              <div class="font-semibold text-slate-900 text-sm">${h.name}</div>
              <div class="text-xs text-slate-500 capitalize">${h.animal_type}</div>
            </div>
          </div>
          <button onclick="app.openHerd(${h.id})" class="text-emerald-600 text-sm font-medium hover:underline">Abrir →</button>
        `;
        list.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar dashboard: " + e.message);
    }
  },

  async refreshDashboard() {
    this.loadDashboard();
    this.toast("Atualizado");
  },

  // ---------- Herds ----------
  async loadHerds() {
    try {
      const herds = await this.fetchJSON("/herds");
      const grid = document.getElementById("herds-grid");
      grid.innerHTML = "";
      herds.forEach(h => {
        const div = document.createElement("div");
        div.className = "herd-card bg-white rounded-2xl shadow-sm border border-slate-100 p-6 fade-in";
        div.innerHTML = `
          <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xl">${h.name[0]}</div>
            <button onclick="app.openHerd(${h.id})" class="text-slate-400 hover:text-slate-600">&hellip;</button>
          </div>
          <div class="font-playfair font-bold text-xl text-slate-900 mb-1">${h.name}</div>
          <div class="text-xs text-slate-500 uppercase tracking-wider mb-3">${h.animal_type}</div>
          ${h.notes ? `<div class="text-sm text-slate-600 mb-4 line-clamp-2">${h.notes}</div>` : ""}
          <div class="flex gap-2">
            <button onclick="app.openHerd(${h.id})" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-sm font-medium">Ver detalhes</button>
            <button onclick="app.editHerd(${h.id}, '${h.name}', '${h.animal_type}', ${JSON.stringify(h.notes)})" class="w-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2 flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
          </div>
        `;
        grid.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar rebanhos: " + e.message);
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

      document.getElementById("cost-herd-id").value = id;

      // animais
      const list = document.getElementById("herd-animals-list");
      list.innerHTML = "";
      if (animals.length === 0) {
        list.innerHTML = `<p class="text-slate-500 text-sm py-8 text-center">Nenhum animal cadastrado.</p>`;
      }
      animals.forEach(a => {
        const div = document.createElement("div");
        div.className = "animal-card bg-white rounded-2xl shadow-sm border border-slate-100 p-4 fade-in flex flex-col";
        const photo = a.photo_path
          ? API + a.photo_path
          : API + "/icons/" + herd.animal_type;
        div.innerHTML = `
          <div class="w-full h-48 rounded-xl overflow-hidden mb-3 relative bg-slate-100">
            <img src="${photo}" alt="${a.name}" class="w-full h-full object-cover" onerror="this.src='${API}/icons/${herd.animal_type}'">
            <span class="absolute top-2 right-2 ${a.status === 'sold' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'} text-xs font-semibold px-2 py-1 rounded uppercase">
              ${a.status === 'sold' ? 'Vendido' : 'Ativo'}
            </span>
          </div>
          <div class="flex-1">
            <div class="font-bold text-slate-900 text-sm">${a.name}</div>
            <div class="text-xs text-slate-500 mb-1">${a.breed || 'Sem raça definida'}</div>
            <div class="text-xs text-slate-500 mb-2">Compra: ${this.dateBR(a.purchase_date)} · ${this.money(a.purchase_cost)}</div>
          </div>
          <div class="flex gap-2 mt-2">
            <button onclick="app.editAnimal(${a.id}, ${JSON.stringify(a)})" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm py-2 rounded-lg font-medium">Editar</button>
            <button onclick="app.deleteAnimal(${a.id})" class="w-10 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg py-2 flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        `;
        list.appendChild(div);
      });

      // custos
      const costList = document.getElementById("herd-costs-list");
      if (costList) {
        costList.innerHTML = "";
        costs.slice(0, 5).forEach(c => {
          const div = document.createElement("div");
          div.className = "flex justify-between items-center p-2 rounded-lg border border-slate-100 bg-slate-50 text-sm";
          div.innerHTML = `
            <div>
              <div class="font-semibold text-slate-900">${c.description}</div>
              <div class="text-xs text-slate-500 capitalize">${c.category}</div>
            </div>
            <div class="text-right">
              <div class="font-semibold text-slate-900">${this.money(c.amount)}</div>
              <div class="text-xs text-slate-500">${this.dateBR(c.date)}</div>
            </div>
          `;
          costList.appendChild(div);
        });
      }
    } catch (e) {
      this.toast("Erro ao carregar detalhe do rebanho: " + e.message);
    }
  },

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
        <form id="form-herd" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nome do rebanho</label>
            <input type="text" id="h-name" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de animal</label>
            <select id="h-type" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none">
              <option value="cow">Vaca</option>
              <option value="goat">Cabra</option>
              <option value="sheep">Ovelha</option>
              <option value="pig">Porco</option>
              <option value="horse">Cavalo</option>
              <option value="other">Outro</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Observações</label>
            <textarea id="h-notes" rows="3" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"></textarea>
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium">Salvar</button>
            <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2">&times;</button>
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
        <form id="form-animal" class="space-y-4">
          <input type="hidden" id="a-herd-id" value="${this.currentHerdId || ''}">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nome do animal</label>
            <input type="text" id="a-name" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
            <input type="text" id="a-breed" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Nelore, Saanen...">
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
              <input type="date" id="a-birth" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
              <input type="date" id="a-purchase" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
            <input type="number" step="0.01" id="a-purchase-cost" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="0">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Foto (opcional)</label>
            <input type="file" id="a-photo" accept="image/*" class="w-full block text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium">Salvar</button>
            <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2">&times;</button>
          </div>
        </form>
      `;
      document.getElementById("form-animal").onsubmit = (e) => {
        e.preventDefault();
        this.saveAnimal();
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
      <form id="form-herd" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nome do rebanho</label>
          <input type="text" id="h-name" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${name}" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de animal</label>
          <select id="h-type" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none">
            <option value="cow" ${type === 'cow' ? 'selected' : ''}>Vaca</option>
            <option value="goat" ${type === 'goat' ? 'selected' : ''}>Cabra</option>
            <option value="sheep" ${type === 'sheep' ? 'selected' : ''}>Ovelha</option>
            <option value="pig" ${type === 'pig' ? 'selected' : ''}>Porco</option>
            <option value="horse" ${type === 'horse' ? 'selected' : ''}>Cavalo</option>
            <option value="other" ${type === 'other' ? 'selected' : ''}>Outro</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Observações</label>
          <textarea id="h-notes" rows="3" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none">${notes || ''}</textarea>
        </div>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium">Salvar</button>
          <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2">&times;</button>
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
      <form id="form-animal" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nome do animal</label>
          <input type="text" id="a-name" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.name}" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Raça</label>
          <input type="text" id="a-breed" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.breed || ''}">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data de nascimento</label>
            <input type="date" id="a-birth" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.birth_date ? a.birth_date.split('T')[0] : ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Data da compra</label>
            <input type="date" id="a-purchase" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.purchase_date ? a.purchase_date.split('T')[0] : ''}">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Custo de compra (R$)</label>
          <input type="number" step="0.01" id="a-purchase-cost" class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none" value="${a.purchase_cost || 0}">
        </div>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium">Salvar</button>
          <button type="button" onclick="app.closeModal()" class="w-12 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg py-2">&times;</button>
        </div>
      </form>
    `;
    document.getElementById("form-animal").onsubmit = (e) => {
      e.preventDefault();
      this.saveAnimal();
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
      if (this.currentHerdId) this.loadHerdDetail(this.currentHerdId);
      this.toast("Rebanho salvo");
    } catch (e) {
      this.toast("Erro: " + e.message);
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
      this.loadAnimals();
      if (this.currentHerdId) this.loadHerdDetail(this.currentHerdId);
      this.toast("Animal salvo");
    } catch (e) {
      this.toast("Erro: " + e.message);
    }
  },

  async deleteAnimal(id) {
    if (!confirm("Deseja excluir este animal?")) return;
    try {
      await this.fetchJSON(`/animals/${id}`, { method: "DELETE" });
      this.loadAnimals();
      if (this.currentHerdId) this.loadHerdDetail(this.currentHerdId);
      this.toast("Animal excluído");
    } catch (e) {
      this.toast("Erro: " + e.message);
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
        if (this.currentHerdId) this.loadHerdDetail(this.currentHerdId);
        this.toast("Gasto registrado");
      } catch (err) {
        this.toast("Erro: " + err.message);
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
        if (this.currentHerdId) this.loadHerdDetail(this.currentHerdId);
        this.toast("Venda registrada");
      } catch (err) {
        this.toast("Erro: " + err.message);
      }
    };
  },

  // ---------- Animais ----------
  async loadAnimals() {
    try {
      const animals = await this.fetchJSON("/animals");
      const grid = document.getElementById("animals-grid");
      grid.innerHTML = "";
      // busca rebanhos para exibir tipo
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
            <div class="text-xs text-slate-500 capitalize">${herd ? herd.animal_type : 'outro'}</div>
            <div class="text-xs text-slate-500 mb-2">${a.breed || 'Sem raça'}</div>
            <div class="text-xs text-slate-500">Compra: ${this.money(a.purchase_cost)}</div>
          </div>
        `;
        grid.appendChild(div);
      });
    } catch (e) {
      this.toast("Erro ao carregar animais: " + e.message);
    }
  },

  // ---------- Financeiro ----------
  async loadFinance() {
    try {
      const herds = await this.fetchJSON("/herds");
      const list = document.getElementById("finance-list");
      list.innerHTML = "";
      for (const h of herds) {
        const s = await this.fetchJSON(`/financial/${h.id}`);
        const div = document.createElement("div");
        div.className = "bg-white rounded-2xl shadow-sm border border-slate-100 p-6 fade-in";
        const lucroClass = s.profit >= 0 ? "text-emerald-600" : "text-red-600";
        div.innerHTML = `
          <div class="mb-4">
            <div class="font-playfair font-bold text-xl text-slate-900">${h.name}</div>
            <div class="text-xs text-slate-500 capitalize">${h.animal_type}</div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div class="p-3 rounded-xl bg-slate-50">
              <div class="text-xs text-slate-500 uppercase">Despesas</div>
              <div class="font-semibold text-slate-900">${this.money(s.total_expenses)}</div>
            </div>
            <div class="p-3 rounded-xl bg-emerald-50">
              <div class="text-xs text-emerald-700 uppercase">Faturamento</div>
              <div class="font-semibold text-emerald-600">${this.money(s.total_revenue)}</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-50">
              <div class="text-xs text-slate-500 uppercase">Lucro</div>
              <div class="font-semibold ${lucroClass}">${this.money(s.profit)}</div>
            </div>
            <div class="p-3 rounded-xl bg-blue-50">
              <div class="text-xs text-blue-700 uppercase">Animais</div>
              <div class="font-semibold text-blue-700">${s.animal_count}</div>
            </div>
          </div>
          <button onclick="app.openHerd(${h.id})" class="text-emerald-600 text-sm font-medium hover:underline flex items-center gap-1">
            Ver detalhes →
          </button>
        `;
        list.appendChild(div);
      }
    } catch (e) {
      this.toast("Erro ao carregar financeiro: " + e.message);
    }
  },
};

app.init();

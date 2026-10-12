/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource name.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "fuelstations";
  }

  // 2) Intercepta chamadas NUI.
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  // ── Dados seed ────────────────────────────────────────────────────────────

  const PLAYER = { Passport: 100001, Name: "Felipe Medeiros" };

  const EMPLOYEES = [
    {
      Passport: 100001,
      Name: "Felipe Medeiros",
      Hierarchy: 1,
      Status: "Online",
    },
    { Passport: 100002, Name: "Carlos Silva", Hierarchy: 2, Status: "Offline" },
    { Passport: 100003, Name: "João Santos", Hierarchy: 3, Status: "Online" },
    {
      Passport: 100004,
      Name: "Maria Oliveira",
      Hierarchy: 3,
      Status: "Offline",
    },
  ];

  const JOBS_LIST = [
    {
      Id: 1,
      Name: "Motorista Júnior",
      Amount: 500,
      Reward: 5000,
      Working: false,
    },
    {
      Id: 2,
      Name: "Motorista Sênior",
      Amount: 1200,
      Reward: 12000,
      Working: false,
    },
    { Id: 3, Name: "Abastecedor", Amount: 200, Reward: 2000, Working: false },
    { Id: 4, Name: "Carregador", Amount: 800, Reward: 8000, Working: false },
  ];

  const SHIPMENTS = [
    {
      Name: "Combustível Básico",
      Image: "small",
      Amount: 500,
      Import: 25000,
      Export: 20000,
    },
    {
      Name: "Combustível Premium",
      Image: "medium",
      Amount: 300,
      Import: 18000,
      Export: 15000,
    },
    {
      Name: "Diesel Especial",
      Image: "large",
      Amount: 1000,
      Import: 45000,
      Export: 38000,
    },
  ];

  // Mantém estado local mínimo para que ações reflitam na UI.
  const state = {
    balance: 245000,
    historical: [
      { Type: "Deposit", Player: PLAYER, Value: 50000, Date: 1718000000 },
      { Type: "Withdraw", Player: PLAYER, Value: 15000, Date: 1717900000 },
      {
        Type: "Transfer",
        Player: PLAYER,
        Value: 20000,
        Date: 1717800000,
        To: { Passport: 100002, Name: "Carlos Silva" },
      },
      {
        Type: "Fuel",
        Player: { Passport: 100003, Name: "João Santos" },
        Value: 350,
        Date: 1717700000,
        Amount: 80,
      },
      {
        Type: "Upgrade",
        Player: PLAYER,
        Value: 10000,
        Date: 1717600000,
        Upgrade: "Stock",
        Level: 1,
      },
      {
        Type: "Import",
        Player: PLAYER,
        Value: 25000,
        Date: 1717500000,
        Amount: 500,
      },
      {
        Type: "Export",
        Player: { Passport: 100002, Name: "Carlos Silva" },
        Value: 18000,
        Date: 1717400000,
        Amount: 400,
      },
    ],
    employees: JSON.parse(JSON.stringify(EMPLOYEES)),
    jobs: JSON.parse(JSON.stringify(JOBS_LIST)),
    activeJob: null,
    nextJobId: 5,
    shipmentActive: false,
    stockLevel: 1,
    truckLevel: 0,
    relationshipLevel: 2,
  };

  // ── Handlers por callback ─────────────────────────────────────────────────

  const callbacks = {
    // vrp
    Theme: () => getTheme(),

    // mugshot
    Avatar: () => "https://i.pravatar.cc/150?u=mock",

    Permissions: () => ({
      1: {
        Update: true,
        Stock: { View: true, Edit: true },
        Replenishment: { View: true, Import: true, Export: true },
        OfferJobs: { View: true, Create: true, Edit: true, Destroy: true },
        Bank: { View: true, Deposit: true, Withdraw: true, Transfer: true },
        Upgrades: true,
        Employees: { View: true, Create: true, Edit: true, Dismiss: true },
      },
      2: {
        Update: false,
        Stock: { View: true, Edit: false },
        Replenishment: { View: true, Import: true, Export: false },
        OfferJobs: { View: true, Create: false, Edit: false, Destroy: false },
        Bank: { View: true, Deposit: true, Withdraw: false, Transfer: false },
        Upgrades: false,
        Employees: { View: true, Create: false, Edit: false, Dismiss: false },
      },
      3: {
        Update: false,
        Stock: { View: true, Edit: false },
        Replenishment: { View: false, Import: false, Export: false },
        OfferJobs: { View: false, Create: false, Edit: false, Destroy: false },
        Bank: { View: false, Deposit: false, Withdraw: false, Transfer: false },
        Upgrades: false,
        Employees: { View: false, Create: false, Edit: false, Dismiss: false },
      },
    }),

    SavePermissions: (body) => {
      console.log("[mock] SavePermissions", body);
      return true;
    },

    // ── fuelstations ─────────────────────────────────────────────────────────
    Home: () => ({
      Name: "Posto Central",
      Color: 47,
      Icon: 361,
      Statistics: {
        MoneyEarned: 125000,
        MoneySpent: 48000,
        FuelImported: 15000,
        Visits: 342,
      },
      Stock: 650,
      MaxStock: 1000,
    }),

    Update: (body) => {
      console.log("[mock] Update", body);
      return true;
    },

    Jobs: () => ({
      Active: state.activeJob,
      Name: "Posto Central",
      Jobs: state.jobs,
    }),

    StartJob: (body) => {
      console.log("[mock] StartJob", body);
      const job = state.jobs.find((item) => item.Id == body.Id);
      if (!job || state.activeJob || job.Working) return false;
      state.activeJob = job.Id;
      job.Working = true;
      return true;
    },

    FinishJob: () => {
      console.log("[mock] FinishJob");
      const job = state.jobs.find((item) => item.Id == state.activeJob);
      if (job) job.Working = false;
      state.activeJob = null;
      return true;
    },

    Stock: () => ({
      Price: 3.75,
      MinPrice: 1.0,
      MaxPrice: 10.0,
      Stock: 650,
      MaxStock: 1000,
    }),

    UpdateStock: (body) => {
      console.log("[mock] UpdateStock", body);
      return true;
    },

    Upgrades: () => ({
      Stock: {
        Level: state.stockLevel,
        List: [
          { Amount: 500, Price: 10000 },
          { Amount: 1000, Price: 25000 },
          { Amount: 2000, Price: 60000 },
          { Amount: 5000, Price: 150000 },
        ],
      },
      Truck: {
        Level: state.truckLevel,
        List: [
          { Amount: 10, Price: 8000 },
          { Amount: 25, Price: 20000 },
          { Amount: 50, Price: 50000 },
        ],
      },
      Relationship: {
        Level: state.relationshipLevel,
        List: [
          { Amount: 5, Price: 5000 },
          { Amount: 10, Price: 12000 },
          { Amount: 20, Price: 30000 },
          { Amount: 35, Price: 75000 },
        ],
      },
    }),

    BuyUpgrade: (body) => {
      console.log("[mock] BuyUpgrade", body);
      if (body.Mode === "Stock") state.stockLevel++;
      else if (body.Mode === "Truck") state.truckLevel++;
      else if (body.Mode === "Relationship") state.relationshipLevel++;
      return true;
    },

    Bank: () => ({
      Balance: state.balance,
      Historical: [...state.historical],
    }),

    DepositBank: (body) => {
      state.balance += body.Value || 0;
      state.historical.unshift({
        Type: "Deposit",
        Player: PLAYER,
        Value: body.Value,
        Date: Math.floor(Date.now() / 1000),
      });
      console.log("[mock] DepositBank", body, "→ saldo:", state.balance);
      return true;
    },

    WithdrawBank: (body) => {
      state.balance -= body.Value || 0;
      state.historical.unshift({
        Type: "Withdraw",
        Player: PLAYER,
        Value: body.Value,
        Date: Math.floor(Date.now() / 1000),
      });
      console.log("[mock] WithdrawBank", body, "→ saldo:", state.balance);
      return true;
    },

    TransferBank: (body) => {
      const target = state.employees.find((e) => e.Passport == body.Passport);
      if (!target) {
        console.log("[mock] TransferBank — passaporte não encontrado", body);
        return null;
      }
      state.balance -= body.Value || 0;
      state.historical.unshift({
        Type: "Transfer",
        Player: PLAYER,
        Value: body.Value,
        Date: Math.floor(Date.now() / 1000),
        To: { Passport: target.Passport, Name: target.Name },
      });
      console.log("[mock] TransferBank", body, "→ para:", target.Name);
      return { Passport: target.Passport, Name: target.Name };
    },

    Employees: () => [...state.employees],

    InviteEmployee: (body) => {
      console.log("[mock] InviteEmployee", body);
      const existing = state.employees.find((e) => e.Passport == body.Passport);
      if (existing) return false;
      state.employees.push({
        Passport: body.Passport,
        Name: `Funcionário #${body.Passport}`,
        Hierarchy: state.employees.length + 1,
        Status: "Online",
      });
      return true;
    },

    DismissEmployee: (body) => {
      console.log("[mock] DismissEmployee", body);
      const idx = state.employees.findIndex((e) => e.Passport == body.Passport);
      if (idx === -1) return false;
      state.employees.splice(idx, 1);
      return true;
    },

    HierarchyEmployee: (body) => {
      console.log("[mock] HierarchyEmployee", body);
      const emp = state.employees.find((e) => e.Passport == body.Passport);
      if (!emp) return false;
      if (body.Mode === "Promote")
        emp.Hierarchy = Math.max(1, emp.Hierarchy - 1);
      else if (body.Mode === "Demote") emp.Hierarchy++;
      return true;
    },

    TransferOwnership: (body) => {
      console.log("[mock] TransferOwnership", body);
      return true;
    },

    Replenishment: () => ({
      Active: state.shipmentActive,
      Shipments: SHIPMENTS,
    }),

    StartShipment: (body) => {
      state.shipmentActive = { Index: body.Index, Mode: body.Mode };
      console.log("[mock] StartShipment", body);
      return true;
    },

    FinishShipment: () => {
      state.shipmentActive = false;
      console.log("[mock] FinishShipment");
      return true;
    },

    OfferJobs: () => [...state.jobs],

    CreateJob: (body) => {
      const id = state.nextJobId++;
      state.jobs.push({ Id: id, ...body, Working: false });
      console.log("[mock] CreateJob", body, "→ id:", id);
      return id;
    },

    UpdateJob: (body) => {
      const job = state.jobs.find((j) => j.Id == body.Id);
      if (!job) return false;
      Object.assign(job, {
        Name: body.Name,
        Amount: body.Amount,
        Reward: body.Reward,
      });
      console.log("[mock] UpdateJob", body);
      return true;
    },

    DestroyJob: (body) => {
      const idx = state.jobs.findIndex((j) => j.Id == body.Id);
      if (idx === -1) return false;
      state.jobs.splice(idx, 1);
      console.log("[mock] DestroyJob", body);
      return true;
    },

    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match =
      /^https?:\/\/(fuelstations|vrp|mugshot|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[2];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON */
    }

    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo.
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers de teste via console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,

    open: () =>
      send("Open", {
        MaxGroup: 5,
        Player: { Passport: 100001, Name: "Felipe Medeiros", Level: 1 },
        Permissions: {
          Update: true,
          Stock: { View: true, Edit: true },
          Replenishment: { View: true, Import: true, Export: true },
          OfferJobs: { View: true, Create: true, Edit: true, Destroy: true },
          Bank: { View: true, Deposit: true, Withdraw: true, Transfer: true },
          Upgrades: true,
          Employees: { View: true, Create: true, Edit: true, Dismiss: true },
        },
        Hierarchy: ["Dono", "Gerente", "Funcionário"],
      }),

    openEmployee: () =>
      send("Open", {
        MaxGroup: 5,
        Player: { Passport: 100003, Name: "João Santos", Level: 3 },
        Permissions: {
          Update: false,
          Stock: { View: true, Edit: false },
          Replenishment: { View: false, Import: false, Export: false },
          OfferJobs: {
            View: false,
            Create: false,
            Edit: false,
            Destroy: false,
          },
          Bank: {
            View: false,
            Deposit: false,
            Withdraw: false,
            Transfer: false,
          },
          Upgrades: false,
          Employees: {
            View: false,
            Create: false,
            Edit: false,
            Dismiss: false,
          },
        },
        Hierarchy: ["Dono", "Gerente", "Funcionário"],
      }),

    openAsJobs: () =>
      send("Jobs", {
        Name: "Posto Central",
        Avatar: "https://i.pravatar.cc/150?u=jobs",
      }),

    close: () => send("Close"),

    notify: (type, title, text) =>
      send("Notify", { Type: type, Title: title, Message: text }),
  };

  const seed = () => {
    window.nui.open();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                               // abre como dono (todas permissões)",
        "  nui.openEmployee()                                       // abre como funcionário (permissões limitadas)",
        "  nui.openAsJobs()                                         // abre direto na tela de Cargas (empregado)",
        "  nui.close()                                              // fecha a UI",
        "  nui.notify('verde', 'Título', 'Mensagem')                // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado')        // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')                // toast amarelo",
        "  nui.send('MeuEvento', { chave: 'valor' })                // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}

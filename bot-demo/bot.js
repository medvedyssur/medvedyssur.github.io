(() => {
  const isEn = document.documentElement.lang === "en";
  const T = isEn
    ? {
        greeting:
          "Hi! I’m the MedvedyS assistant.\nI can answer questions about pricing, timelines, or tech stack — or walk you through a quick 5-step project brief.",
        btnLead: "Submit a project request",
        btnFaq: "Pricing & timelines",
        btnStack: "Tech stack",
        services: ["Telegram bot / AI", "Python scraper / Excel", "n8n automation", "Web app / FastAPI"],
        budgets: ["under $300", "$300–$800", "$800–$2,000", "to discuss"],
        timelines: ["2–3 days", "1 week", "2–4 weeks", "flexible"],
        askService: "Step 1 of 5 — what type of project do you need?",
        askBudget: "Step 2 of 5 — what’s your rough budget?",
        askTimeline: "Step 3 of 5 — target timeline?",
        askDetails: "Step 4 of 5 — describe the task in 1–2 sentences (type below).",
        askContact: "Step 5 of 5 — how should we reach you? (@telegram or email)",
        shortDetails: "Please add a few more words about the task (at least 5 characters).",
        shortContact: "Please enter a valid contact (@username or email).",
        confirmLead: "Great! Please review your brief:\n• Service: {service}\n• Budget: {budget}\n• Timeline: {timeline}\n• Details: {details}\n• Contact: {contact}",
        btnSend: "Send request",
        btnCancel: "Cancel",
        sentOk: "Done! Demo request #{id} is saved in the manager card and CRM table on the right. No external message was actually sent.",
        cancelled: "Request cancelled. Feel free to ask a question or start again.",
        unknown:
          "Good question — the developer can confirm the exact details. Tap «Submit a project request» to send a brief with your requirements.",
        placeholder: "Ask about pricing, timeline, or type your answer…",
        typing: "Typing…",
        statusIdle: "Waiting",
        statusFilling: "Collecting brief…",
        statusReady: "Sent to CRM (demo)",
        emptyVal: "not set yet",
        kb: [
          {
            keys: ["price", "cost", "budget", "much", "rate", "quote", "pricing"],
            answer:
              "Typical ranges: small Python script or scraper from $150–$250, Telegram lead bot or n8n workflow from $300–$500, full web service (FastAPI + DB + tests) from $700+. Exact quote after a short brief.",
          },
          {
            keys: ["time", "long", "timeline", "deadline", "fast", "week", "day"],
            answer:
              "A focused script or Excel report takes 2–4 days. A Telegram bot with Google Sheets/CRM takes 5–7 days. A FastAPI web app with tests takes 10–14 days.",
          },
          {
            keys: ["stack", "python", "aiogram", "fastapi", "n8n", "sqlite", "postgres", "react", "docker", "playwright"],
            answer:
              "Core stack: Python (FastAPI, aiogram 3, httpx, Playwright, openpyxl), n8n, SQLite/PostgreSQL, React/TypeScript, and Docker — delivered with setup docs and automated tests.",
          },
          {
            keys: ["bot", "telegram", "ai", "gpt", "whisper", "faq", "crm"],
            answer:
              "We build Telegram bots for FAQ answers (grounded in your knowledge base with prompt-injection boundaries), multi-step lead qualification, and instant delivery to Telegram, Google Sheets, or CRM webhooks.",
          },
          {
            keys: ["work", "process", "step", "warranty", "test"],
            answer:
              "4 clear steps: 1) Agree on scope & acceptance criteria. 2) Fixed estimate & deadline. 3) Live demo + automated tests. 4) Clean code handoff & deployment help.",
          },
        ],
      }
    : {
        greeting:
          "Привет! Я ассистент MedvedyS.\nОтвечу на вопросы по ценам, срокам и стеку — или соберу заявку за 5 коротких шагов и сразу передам разработчику.",
        btnLead: "Оставить заявку на проект",
        btnFaq: "Цены и сроки",
        btnStack: "Какой стек?",
        services: ["Telegram-бот / ИИ", "Python / парсер / Excel", "Автоматизация n8n", "Веб-сервис / FastAPI"],
        budgets: ["до 15 000 ₽", "15 000–35 000 ₽", "35 000–80 000 ₽", "обсудим"],
        timelines: ["до 3 дней", "1 неделя", "2–4 недели", "не срочно"],
        askService: "Шаг 1 из 5 — какая задача интересует?",
        askBudget: "Шаг 2 из 5 — ориентировочный бюджет?",
        askTimeline: "Шаг 3 из 5 — желаемые сроки?",
        askDetails: "Шаг 4 из 5 — опишите задачу в 1–2 предложениях в поле ниже.",
        askContact: "Шаг 5 из 5 — как с вами связаться? (@telegram или почта)",
        shortDetails: "Опишите задачу чуть подробнее (минимум 5 символов).",
        shortContact: "Укажите корректный контакт (@username или почту).",
        confirmLead: "Проверьте заявку:\n• Услуга: {service}\n• Бюджет: {budget}\n• Срок: {timeline}\n• Задача: {details}\n• Контакт: {contact}",
        btnSend: "Отправить заявку",
        btnCancel: "Отменить",
        sentOk: "Готово! Демо-заявка #{id} записана в карточку менеджера и таблицу справа. Реальная отправка отключена.",
        cancelled: "Заявка отменена. Можете задать вопрос или начать заново.",
        unknown:
          "Точный ответ лучше уточнить у разработчика. Нажмите «Оставить заявку на проект», и я передам ваши вводные с оценкой и сроком.",
        placeholder: "Спросите про цены, сроки или введите ответ…",
        typing: "Печатает…",
        statusIdle: "Ожидание",
        statusFilling: "Заполнение анкеты…",
        statusReady: "Передано в CRM (демо)",
        emptyVal: "не указано",
        kb: [
          {
            keys: ["цен", "стои", "скольк", "бюджет", "прайс", "оценк"],
            answer:
              "Скрипт или парсер — от 10 000 ₽. Telegram-бот под заявки или автоматизация n8n — от 18 000 ₽. Веб-сервис на FastAPI с базой и тестами — от 35 000 ₽. Точную оценку даём после короткого разбора задачи.",
          },
          {
            keys: ["срок", "долг", "быстр", "когд", "дней", "недел"],
            answer:
              "Скрипт или автоотчёт Excel — 2–4 дня. Telegram-бот с таблицей или CRM — 5–7 дней. Веб-сервис с API и автотестами — 10–14 дней.",
          },
          {
            keys: ["стек", "python", "aiogram", "fastapi", "n8n", "sqlite", "postgres", "react", "docker", "playwright"],
            answer:
              "Работаем на Python (FastAPI, aiogram 3, httpx, Playwright, openpyxl), n8n, SQLite/PostgreSQL, React/TypeScript и Docker. Код передаём с инструкцией и автотестами.",
          },
          {
            keys: ["бот", "телеграм", "telegram", "заявк", "ии", "ai", "gpt", "whisper", "faq", "crm"],
            answer:
              "Собираем ботов с базой знаний (и защитой от промпт-инъекций), анкетой квалификации и мгновенной отправкой заявок менеджеру в Telegram, Google Sheets или CRM.",
          },
          {
            keys: ["этап", "процесс", "гарант", "тест", "поддерж", "передач"],
            answer:
              "4 шага: 1) Фиксируем задачу и критерии приёмки. 2) Согласуем оценку и срок. 3) Показываем демо и прогоняем автотесты. 4) Передаём код и помогаем с запуском.",
          },
        ],
      };

  const messages = document.getElementById("messages");
  const quick = document.getElementById("quick");
  const form = document.getElementById("composer");
  const input = document.getElementById("user-input");
  const resetBtn = document.getElementById("reset-btn");
  const badge = document.getElementById("crm-status");
  const jsonBox = document.getElementById("json-box");
  const viewCard = document.getElementById("view-card");
  const viewJson = document.getElementById("view-json");
  const tabCard = document.getElementById("tab-card");
  const tabJson = document.getElementById("tab-json");

  let step = "idle"; // idle | service | budget | timeline | details | contact | confirm
  let leadCounter = 104;
  let lead = emptyLead();

  function emptyLead() {
    return { id: null, service: "", budget: "", timeline: "", details: "", contact: "", status: "new" };
  }

  function addMsg(text, who) {
    const div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function setQuick(buttons) {
    quick.textContent = "";
    for (const [label, handler] of buttons) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", handler);
      quick.appendChild(b);
    }
  }

  function botSay(text, nextButtons) {
    const typing = addMsg(T.typing, "bot typing");
    setQuick([]);
    setTimeout(() => {
      typing.remove();
      addMsg(text, "bot");
      if (nextButtons) setQuick(nextButtons);
    }, 280);
  }

  function updateField(id, value) {
    const el = document.getElementById(id);
    if (!el) return;
    if (value) {
      el.textContent = value;
      el.classList.remove("empty");
    } else {
      el.textContent = T.emptyVal;
      el.classList.add("empty");
    }
  }

  function syncCrm() {
    updateField("kv-id", lead.id ? "#" + lead.id : "");
    updateField("kv-service", lead.service);
    updateField("kv-budget", lead.budget);
    updateField("kv-timeline", lead.timeline);
    updateField("kv-details", lead.details);
    updateField("kv-contact", lead.contact);

    const row = document.getElementById("sheet-live-row");
    row.hidden = !(lead.service || lead.budget || lead.timeline || lead.details || lead.contact);
    document.getElementById("td-id").textContent = lead.id ? String(lead.id) : "—";
    document.getElementById("td-service").textContent = lead.service || "—";
    document.getElementById("td-budget").textContent = lead.budget || "—";
    document.getElementById("td-timeline").textContent = lead.timeline || "—";
    document.getElementById("td-contact").textContent = lead.contact || "—";
    document.getElementById("td-status").textContent = lead.status;

    badge.className = "status-badge";
    if (lead.status === "submitted") {
      badge.classList.add("ready");
      badge.textContent = T.statusReady;
    } else if (step !== "idle") {
      badge.classList.add("filling");
      badge.textContent = T.statusFilling;
    } else {
      badge.textContent = T.statusIdle;
    }

    jsonBox.textContent = JSON.stringify(
      {
        id: lead.id,
        service: lead.service || null,
        budget: lead.budget || null,
        timeline: lead.timeline || null,
        details: lead.details || null,
        contact: lead.contact || null,
        status: lead.status,
      },
      null,
      2
    );
  }

  function showMainMenu() {
    setQuick([
      [T.btnLead, startLead],
      [T.btnFaq, () => handleText(isEn ? "pricing and timeline" : "цены и сроки")],
      [T.btnStack, () => handleText(isEn ? "tech stack" : "какой стек")],
    ]);
  }

  function startLead() {
    lead = emptyLead();
    step = "service";
    syncCrm();
    addMsg(T.btnLead, "user");
    botSay(
      T.askService,
      T.services.map((s) => [s, () => pickService(s)]).concat([[T.btnCancel, cancelLead]])
    );
  }

  function pickService(value) {
    lead.service = value;
    step = "budget";
    syncCrm();
    addMsg(value, "user");
    botSay(
      T.askBudget,
      T.budgets.map((b) => [b, () => pickBudget(b)]).concat([[T.btnCancel, cancelLead]])
    );
  }

  function pickBudget(value) {
    lead.budget = value;
    step = "timeline";
    syncCrm();
    addMsg(value, "user");
    botSay(
      T.askTimeline,
      T.timelines.map((t) => [t, () => pickTimeline(t)]).concat([[T.btnCancel, cancelLead]])
    );
  }

  function pickTimeline(value) {
    lead.timeline = value;
    step = "details";
    syncCrm();
    addMsg(value, "user");
    botSay(T.askDetails, [[T.btnCancel, cancelLead]]);
    input.focus();
  }

  function submitLead() {
    lead.id = leadCounter++;
    lead.status = "submitted";
    step = "idle";
    syncCrm();
    addMsg(T.btnSend, "user");
    botSay(T.sentOk.replace("{id}", String(lead.id)), [
      [T.btnLead, startLead],
      [T.btnFaq, () => handleText(isEn ? "pricing" : "цены")],
    ]);
  }

  function cancelLead() {
    lead = emptyLead();
    step = "idle";
    syncCrm();
    addMsg(T.btnCancel, "user");
    botSay(T.cancelled, [
      [T.btnLead, startLead],
      [T.btnFaq, () => handleText(isEn ? "pricing" : "цены")],
    ]);
  }

  function matchKb(query) {
    const low = query.toLowerCase();
    let best = null;
    let bestScore = 0;
    for (const item of T.kb) {
      let score = 0;
      for (const k of item.keys) {
        if (low.includes(k)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return best ? best.answer : T.unknown;
  }

  function handleText(raw) {
    const text = raw.trim();
    if (!text) return;
    addMsg(text, "user");
    input.value = "";

    if (step === "details") {
      if (text.length < 5) {
        botSay(T.shortDetails, [[T.btnCancel, cancelLead]]);
        return;
      }
      lead.details = text.slice(0, 400);
      step = "contact";
      syncCrm();
      botSay(T.askContact, [[T.btnCancel, cancelLead]]);
      return;
    }

    if (step === "contact") {
      if (text.length < 3) {
        botSay(T.shortContact, [[T.btnCancel, cancelLead]]);
        return;
      }
      lead.contact = text.slice(0, 120);
      step = "confirm";
      syncCrm();
      const summary = T.confirmLead
        .replace("{service}", lead.service)
        .replace("{budget}", lead.budget)
        .replace("{timeline}", lead.timeline)
        .replace("{details}", lead.details)
        .replace("{contact}", lead.contact);
      botSay(summary, [
        [T.btnSend, submitLead],
        [T.btnCancel, cancelLead],
      ]);
      return;
    }

    const reply = matchKb(text);
    botSay(reply, [
      [T.btnLead, startLead],
      [T.btnFaq, () => handleText(isEn ? "pricing and timeline" : "цены и сроки")],
    ]);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleText(input.value);
  });

  resetBtn.addEventListener("click", () => {
    messages.textContent = "";
    lead = emptyLead();
    step = "idle";
    syncCrm();
    addMsg(T.greeting, "bot");
    showMainMenu();
  });

  tabCard.addEventListener("click", () => {
    tabCard.setAttribute("aria-pressed", "true");
    tabJson.setAttribute("aria-pressed", "false");
    viewCard.hidden = false;
    viewJson.hidden = true;
  });

  tabJson.addEventListener("click", () => {
    tabCard.setAttribute("aria-pressed", "false");
    tabJson.setAttribute("aria-pressed", "true");
    viewCard.hidden = true;
    viewJson.hidden = false;
  });

  input.placeholder = T.placeholder;
  addMsg(T.greeting, "bot");
  showMainMenu();
  syncCrm();
})();

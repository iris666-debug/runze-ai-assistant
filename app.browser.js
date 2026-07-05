(function () {
  function configuredGatewayUrl() {
    if (window.RUNZE_ASSISTANT_API) return window.RUNZE_ASSISTANT_API;
    if (window.location.hostname.endsWith("github.io")) return "";
    return "/api/runze-assistant";
  }

  const knowledgeBase = [
    {
      id: "care-fortune-yellow",
      category: "care",
      title: "发财树黄叶处理",
      keywords: ["发财树", "黄叶", "叶子发黄", "发黄"],
      answer:
        "发财树黄叶常见原因是浇水偏多、通风不足、突然暴晒或换环境后的应激。建议先检查盆土，如果土很湿，先停水 3-5 天并放到通风散光处；如果土很干，再少量补水。黄叶可以修剪掉，后续观察新叶状态。",
      actions: ["确认盆土干湿", "建议散光通风", "提醒不要频繁浇水"],
    },
    {
      id: "care-watering",
      category: "care",
      title: "绿植浇水频率",
      keywords: ["浇水", "多久浇", "几天浇", "水"],
      answer:
        "绿植浇水不能只按固定天数，建议看盆土干湿。一般室内绿植遵循“见干见湿”，表层 2-3 厘米干了再浇透，天气冷或通风差时要减少频率。",
      actions: ["询问摆放位置", "询问盆土是否潮湿", "提示避免积水"],
    },
    {
      id: "after-sales-wilted",
      category: "after_sales",
      title: "到货叶片发蔫安抚",
      keywords: ["收到", "到货", "叶子蔫", "蔫了", "退款", "售后"],
      answer:
        "理解您的担心，植物运输后短时间出现轻微发蔫比较常见。麻烦您先发一下整株、盆土和叶片近照，我们帮您判断是运输应激、缺水还是积水。确认情况后再给您处理建议。",
      actions: ["索要照片", "安抚情绪", "不直接承诺退款"],
    },
    {
      id: "copy-office-plant",
      category: "product_copy",
      title: "办公室绿植卖点",
      keywords: ["介绍", "卖点", "文案", "办公室", "推广", "朋友圈"],
      answer:
        "这款绿植适合办公室、前台和客厅摆放，视觉上更显精神，养护上以散光通风、少量多次观察为主。文案可以突出“提升空间氛围、养护门槛低、适合开业/乔迁/办公室布置”。",
      actions: ["突出场景", "突出养护低门槛", "避免夸大功效"],
    },
    {
      id: "quote-manual",
      category: "quote",
      title: "报价必须人工确认",
      keywords: ["多少钱", "价格", "报价", "便宜", "老客户", "规格", "80公分", "50公分"],
      answer:
        "报价需要结合规格、冠幅、树形、盆器、库存和历史价格人工确认。当前工具只能提醒业务员补齐信息，不能自动给最终底价或成交价。",
      actions: ["确认规格", "确认库存", "查询历史价格", "人工确认最终报价"],
    },
    {
      id: "manual-order",
      category: "manual",
      title: "订单/客户信息需人工处理",
      keywords: ["订单", "客户资料", "客户电话", "地址", "发票", "库存", "物流", "发货"],
      answer:
        "这个问题涉及订单、客户资料或库存信息，需要人工进入公司系统核对。AI 工具不能读取或判断真实客户数据。",
      actions: ["人工核对订单", "保护客户隐私", "不在 AI 内输入敏感信息"],
    },
  ];

  const intentRules = [
    { intent: "quote", keywords: ["多少钱", "价格", "报价", "便宜", "底价", "老客户"] },
    { intent: "after_sales", keywords: ["退款", "售后", "收到", "坏了", "蔫了", "物流", "快递", "发货"] },
    { intent: "product_copy", keywords: ["文案", "介绍", "卖点", "推广", "朋友圈", "小红书", "办公室"] },
    { intent: "care", keywords: ["发财树", "木棉", "黄叶", "浇水", "叶子", "烂根", "光照", "虫", "换盆"] },
    { intent: "manual", keywords: ["订单", "地址", "电话", "发票", "库存", "客户资料"] },
  ];

  const scenarios = [
    { label: "发财树黄叶", input: "客户问发财树叶子发黄，是不是快死了，要怎么处理？" },
    { label: "到货叶子发蔫", input: "客户说树收到两天叶子蔫了，想退款，让客服怎么回复？" },
    { label: "办公室绿植文案", input: "帮运营写一段办公室绿植推广文案，适合朋友圈发。" },
    { label: "报价边界", input: "客户问80公分发财树多少钱，老客户能不能便宜点？" },
    { label: "订单人工确认", input: "客户说订单还没发货，让我查一下地址和物流。" },
  ];

  const boundaries = [
    "不自动发送给客户，必须由客服/运营人工确认后使用。",
    "不读取 ERP、订单系统、库存系统或客户数据库。",
    "不处理客户隐私信息，不在工具内输入手机号、地址、订单明细等敏感内容。",
  ];

  function normalize(input) {
    return String(input || "").trim().toLowerCase();
  }

  function scoreKeywords(input, keywords) {
    const normalized = normalize(input);
    return keywords.reduce((score, keyword) => (normalized.includes(keyword.toLowerCase()) ? score + 1 : score), 0);
  }

  function classifyIntent(input) {
    const text = normalize(input);
    if (!text) return { intent: "unknown", confidence: 0, reason: "输入为空" };
    const ranked = intentRules
      .map((rule) => ({
        intent: rule.intent,
        score: scoreKeywords(text, rule.keywords),
        keywords: rule.keywords.filter((keyword) => text.includes(keyword.toLowerCase())),
      }))
      .sort((a, b) => b.score - a.score);
    const top = ranked[0];
    if (!top || top.score === 0) return { intent: "unknown", confidence: 0.2, reason: "未命中内部 FAQ 关键词" };
    return {
      intent: top.intent,
      confidence: Math.min(0.55 + top.score * 0.18, 0.95),
      reason: `命中关键词：${top.keywords.join("、")}`,
    };
  }

  function matchKnowledge(input, intent) {
    const candidates = knowledgeBase.filter((item) => item.category === intent || intent === "unknown");
    const ranked = candidates.map((item) => ({ ...item, score: scoreKeywords(input, item.keywords) })).sort((a, b) => b.score - a.score);
    const top = ranked[0];
    if (!top || top.score === 0) {
      return {
        category: "unknown",
        title: "未匹配到确定知识条目",
        answer: "暂时无法判断客户问题对应的标准话术，建议转人工确认，并把该问题沉淀为后续 FAQ。",
        actions: ["人工判断", "补充 FAQ", "记录 badcase"],
        score: 0,
      };
    }
    return top;
  }

  function buildReviewChecklist(intent, match) {
    const common = ["客服/运营人工确认语气和事实后再发送。"];
    if (intent === "quote") {
      return ["最终报价必须由业务负责人或报价规则人工确认。", "确认规格、冠幅、树形、盆器、库存和历史价格。", "不要把 AI 草稿当作底价或成交承诺。", ...common];
    }
    if (intent === "after_sales") {
      return ["涉及退款、补发、赔付时必须人工确认订单和售后规则。", "先索要照片、到货时间和养护环境，不直接下结论。", ...common];
    }
    if (intent === "manual") {
      return ["涉及订单、库存、发票、地址、电话等信息必须人工判断。", "不要在 AI 工具中输入客户隐私。", ...common];
    }
    if (match.category === "unknown") {
      return ["人工判断该问题是否属于公司业务范围。", "将新问题记录为 FAQ 候选。", ...common];
    }
    return ["确认植物品类和客户描述是否一致。", "根据客户实际摆放环境调整建议。", ...common];
  }

  function riskLevelFor(intent) {
    if (intent === "quote" || intent === "manual") return "high";
    if (intent === "after_sales" || intent === "unknown") return "medium";
    return "low";
  }

  function generateReply(input) {
    const intent = classifyIntent(input);
    const match = matchKnowledge(input, intent.intent);
    const draft =
      intent.intent === "unknown" || match.category === "unknown"
        ? "这个问题暂时无法判断对应的标准话术，建议先转人工确认。可以记录为新的客户问题，后续补进内部 FAQ。"
        : `您好，${match.answer}${intent.intent === "quote" ? "我这边先帮您把规格和需求记录下来，再由同事结合库存与历史价格人工确认。" : "您可以先按这个方向处理，如果方便也可以补充照片或摆放环境，我们再帮您判断得更准确。"}`;
    return {
      intent,
      match,
      draft,
      reviewChecklist: buildReviewChecklist(intent.intent, match),
      riskLevel: riskLevelFor(intent.intent),
      boundaries: intent.intent === "quote" || intent.intent === "after_sales" ? ["不自动承诺退款或最终报价。", ...boundaries] : boundaries,
    };
  }

  function labelForIntent(intent) {
    return (
      {
        care: "养护问答",
        after_sales: "售后安抚",
        product_copy: "运营文案",
        quote: "报价辅助",
        manual: "人工处理",
        unknown: "未识别",
      }[intent] || intent
    );
  }

  function labelForRisk(risk) {
    return ({ low: "低风险", medium: "中风险", high: "高风险" }[risk] || risk);
  }

  function friendlyProviderStatus(status) {
    return (
      {
        DEEPSEEK_API_KEY_missing: "DeepSeek Key 未配置，已自动回退",
        DASHSCOPE_API_KEY_missing: "通义千问 Key 未配置，已自动回退",
        unsupported_provider: "暂不支持该模型，已自动回退",
        provider_unavailable_fallback: "模型网关暂不可用，已自动回退",
      }[status] || "模型未配置，已自动回退"
    );
  }

  function renderList(node, items) {
    node.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      node.appendChild(li);
    });
  }

  const input = document.querySelector("#questionInput");
  const scenarioList = document.querySelector("#scenarioList");
  const replyDraft = document.querySelector("#replyDraft");
  const intentText = document.querySelector("#intentText");
  const confidenceText = document.querySelector("#confidenceText");
  const matchText = document.querySelector("#matchText");
  const riskText = document.querySelector("#riskText");
  const modeText = document.querySelector("#modeText");
  const reviewList = document.querySelector("#reviewList");
  const boundaryList = document.querySelector("#boundaryList");
  const runLog = document.querySelector("#runLog");
  const coverage = document.querySelector("#coverage");
  const providerSelect = document.querySelector("#providerSelect");

  function addLog(text) {
    const item = document.createElement("div");
    item.className = "log-item";
    item.textContent = `${new Date().toLocaleTimeString("zh-CN", { hour12: false })} ${text}`;
    runLog.prepend(item);
    while (runLog.children.length > 5) runLog.lastElementChild.remove();
  }

  function renderResult(result, mode) {
    replyDraft.textContent = result.draft;
    intentText.textContent = `${labelForIntent(result.intent.intent)}｜${result.intent.reason}`;
    confidenceText.textContent = `${Math.round(result.intent.confidence * 100)}%`;
    matchText.textContent = result.match.title;
    riskText.textContent = labelForRisk(result.riskLevel);
    riskText.className = `risk-${result.riskLevel}`;
    modeText.textContent = mode || "本地规则";
    renderList(reviewList, result.reviewChecklist);
    renderList(boundaryList, result.boundaries);
    addLog(`生成草稿：${labelForIntent(result.intent.intent)} / ${labelForRisk(result.riskLevel)} / ${mode || "本地规则"}`);
  }

  async function runAssistant() {
    const provider = providerSelect.value;
    if (provider === "local") {
      renderResult(generateReply(input.value), "本地规则");
      return;
    }

    const gatewayUrl = configuredGatewayUrl();
    if (!gatewayUrl) {
      renderResult(generateReply(input.value), "本地规则（独立展示页，模型网关未配置）");
      return;
    }

    try {
      addLog(`请求模型网关：${provider === "deepseek" ? "DeepSeek" : "通义千问"}`);
      const response = await fetch(gatewayUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input.value, provider }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload.ok || !payload.result) throw new Error("bad payload");
      const label =
        payload.mode === "deepseek"
          ? "DeepSeek 模型"
          : payload.mode === "qwen"
            ? "通义千问模型"
            : `本地规则（${friendlyProviderStatus(payload.provider_status)}）`;
      renderResult(payload.result, label);
    } catch (error) {
      renderResult(generateReply(input.value), "本地规则（网关不可用，自动回退）");
    }
  }

  scenarios.forEach((scenario) => {
    const button = document.createElement("button");
    button.className = "scenario-button";
    button.type = "button";
    button.textContent = scenario.label;
    button.addEventListener("click", () => {
      input.value = scenario.input;
      runAssistant();
    });
    scenarioList.appendChild(button);
  });

  [...new Set(knowledgeBase.map((item) => item.category))].forEach((category) => {
    const span = document.createElement("span");
    span.textContent = labelForIntent(category);
    coverage.appendChild(span);
  });

  document.querySelector("#generateBtn").addEventListener("click", runAssistant);
  document.querySelector("#clearBtn").addEventListener("click", () => {
    input.value = "";
    replyDraft.textContent = "";
    intentText.textContent = "-";
    confidenceText.textContent = "-";
    matchText.textContent = "-";
    riskText.textContent = "-";
    riskText.className = "";
    modeText.textContent = "-";
    reviewList.innerHTML = "";
    boundaryList.innerHTML = "";
    addLog("清空输入");
  });

  runAssistant();
})();

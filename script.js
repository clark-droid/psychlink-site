const experiments = [
  {
    id: 1,
    title: "记忆更新实验",
    category: "认知实验",
    duration: 30,
    payment: 40,
    location: "心理系楼 302",
    slotsLeft: 8,
    requirement: "18-26岁，正常或矫正视力正常",
    description: "通过电脑任务评估工作记忆更新能力，全程约30分钟。",
    ethics: "已通过伦理审批：PSY2026-018",
    researcher: "林博士",
    date: "2026-04-28"
  },
  {
    id: 2,
    title: "情绪识别行为实验",
    category: "行为实验",
    duration: 45,
    payment: 55,
    location: "人文实验室 B201",
    slotsLeft: 5,
    requirement: "18岁以上，近1个月无重度失眠",
    description: "观看短视频后完成情绪判断任务，包含简短问卷。",
    ethics: "已通过伦理审批：PSY2026-022",
    researcher: "张老师",
    date: "2026-04-30"
  },
  {
    id: 3,
    title: "学习策略问卷",
    category: "问卷",
    duration: 15,
    payment: 15,
    location: "线上",
    slotsLeft: 42,
    requirement: "全日制在校生",
    description: "线上问卷，评估学习策略与考试焦虑的关联。",
    ethics: "已通过伦理审批：PSY2026-009",
    researcher: "王博士",
    date: "2026-05-03"
  },
  {
    id: 4,
    title: "半结构访谈：学习压力",
    category: "访谈",
    duration: 60,
    payment: 80,
    location: "心理系楼 110",
    slotsLeft: 4,
    requirement: "大二及以上，愿意录音",
    description: "一对一访谈，了解期中阶段学习压力与应对方式。",
    ethics: "已通过伦理审批：PSY2026-031",
    researcher: "陈老师",
    date: "2026-05-02"
  }
];

const categories = ["全部", "认知实验", "行为实验", "问卷", "访谈"];
let selectedCategory = "全部";
let selectedExperimentId = null;
let currentStep = 1;
let isResearcherMode = false;

const experimentList = document.getElementById("experimentList");
const experimentDetail = document.getElementById("experimentDetail");
const categoryTabs = document.getElementById("categoryTabs");
const searchInput = document.getElementById("searchInput");
const payFilter = document.getElementById("payFilter");
const durationFilter = document.getElementById("durationFilter");
const locationFilter = document.getElementById("locationFilter");
const resetFilters = document.getElementById("resetFilters");
const toast = document.getElementById("toast");
const participantView = document.getElementById("participantView");
const researcherView = document.getElementById("researcherView");
const roleToggle = document.getElementById("roleToggle");
const publishForm = document.getElementById("publishForm");
const prevStep = document.getElementById("prevStep");
const nextStep = document.getElementById("nextStep");
const publishBtn = document.getElementById("publishBtn");
const previewCard = document.getElementById("previewCard");
const researcherList = document.getElementById("researcherList");
const saveDraft = document.getElementById("saveDraft");

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  window.setTimeout(() => toast.classList.add("hidden"), 2200);
}

function initTabs() {
  categoryTabs.innerHTML = categories
    .map(
      (item) =>
        `<button class="${item === selectedCategory ? "active" : ""}" data-category="${item}">${item}</button>`
    )
    .join("");

  categoryTabs.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category;
      initTabs();
      renderList();
    });
  });
}

function initLocationFilter() {
  const locations = [...new Set(experiments.map((item) => item.location))];
  locationFilter.innerHTML = `<option value="">全部</option>${locations
    .map((location) => `<option value="${location}">${location}</option>`)
    .join("")}`;
}

function filteredExperiments() {
  const text = searchInput.value.trim().toLowerCase();
  const minPay = Number(payFilter.value || 0);
  const maxDuration = Number(durationFilter.value || 120);
  const location = locationFilter.value;

  return experiments.filter((item) => {
    const categoryMatch = selectedCategory === "全部" || item.category === selectedCategory;
    const textMatch =
      !text ||
      item.title.toLowerCase().includes(text) ||
      item.description.toLowerCase().includes(text) ||
      item.researcher.toLowerCase().includes(text);
    const payMatch = item.payment >= minPay;
    const durationMatch = item.duration <= maxDuration;
    const locationMatch = !location || item.location === location;
    return categoryMatch && textMatch && payMatch && durationMatch && locationMatch;
  });
}

function renderList() {
  const data = filteredExperiments();
  if (!data.length) {
    experimentList.innerHTML = `<div class="detail-empty">暂无符合条件的实验，请调整筛选条件。</div>`;
    experimentDetail.innerHTML = `<div class="detail-empty">请选择一个实验查看详情</div>`;
    selectedExperimentId = null;
    return;
  }

  if (!selectedExperimentId || !data.some((item) => item.id === selectedExperimentId)) {
    selectedExperimentId = data[0].id;
  }

  experimentList.innerHTML = data
    .map(
      (item) => `
      <article class="card ${item.id === selectedExperimentId ? "active" : ""}" data-id="${item.id}">
        <h3>${item.title}</h3>
        <div class="meta">
          <span>${item.category}</span>
          <span>${item.duration}分钟</span>
          <span class="pay">¥${item.payment}</span>
          <span>${item.location}</span>
          <span>剩余${item.slotsLeft}名</span>
        </div>
      </article>
    `
    )
    .join("");

  experimentList.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => {
      selectedExperimentId = Number(card.dataset.id);
      renderList();
      renderDetail();
    });
  });

  renderDetail();
}

function renderDetail() {
  const item = experiments.find((it) => it.id === selectedExperimentId);
  if (!item) {
    experimentDetail.innerHTML = `<div class="detail-empty">请选择一个实验查看详情</div>`;
    return;
  }

  experimentDetail.innerHTML = `
    <div class="detail-block">
      <span class="tag">${item.category}</span>
      <h3>${item.title}</h3>
      <p><strong>时长：</strong>${item.duration}分钟</p>
      <p><strong>报酬：</strong><span class="pay">¥${item.payment}</span></p>
      <p><strong>地点：</strong>${item.location}</p>
      <p><strong>时间：</strong>${item.date}</p>
      <p><strong>剩余名额：</strong>${item.slotsLeft}</p>
      <p><strong>被试要求：</strong>${item.requirement}</p>
      <p><strong>实验简介：</strong>${item.description}</p>
      <p><strong>伦理声明：</strong>${item.ethics}</p>
      <p><strong>研究者：</strong>${item.researcher}</p>
      <div class="fixed-action">
        <button class="primary-btn" id="applyBtn">立即报名</button>
        <button class="ghost-btn" id="calendarBtn">添加提醒</button>
      </div>
    </div>
  `;

  document.getElementById("applyBtn").addEventListener("click", () => {
    if (item.slotsLeft <= 0) {
      showToast("该实验已满员，请选择其他实验");
      return;
    }
    item.slotsLeft -= 1;
    showToast("报名成功，已发送微信服务通知");
    renderList();
  });

  document.getElementById("calendarBtn").addEventListener("click", () => {
    showToast("已同步至日历（演示）");
  });
}

function setupFilterHandlers() {
  [searchInput, payFilter, durationFilter, locationFilter].forEach((el) => {
    el.addEventListener("input", renderList);
    el.addEventListener("change", renderList);
  });

  resetFilters.addEventListener("click", () => {
    searchInput.value = "";
    payFilter.value = "0";
    durationFilter.value = "120";
    locationFilter.value = "";
    selectedCategory = "全部";
    initTabs();
    renderList();
  });
}

function setMode(researcherMode) {
  isResearcherMode = researcherMode;
  participantView.classList.toggle("hidden", researcherMode);
  researcherView.classList.toggle("hidden", !researcherMode);
  roleToggle.textContent = researcherMode ? "切换到被试端" : "切换到研究者端";
}

function syncWizard() {
  publishForm.querySelectorAll(".wizard-step").forEach((step) => {
    step.classList.toggle("active", Number(step.dataset.step) === currentStep);
  });

  document.querySelectorAll("[data-step-dot]").forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.stepDot) === currentStep);
  });

  prevStep.disabled = currentStep === 1;
  nextStep.classList.toggle("hidden", currentStep === 4);
  publishBtn.classList.toggle("hidden", currentStep !== 4);

  if (currentStep === 4) {
    const formData = new FormData(publishForm);
    previewCard.innerHTML = `
      <p><strong>${formData.get("title") || "未填写标题"}</strong></p>
      <p>类型：${formData.get("type") || "未填写"}</p>
      <p>要求：${formData.get("ageRequirement") || "未填写"} / ${formData.get("conditions") || "未填写"}</p>
      <p>地点：${formData.get("location") || "未填写"}</p>
      <p>时长：${formData.get("duration") || "-"} 分钟，报酬：¥${formData.get("payment") || "-"}</p>
      <p>名额：${formData.get("slots") || "-"}</p>
      <p>伦理备案号：${formData.get("ethicsId") || "未填写"}</p>
    `;
  }
}

function validateStep(step) {
  const requiredFields = {
    1: ["title", "type", "description"],
    2: ["ageRequirement", "conditions", "ethicsId"],
    3: ["location", "duration", "payment", "slots"]
  };
  const formData = new FormData(publishForm);
  for (const key of requiredFields[step] || []) {
    if (!String(formData.get(key) || "").trim()) {
      showToast("请先填写当前步骤的必填信息");
      return false;
    }
  }
  return true;
}

function renderResearcherList() {
  researcherList.innerHTML = experiments
    .map(
      (item) => `
      <article class="card">
        <h3>${item.title}</h3>
        <div class="meta">
          <span>${item.category}</span>
          <span>${item.date}</span>
          <span>${item.location}</span>
          <span>名额剩余：${item.slotsLeft}</span>
        </div>
      </article>
    `
    )
    .join("");
}

roleToggle.addEventListener("click", () => setMode(!isResearcherMode));

nextStep.addEventListener("click", () => {
  if (!validateStep(currentStep)) return;
  currentStep = Math.min(4, currentStep + 1);
  syncWizard();
});

prevStep.addEventListener("click", () => {
  currentStep = Math.max(1, currentStep - 1);
  syncWizard();
});

saveDraft.addEventListener("click", () => {
  const payload = Object.fromEntries(new FormData(publishForm).entries());
  localStorage.setItem("psychlink_draft", JSON.stringify(payload));
  showToast("草稿已保存");
});

publishForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(publishForm);
  const ethicsId = String(formData.get("ethicsId") || "").trim();
  if (!ethicsId) {
    currentStep = 2;
    syncWizard();
    showToast("缺少伦理备案号，无法发布");
    return;
  }

  experiments.unshift({
    id: Date.now(),
    title: formData.get("title"),
    category: formData.get("type"),
    duration: Number(formData.get("duration")),
    payment: Number(formData.get("payment")),
    location: formData.get("location"),
    slotsLeft: Number(formData.get("slots")),
    requirement: `${formData.get("ageRequirement")}；${formData.get("conditions")}`,
    description: String(formData.get("description") || ""),
    ethics: `已通过伦理审批：${ethicsId}`,
    researcher: "当前研究者",
    date: new Date().toISOString().split("T")[0]
  });

  publishForm.reset();
  currentStep = 1;
  selectedCategory = "全部";
  initTabs();
  initLocationFilter();
  renderList();
  renderResearcherList();
  syncWizard();
  showToast("发布成功，实验已进入招募中");
});

function loadDraftIfAny() {
  const raw = localStorage.getItem("psychlink_draft");
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    Object.keys(data).forEach((key) => {
      const field = publishForm.elements.namedItem(key);
      if (field) field.value = data[key];
    });
  } catch {
    localStorage.removeItem("psychlink_draft");
  }
}

function init() {
  initTabs();
  initLocationFilter();
  setupFilterHandlers();
  renderList();
  renderResearcherList();
  syncWizard();
  loadDraftIfAny();
}

init();

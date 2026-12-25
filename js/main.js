(() => {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  // ---------- Toast ----------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  // ---------- Copy Helper ----------
  async function copyText(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(`${label} copied to clipboard`);
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".copy-trigger");
    if (!trigger) return;
    const text = trigger.dataset.copy;
    const label = trigger.dataset.label || "Text";
    if (text) copyText(text, label);
  });

  // ---------- Theme Toggle (2-state per MWG dark-mode-toggle) ----------
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById("theme-toggle");
  const darkMql = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemScheme() {
    return darkMql.matches ? "dark" : "light";
  }

  function getStoredScheme() {
    try {
      const v = localStorage.getItem("color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch (_) {
      return null;
    }
  }

  function getRenderedScheme() {
    return getStoredScheme() || getSystemScheme();
  }

  function applyScheme(stored) {
    metaScheme.content = stored || "light dark";
  }

  function toggleTheme() {
    const target = getRenderedScheme() === "dark" ? "light" : "dark";
    const sys = getSystemScheme();
    try {
      if (target === sys) {
        localStorage.removeItem("color-scheme");
        applyScheme(null);
      } else {
        localStorage.setItem("color-scheme", target);
        applyScheme(target);
      }
    } catch (_) {
      applyScheme(target);
    }
    showToast(`Switched to ${target} theme`);
  }

  themeToggle?.addEventListener("click", toggleTheme);
  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") applyScheme(getStoredScheme());
  });

  // ---------- Responsive Header (Popover <-> Inline measurement) ----------
  const header = document.getElementById("site-header");
  const headerInner = header.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");
  let lastHeaderWidth = 0;

  function syncHeaderLayout() {
    const currentWidth = header.getBoundingClientRect().width;
    const isCurrentlyWide = header.classList.contains("is-wide");
    if (!isCurrentlyWide && currentWidth <= lastHeaderWidth && lastHeaderWidth !== 0) {
      return;
    }
    lastHeaderWidth = currentWidth;

    let wasOpen = false;
    if (!isCurrentlyWide && Object.hasOwn(HTMLElement.prototype, "popover")) {
      try {
        wasOpen = siteMenu.matches(":popover-open");
      } catch (_) { }
    }
    header.classList.add("is-measuring", "is-wide");
    siteMenu.removeAttribute("popover");

    const fits = headerInner.scrollWidth <= headerInner.clientWidth + 1;
    if (fits) {
      header.classList.add("is-wide");
      siteMenu.removeAttribute("popover");
    } else {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      if (wasOpen && typeof siteMenu.showPopover === "function") {
        try {
          siteMenu.showPopover();
        } catch (_) { }
      }
    }

    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  }

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(syncHeaderLayout);
    ro.observe(header);
  }
  syncHeaderLayout();
  window.addEventListener("resize", () => {
    lastHeaderWidth = 0;
    syncHeaderLayout();
  });

  // Close mobile popover when selecting a nav link
  siteMenu.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link && !header.classList.contains("is-wide") && typeof siteMenu.hidePopover === "function") {
      try {
        siteMenu.hidePopover();
      } catch (_) { }
    }
  });

  // ---------- Scrollspy (native :target-current + IntersectionObserver fallback) ----------
  const navLinks = [...document.querySelectorAll(".site-menu a")];
  const sections = [...document.querySelectorAll("main section[id]")];

  if (CSS.supports("scroll-target-group: auto")) {
    const syncAriaCurrent = () => {
      const current = document.querySelector(".site-menu a:target-current");
      navLinks.forEach((link) => {
        link.setAttribute("aria-current", link === current ? "true" : "false");
      });
    };
    syncAriaCurrent();
    document.addEventListener("scrollend", syncAriaCurrent);
    window.addEventListener("hashchange", () => setTimeout(syncAriaCurrent, 80));
  } else {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const active = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("target-current", active);
              link.setAttribute("aria-current", active ? "true" : "false");
            });
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );
    sections.forEach((s) => spyObserver.observe(s));
  }

  // ---------- Hero Interactive Console ----------
  const consoleTabsEl = document.getElementById("console-tabs");
  const consoleTitleEl = document.getElementById("console-title");
  const consoleBadgeEl = document.getElementById("console-badge");
  const consoleCodeEl = document.getElementById("console-code-content");
  const consoleInspectBtn = document.getElementById("console-inspect-btn");

  const consoleToProjectId = {
    mcp: "knowledgevault-mcp",
    pulserag: "pulserag",
    multimodal: "multimodal-ai-platform",
    docrag: "context-aware-doc-intellegence",
  };
  let activeConsoleTabId = DATA.consoleTabs[0].id;

  function renderConsoleTabs() {
    consoleTabsEl.innerHTML = DATA.consoleTabs
      .map(
        (tab) => `
      <button
        type="button"
        role="tab"
        class="console-tab ${tab.id === activeConsoleTabId ? "is-active" : ""}"
        aria-selected="${tab.id === activeConsoleTabId}"
        data-console-tab="${tab.id}"
      >${tab.label}</button>`
      )
      .join("");

    const active = DATA.consoleTabs.find((t) => t.id === activeConsoleTabId);
    if (active) {
      consoleTitleEl.textContent = active.title;
      consoleBadgeEl.textContent = active.badge;
      consoleCodeEl.textContent = active.code;
    }
  }

  consoleTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-console-tab]");
    if (!btn) return;
    activeConsoleTabId = btn.dataset.consoleTab;
    renderConsoleTabs();
  });

  consoleInspectBtn.addEventListener("click", () => {
    const pid = consoleToProjectId[activeConsoleTabId];
    if (pid) openProjectModal(pid);
  });

  renderConsoleTabs();

  // ---------- Projects Rendering & Filtering ----------
  const featuredGrid = document.getElementById("featured-projects-grid");
  const filterBar = document.getElementById("project-filters");
  document.getElementById("count-all").textContent = String(DATA.projects.length);

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[m]);
  }

  function renderProjects(filter = "all") {
    const matching = DATA.projects.filter((p) => p.categories.includes(filter));

    if (matching.length === 0) {
      featuredGrid.innerHTML = `<div class="empty-state">No projects match this filter yet.</div>`;
      return;
    }

    featuredGrid.innerHTML = matching
      .map(
        (p) => `
      <article class="project-card reveal-item">
        <div class="project-top">
          <span class="project-eyebrow">${escapeHtml(p.eyebrow)}</span>
          <span class="project-date">${escapeHtml(p.updated)}</span>
        </div>
        <h3 class="project-title">${escapeHtml(p.title)}</h3>
        <p class="project-desc">${escapeHtml(p.shortDesc)}</p>
        <div class="mini-flow" aria-label="Pipeline flow">
          ${p.architecture
            .slice(0, 4)
            .map(
              (n, i, arr) =>
                `<span class="mini-flow-node">${escapeHtml(n.label)}</span>${i < arr.length - 1 ? '<span class="mini-flow-arrow" aria-hidden="true">&rarr;</span>' : ""
                }`
            )
            .join("")}
        </div>
        <div class="project-metrics">
          ${p.metrics
            .map(
              (m) => `
            <div class="pm-item">
              <div class="pm-val">${escapeHtml(m.value)}</div>
              <div class="pm-lbl">${escapeHtml(m.label)}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="tag-row">
          ${p.stack.slice(0, 6).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}
        </div>
        <div class="project-actions">
          <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(p.id)}">
            Case Study &rarr;
          </button>
          <a class="btn btn-secondary btn-sm" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">
            GitHub &nearr;
          </a>
        </div>
      </article>`
      )
      .join("");

    attachRevealFallback();
  }

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    const filter = btn.dataset.filter;
    filterBar.querySelectorAll(".filter-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    renderProjects(filter);
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-project]");
    if (!btn) return;
    openProjectModal(btn.dataset.openProject);
  });

  renderProjects("all");

  // ---------- Experience Timeline ----------
  const expTimeline = document.getElementById("experience-timeline");
  expTimeline.innerHTML = DATA.experience
    .map(
      (exp) => `
    <article class="exp-card reveal-item">
      <div class="exp-head">
        <div>
          <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
          <p class="exp-company">${escapeHtml(exp.company)} &middot; ${escapeHtml(exp.location)}</p>
        </div>
        <span class="exp-period">${escapeHtml(exp.period)}</span>
      </div>
      <p class="exp-summary">${escapeHtml(exp.summary)}</p>
      <div class="exp-impact-row">
        ${exp.impact
          .map(
            (i) =>
              `<span class="impact-pill"><strong>${escapeHtml(i.metric)}</strong> ${escapeHtml(i.label)}</span>`
          )
          .join("")}
      </div>
      <ul class="exp-bullets">
        ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
      </ul>
      <div class="tag-row" style="margin-bottom:0">
        ${exp.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
      </div>
    </article>`
    )
    .join("");

  // ---------- Interactive Architecture Blueprint ----------
  const bpTabsEl = document.getElementById("blueprint-tabs");
  const bpDetailEl = document.getElementById("blueprint-detail");
  let activeLayerId = DATA.architectureLayers[0].id;

  function renderBlueprint() {
    bpTabsEl.innerHTML = DATA.architectureLayers
      .map(
        (layer) => `
      <button
        type="button"
        role="tab"
        aria-selected="${layer.id === activeLayerId}"
        class="bp-step ${layer.id === activeLayerId ? "is-active" : ""}"
        data-layer-id="${layer.id}"
      >
        <span class="bp-num">${escapeHtml(layer.step)}</span>
        <span>
          <span class="bp-step-title">${escapeHtml(layer.title)}</span>
          <span class="bp-step-short">${escapeHtml(layer.short)}</span>
        </span>
      </button>`
      )
      .join("");

    const active = DATA.architectureLayers.find((l) => l.id === activeLayerId);
    if (active) {
      bpDetailEl.innerHTML = `
        <span class="bp-detail-kicker">Layer ${escapeHtml(active.step)} of 05</span>
        <h3>${escapeHtml(active.title)}</h3>
        <p>${escapeHtml(active.description)}</p>
        <div class="tag-row" style="margin-bottom:0">
          ${active.tools.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="bp-proof"><strong>Production Proof:</strong> ${escapeHtml(active.proof)}</div>
      `;
    }
  }

  bpTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-layer-id]");
    if (!btn) return;
    activeLayerId = btn.dataset.layerId;
    renderBlueprint();
  });

  renderBlueprint();

  // ---------- Skills, Education & Certifications ----------
  document.getElementById("skills-grid").innerHTML = DATA.skills
    .map(
      (g) => `
    <div class="skill-group reveal-item">
      <h3>${escapeHtml(g.group)}</h3>
      <div class="skill-pills">
        ${g.items.map((item) => `<span class="skill-pill">${escapeHtml(item)}</span>`).join("")}
      </div>
    </div>`
    )
    .join("");

  document.getElementById("edu-degree").textContent = DATA.education.degree;
  document.getElementById("edu-school").textContent = DATA.education.school;
  document.getElementById("edu-period").textContent = DATA.education.period;

  document.getElementById("cert-list").innerHTML = DATA.certifications
    .map(
      (c) => `
    <li class="cert-item">
      <div>
        ${
          c.url
            ? `<a class="cert-name cert-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.title)}</a>`
            : `<div class="cert-name">${escapeHtml(c.title)}</div>`
        }
        <div class="cert-issuer">${escapeHtml(c.issuer)}</div>
      </div>
      <div class="cert-actions">
        <span class="cert-tag">${escapeHtml(c.tag)}</span>
        ${
          c.url
            ? `<a class="cert-verify" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${escapeHtml(c.title)} credential">Verify &nearr;</a>`
            : ""
        }
      </div>
    </li>`
    )
    .join("");

  // ---------- Light-Dismiss Fallback for <dialog closedby="any"> ----------
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    });
  }

  // ---------- Project Case-Study Modal ----------
  const projectDialog = document.getElementById("project-dialog");
  const pdEyebrow = document.getElementById("project-dialog-eyebrow");
  const pdTitle = document.getElementById("project-dialog-title");
  const pdBody = document.getElementById("project-dialog-body");
  const pdStack = document.getElementById("project-dialog-stack");
  const pdGithub = document.getElementById("project-dialog-github");
  const modalTabs = [...projectDialog.querySelectorAll("[data-modal-tab]")];

  let activeProject = null;
  let activeModalTab = "overview";

  function renderProjectModalBody() {
    if (!activeProject) return;
    modalTabs.forEach((btn) => {
      const selected = btn.dataset.modalTab === activeModalTab;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    if (activeModalTab === "overview") {
      pdBody.innerHTML = `
        <p class="modal-overview">${escapeHtml(activeProject.overview)}</p>
        <div class="project-metrics" style="margin-bottom:0">
          ${activeProject.metrics
          .map(
            (m) => `
            <div class="pm-item">
              <div class="pm-val">${escapeHtml(m.value)}</div>
              <div class="pm-lbl">${escapeHtml(m.label)}</div>
            </div>`
          )
          .join("")}
        </div>
        <ul class="modal-highlights">
          ${activeProject.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
        </ul>
        <div class="modal-note">
          <strong>Engineering Trade-off:</strong> ${escapeHtml(activeProject.engineeringNote)}
        </div>
      `;
    } else if (activeModalTab === "architecture") {
      pdBody.innerHTML = `
        <p class="modal-overview">End-to-end request and data flow across <strong>${escapeHtml(activeProject.title)}</strong>:</p>
        <div class="arch-diagram">
          ${activeProject.architecture
          .map(
            (node, idx) => `
            <div class="arch-node">
              <span class="arch-step">0${idx + 1}</span>
              <span class="arch-label">${escapeHtml(node.label)}</span>
              <span class="arch-sub">${escapeHtml(node.sub)}</span>
            </div>`
          )
          .join("")}
        </div>
        <div class="modal-note">
          <strong>Design Highlight:</strong> ${escapeHtml(activeProject.engineeringNote)}
        </div>
      `;
    } else {
      pdBody.innerHTML = `
        <p class="modal-overview">Key primitives, routes, and modules exposed in the repository:</p>
        <div class="specs-list">
          ${activeProject.specs
          .map(
            (s) => `
            <div class="spec-row">
              <span class="spec-badge">${escapeHtml(s.type)}</span>
              <span class="spec-name">${escapeHtml(s.name)}</span>
              <span class="spec-note">${escapeHtml(s.note)}</span>
            </div>`
          )
          .join("")}
        </div>
      `;
    }
  }

  function openProjectModal(projectId, tab = "overview") {
    const project = DATA.projects.find((p) => p.id === projectId);
    if (!project) return;
    activeProject = project;
    activeModalTab = tab;
    pdEyebrow.textContent = `${project.eyebrow} · Updated ${project.updated}`;
    pdTitle.textContent = project.title;
    pdStack.innerHTML = project.stack.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("");
    pdGithub.href = project.github;
    renderProjectModalBody();
    projectDialog.showModal();
  }

  modalTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeModalTab = btn.dataset.modalTab;
      renderProjectModalBody();
    });
  });

  projectDialog.addEventListener("close", () => {
    projectDialog.returnValue = "";
  });

  // ---------- Resume Preview Modal ----------
  const resumeDialog = document.getElementById("resume-dialog");
  const resumeIframe = document.getElementById("resume-iframe");
  document.getElementById("open-resume-btn")?.addEventListener("click", () => {
    if (!resumeIframe.getAttribute("src")) {
      resumeIframe.setAttribute("src", resumeIframe.dataset.src);
    }
    resumeDialog.showModal();
  });
  resumeDialog.addEventListener("close", () => {
    resumeDialog.returnValue = "";
  });

  // ---------- Contact Form (Real mailto + Copy Draft) ----------
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("sender-name");
  const subjectInput = document.getElementById("sender-subject");
  const messageInput = document.getElementById("sender-message");
  const copyDraftBtn = document.getElementById("copy-draft-btn");

  function validateForm() {
    let ok = true;
    const checks = [
      [nameInput, "err-name", "Please enter your name."],
      [subjectInput, "err-subject", "Please add a short subject."],
      [messageInput, "err-message", "Please include a quick message."],
    ];
    checks.forEach(([input, errId, msg]) => {
      const errEl = document.getElementById(errId);
      if (!input.value.trim()) {
        errEl.textContent = msg;
        ok = false;
      } else {
        errEl.textContent = "";
      }
    });
    return ok;
  }

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const name = nameInput.value.trim();
    const subject = subjectInput.value.trim();
    const body = `${messageInput.value.trim()}\n\n— ${name}`;
    const mailto = `mailto:${DATA.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    showToast("Opening your default email app…");
  });

  copyDraftBtn.addEventListener("click", () => {
    if (!validateForm()) return;
    const draft = `To: ${DATA.profile.email}\nSubject: ${subjectInput.value.trim()}\n\n${messageInput.value.trim()}\n\n— ${nameInput.value.trim()}`;
    copyText(draft, "Email draft");
  });

  // ---------- Command Palette (Ctrl+K / Cmd+K) ----------
  const paletteDialog = document.getElementById("palette-dialog");
  const paletteInput = document.getElementById("palette-input");
  const paletteList = document.getElementById("palette-list");
  const openPaletteBtn = document.getElementById("open-palette-btn");

  const paletteItems = [
    { label: "Go to Overview", meta: "Section", run: () => navigateTo("#home") },
    { label: "Go to Projects", meta: "Section", run: () => navigateTo("#projects") },
    { label: "Go to Experience", meta: "Section", run: () => navigateTo("#experience") },
    { label: "Go to Architecture & Stack", meta: "Section", run: () => navigateTo("#skills") },
    { label: "Go to Education & Certifications", meta: "Section", run: () => navigateTo("#education") },
    { label: "Go to Contact", meta: "Section", run: () => navigateTo("#contact") },
    ...DATA.projects.map((p) => ({
      label: `Project: ${p.title}`,
      meta: "Case Study",
      run: () => openProjectModal(p.id),
    })),
    {
      label: "Preview Resume PDF",
      meta: "Action",
      run: () => {
        if (!resumeIframe.getAttribute("src")) resumeIframe.setAttribute("src", resumeIframe.dataset.src);
        resumeDialog.showModal();
      },
    },
    { label: "Copy Email Address", meta: DATA.profile.email, run: () => copyText(DATA.profile.email, "Email") },
    { label: "Copy Phone Number", meta: DATA.profile.phone, run: () => copyText(DATA.profile.phone, "Phone") },
    { label: "Open GitHub Profile", meta: "External", run: () => window.open(DATA.profile.github, "_blank", "noopener") },
    { label: "Open LinkedIn Profile", meta: "External", run: () => window.open(DATA.profile.linkedin, "_blank", "noopener") },
    { label: "Toggle Light / Dark Theme", meta: "Theme", run: toggleTheme },
  ];

  let filteredPalette = paletteItems;
  let selectedPaletteIdx = 0;

  function navigateTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function renderPalette() {
    const q = paletteInput.value.trim().toLowerCase();
    filteredPalette = paletteItems.filter(
      (i) => i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q)
    );
    selectedPaletteIdx = Math.min(selectedPaletteIdx, Math.max(0, filteredPalette.length - 1));

    if (!filteredPalette.length) {
      paletteList.innerHTML = `<li class="palette-item" style="color:var(--ink-muted)">No matching commands.</li>`;
      return;
    }

    paletteList.innerHTML = filteredPalette
      .map(
        (item, idx) => `
      <li>
        <button
          type="button"
          role="option"
          aria-selected="${idx === selectedPaletteIdx}"
          class="palette-item ${idx === selectedPaletteIdx ? "is-selected" : ""}"
          data-palette-idx="${idx}"
        >
          <span>${escapeHtml(item.label)}</span>
          <span class="palette-item-meta">${escapeHtml(item.meta)}</span>
        </button>
      </li>`
      )
      .join("");
  }

  function openPalette() {
    paletteInput.value = "";
    selectedPaletteIdx = 0;
    renderPalette();
    paletteDialog.showModal();
    requestAnimationFrame(() => paletteInput.focus());
  }

  openPaletteBtn.addEventListener("click", openPalette);
  paletteInput.addEventListener("input", () => {
    selectedPaletteIdx = 0;
    renderPalette();
  });

  paletteInput.addEventListener("keydown", (e) => {
    if (!filteredPalette.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedPaletteIdx = (selectedPaletteIdx + 1) % filteredPalette.length;
      renderPalette();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedPaletteIdx = (selectedPaletteIdx - 1 + filteredPalette.length) % filteredPalette.length;
      renderPalette();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = filteredPalette[selectedPaletteIdx];
      paletteDialog.close();
      chosen?.run();
    }
  });

  paletteList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-palette-idx]");
    if (!btn) return;
    const chosen = filteredPalette[Number(btn.dataset.paletteIdx)];
    paletteDialog.close();
    chosen?.run();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteDialog.open) paletteDialog.close();
      else openPalette();
    }
  });

  paletteDialog.addEventListener("close", () => {
    paletteDialog.returnValue = "";
  });

  // ---------- Reveal Fallback (for browsers without scroll-driven animations) ----------
  let revealObserver = null;
  function attachRevealFallback() {
    const supportsScrollDriven = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (supportsScrollDriven || !prefersMotion) return;

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("reveal-fallback-visible");
              entry.target.classList.remove("reveal-fallback-hidden");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
    }

    document.querySelectorAll(".reveal-item").forEach((el) => {
      if (!el.classList.contains("reveal-fallback-visible")) {
        el.classList.add("reveal-fallback-hidden");
        revealObserver.observe(el);
      }
    });
  }

  attachRevealFallback();
})();

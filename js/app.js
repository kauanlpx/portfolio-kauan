/* ==========================================================================
   Main Application Controller
   ========================================================================== */
(function () {
  const DATA = window.PORTFOLIO_DATA;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("visible"), 2800);
  }

  /* ------------------------------------------------------------------------
     Theme Switcher (Persisted)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const root = document.documentElement;
    const btn = $("#theme-toggle");
    const icon = $("#theme-icon");
    const saved = localStorage.getItem("kl-theme");
    const initial = saved === "light" || saved === "dark" ? saved : "dark";

    const applyTheme = (theme) => {
      root.dataset.theme = theme;
      if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
      localStorage.setItem("kl-theme", theme);
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
    };

    applyTheme(initial);
    if (btn) {
      btn.addEventListener("click", () => {
        applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = $("#menu-toggle");
    const nav = $("#nav-links");
    if (!toggle || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Progress, Active Section Spy & Reveal Animations
     ------------------------------------------------------------------------ */
  function initScrollAndReveal() {
    const bar = $("#scroll-progress");
    const updateProgress = () => {
      if (!bar) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    const navLinks = $$("#nav-links a");
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const hash = `#${entry.target.id}`;
          navLinks.forEach((a) => {
            if (a.hash === hash) a.setAttribute("aria-current", "page");
            else a.removeAttribute("aria-current");
          });
        }
      },
      { rootMargin: "-38% 0px -55% 0px" }
    );
    $$("main section").forEach((sec) => spy.observe(sec));

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          revealObserver.unobserve(el);
          el.style.transitionDelay = `${Math.min(idx * 55, 240)}ms`;
          el.classList.remove("reveal-target");
          el.classList.add("reveal-visible");

          const counter = el.querySelector("[data-count]");
          if (counter && !counter.dataset.animated) {
            counter.dataset.animated = "1";
            const target = Number(counter.dataset.count) || 0;
            const suffix = counter.dataset.suffix || "";
            let step = 0;
            const id = setInterval(() => {
              step++;
              counter.textContent = Math.round((target * step) / 24) + suffix;
              if (step >= 24) clearInterval(id);
            }, 30);
          }
        });
      },
      { threshold: 0.08 }
    );

    window.observeReveals = (elements) => {
      if (prefersReducedMotion) return;
      elements.forEach((el) => {
        el.classList.add("reveal-target");
        revealObserver.observe(el);
      });
    };

    window.observeReveals(
      $$(".section-head, .card-3d, .pipeline-panel, .code-lab, .cv-scene")
    );
  }

  /* ------------------------------------------------------------------------
     Modal Lightbox Controller
     ------------------------------------------------------------------------ */
  const modal = $("#viewer-modal");
  const modalTitle = $("#modal-title");
  const modalBody = $("#modal-body");
  const modalFoot = $("#modal-foot");
  const modalVerify = $("#modal-verify");
  const modalExternal = $("#modal-external");
  const modalPrev = $("#modal-prev");
  const modalNext = $("#modal-next");
  let galleryContext = null;

  function openModal({ title, externalUrl, verifyUrl = "", caption = "", contentEl, gallery = null }) {
    if (!modal) return;
    modalTitle.textContent = title;
    modalExternal.href = externalUrl || "#";
    modalExternal.hidden = !externalUrl;
    if (modalVerify) {
      modalVerify.href = verifyUrl || "#";
      modalVerify.hidden = !verifyUrl;
    }
    if (modalFoot) {
      modalFoot.textContent = caption;
      modalFoot.hidden = !caption;
    }
    modalBody.replaceChildren(contentEl);
    galleryContext = gallery;

    const showNav = Boolean(gallery && gallery.items.length > 1);
    modalPrev.hidden = !showNav;
    modalNext.hidden = !showNav;

    if (!modal.open) modal.showModal();
  }

  function stepGallery(delta) {
    if (!galleryContext) return;
    const { items, index } = galleryContext;
    const nextIndex = (index + delta + items.length) % items.length;
    const item = items[nextIndex];
    const img = document.createElement("img");
    img.src = item.img;
    img.alt = item.title;
    const caption = [item.meta, item.summary].filter(Boolean).join(" — ");
    openModal({
      title: item.title,
      externalUrl: item.img,
      verifyUrl: item.verifyUrl || "",
      caption,
      contentEl: img,
      gallery: { items, index: nextIndex }
    });
  }

  if (modal) {
    $("#modal-close")?.addEventListener("click", () => modal.close());
    modalPrev?.addEventListener("click", () => stepGallery(-1));
    modalNext?.addEventListener("click", () => stepGallery(1));
    modal.addEventListener("close", () => {
      modalBody.replaceChildren();
      if (modalFoot) modalFoot.hidden = true;
      if (modalVerify) modalVerify.hidden = true;
      galleryContext = null;
    });
    modal.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") stepGallery(-1);
      if (e.key === "ArrowRight") stepGallery(1);
    });
  }

  /* ------------------------------------------------------------------------
     GitHub Repositories Loader + Language Filter
     ------------------------------------------------------------------------ */
  async function initRepositories() {
    const grid = $("#repos-grid");
    const status = $("#repo-status");
    const filters = $("#repo-filters");
    const countEl = $("#repo-count");
    if (!grid || !status || !filters) return;

    try {
      const res = await fetch(
        `https://api.github.com/users/${DATA.githubUser}/repos?sort=updated&per_page=100`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      const repos = raw.filter((r) => !r.fork);

      if (countEl) countEl.textContent = String(repos.length);
      status.textContent = repos.length
        ? `${repos.length} repositórios públicos carregados`
        : "Ainda não há repositórios públicos.";

      const CUSTOM_PREVIEWS_KEY = "kl-project-previews";
      const loadCustomPreviews = () => {
        try {
          return JSON.parse(localStorage.getItem(CUSTOM_PREVIEWS_KEY) || "{}");
        } catch {
          return {};
        }
      };
      const saveCustomPreview = (repoName, dataUrl) => {
        const current = loadCustomPreviews();
        current[repoName] = dataUrl;
        try {
          localStorage.setItem(CUSTOM_PREVIEWS_KEY, JSON.stringify(current));
        } catch {
          showToast("Imagem carregada na sessão (arquivo grande para cache local).");
        }
      };

      const getPreviewSrc = (repo) => {
        const custom = loadCustomPreviews();
        return (
          custom[repo.name] ||
          (DATA.projectPreviews && DATA.projectPreviews[repo.name]) ||
          `https://opengraph.githubassets.com/1/${DATA.githubUser}/${repo.name}`
        );
      };

      const langs = ["Todos", ...new Set(repos.map((r) => r.language).filter(Boolean))];
      let activeLang = "Todos";

      const renderCards = () => {
        const list = activeLang === "Todos" ? repos : repos.filter((r) => r.language === activeLang);
        grid.replaceChildren();

        for (const repo of list) {
          const liveUrl =
            DATA.liveLinks[repo.name] ||
            repo.homepage ||
            (repo.has_pages ? `https://${DATA.githubUser}.github.io/${repo.name}/` : "");

          const card = document.createElement("article");
          card.className = "card-3d repo-card";

          const previewSrc = getPreviewSrc(repo);
          const thumbWrap = document.createElement("div");
          thumbWrap.className = "repo-thumb";

          const thumbImg = document.createElement("img");
          thumbImg.src = previewSrc;
          thumbImg.alt = `Prévia visual do projeto ${repo.name}`;
          thumbImg.loading = "lazy";
          thumbImg.addEventListener("click", () => {
            const fullImg = document.createElement("img");
            fullImg.src = thumbImg.src;
            fullImg.alt = repo.name;
            openModal({
              title: repo.name,
              externalUrl: liveUrl || repo.html_url,
              caption: repo.description || "Prévia visual do projeto",
              contentEl: fullImg
            });
          });

          const zoomBadge = document.createElement("span");
          zoomBadge.className = "repo-thumb-overlay";
          zoomBadge.textContent = "Ampliar foto";

          const fileInput = document.createElement("input");
          fileInput.type = "file";
          fileInput.accept = "image/*";
          fileInput.hidden = true;
          fileInput.addEventListener("change", () => {
            const file = fileInput.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") {
                thumbImg.src = reader.result;
                saveCustomPreview(repo.name, reader.result);
                showToast(`Foto de ${repo.name} atualizada neste navegador!`);
              }
            };
            reader.readAsDataURL(file);
          });

          const uploadBtn = document.createElement("button");
          uploadBtn.type = "button";
          uploadBtn.className = "repo-upload-btn";
          uploadBtn.textContent = "Trocar foto";
          uploadBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            fileInput.click();
          });

          thumbWrap.append(thumbImg, zoomBadge, uploadBtn, fileInput);

          const head = document.createElement("div");
          head.className = "repo-head";
          const title = document.createElement("h3");
          title.textContent = repo.name;
          head.appendChild(title);

          if (repo.language) {
            const langBadge = document.createElement("span");
            langBadge.className = "repo-badge";
            langBadge.textContent = repo.language;
            head.appendChild(langBadge);
          }

          const desc = document.createElement("p");
          desc.className = "repo-desc";
          desc.textContent = repo.description || "Projeto desenvolvido no GitHub.";

          const foot = document.createElement("div");
          foot.className = "repo-foot";

          const actions = document.createElement("div");
          actions.className = "repo-actions";

          const actionBtn = document.createElement("button");
          actionBtn.type = "button";
          actionBtn.className = "btn sm";
          actionBtn.textContent = liveUrl ? "Abrir demo" : "Ver README";
          actionBtn.addEventListener("click", async () => {
            if (liveUrl) {
              const frame = document.createElement("iframe");
              frame.src = liveUrl;
              frame.title = repo.name;
              openModal({ title: repo.name, externalUrl: liveUrl, contentEl: frame });
              return;
            }
            const pre = document.createElement("pre");
            pre.textContent = "Carregando README…";
            openModal({ title: repo.name, externalUrl: repo.html_url, contentEl: pre });
            try {
              const readmeRes = await fetch(
                `https://api.github.com/repos/${repo.full_name}/readme`,
                { headers: { Accept: "application/vnd.github.raw+json" } }
              );
              pre.textContent = readmeRes.ok
                ? await readmeRes.text()
                : "Este repositório ainda não possui README. Acesse o código no GitHub.";
            } catch {
              pre.textContent = "Não foi possível carregar o README agora.";
            }
          });

          const codeLink = document.createElement("a");
          codeLink.href = repo.html_url;
          codeLink.target = "_blank";
          codeLink.rel = "noopener";
          codeLink.textContent = "Código ↗";

          actions.append(actionBtn, codeLink);

          const meta = document.createElement("span");
          meta.className = "repo-stats";
          meta.textContent = `★ ${repo.stargazers_count || 0}`;

          foot.append(actions, meta);
          card.append(thumbWrap, head, desc, foot);
          grid.appendChild(card);
        }
        if (window.observeReveals) window.observeReveals($$(".repo-card", grid));
      };

      filters.replaceChildren();
      for (const lang of langs) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "filter-pill";
        pill.textContent = lang;
        pill.setAttribute("aria-pressed", String(lang === activeLang));
        pill.addEventListener("click", () => {
          activeLang = lang;
          $$(".filter-pill", filters).forEach((b) =>
            b.setAttribute("aria-pressed", String(b === pill))
          );
          renderCards();
        });
        filters.appendChild(pill);
      }

      renderCards();
    } catch {
      if (countEl) countEl.textContent = "GitHub";
      status.innerHTML =
        'Não foi possível carregar via API agora. <a href="https://github.com/kauanlpx?tab=repositories" target="_blank" rel="noopener">Abrir GitHub ↗</a>';
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Code Lab (Synchronized with 3D Pipeline)
     ------------------------------------------------------------------------ */
  function initCodeLab() {
    const srcEl = $("#code-src");
    const outEl = $("#code-out");
    const runBtn = $("#run-code");
    const tabBtns = $$("[data-snippet]");
    if (!srcEl || !outEl || !tabBtns.length) return;

    let currentKey = "py";
    let typeTimer = null;

    const typeCode = () => {
      clearInterval(typeTimer);
      outEl.textContent = "";
      const text = DATA.snippets[currentKey].code;
      let idx = prefersReducedMotion ? text.length : 0;
      srcEl.textContent = text.slice(0, idx);
      if (idx >= text.length) return;

      typeTimer = setInterval(() => {
        idx += 4;
        srcEl.textContent = text.slice(0, idx);
        if (idx >= text.length) clearInterval(typeTimer);
      }, 20);
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentKey = btn.dataset.snippet;
        tabBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        typeCode();
      });
    });

    if (runBtn) {
      runBtn.addEventListener("click", () => {
        clearInterval(typeTimer);
        srcEl.textContent = DATA.snippets[currentKey].code;
        outEl.textContent = DATA.snippets[currentKey].output;
        if (window.triggerPipelinePulse) {
          window.triggerPipelinePulse(currentKey.toUpperCase());
        }
      });
    }

    typeCode();
  }

  /* ------------------------------------------------------------------------
     Certificates Gallery + Filter + Lightbox
     ------------------------------------------------------------------------ */
  function initCertificates() {
    const section = $("#certificados");
    const grid = $("#cert-grid");
    const filters = $("#cert-filters");
    const toggleBtn = $("#toggle-certs");
    if (!section || !grid || !filters) return;

    const countEl = $("#cert-count");
    const hoursLabelEl = $("#cert-hours-label");
    const totalHours = Math.floor(
      DATA.certificates.reduce((sum, c) => sum + (Number(c.hours) || 0), 0)
    );
    if (countEl) {
      countEl.dataset.count = String(DATA.certificates.length);
      countEl.textContent = String(DATA.certificates.length);
    }
    if (hoursLabelEl && totalHours > 0) {
      hoursLabelEl.textContent = `certificados · ${totalHours}h+ comprovadas`;
    }
    if (toggleBtn) {
      toggleBtn.textContent = `Ver todos os certificados (${DATA.certificates.length})`;
    }

    let activeCat = "all";

    const getVisibleCerts = () =>
      DATA.certificates.filter((c) => activeCat === "all" || c.category === activeCat);

    DATA.certificates.forEach((cert) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card-3d cert-card";
      btn.dataset.category = cert.category;

      const thumb = document.createElement("div");
      thumb.className = "cert-thumb";
      const img = document.createElement("img");
      img.src = cert.img;
      img.alt = cert.title;
      img.loading = "lazy";
      thumb.appendChild(img);

      const metaRow = document.createElement("div");
      metaRow.className = "cert-meta-row";
      const issuer = document.createElement("span");
      issuer.className = "cert-issuer";
      issuer.textContent = cert.issuer || "Certificação";
      metaRow.appendChild(issuer);

      if (cert.verifyUrl) {
        const verified = document.createElement("span");
        verified.className = "cert-badge cert-badge-verified";
        verified.textContent = "Verificável";
        metaRow.appendChild(verified);
      } else if (cert.isNew) {
        const badge = document.createElement("span");
        badge.className = "cert-badge cert-badge-new";
        badge.textContent = "Novo";
        metaRow.appendChild(badge);
      }

      const title = document.createElement("strong");
      title.textContent = cert.title;
      const meta = document.createElement("span");
      meta.textContent = cert.meta;

      btn.append(thumb, metaRow, title, meta);
      btn.addEventListener("click", () => {
        const visible = getVisibleCerts();
        const index = visible.findIndex((item) => item.img === cert.img);
        const fullImg = document.createElement("img");
        fullImg.src = cert.img;
        fullImg.alt = cert.title;
        const caption = [cert.meta, cert.summary].filter(Boolean).join(" — ");
        openModal({
          title: cert.title,
          externalUrl: cert.img,
          verifyUrl: cert.verifyUrl || "",
          caption,
          contentEl: fullImg,
          gallery: { items: visible, index: Math.max(0, index) }
        });
      });

      grid.appendChild(btn);
    });

    if (window.observeReveals) window.observeReveals($$(".cert-card", grid));

    filters.replaceChildren();
    DATA.certFilters.forEach((f) => {
      const count =
        f.id === "all"
          ? DATA.certificates.length
          : DATA.certificates.filter((c) => c.category === f.id).length;
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "filter-pill";
      pill.textContent = `${f.label} (${count})`;
      pill.setAttribute("aria-pressed", String(f.id === activeCat));

      pill.addEventListener("click", () => {
        activeCat = f.id;
        $$(".filter-pill", filters).forEach((b) =>
          b.setAttribute("aria-pressed", String(b === pill))
        );
        $$(".cert-card", grid).forEach((card) => {
          card.hidden = activeCat !== "all" && card.dataset.category !== activeCat;
        });

        const isAll = activeCat === "all";
        section.classList.toggle("show-all", !isAll);
        if (toggleBtn) {
          toggleBtn.hidden = !isAll;
          toggleBtn.textContent = `Ver todos os certificados (${DATA.certificates.length})`;
        }
      });

      filters.appendChild(pill);
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const expanded = section.classList.toggle("show-all");
        toggleBtn.textContent = expanded
          ? "Ver menos"
          : `Ver todos os certificados (${DATA.certificates.length})`;
      });
    }
  }

  /* ------------------------------------------------------------------------
     CV Modal Zoom & Download Notification
     ------------------------------------------------------------------------ */
  function initCVActions() {
    $("#cv-zoom")?.addEventListener("click", () => {
      const img = document.createElement("img");
      img.src = "cv.png";
      img.alt = "Currículo de Kauan Lopes dos Santos";
      openModal({
        title: "Currículo — Kauan Lopes dos Santos",
        externalUrl: "curriculo-kauan-lopes.pdf",
        caption: "Versão completa disponível para download em PDF.",
        contentEl: img
      });
    });

    $$("a[download]").forEach((link) => {
      link.addEventListener("click", () => {
        showToast("Download do currículo iniciado!");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form & Quick Actions
     ------------------------------------------------------------------------ */
  function initContact() {
    const nameInput = $("#contact-name");
    const msgInput = $("#contact-message");

    const composeMessage = () => {
      const name = nameInput?.value.trim();
      const body = msgInput?.value.trim();
      const intro = name ? `Olá, Kauan! Sou ${name}.` : "Olá, Kauan!";
      return body ? `${intro} ${body}` : `${intro} Gostaria de conversar sobre uma oportunidade.`;
    };

    $("#send-whatsapp")?.addEventListener("click", () => {
      const url = `https://wa.me/${DATA.contact.whatsappNumber}?text=${encodeURIComponent(composeMessage())}`;
      window.open(url, "_blank", "noopener");
    });

    $("#send-email")?.addEventListener("click", () => {
      const subject = encodeURIComponent("Contato pelo portfólio");
      const body = encodeURIComponent(composeMessage());
      window.location.href = `mailto:${DATA.contact.email}?subject=${subject}&body=${body}`;
    });

    $("#copy-email")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DATA.contact.email);
        showToast("E-mail copiado: " + DATA.contact.email);
      } catch {
        showToast("E-mail: " + DATA.contact.email);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
    initScrollAndReveal();
    initRepositories();
    initCodeLab();
    initCertificates();
    initCVActions();
    initContact();
  });
})();

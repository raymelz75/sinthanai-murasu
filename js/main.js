// Magazine reader. Without JavaScript the same links open the PDF.
(function () {
  const PAGES = 20;
  const $ = (id) => document.getElementById(id);
  const reader = $("reader"), img = $("r-img"), stage = $("r-stage");
  if (!reader.showModal) return;
  let issue = "05", page = 1;

  const src = (n) => `images/issue-${issue}/${String(n).padStart(2, "0")}.webp`;

  function show(n) {
    page = Math.min(PAGES, Math.max(1, n));
    img.src = src(page);
    img.alt = `இதழ் ${issue}, பக்கம் ${page}`;
    $("r-count").textContent = `பக்கம் ${page} / ${PAGES}`;
    $("r-prev").disabled = page === 1;
    $("r-next").disabled = page === PAGES;
    if (page < PAGES) new Image().src = src(page + 1);
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-issue]");
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    issue = link.dataset.issue;
    $("r-title").textContent = `இதழ் ${issue}`;
    $("r-pdf").href = `pdf/sinthanai-murasu-2026-${issue}.pdf`;
    show(Number(link.dataset.page) || 1);
    reader.showModal();
    document.documentElement.style.overflow = "hidden";
  });

  $("r-prev").onclick = () => show(page - 1);
  $("r-next").onclick = () => show(page + 1);
  $("r-close").onclick = () => reader.close();
  reader.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
  reader.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(page + 1);
    if (e.key === "ArrowLeft") show(page - 1);
  });

  let startX = null;
  stage.addEventListener("touchstart", (e) => {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) show(page + (moved < 0 ? 1 : -1));
    startX = null;
  });
})();

// Topic tabs
(function () {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.onclick = () => select(t);
    t.onkeydown = (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    };
  });
  select(tabs[0]);
})();

// Mobile menu
(function () {
  const btn = document.querySelector(".menu-btn"), menu = document.getElementById("menu");
  const set = (open) => { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); };
  btn.onclick = () => set(!menu.classList.contains("open"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
})();

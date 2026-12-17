// Собирает страницу из projects.js. Обычно здесь ничего менять не нужно.
(function () {
  const P = window.PROJECTS || [];
  const S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const tints = ["#e9e4d8", "#dfe6e0", "#e6dde6", "#dde3ea", "#efe2d6", "#e3e3e3"];

  // Картинка с заглушкой на время загрузки (и если файла нет)
  function picture(img, title, i, crop) {
    const box = document.createElement("div");
    box.className = "img";
    box.style.background = tints[i % tints.length];
    if (!crop && img && img.w && img.h) box.style.aspectRatio = img.w + " / " + img.h;
    const ph = document.createElement("span");
    ph.className = "placeholder";
    ph.textContent = title;
    box.appendChild(ph);
    if (img && img.src) {
      const el = new Image();
      el.alt = title;
      el.loading = "lazy";
      el.decoding = "async";
      el.onload = () => { ph.remove(); box.classList.add("loaded"); };
      el.onerror = () => el.remove();
      el.src = img.src;
      box.appendChild(el);
    }
    return box;
  }

  // Тексты
  $("banner").textContent = S.banner || "";
  $("intro").textContent = S.intro || "";
  $("wordmark").textContent = S.name || "";
  $("statement").textContent = S.intro || "";
  $("copy").textContent = "© " + new Date().getFullYear() + " " + (S.name || "") + " · " + (S.updated || "");
  ["contactLink", "moreLink", "footContact"].forEach((id) => ($(id).href = S.contact || "#"));

  // Разделы, у первого — число работ
  (S.sections || []).forEach((s, i) => {
    const a = document.createElement("a");
    a.href = s.href;
    if (i === 0) {
      const c = document.createElement("span");
      c.className = "count";
      c.textContent = "[" + P.length + "]";
      a.appendChild(c);
    }
    a.appendChild(document.createTextNode(s.label));
    $("sections").appendChild(a);
  });

  // Сетка: картинки проектов идут вперемешку (по одной от каждого по кругу),
  // ширина карточек чередуется — получается «рваная» сетка
  const sizes = ["l", "s", "m", "s", "m", "l", "s", "s", "m"];
  const queue = [];
  const maxLen = Math.max(0, ...P.map((p) => (p.images || []).length));
  for (let k = 0; k < maxLen; k++) P.forEach((p, pi) => p.images && p.images[k] && queue.push({ pi, k }));

  const grid = $("work");
  queue.forEach(({ pi, k }, n) => {
    const p = P[pi];
    const card = document.createElement("article");
    card.className = "card " + sizes[n % sizes.length];
    card.tabIndex = 0;
    card.appendChild(picture(p.images[k], p.title, n));
    const cap = document.createElement("div");
    cap.className = "cap";
    const h = document.createElement("h3");
    h.textContent = (p.tag ? "[" + p.tag + "] " : "") + p.title;
    const m = document.createElement("p");
    m.textContent = (p.meta || "") + (p.images.length > 1 ? " · " + (k + 1) + "/" + p.images.length : "");
    cap.append(h, m);
    card.appendChild(cap);
    card.addEventListener("click", () => open(pi, k));
    card.addEventListener("keydown", (e) => { if (e.key === "Enter") open(pi, k); });
    grid.appendChild(card);
  });

  // Блок «More»: метки с количеством + лента обложек
  const tags = {};
  P.forEach((p) => p.tag && (tags[p.tag] = (tags[p.tag] || 0) + 1));
  Object.entries(tags).slice(0, 6).forEach(([t, n]) => {
    const li = document.createElement("li");
    const c = document.createElement("span");
    c.className = "count";
    c.textContent = "[" + n + "]";
    li.append(c, document.createTextNode(t));
    $("featuredList").appendChild(li);
  });
  P.slice(0, 6).forEach((p, i) => {
    const box = picture(p.images[0], p.title, i, true);
    box.addEventListener("click", () => open(i, 0));
    $("strip").appendChild(box);
  });

  // Окно проекта: все картинки + описание
  const viewer = $("viewer");
  function open(pi, k) {
    const p = P[pi];
    const holder = $("viewerImg");
    holder.innerHTML = "";
    p.images.forEach((img, j) => {
      const b = picture(img, p.title, j);
      b.id = "v" + j;
      holder.appendChild(b);
    });
    $("viewerTitle").textContent = p.title;
    $("viewerMeta").textContent = [p.tag, p.meta].filter(Boolean).join(" · ");
    $("viewerText").textContent = p.text || "";
    if (viewer.showModal) viewer.showModal();
    const target = holder.querySelector("#v" + k);
    holder.scrollTop = target ? target.offsetTop : 0;
  }
  $("closeViewer").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });

  // Подгоняем вертикальное имя под высоту окна
  function fitWordmark() {
    const el = $("wordmark");
    if (window.innerWidth <= 760) { el.style.fontSize = ""; return; }
    const box = el.parentElement;
    el.style.fontSize = "200px";
    const ratio = (box.clientHeight - 20) / el.getBoundingClientRect().height;
    el.style.fontSize = Math.min(200 * ratio, box.clientWidth * 1.3) + "px";
  }
  window.addEventListener("resize", fitWordmark);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWordmark);
  fitWordmark();
})();

{
  const W = WEDDING;
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const link = (text, href, blank) => {
    const a = el("a", text, "btn");
    a.href = href;
    if (blank) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };

  let timer;
  const toast = (text) => {
    $("toast").textContent = text; $("toast").className = "on";
    clearTimeout(timer); timer = setTimeout(() => { $("toast").className = ""; }, 2400);
  };
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch { toast("복사하지 못했어요. 길게 눌러 복사해 주세요"); }
  };

  // 이름, 일시, 장소. 어느 나라에서 열어도 한국 시간으로 보인다
  const kst = new Date(new Date(W.date).getTime() + 9 * 3600e3);
  const y = kst.getUTCFullYear(), m = kst.getUTCMonth(), d = kst.getUTCDate(), h = kst.getUTCHours(), min = kst.getUTCMinutes();
  const DAYS = "일월화수목금토", v = W.venue;
  const TEXT = {
    groom: W.groom.name, bride: W.bride.name,
    when: `${y}년 ${m + 1}월 ${d}일 ${DAYS[kst.getUTCDay()]}요일 ${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시${min ? ` ${min}분` : ""}`,
    venue: v.name, venueFloor: `${v.name} ${v.floor}`.trim(),
  };
  for (const e of document.querySelectorAll("[data-t]")) e.textContent = TEXT[e.dataset.t];
  $("from").textContent = `${W.groom.name}, ${W.bride.name} 드림`;

  // 인사말과 혼주
  $("greetingTitle").textContent = W.greetingTitle;
  for (const lines of W.greeting) {
    const p = el("p");
    lines.forEach((line, i) => { if (i) p.append(el("br")); p.append(line); });
    $("greeting").append(p);
  }
  for (const p of [W.groom, W.bride]) $("family").append(el("b", `${p.father} · ${p.mother}`), el("span", "의"), el("span", p.order), el("b", p.name.slice(1)));

  // 계좌
  const folds = (box, groups, row) => {
    for (const [title, list] of groups) {
      const fold = el("details");
      fold.append(el("summary", title));
      for (const x of list) {
        const item = el("div", null, "item"), text = el("div");
        text.append(el("span", x.who));
        item.append(text);
        row(x, text, item);
        fold.append(item);
      }
      box.append(fold);
    }
  };
  folds($("accounts"), [["신랑 측 계좌번호", W.accounts.groom], ["신부 측 계좌번호", W.accounts.bride]], (x, text, item) => {
    text.firstChild.textContent = `${x.who} ${x.name}`;
    text.append(x.number ? `${x.bank} ${x.number}` : "계좌번호 자리");
    const b = el("button", "복사");
    b.type = "button"; b.disabled = !x.number;
    b.setAttribute("aria-label", `${x.name} 계좌번호 복사`);
    b.onclick = () => copy(`${x.bank} ${x.number}`, "계좌번호를 복사했어요");
    item.append(b);
  });

  // 우리의 순간: 이야기가 선을 따라 내려와 대표 웨딩 사진에 닿는다
  W.story.forEach((x, i) => {
    const scene = el("div", null, "scene"), text = el("p");
    let pic = el("div", "사진 자리");
    if (x.photo) { pic = el("img"); pic.src = x.photo; pic.alt = x.when; pic.loading = "lazy"; }
    text.append(el("b", x.when || "언제"), x.text || "한 줄 이야기 자리");
    scene.append(pic, text);
    $("story").append(scene);
  });
  $("story").hidden = !W.story.length;

  // 사진
  W.photos.forEach((src, i) => {
    const b = el("button"), small = el("img"), large = el("img");
    b.type = "button";
    small.src = large.src = src; small.loading = large.loading = "lazy";
    small.alt = large.alt = `${W.groom.name}, ${W.bride.name} 사진 ${i + 1}`;
    b.append(small);
    b.onclick = () => { $("viewer").showModal(); large.scrollIntoView({ inline: "center", block: "nearest" }); };
    $("grid").append(b); $("reel").append(large);
  });
  if (!W.photos.length) for (let i = 0; i < 7; i++) $("grid").append(el("div", i ? "사진 자리" : "대표 웨딩 사진 자리"));
  if (W.story.length) {
    const end = el("p", null, "ending");
    end.append(el("b", W.storyEnd.when), W.storyEnd.text);
    $("grid").append(end);
  }
  $("closeViewer").onclick = () => $("viewer").close();

  // 달력
  const head = $("cal").createTHead().insertRow();
  for (const c of DAYS) head.append(el("th", c));
  const body = $("cal").createTBody();
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay(), count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  for (let i = 0; i < Math.ceil((first + count) / 7) * 7; i++) {
    const row = i % 7 ? body.lastChild : body.insertRow(), n = i - first + 1, cell = row.insertCell();
    if (n === d) cell.append(el("b", n));
    else if (n > 0 && n <= count) cell.textContent = n;
  }
  const today = Math.floor((Date.now() + 9 * 3600e3) / 864e5), left = Date.UTC(y, m, d) / 864e5 - today;
  $("dday").textContent = left > 0 ? `결혼식까지 ${left}일 남았습니다` : left === 0 ? "오늘 결혼합니다" : "함께해 주셔서 감사합니다";
  const stamp = (t) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, "");
  const start = new Date(W.date).getTime();
  $("gcal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: `${W.groom.name} ${W.bride.name} 결혼식`, dates: `${stamp(start)}/${stamp(start + 90 * 6e4)}`, location: `${v.name}, ${v.address}`,
  });

  // 오시는 길
  $("address").textContent = v.address;
  $("copyAddress").onclick = () => copy(v.address, "주소를 복사했어요");
  $("tel").href = `tel:${v.tel}`;
  const q = encodeURIComponent(v.search);
  $("maps").append(link("네이버 지도", v.naver || `https://map.naver.com/p/search/${q}`, true), link("카카오맵", `https://map.kakao.com/link/search/${q}`, true), link("티맵", `tmap://search?name=${q}`));
  const rows = (box, list) => { for (const [a, b] of list) { const r = el("div"); r.append(el("dt", a), el("dd", b)); box.append(r); } };
  for (const [big, small] of v.trip) { const p = el("p"); p.append(el("b", big), el("span", small)); $("trip").append(p); }
  for (const [name, text] of v.ways) { const fold = el("details"); fold.append(el("summary", name)); for (const part of text.split("\n\n")) { const [head, ...rest] = part.split("\n"), p = el("p", null, "note"); const tip = rest.at(-1)?.startsWith("* ") && rest.pop().slice(2); p.append(el("b", head), "\n" + rest.join("\n")); if (tip) p.append(el("small", tip)); fold.append(p); } $("ways").append(fold); }
  rows($("notices"), W.notices);
  for (const b of W.buses) {
    const box = el("dl", null, "bus");
    $("buses").append(el("p", b.from ? `${b.from} 출발` : "출발 지역 미정", "from line"));
    rows(box, [["출발 시간", b.time], ["타는 곳", b.place], ["돌아오는 시간", b.back], ["문의", b.contact]].map(([a, c]) => [a, c || "미정"]));
    $("buses").append(box);
  }
  $("busBox").hidden = !W.buses.length;
  W.closing.forEach((line, i) => { if (i) $("closing").append(el("br")); $("closing").append(line); });
  $("noticeBox").hidden = !W.notices.length;

  // 고정한 줄이 종이 폭을 넘으면 들어갈 만큼만 글자를 줄인다 (휴대폰 글자 크기를 키운 경우 등)
  const fit = () => {
    for (const e of document.querySelectorAll(".line,.family,.when,.trip p,.btn,main button,#cal")) {
      e.style.fontSize = "";
      const range = document.createRange();
      range.selectNodeContents(e);
      // 휴대폰 설정에 따라 한 번에 안 줄어들 수 있어 몇 번 다시 잰다
      for (let i = 0; i < 4; i++) {
        const css = getComputedStyle(e), box = e.getBoundingClientRect().width;
        const room = box * (1 - (parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) / (e.offsetWidth || 1)), need = range.getBoundingClientRect().width;
        if (room < 20 || need <= room + 0.5) break;
        e.style.fontSize = `${(parseFloat(e.style.fontSize || css.fontSize) * room / need * 0.985).toFixed(2)}px`;
      }
    }
  };
  document.fonts.ready.then(fit);
  // 글꼴이 오면 글씨를 보여준다. 못 받거나 너무 늦으면 비슷한 글꼴로 대신한다
  const reveal = () => { fit(); document.documentElement.classList.remove("loading"); };
  const spare = () => {
    if (spare.done) return;
    spare.done = true;
    const css = el("link");
    css.rel = "stylesheet"; css.href = "https://fonts.googleapis.com/css2?family=Gowun+Batang&display=swap";
    document.head.append(css);
  };
  const late = setTimeout(spare, 4000);
  const font = document.fonts.load('13px "KoPubWorld Batang"', "가").then((got) => { if (!got.length) throw 0; clearTimeout(late); }).catch(() => { clearTimeout(late); spare(); }).then(reveal);
  document.fonts.addEventListener("loadingdone", fit);
  addEventListener("resize", fit);

  // 공유, 글자 크기
  $("copyLink").onclick = () => copy(location.href, "청첩장 주소를 복사했어요");
  $("share").onclick = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: location.href }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    $("copyLink").onclick();
  };

  const STEPS = [["보통", 1], ["크게", 1.15], ["더 크게", 1.3], ["아주 크게", 1.45]];
  const resize = (step) => {
    // 읽던 자리가 밀리지 않도록 화면 가운데에 있던 섹션을 기억했다가 되돌린다
    const mid = innerHeight / 2;
    const here = [...document.querySelectorAll("section")].find((e) => { const r = e.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    const before = here && here.getBoundingClientRect(), at = before && (mid - before.top) / before.height;
    document.body.style.setProperty("--z", STEPS[step][1]);
    document.body.classList.toggle("bigger", step > 0);
    [...$("sizeSteps").children].forEach((b, i) => b.setAttribute("aria-pressed", i === step));
    fit();
    if (here) { const r = here.getBoundingClientRect(); scrollBy({ top: r.top + r.height * at - mid, behavior: "instant" }); }
    try { localStorage.setItem("wedding-size", step); } catch {}
  };
  STEPS.forEach(([name], i) => {
    const b = el("button", "가");
    b.type = "button"; b.style.fontSize = `${13 + i * 3}px`;
    b.setAttribute("aria-label", name);
    b.onclick = () => resize(i);
    $("sizeSteps").append(b);
  });
  $("sizeOpen").onclick = () => {
    const open = $("sizeSteps").hidden;
    $("sizeSteps").hidden = !open;
    $("sizeOpen").setAttribute("aria-expanded", open);
  };
  // 다시 읽기 시작하면 단계 버튼은 접어 둔다
  for (const type of ["touchmove", "wheel"]) addEventListener(type, () => { if (!$("sizeSteps").hidden) $("sizeOpen").onclick(); }, { passive: true });
  let saved = 0;
  try { saved = +localStorage.getItem("wedding-size") || 0; } catch {}
  resize(STEPS[saved] ? saved : 0);

  // 리본: 매듭이 풀려 오른쪽으로 빠져나가는 그림 60장을 이어 보여준다. k는 0(묶임)에서 1(빠짐)
  const strip = new Image(), pen = $("untie").getContext("2d"), LAST = 59, COLS = 8;
  let k = 0, shown = -1;
  const ribbon = (value) => {
    k = value;
    const ready = strip.complete && strip.naturalWidth, i = Math.round(k * LAST);
    $("tied").style.opacity = ready ? +(i === 0) : 1 - k;
    if (!ready || i === shown) return;
    shown = i;
    pen.clearRect(0, 0, 560, 358);
    if (i && i < LAST) pen.drawImage(strip, (i % COLS) * 560, Math.floor(i / COLS) * 358, 560, 358, 0, 0, 560, 358);
  };
  strip.onload = () => { shown = -1; ribbon(k); };
  // 풀리는 그림은 글꼴 다음에 받는다. 먼저 손을 대면 바로 받는다
  const loadStrip = () => { if (!strip.src) strip.src = "images/ribbon-untie.webp"; };

  // 스크롤한 만큼 리본이 풀리고, 표지가 넘어가고, 종이가 아래로 펼쳐진다
  const root = document.documentElement, sheet = $("sheet");
  const opens = W.opensAt ? new Date(W.opensAt).getTime() : 0;
  if (Date.now() < opens) {
    const o = new Date(opens + 9 * 3600e3), day = `${o.getUTCMonth() + 1}월 ${o.getUTCDate()}일`;
    document.body.classList.add("locked");
    for (const id of ["sheet", "spacer", "hint", "foot", "size"]) $(id).hidden = true;
    $("wait").hidden = false;
    $("waitDate").textContent = `${o.getUTCFullYear()}년 ${day}, 리본이 풀립니다`;
    $("waitCal").append(link("구글 캘린더", $("gcal").href, true), link("아이폰 캘린더", "wedding.ics"));
    const tick = () => {
      const left = opens - Date.now();
      if (left <= 0) return location.reload();
      const mins = Math.ceil(left / 6e4), days = Math.floor(mins / 1440), hours = Math.floor(mins / 60) % 24;
      $("waitLeft").textContent = days ? `${days}일 ${hours}시간 남았습니다` : hours ? `${hours}시간 ${mins % 60}분 남았습니다` : `${mins}분 남았습니다`;
      setTimeout(tick, Math.min(left, 15e3));
    };
    tick();
    // 띠는 그대로 있고 매듭만 살짝 움찔한다. 풀리지는 않는다
    const bow = el("img", null, "bow");
    bow.src = "images/ribbon-bow.webp"; bow.alt = "";
    bow.onload = () => { $("tied").src = "images/ribbon-band.webp"; $("ribbon").append(bow); };
    bow.addEventListener("animationend", () => bow.classList.remove("tug"));
    $("cover").onclick = () => bow.classList.add("tug");
  } else if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.body.classList.add("opened");
  else {
    const part = (p, from, to) => { const x = Math.max(0, Math.min(1, (p - from) / (to - from))); return x * x * (3 - 2 * x); };
    const range = () => $("spacer").offsetHeight;
    let queued = false;
    const update = () => {
      queued = false;
      root.style.setProperty("--fold", `${document.querySelector(".invite").getBoundingClientRect().height}px`);
      const p = scrollY / range(), drop = part(p, 0.76, 1);
      ribbon(Math.max(0, Math.min(1, (p - 0.02) / 0.54)));
      root.style.setProperty("--turn", part(p, 0.5, 0.86).toFixed(4));
      $("hint").style.opacity = 1 - part(p, 0, 0.1);
      const open = $("cover").offsetHeight + drop * innerHeight;
      sheet.style.clipPath = p >= 1 ? "" : `inset(-40px -40px ${Math.max(0, sheet.offsetHeight - open)}px -40px)`;
      // 접혀 있는 동안에는 가려진 버튼이 눌리거나 초점을 받지 않게 한다
      sheet.inert = p < 0.76;
      document.body.classList.toggle("opened", p > 0.9);
    };
    const later = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    font.then(loadStrip);
    for (const type of ["touchstart", "pointerdown", "wheel", "keydown", "scroll"]) addEventListener(type, loadStrip, { once: true, passive: true });
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    new ResizeObserver(later).observe(sheet);
    update();
    // 리본을 누르면 천천히 저절로 열린다. 손을 대면 멈춘다
    let playing = 0;
    const stop = () => { cancelAnimationFrame(playing); playing = 0; };
    for (const type of ["wheel", "touchstart", "keydown"]) addEventListener(type, stop, { passive: true });
    $("cover").onclick = () => {
      const from = scrollY, to = range();
      if (playing || from >= to * 0.76) return;
      const time = 5600 * (1 - from / to);
      let begin;
      const step = (now) => {
        begin ??= now;
        const x = Math.min(1, (now - begin) / time);
        scrollTo({ top: from + (to - from) * (0.5 - Math.cos(Math.PI * x) / 2), behavior: "instant" });
        playing = x < 1 ? requestAnimationFrame(step) : 0;
      };
      playing = requestAnimationFrame(step);
    };
  }
}

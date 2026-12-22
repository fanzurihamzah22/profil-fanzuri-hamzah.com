// V7. Seluruh hasil terminal berasal dari topologi ilustratif di bawah.
Object.assign(kata, {
  misi: ["Misi jaringan", "Network missions", "Netzwerkmissionen"],
  game8: ["Misi", "Missions", "Missionen"],
  share8: ["Bagikan artikel", "Share article", "Artikel teilen"],
  native8: ["Aplikasi lain", "Other apps", "Weitere Apps"],
  fallback8: [
    "Pilih dan salin tautan secara manual.",
    "Select and copy the link manually.",
    "Link markieren und manuell kopieren.",
  ],
  blog: ["Blog", "Blog", "Blog"],
  article: ["Artikel", "Article", "Artikel"],
  terminal: ["Terminal jaringan", "Network terminal", "Netzwerkterminal"],
  diagram: ["Topologi", "Topology", "Topologie"],
  openCLI: ["Coba terminal", "Try the terminal", "Terminal testen"],
  packetStory: ["Ke mana paket data pergi?", "Where do packets go?", "Wohin reisen Datenpakete?"],
  packetIntro: [
    "Ikuti jalur paket dari laptop ke server lokal atau internet. Coba perintah di terminal dan bandingkan kedua rutenya.",
    "Follow a packet from a laptop to the local server or the internet. Try a command and compare the two routes.",
    "Verfolge ein Paket vom Laptop zum lokalen Server oder ins Internet. Probiere die Befehle aus und vergleiche beide Wege.",
  ],
  openBlog: ["Baca blog", "Read the blog", "Zum Blog"],
  path7: ["Jalur paket", "Packet path", "Paketweg"],
  pause7: ["Jeda animasi", "Pause animation", "Animation anhalten"],
  resume7: ["Putar animasi", "Play animation", "Animation starten"],
  erase7: ["Bersihkan", "Clear", "Leeren"],
  examples7: ["Coba perintah", "Try a command", "Befehl testen"],
  note7: [
    "Simulasi lokal dengan data contoh. Gunakan ↑ dan ↓ untuk riwayat perintah, atau ketik help untuk bantuan.",
    "Local simulation with sample data. Use ↑ and ↓ for command history or type help for instructions.",
    "Lokale Simulation mit Beispieldaten. Mit ↑ und ↓ kannst du frühere Befehle aufrufen. Gib help für Hilfe ein.",
  ],
  type7: ["Ketik perintah…", "Enter a command…", "Befehl eingeben…"],
  greeting7: [
    "Simulasi aktif. Ketik help untuk mulai.",
    "Simulation ready. Type help to begin.",
    "Simulation bereit. Gib help für Hilfe ein.",
  ],
  invalid7: [
    "Perintah atau tujuan tidak dikenal. Coba help.",
    "Unknown command or destination. Try help.",
    "Unbekannter Befehl oder Zielort. Versuche help.",
  ],
  help7: [
    "ipconfig   Alamat laptop\nping       Waktu pulang pergi\ntracert    Jalur IP\nnslookup   Alamat DNS\nclear      Hapus keluaran\n\nTujuan: server, web, gateway\nContoh: ping server",
    "ipconfig   Laptop address\nping       Round-trip time\ntracert    IP path\nnslookup   DNS lookup\nclear      Clear output\n\nTargets: server, web, gateway\nExample: ping server",
    "ipconfig   Laptop-Adresse\nping       Paketumlaufzeit\ntracert    IP-Route\nnslookup   DNS-Abfrage\nclear      Ausgabe löschen\n\nZiele: server, web, gateway\nBeispiel: ping server",
  ],
  blogTitle: ["Blog teknologi", "Tech blog", "Technikblog"],
  byline7: ["Catatan jaringan", "Network notes", "Netzwerknotizen"],
  find7: ["Cari artikel…", "Search articles…", "Artikel suchen…"],
  all7: ["Semua", "All", "Alle"],
  read7: ["Baca artikel", "Read article", "Artikel lesen"],
  minutes7: ["menit baca", "min read", "Min. Lesezeit"],
  back7: ["Kembali ke blog", "Back to blog", "Zurück zum Blog"],
  link7: ["Salin tautan", "Copy link", "Link kopieren"],
  noHit7: [
    "Artikel tidak ditemukan. Coba kata lain.",
    "No matches. Try another search.",
    "Keine Treffer. Versuche einen anderen Suchbegriff.",
  ],
  noPost7: [
    "Belum ada artikel terbit. Sambil menunggu, coba simulasi jaringan.",
    "No articles yet. Explore the network simulation in the meantime.",
    "Noch keine Artikel. Probiere die Netzwerksimulation aus.",
  ],
  unavailable7: ["Artikel belum tersedia.", "Article unavailable.", "Artikel nicht verfügbar."],
  source7: ["Buka referensi", "Open reference", "Quelle öffnen"],
});
// Markup ini hanya berisi angka dan bentuk internal. Teks dari pengguna selalu melalui textContent.
function topology7(assetsOnly = false) {
  const rack = (i) => `<g transform="translate(0 ${-i * 18})">
    <path fill="url(#metal7)" d="M-46 -11 0 -34 46 -11 0 12Z"/>
    <path fill="#124578" d="M-46 -11 0 12V27L-46 4Z"/><path fill="#0b2149" d="M46 -11 0 12V27L46 4Z"/>
    <path stroke="#5fedff" stroke-width="2.5" d="M-41 -3l5 2.5m4 2 5 2.5"/>
    <path stroke="#4684bf" stroke-width="3" d="M5 17l34 -17"/>
    </g>`;
  const drawings = [
    `<path d="M-46 -6 8 -33 50 -11 -5 17Z" fill="#7acbfb"/><path d="M-46 -6 -5 17 50 -11v5L-5 22 -46 0Z" fill="#1e60ac"/>
     <path fill="#225284" d="M-46 -6 -50 -54 5 -81 9 -33Z"/><path fill="url(#display7)" stroke="#a8efff" stroke-width="2.4" d="M-42 -9 -46 -51 2 -75 6 -33Z"/>
     <path d="M-34 -40l7 3 -6 8m11 -4 11 -5" fill="none" stroke="#4bffef" stroke-width="3"/>
     <path d="M-32 -6 7 -25 30 -13 -8 6Z" fill="#173961"/><path d="M-24 -6 6 -21m-22 10 9 5m2 -10 9 5" stroke="#71aeed"/>`,
    rack(0) +
      `<path d="m-20 -9 36 -1 -6 -4m-3 10 -21 0 6 4" stroke="#defaff" stroke-width="2.6" fill="none"/>`,
    rack(0) + rack(1) + rack(2),
    `<path d="M-40 3v-49L-13 -60 40 -33V16L13 30Z" fill="#ffb889"/>
    <path d="M-40 3v-49L13 -19V30Z" fill="#ec774f"/><path d="M13 30V-19L40 -33V16Z" fill="#a84242"/>
    <path d="M-40 -30 13 -3 40 -17M-40 -14 13 13 40 -1M-13 -33v16m0 16V16M-27 -23v16m27 -3V6M28 -26v15m0 17v16" stroke="#683047" stroke-width="3" fill="none"/>`,
    `<path d="M-44 -12v19a44 21 0 0 0 88 0v-19" fill="url(#body7)"/><ellipse cy="-12" rx="44" ry="21" fill="url(#metal7)" stroke="#87f4ff" stroke-width="1.5"/>
      <path d="M-22 -12h44m-7 -5 7 5 -7 5m-30 0 -7 -5 7 -5M0 -24V0m-6 -5 6 5 6 -5M-6 -19 0 -24 6 -19" stroke="#dcfaff" stroke-width="2.8" fill="none"/>
      <path stroke="#55fdea" stroke-width="3" d="M-26 12l7 2m5 1 7 1"/>`,
    `<g transform="translate(0 -27)"><circle r="39" fill="url(#ocean7)" stroke="#62faff" stroke-width="2"/><g stroke="#7ff8ff" stroke-width="1.6" fill="none"><ellipse rx="18" ry="39"/><ellipse rx="39" ry="13"/><path d="M-39 0h78M0 -39V39"/><ellipse transform="rotate(-26)" rx="57" ry="13" stroke="#88a9ff"/></g><circle cx="47" cy="-29" r="4" fill="white"/></g>`,
  ];
  const points = [
    [96, 273],
    [253, 190],
    [96, 107],
    [410, 273],
    [567, 190],
    [410, 107],
  ];
  const names = ["Laptop", "Switch", "Server", "Firewall", "Router", "Internet"];
  const nodes = points
    .map(
      ([x, y], i) => `<g transform="translate(${x} ${y})" class="station7 n${i}">
     <path class="base7" d="M-62 0 0 -32 62 0 0 32Z"/>
     <g transform="translate(0 -10)">${drawings[i]}</g>
     <text y="56" text-anchor="middle">${names[i]}</text></g>`,
    )
    .join("");
  const routes = [
    "M96 273 253 190 96 107",
    "M96 273 253 190 410 273",
    "M96 273 253 190 410 273 567 190 410 107",
  ];
  const defs = `<defs>
   <linearGradient id="metal7" x2=".85" y2="1"><stop stop-color="#76eafa"/><stop offset=".5" stop-color="#2d97e6"/><stop offset="1" stop-color="#4156b0"/></linearGradient>
   <linearGradient id="body7"><stop stop-color="#1667a3"/><stop offset="1" stop-color="#091f4c"/></linearGradient>
   <linearGradient id="display7" x2=".7" y2="1"><stop stop-color="#185394"/><stop offset="1" stop-color="#061a34"/></linearGradient>
   <radialGradient id="ocean7" cx=".32" cy=".27" r=".72"><stop stop-color="#1ac0dd"/><stop offset="1" stop-color="#113c99"/></radialGradient>
   <pattern id="grid7" width="78.5" height="41.5" patternUnits="userSpaceOnUse" x="17.5" y="24"><path fill="none" d="M0 0 78.5 41.5M78.5 0 0 41.5" stroke="#82c7ff" opacity=".115"/></pattern>
  </defs>`;
  if (assetsOnly) return { drawings, defs };
  return `<svg viewBox="0 0 666 365" aria-hidden="true">
  ${defs}
  <rect width="666" height="365" fill="url(#grid7)"/>
  <g fill="none" stroke-linecap="round">
  <path d="M96 107 253 190 96 273M253 190 410 273 567 190 410 107" stroke="#325383" stroke-width="4"/>
  ${routes.map((d, i) => `<g class="route7 r${i}"><path d="${d}" stroke="#35ddb9" stroke-width="3"/><path class="flow7" d="${d}" pathLength="100" stroke-dasharray="2 98" stroke="#fff" stroke-width="7"/></g>`).join("")}
  </g>${nodes}</svg>`;
}
const lab7 = {
  path: 2,
  stop: false,
  lines: [{ cmd: "tracert web" }],
  history: [],
  cursor: 0,
  draft: "",
};
const targets7 = {
  server: ["192.168.10.20", 0, "1 ms"],
  gateway: ["192.168.10.1", 1, "2 ms"],
  web: ["203.0.113.10", 2, "18 ms"],
};
function command7(raw) {
  const text = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (text === "help") return [t("help7")];
  if (text === "ipconfig")
    return [
      "Ethernet · Laptop\nIPv4       192.168.10.42/24\nGateway    192.168.10.1\nDNS        192.168.10.20",
    ];
  const [verb, arg, extra] = text.split(" ");
  const key = Object.keys(targets7).find((k) => [k, k + ".test", targets7[k][0]].includes(arg));
  if (!key || extra) return [t("invalid7")];
  const [addr, path, ms] = targets7[key];
  if (verb === "nslookup") return ["DNS     192.168.10.20\n" + key + ".test  →  " + addr, 0];
  if (verb === "ping")
    return [
      `PING  ${key}.test  [${addr}]\n${[1, 2, 3].map((n) => "32 B   seq=" + n + "   time=" + ms).join("\n")}\n3/3   ·   0% loss`,
      path,
    ];
  if (["tracert", "traceroute"].includes(verb)) {
    const hops =
      path === 2
        ? ["2 ms    192.168.10.1", "8 ms    203.0.113.1", "18 ms   203.0.113.10"]
        : [ms + "    " + addr];
    return [
      "TRACE  " + key + ".test\n" + hops.map((h, i) => " " + (i + 1) + "    " + h).join("\n"),
      path,
    ];
  }
  return [t("invalid7")];
}
function redraw7() {
  const screen = $("screen7");
  screen.replaceChildren();
  if (lab7.welcome) screen.append(make("div", "welcome7", t("greeting7")));
  for (const { cmd } of lab7.lines) {
    screen.append(make("div", "echo7", "❯ " + cmd), elemen("pre", command7(cmd)[0]));
  }
  screen.scrollTop = screen.scrollHeight;
  $("hops7").textContent =
    "Laptop → Switch → " + ["Server", "Firewall", "Firewall → Router → Internet"][lab7.path];
  $("scene").dataset.route = lab7.path;
}
function enter7(value) {
  const cmd = value.trim();
  if (!cmd) return;
  lab7.history.push(cmd);
  if (lab7.history.length > 50) lab7.history.shift();
  lab7.cursor = lab7.history.length;
  lab7.draft = "";
  $("cmd7").value = "";
  if (["clear", "cls"].includes(cmd.toLowerCase())) {
    lab7.lines = [];
    lab7.welcome = false;
  } else {
    const [, path] = command7(cmd);
    if (path !== undefined) {
      lab7.path = path;
      if ($("scene").getAnimations)
        for (const a of $("scene").getAnimations({ subtree: true })) a.currentTime = 0;
    }
    lab7.lines.push({ cmd });
    if (lab7.lines.length > 35) {
      lab7.lines.shift();
      lab7.welcome = false;
    }
  }
  redraw7();
}
function renderNetwork7() {
  if (!$("scene").firstChild) {
    $("scene").innerHTML = topology7();
    $("scene").dataset.route = lab7.path;
    lab7.stop = !!motion?.matches;
    $("motion7").onclick = () => {
      lab7.stop = !lab7.stop;
      renderNetwork7();
    };
    motion?.addEventListener("change", (e) => {
      lab7.stop = e.matches;
      renderNetwork7();
    });
    if (view === "terminal") {
      const input = $("cmd7");
      lab7.welcome = true;
      for (const cmd of [
        "help",
        "ipconfig",
        "ping server",
        "ping web",
        "tracert web",
        "nslookup web",
      ]) {
        const btn = elemen("button", cmd);
        btn.onclick = () => enter7(cmd);
        $("commands7").append(btn);
      }
      $("erase7").onclick = () => enter7("clear");
      $("prompt7").onsubmit = (e) => {
        e.preventDefault();
        enter7(input.value);
        input.focus();
      };
      input.onkeydown = (e) => {
        if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        const n = lab7.history.length;
        if (lab7.cursor === n) lab7.draft = input.value;
        lab7.cursor = Math.min(n, Math.max(0, lab7.cursor + (e.key === "ArrowUp" ? -1 : 1)));
        input.value = lab7.history[lab7.cursor] ?? lab7.draft;
      };
    }
  }
  $("scene").classList.toggle("stopped7", lab7.stop);
  $("motion7").hidden = !!motion?.matches;
  $("motion7").innerHTML =
    '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="' +
    (lab7.stop ? "M3 1l11 7-11 7Z" : "M3 2h3v12H3zM10 2h3v12h-3z") +
    '"/></svg>';
  $("motion7").title = t(lab7.stop ? "resume7" : "pause7");
  $("motion7").setAttribute("aria-label", $("motion7").title);
  if (view === "terminal") {
    $("cmd7").setAttribute("aria-label", t("type7"));
    $("cmd7").placeholder = t("type7");
    redraw7();
  }
}
function page7(p) {
  if (view === "misi") misi8.draw();
  if ($("scene")) renderNetwork7();
  if (view === "blog" || view === "article") showJournal7(p);
}
let topic7 = "";
function meta7(row) {
  const group = make("div", "meta7");
  const date =
    row.periode?.trim() ||
    (row.dibuat
      ? new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(
          new Date(row.dibuat),
        )
      : "");
  const minutes = Math.max(1, Math.ceil(row.isi.trim().split(/\s+/).length / 200));
  const topic = topics7(row)[0];
  if (topic) group.append(elemen("b", topic));
  group.append(elemen("span", date), elemen("span", minutes + " " + t("minutes7")));
  return group;
}
function digest7(row) {
  const intro =
    row.isi
      .split("\n")
      .find((s) => s.trim() && !/^(## |\x60\x60\x60)/.test(s))
      ?.replace(/^[->] /, "")
      .trim() || "";
  const sentence = intro.match(/^.{65,150}?[.?!](?= |$)/)?.[0];
  if (intro.length > 160 && sentence) return sentence;
  return intro.length > 160 ? intro.slice(0, 155).replace(/\s+\S*$/, "") + "…" : intro;
}
function showJournal7(p) {
  const list = view === "blog";
  const content = $(list ? "articles7" : "reader7");
  content.replaceChildren();
  const rows = daftar
    .filter((r) => r.jenis === "Artikel" && r.terbit === true)
    .map((r) => lokal(r, ["judul", "periode", "isi"]));
  if (list) {
    $("search7").placeholder = t("find7");
    $("search7").setAttribute("aria-label", t("find7"));
    $("topics7").replaceChildren();
    $("search7").disabled = !!loadState || !rows.length;
  }
  if (loadState) {
    content.append(elemen("p", t(loadState)));
    return;
  }
  if (!rows.length) {
    if (!list) document.querySelector("meta[name=robots]").content = "noindex,follow";
    content.append(elemen("p", t(list ? "noPost7" : "unavailable7")));
    if (list) {
      const link = make("a", "text7", t("openCLI") + " →");
      link.href = "terminal.html";
      content.append(link);
    }
    return;
  }
  if (list) {
    const search = $("search7");
    function filter7() {
      content.replaceChildren();
      const key = search.value.toLowerCase().trim();
      const found = rows.filter(
        (r) =>
          (!topic7 || topics7(r).includes(topic7)) &&
          [r.judul, r.isi, r.teknologi || ""].some((v) => v.toLowerCase().includes(key)),
      );
      if (!found.length) {
        content.append(elemen("p", t("noHit7")));
        return;
      }
      for (const row of found) {
        const card = make("a", "post7"),
          box = make("div", "copy7");
        card.href = "artikel.html?id=" + encodeURIComponent(row.id);
        box.append(
          meta7(row),
          elemen("h2", row.judul),
          elemen("p", digest7(row)),
          make("span", "text7", t("read7") + " →"),
        );
        card.append(cover7(row), box);
        content.append(card);
      }
    }
    for (const topic of ["", ...new Set(rows.flatMap(topics7))]) {
      const b = elemen("button", topic || t("all7"));
      b.setAttribute("aria-pressed", String(topic === topic7));
      b.onclick = () => {
        topic7 = topic;
        for (const el of $("topics7").children) el.setAttribute("aria-pressed", String(el === b));
        filter7();
      };
      $("topics7").append(b);
    }
    search.oninput = filter7;
    filter7();
    return;
  }
  const id = new URLSearchParams(location.search).get("id")?.toLowerCase();
  const row = rows.find((r) => r.id === id);
  if (!row) {
    document.querySelector("meta[name=robots]").content = "noindex,follow";
    content.append(elemen("p", t("unavailable7")));
    return;
  }
  const url = new URL("artikel.html?id=" + encodeURIComponent(row.id), location.href).href;
  document.title = row.judul + " | " + p.nama;
  document.querySelector("meta[name=description]").content = digest7(row);
  let canonical = document.querySelector("link[rel=canonical]");
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = url;
  document.querySelector("meta[name=robots]").content = "index,follow";
  for (const [field, value] of Object.entries({
    url,
    title: document.title,
    description: digest7(row),
    type: "article",
  })) {
    document.querySelector('meta[property="og:' + field + '"]').content = value;
  }
  const wrap = elemen("article", ""),
    bar = make("div", "title7"),
    btn = make("button", "clip7", t("link7"));
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      btn.textContent = t("done");
      setTimeout(() => (btn.textContent = t("link7")), 2000);
    } catch {
      prompt(t("link7"), url);
    }
  };
  const share = make("button", "clip7 share8", t("share8"));
  share.onclick = () => openShare8(row.judul, url);
  const actions = make("div", "sharing8");
  actions.append(btn, share);
  bar.append(elemen("strong", p.nama), actions);
  wrap.append(meta7(row), elemen("h1", row.judul), bar, cover7(row), isiTulisan7(row.isi));
  const link = external(row.tautan, t("source7") + " ↗");
  if (link) wrap.append(link);
  const more = make("a", "text7", t("openCLI") + " →");
  more.href = "terminal.html";
  content.append(wrap, more);
}

function openShare8(title, url) {
  const dialog = $("shareDialog"),
    options = $("shareOptions"),
    status = $("shareStatus"),
    field = $("sharedUrl");
  const close = $("closeShare");
  close.onclick = () => dialog.close();
  close.setAttribute("aria-label", t("close"));
  options.replaceChildren();
  status.textContent = "";
  $("sharedTitle").textContent = title;
  field.value = url;
  field.onclick = () => field.select();
  const copy = $("copyShare");
  copy.textContent = t("link7");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = t("done");
    } catch {
      field.focus();
      field.select();
      status.textContent = t("fallback8");
    }
  };
  const links = [
    ["WhatsApp", "WA", "#167759", "https://wa.me/", { text: title + "\n" + url }],
    ["Telegram", "TG", "#1471ad", "https://t.me/share/url", { url, text: title }],
    ["LinkedIn", "in", "#175baf", "https://www.linkedin.com/sharing/share-offsite/", { url }],
    ["Facebook", "f", "#285dd0", "https://www.facebook.com/sharer/sharer.php", { u: url }],
    ["X", "X", "#283347", "https://twitter.com/intent/tweet", { text: title, url }],
  ];
  for (const [name, mark, color, base, query] of links) {
    const address = new URL(base);
    address.search = new URLSearchParams(query);
    const a = make("a", "", name),
      logo = elemen("b", mark);
    logo.style.background = color;
    logo.setAttribute("aria-hidden", "true");
    a.prepend(logo);
    a.href = address.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    options.append(a);
  }
  if (typeof navigator.share === "function") {
    const native = elemen("button", t("native8"));
    native.prepend(elemen("b", "•••"));
    native.onclick = async () => {
      try {
        await navigator.share({ title, url });
        dialog.close();
      } catch (e) {
        if (e.name !== "AbortError") status.textContent = t("fallback8");
      }
    };
    options.append(native);
  }
  if (!dialog.open) dialog.showModal();
}

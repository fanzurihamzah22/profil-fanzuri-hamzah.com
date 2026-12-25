Object.assign(kata, {
  praktik: ["Praktik jaringan", "Network practice", "Netzwerkpraxis"],
  tab9: ["Praktik", "Practice", "Praxis"],
  kabel: ["Bengkel kabel", "Cable workshop", "Kabelwerkstatt"],
  wireTab: ["Kabel", "Cables", "Kabel"],
});
const view = document.querySelector("main").dataset.view;
let loadState = db ? "loading" : "loadError";
const oldAnchors = {
  "#koleksi": "karya.html",
  "#kontak": "kontak.html",
  "#kirim": "kontak.html#kirim",
};
if (view === "work" && location.hash === "#portofolio") location.replace("portofolio.html");
if (view === "about" && oldAnchors[location.hash]) location.replace(oldAnchors[location.hash]);
let username = "fanzurihamzah22";
const $ = (id) => document.getElementById(id);
if ($("copy"))
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(username);
      $("copy").textContent = t("done");
      setTimeout(() => ($("copy").textContent = t("copy")), 1800);
    } catch {
      prompt(t("copy"), username);
    }
  };
// Tema dan menu berlaku pada semua halaman publik.
function updateTheme() {
  const label = t(document.documentElement.dataset.theme === "light" ? "dark" : "light");
  $("theme").setAttribute("aria-label", label);
  $("theme").title = label;
}
$("theme").onclick = () => {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
  try {
    localStorage.setItem("fh-theme", html.dataset.theme);
  } catch {}
  updateTheme();
};
function menu(open) {
  $("toggle").setAttribute("aria-expanded", String(open));
  $("menu").classList.toggle("show", open);
}
$("toggle").onclick = (event) => {
  const open = !$("menu").classList.contains("show");
  menu(open);
  if (open && !event.detail) $("menu").querySelector("a").focus();
};
document.addEventListener("click", (e) => {
  if (!e.target.closest("#toggle")) menu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("menu").classList.contains("show")) {
    menu(false);
    $("toggle").focus();
  }
});
const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const revealObserver =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries, ob) => {
          for (const item of entries)
            if (item.isIntersecting) {
              item.target.classList.add("visible");
              ob.unobserve(item.target);
            }
        },
        { rootMargin: "0px 0px -12px 0px" },
      )
    : null;
function reveal() {
  if (!revealObserver || motion?.matches) return;
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => revealObserver.observe(el));
}
function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("icon");
  use.setAttribute("href", "#i-" + key);
  svg.append(use);
  return svg;
}
// Ketik satu kali per perubahan profesi. Teks utuh tetap dapat dibaca pembaca layar.
let typingTimer;
function typeRole(value) {
  const el = $("role");
  if (el.dataset.value === value) return;
  clearInterval(typingTimer);
  el.dataset.value = value;
  el.textContent = value;
  if (motion?.matches || !value || value.length > 32) return;
  const full = elemen("span", value),
    visible = elemen("span", "");
  full.className = "sr";
  visible.setAttribute("aria-hidden", "true");
  el.replaceChildren(full, visible);
  const chars = Array.from(value);
  let i = 0;
  typingTimer = setInterval(
    () => {
      visible.textContent += chars[i++];
      if (i === chars.length || motion?.matches) {
        el.textContent = value;
        clearInterval(typingTimer);
      }
    },
    Math.min(60, 1250 / chars.length),
  );
}
function splitBio(text) {
  if (text.length <= 340) return [text, ""];
  const paragraph = text.indexOf("\n"),
    sentence = text.lastIndexOf(". ", 320);
  const cut =
    paragraph >= 90 && paragraph <= 330
      ? paragraph
      : sentence >= 100
        ? sentence + 1
        : text.lastIndexOf(" ", 315);
  const end = cut > 0 ? cut : 310;
  return [text.slice(0, end).trim(), text.slice(end).trim()];
}
function profil(p) {
  username = p.instagram;
  document.title = p.nama + " | " + p.profesi;
  $("nama").textContent = p.nama.split(",")[0].trim() || p.panggilan;
  typeRole(p.profesi);
  // Pertahankan teks panjang dari admin di bawah ringkasan.
  const long = p.intro.length > 180;
  $("intro").textContent = long ? t("summary") : p.intro;
  const [brief, rest] = splitBio(p.bio);
  $("bio").textContent = brief;
  $("rest").textContent = rest;
  $("longIntro").textContent = long ? p.intro : "";
  $("moreBio").hidden = !long && !$("rest").textContent;
  $("foto").alt = p.nama;
  if (p.foto) $("foto").src = media(p.foto);
  $("tags").replaceChildren(
    ...p.keahlian
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const card = elemen("div", "");
        const symbol = /secur|aman|sicher|firewall/i.test(x)
          ? "shield"
          : /switch/i.test(x)
            ? "server"
            : /rout/i.test(x)
              ? "router"
              : /wireless|wi-?fi/i.test(x)
                ? "wifi"
                : "network";
        card.append(icon(symbol), elemen("span", x));
        return card;
      }),
  );
  $("edit").href = "https://www.instagram.com/" + username + "/";
  $("cvLink").hidden = !p.cv;
  $("workLink").hidden = false;
  $("cvLink").onclick = downloadCV;
  if (p.cv) $("cvLink").href = media(p.cv) + "?download=CV.pdf";
  const schema = document.querySelector('[type="application/ld+json"]');
  const meta = JSON.parse(schema.textContent);
  Object.assign(meta.mainEntity, {
    name: p.nama,
    jobTitle: p.profesi,
    sameAs: [$("edit").href],
  });
  schema.textContent = JSON.stringify(meta);
  document.querySelector("meta[name=description]").content = $("intro").textContent;
}
function koleksi(rows) {
  for (const jenis of jenisKonten) {
    const items = rows.filter((x) => x.jenis === jenis);
    if (!items.length) continue;
    if (jenis === "Artikel") {
      const group = elemen("section", "");
      group.id = "artikel";
      const link = elemen("a", t("openBlog") + " →");
      link.href = "blog.html";
      link.className = "text7";
      group.append(elemen("h2", t(jenis)), link);
      $("koleksi").append(group);
      continue;
    }
    const block = document.createElement("section"),
      list = document.createElement("div");
    const icons = {
      Pendidikan: "book",
      Pengalaman: "case",
      Sertifikasi: "award",
      Portofolio: "folder",
      Artikel: "article",
    };
    const timeline = jenis === "Pendidikan" || jenis === "Pengalaman";
    block.className = timeline ? "timeline" : "cards";
    if (timeline) {
      // Urutkan periode terbaru lebih dahulu jika tahun tercantum.
      const year = (r) => Number(r.periode?.match(/(?:19|20)\d{2}/)?.[0] || 0);
      items.sort((a, b) => year(b) - year(a));
    }
    block.id = jenis.toLowerCase();
    block.append(elemen("h2", t(jenis)), list);
    for (const item of items) {
      if (jenis === "Sertifikasi" || jenis === "Portofolio") {
        list.append(workCard(item));
        continue;
      }
      const box = document.createElement("details"),
        title = elemen("summary", item.judul);
      box.className = "reveal";
      title.prepend(icon(icons[jenis]));
      if (item.periode) title.append(elemen("small", item.periode));
      title.append(icon("down"));
      box.append(title, elemen("p", item.isi));
      if (/^https:\/\//i.test(item.tautan)) {
        const a = elemen("a", t("open"));
        a.href = item.tautan;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        box.append(a);
      }
      list.append(box);
    }
    $("koleksi").append(block);
  }
}
const isiAwal = {
  intro: kata.summary[0],
  bio: $("bio")?.textContent.trim().replace(/\s+/g, " "),
  keahlian: "Routing, Switching, Keamanan jaringan",
  nama: "Fanzuri Hamzah, S.Kom",
  panggilan: "Fanzuri",
  profesi: "Network Engineer",
  instagram: username,
  terjemahan: {
    en: {
      intro:
        "Network engineer focused on reliable connections, secure networks and clear communication.",
      bio: "I’m Fanzuri Hamzah, a network engineer interested in network design and troubleshooting.",
      keahlian: "Routing, Switching, Network security",
    },
    de: {
      profesi: "Netzwerktechniker",
      intro:
        "Netzwerktechniker mit Schwerpunkt auf stabilen Verbindungen, sicheren Netzen und zuverlässiger Kommunikation.",
      bio: "Ich bin Fanzuri Hamzah. Als Netzwerktechniker interessiere ich mich für Netzwerkplanung und Fehlersuche.",
      keahlian: "Routing, Switching, Netzwerksicherheit",
    },
  },
};
publik = isiAwal;
$("bahasa").onchange = (e) => {
  lang = e.target.value;
  try {
    localStorage.setItem("fh-lang", lang);
  } catch {}
  terapkan();
  if (view === "kabel") bengkel.render();
  if (view === "praktik") praktik9.draw();
};
$("foto")?.addEventListener("error", () => {
  if ($("foto").getAttribute("src") !== "foto.jpg") $("foto").src = "foto.jpg";
});
terapkan();
if (view === "kabel") bengkel.render();
if (view === "praktik") praktik9.draw();
if (db) {
  hasil(db.from("fh_profil").select("*").eq("id", 1).single())
    .then((p) => {
      publik = p;
      terapkan();
    })
    .catch(console.error);
  const screenGroup = innerWidth <= 600 ? "hp" : innerWidth <= 1024 ? "tablet" : "desktop";
  if (
    view === "work" ||
    view === "photos" ||
    view === "project" ||
    view === "portfolio" ||
    view === "blog" ||
    view === "article"
  )
    ambilDaftar().then(async () => {
      if (view !== "article" || loadState) return;
      const id = new URLSearchParams(location.search).get("id")?.toLowerCase();
      const article = daftar.find((x) => x.id === id && x.jenis === "Artikel" && x.terbit);
      if (!article) return;
      // Satu kali per pemuatan. Perubahan bahasa tidak menambah tayangan.
      const { error } = await db.rpc("fh_baca_artikel", { p_id: id, p_perangkat: screenGroup });
      if (error?.code === "PGRST202") return hitungHalaman();
      if (error) console.warn(error.message);
    });
  // Kategori perkiraan berdasarkan lebar layar, tanpa ID pengunjung.
  async function hitungHalaman() {
    let { error } = await db.rpc("fh_tayang", {
      p_halaman: ["praktik", "kabel"].includes(view) ? "lab" : view === "portfolio" ? "project" : view,
      p_perangkat: screenGroup,
    });
    if (error?.code === "PGRST202") ({ error } = await db.rpc("fh_hitung"));
    if (error) console.warn(error.message);
  }
  if (view !== "article") hitungHalaman();
  if (view === "contact") {
    const form = $("kirim");
    form.hidden = false;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form)),
        status = form.querySelector("output"),
        btn = form.querySelector("button");
      btn.disabled = true;
      const report = (key) => {
        status.dataset.key = key;
        status.textContent = t(key);
      };
      report("sending");
      try {
        await hasil(
          db.rpc("fh_kirim", {
            p_nama: v.nama.trim(),
            p_email: v.email.trim(),
            p_isi: v.isi.trim(),
          }),
        );
        form.reset();
        report("sent");
      } catch (err) {
        report(
          err.code === "P0001" ? (err.message.includes("Tunggu") ? "wait" : "check") : "failed",
        );
      } finally {
        btn.disabled = false;
      }
    };
  }
}

async function ambilDaftar() {
  const foto = view === "photos";
  try {
    if (view === "portfolio" || (view === "project" && built10(new URLSearchParams(location.search).get("id")))) {
      daftar = await hasil(db.from("fh_konten").select("*").eq("terbit", true)
        .eq("jenis", "Portofolio").order("dibuat", {ascending:false}));
    } else if (view === "project" || view === "article") {
      const id = new URLSearchParams(location.search).get("id");
      if (/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id || ""))
        daftar = await hasil(
          db
            .from("fh_konten")
            .select("*")
            .eq("terbit", true)
            .eq("jenis", view === "article" ? "Artikel" : "Portofolio")
            .eq("id", id),
        );
    } else if (view === "blog") {
      daftar = [];
      let from = 0;
      for (;;) {
        const res = await db
          .from("fh_konten")
          .select("id,jenis,judul,isi,periode,teknologi,dibuat,terjemahan,terbit", {
            count: "exact",
          })
          .eq("jenis", "Artikel")
          .eq("terbit", true)
          .order("dibuat", { ascending: false })
          .order("id", { ascending: false })
          .range(from, from + 99);
        if (res.error) throw res.error;
        daftar.push(...res.data);
        from += res.data.length;
        if (!res.data.length || from >= (res.count ?? from)) break;
      }
    } else
      daftar = await hasil(
        db
          .from(foto ? "fh_galeri" : "fh_konten")
          .select("*")
          .eq("terbit", true)
          .order(foto ? "tanggal" : "dibuat", { ascending: false }),
      );
    if (view === "work") daftar = daftar.filter(row => row.jenis !== "Portofolio");
    loadState = "";
  } catch {
    loadState = "loadError";
  }
  terapkan();
  if (view === "work" && location.hash === "#portofolio") $("portofolio")?.scrollIntoView();
}
let observer;
const cacheFoto = new Map();
async function fotoURL(path) {
  if (!cacheFoto.has(path))
    cacheFoto.set(
      path,
      hasil(db.storage.from("fh-kegiatan").download(path))
        .then((blob) => URL.createObjectURL(blob))
        .catch((err) => {
          cacheFoto.delete(path);
          throw err;
        }),
    );
  return cacheFoto.get(path);
}
function tampilFoto(rows) {
  const dlg = $("viewer");
  $("closePhoto").setAttribute("aria-label", t("close"));
  $("closePhoto").onclick = () => dlg.close();
  const prev = $("prevPhoto"),
    next = $("nextPhoto");
  prev.setAttribute("aria-label", t("prev"));
  next.setAttribute("aria-label", t("next"));
  prev.hidden = next.hidden = rows.length < 2;
  let current = 0,
    version = 0;
  async function open(index) {
    current = (index + rows.length) % rows.length;
    const row = rows[current],
      ticket = ++version,
      img = $("fullPhoto");
    img.removeAttribute("src");
    img.alt = t("loading");
    $("caption").textContent = row.judul;
    $("desc").textContent = row.isi;
    if (!dlg.open) dlg.showModal();
    try {
      const url = await fotoURL(row.path);
      if (ticket !== version) return;
      img.src = url;
      img.alt = row.judul;
      if (!motion?.matches)
        img.animate?.(
          [
            { opacity: 0.3, transform: "scale(.98)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 230 },
        );
    } catch {
      if (ticket === version) img.alt = t("photoError");
    }
  }
  prev.onclick = () => open(current - 1);
  next.onclick = () => open(current + 1);
  dlg.onkeydown = (e) => {
    if (rows.length < 2) return;
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  };
  let start;
  dlg.ontouchstart = (e) => (start = e.touches.length === 1 ? e.touches[0] : null);
  dlg.ontouchend = (e) => {
    if (!start || rows.length < 2 || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) open(current + (dx < 0 ? 1 : -1));
    start = null;
  };
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close();
  };
  observer?.disconnect();
  async function load(button) {
    const img = button.querySelector("img");
    try {
      img.src = await fotoURL(button.dataset.path);
      button.disabled = false;
    } catch {
      img.alt = t("photoError");
    }
  }
  if ("IntersectionObserver" in window)
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            load(entry.target);
          }
      },
      { rootMargin: "300px" },
    );
  for (const [index, row] of rows.entries()) {
    const card = elemen("button", ""),
      img = document.createElement("img");
    card.disabled = true;
    card.dataset.path = row.path;
    img.alt = row.judul;
    const date = new Intl.DateTimeFormat(lang, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(row.tanggal + "T00:00:00Z"));
    card.append(img, elemen("small", date), elemen("strong", row.judul));
    card.className = "reveal";
    card.append(icon("expand"));
    card.onclick = () => open(index);
    $("galeri").append(card);
    if (observer) observer.observe(card);
    else load(card);
  }
}

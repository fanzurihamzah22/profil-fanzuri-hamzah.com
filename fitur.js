// Fitur publik V5. Semua teks dari database dirender lewat textContent.
Object.assign(kata, {
  lab: ["Lab jaringan", "Network lab", "Netzwerklabor"],
  labTag: ["Simulasi interaktif", "Interactive simulation", "Interaktive Simulation"],
  labInfo: [
    "Pilih perangkat untuk melihat fungsinya. Jalankan simulasi untuk mengikuti paket data dari laptop ke internet atau server lokal.",
    "Select a device to explore its role. Run the simulation to trace a packet from the laptop to the internet or the local server.",
    "Wähle ein Gerät aus. Verfolge dann ein Datenpaket vom Laptop zum Internet oder zum lokalen Server.",
  ],
  office: ["Topologi kantor", "Office topology", "Büronetzwerk"],
  internet: ["Internet", "Internet", "Internet"],
  local: ["Server lokal", "Local server", "Lokaler Server"],
  play: ["Kirim paket", "Send packet", "Paket senden"],
  stop: ["Hentikan", "Stop", "Stoppen"],
  again: ["Kirim ulang", "Send again", "Wiederholen"],
  route: ["Jalur paket", "Packet path", "Paketweg"],
  arrived: ["Paket tiba", "Packet delivered", "Paket angekommen"],
  device: ["Perangkat", "Device", "Gerät"],
  demo: ["Contoh", "Example", "Beispiel"],
  step: ["Langkah", "Step", "Schritt"],
  networkLabel: ["Diagram jaringan kantor", "Office network diagram", "Diagramm des Büronetzwerks"],
  project: ["Detail proyek", "Project details", "Projektdetails"],
  backWork: ["← Kembali ke Pendidikan dan Pengalaman", "← Back to Education and Experience", "← Zurück zu Ausbildung und Erfahrung"],
  detail: ["Lihat proyek", "View project", "Projekt ansehen"],
  aboutProject: ["Tentang proyek", "About the project", "Über das Projekt"],
  missing: ["Proyek belum tersedia.", "Project unavailable.", "Projekt nicht verfügbar."],
  issuer: ["Penerbit", "Issuer", "Aussteller"],
  code: ["Nomor kredensial", "Credential ID", "Zertifikatsnummer"],
  expiry: ["Berlaku sampai", "Valid until", "Gültig bis"],
  verify: ["Verifikasi di situs penerbit ↗", "Verify with issuer ↗", "Beim Aussteller prüfen ↗"],
  preview: ["Lihat sertifikat", "View certificate", "Zertifikat ansehen"],
  saveFile: ["Unduh file", "Download file", "Datei herunterladen"],
  fileError: ["Berkas belum dapat dibuka.", "File unavailable.", "Datei nicht verfügbar."],
  issuerNote: [
    "Periksa keaslian dan status melalui situs penerbit.",
    "Check validity and status on the issuer’s site.",
    "Prüfe die Gültigkeit beim Aussteller.",
  ],
  summaryCert: ["Rincian sertifikat", "Certificate details", "Zertifikatsdetails"],
  documentation: ["Dokumentasi", "Photos", "Dokumentation"],
});

let fetchingCV = false;
async function downloadCV(event) {
  if (!db || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (fetchingCV) return;
  fetchingCV = true;
  const link = event.currentTarget,
    url = link.href;
  link.setAttribute("aria-busy", "true");
  try {
    const r = await fetch(url);
    if (!r.ok) throw Error("File tidak tersedia");
    const file = await r.blob();
    if (!file.size || !file.type.includes("pdf")) throw Error("Format file");
    const a = elemen("a", "");
    a.download = "CV-Fanzuri.pdf";
    a.href = URL.createObjectURL(file);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    db.rpc("fh_unduh_cv").then(({ error }) => {
      if (error) console.warn(error.message);
    });
  } catch {
    location.assign(url);
  } finally {
    link.removeAttribute("aria-busy");
    fetchingCV = false;
  }
}

function make(tag, cls, label = "") {
  const el = elemen(tag, label);
  el.className = cls;
  return el;
}
function external(url, label) {
  try {
    const dest = new URL(url);
    if (dest.protocol !== "https:" || dest.username || dest.password) return null;
    const a = make("a", "external", label);
    a.href = dest.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  } catch {
    return null;
  }
}
const filesV5 = new Map();
function resource(path) {
  if (!filesV5.has(path)) {
    const blob = hasil(db.storage.from("fh-karya").download(path))
      .then((file) => {
        if (!["image/png", "image/webp", "image/jpeg", "application/pdf"].includes(file.type))
          throw Error("Format");
        return { url: URL.createObjectURL(file), pdf: file.type === "application/pdf" };
      })
      .catch((e) => {
        filesV5.delete(path);
        throw e;
      });
    filesV5.set(path, blob);
  }
  return filesV5.get(path);
}
let docVersion = 0;
async function previewFile(row, index = 0) {
  const d = $("preview"),
    content = $("docContent"),
    actions = $("docActions"),
    ticket = ++docVersion;
  const count = row.lampiran.length;
  index = (index + count) % count;
  const path = row.lampiran[index];
  $("docTitle").textContent = row.judul + (count > 1 ? "  ·  " + (index + 1) + " / " + count : "");
  $("closeDoc").setAttribute("aria-label", t("close"));
  $("closeDoc").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
  d.onclose = () => {
    docVersion++;
    content.replaceChildren();
  };
  d.onkeydown = (e) => {
    if (count > 1 && e.key === "ArrowRight") previewFile(row, index + 1);
    if (count > 1 && e.key === "ArrowLeft") previewFile(row, index - 1);
  };
  content.textContent = t("loading");
  actions.replaceChildren();
  if (!d.open) d.showModal();
  if (count > 1) {
    for (const delta of [-1, 1]) {
      const btn = make("button", "round");
      btn.append(icon(delta === 1 ? "next" : "prev"));
      btn.setAttribute("aria-label", t(delta === 1 ? "next" : "prev"));
      btn.onclick = () => previewFile(row, index + delta);
      actions.append(btn);
    }
  }
  const verify = external(row.verifikasi, t("verify"));
  if (verify) actions.append(verify);
  try {
    const { url, pdf } = await resource(path);
    if (docVersion !== ticket || !d.open) return;
    const display = document.createElement(pdf ? "iframe" : "img");
    display.title = display.alt = row.judul;
    display.src = url;
    content.replaceChildren(display);
    const save = make("a", "external", t("saveFile"));
    save.download = path;
    save.href = url;
    actions.append(save);
  } catch {
    if (docVersion === ticket) content.textContent = t("fileError");
  }
}
function technologies(row) {
  const box = make("div", "tech");
  for (const value of (row.teknologi || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean))
    box.append(elemen("span", value));
  return box;
}
function photo(row, i) {
  const b = make("button", "docPhoto"),
    img = new Image();
  img.alt = row.judul + " · " + (i + 1);
  img.loading = "lazy";
  b.disabled = true;
  b.append(img);
  b.onclick = () => previewFile(row, i);
  const load = () =>
    resource(row.lampiran[i])
      .then((f) => {
        img.src = f.url;
        b.disabled = false;
      })
      .catch(() => {
        b.textContent = t("fileError");
      });
  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          watch.disconnect();
          load();
        }
      },
      { rootMargin: "260px" },
    );
    watch.observe(b);
  } else load();
  return b;
}
function workCard(row) {
  const cert = row.jenis === "Sertifikasi";
  const card = make("article", "workCard reveal"),
    heading = make("div", "cardTop");
  if (!cert && row.lampiran?.length) card.append(photo(row, 0));
  heading.append(icon(cert ? "award" : "folder"), elemen("small", row.periode || ""));
  card.append(heading, elemen("h3", row.judul));
  const link = external(row.tautan, t("open"));
  if (cert) {
    if (row.penerbit) card.append(elemen("p", row.penerbit));
    const details = make("details", "certInfo"),
      summary = elemen("summary", t("summaryCert"));
    summary.append(icon("down"));
    details.append(summary);
    if (row.nomor) details.append(elemen("p", t("code") + " · " + row.nomor));
    if (row.berlaku)
      details.append(
        elemen(
          "p",
          t("expiry") +
            " · " +
            new Date(row.berlaku + "T00:00:00").toLocaleDateString(lang, { dateStyle: "long" }),
        ),
      );
    details.append(elemen("p", row.isi));
    if (link) details.append(link);
    card.append(details);
    if (row.lampiran?.length) {
      const button = make("button", "btn", t("preview"));
      button.append(icon("expand"));
      button.onclick = () => previewFile(row);
      card.append(button);
    }
    const verify = external(row.verifikasi, t("verify"));
    if (verify) {
      verify.title = t("issuerNote");
      card.append(verify);
    }
  } else {
    const a = make("a", "external", t("detail"));
    a.href = "proyek.html?id=" + encodeURIComponent(row.id);
    a.append(icon("next"));
    card.append(technologies(row), a);
  }
  return card;
}
function showProject() {
  const target = $("projectDetail");
  if (loadState || !daftar.length) {
    target.textContent = t(loadState || "missing");
    return;
  }
  const row = lokal(daftar[0], ["judul", "isi", "periode"]);
  document.title = row.judul + " | " + publik.nama;
  target.replaceChildren(
    make("div", "eyebrow", row.periode || t("Portofolio")),
    elemen("h1", row.judul),
    technologies(row),
  );
  const grid = make("div", "projectGrid"),
    desc = make("div", "projectText");
  desc.append(elemen("h2", t("aboutProject")), elemen("p", row.isi));
  const a = external(row.tautan, t("open"));
  if (a) desc.append(a);
  grid.append(desc);
  if (row.lampiran?.length) {
    const docs = make("div", "projectPhotos");
    docs.append(elemen("h2", t("documentation")));
    row.lampiran.forEach((_, i) => docs.append(photo(row, i)));
    grid.append(docs);
  } else grid.classList.add("textOnly");
  target.append(grid);
}

// Topologi ilustratif. Tidak ada koneksi ke jaringan pengunjung.
const devices = [
  [
    "Internet",
    "globe",
    "203.0.113.10",
    "Server tujuan berada di luar kantor. Paket keluar melalui router penyedia layanan.",
    "The destination server is outside the office. Packets leave through the provider’s router.",
    "Der Zielserver liegt außerhalb des Büros. Die Pakete verlassen das Netzwerk über den Router des Providers.",
  ],
  [
    "Router",
    "router",
    "WAN / 203.0.113.1",
    "Memilih jalur ke jaringan lain. Di kantor ini router meneruskan lalu lintas internet ke penyedia layanan.",
    "Chooses a route to another network. Here it forwards internet traffic to the service provider.",
    "Wählt den Weg in ein anderes Netz. Hier leitet der Router Internetverkehr zum Anbieter weiter.",
  ],
  [
    "Firewall",
    "shield",
    "LAN / 192.168.10.1",
    "Memeriksa aturan akses sebelum paket meninggalkan jaringan lokal. Di sini firewall juga menjadi gerbang utama.",
    "Checks access rules before traffic leaves the local network. Here it also acts as the default gateway.",
    "Prüft die Zugriffsregeln, bevor Pakete das lokale Netz verlassen. Hier ist sie auch das Standardgateway.",
  ],
  [
    "Server",
    "server",
    "192.168.10.20",
    "Menyediakan berkas di jaringan lokal. Laptop dapat menjangkaunya melalui switch tanpa melewati internet.",
    "Hosts local files. The laptop can reach it through the switch without using the internet.",
    "Stellt lokale Dateien bereit. Der Laptop erreicht den Server über den Switch ohne Internetverbindung.",
  ],
  [
    "Switch",
    "switch",
    "VLAN 10 / L2",
    "Meneruskan frame Ethernet berdasarkan alamat MAC. Laptop dan server pada contoh ini berada di VLAN yang sama.",
    "Forwards Ethernet frames by MAC address. The laptop and server share a VLAN in this example.",
    "Leitet Ethernet-Frames anhand der MAC-Adresse weiter. Laptop und Server sind im selben VLAN.",
  ],
  [
    "Access Point",
    "wifi",
    "SSID / Office",
    "Menghubungkan laptop melalui Wi-Fi ke jaringan kabel kantor. Perangkat ini meneruskan frame ke switch.",
    "Bridges the laptop’s Wi-Fi connection to the wired office network and sends frames to the switch.",
    "Verbindet das WLAN des Laptops mit dem kabelgebundenen Büronetz und leitet Frames an den Switch weiter.",
  ],
  [
    "PC",
    "pc",
    "192.168.10.30",
    "Komputer ini menggunakan kabel Ethernet ke switch. Paket dari laptop ke server tidak perlu singgah di sini.",
    "This computer uses an Ethernet cable to the switch. Packets from the laptop to the server bypass it.",
    "Dieser Rechner ist per Ethernet mit dem Switch verbunden. Pakete vom Laptop zum Server passieren ihn nicht.",
  ],
  [
    "Laptop",
    "laptop",
    "192.168.10.42",
    "Titik awal simulasi. Laptop mengirim paket melalui Wi-Fi ke server kantor atau layanan di internet.",
    "Start of the simulation. The laptop sends packets over Wi-Fi to the office server or an internet service.",
    "Start der Simulation. Der Laptop sendet Pakete über WLAN zum Büroserver oder zu einem Internetdienst.",
  ],
];
const edges = [
  [1, 0, "M350 70H100"],
  [2, 1, "M600 70H350"],
  [4, 2, "M350 220V155Q350 145 360 145H590Q600 145 600 135V70"],
  [4, 3, "M350 220H100"],
  [5, 4, "M600 220H350"],
  [7, 5, "M600 370V220"],
  [6, 4, "M350 370V220"],
];
const sim = { selected: 1, local: false, stage: -1, timer: null };
function drawNetwork() {
  const map = $("map");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 700 440");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  for (const [from, to, path] of edges) {
    const line = document.createElementNS(svg.namespaceURI, "path");
    line.setAttribute("d", path);
    line.setAttribute("pathLength", 100);
    line.setAttribute("class", from === 7 ? "wire wireless" : "wire");
    const pulse = line.cloneNode();
    pulse.setAttribute("class", "transit");
    const g = document.createElementNS(svg.namespaceURI, "g");
    g.id = "edge" + from + "-" + to;
    g.append(line, pulse);
    svg.append(g);
  }
  const legend = make("div", "legend");
  legend.append(elemen("span", "Ethernet"), elemen("span", "Wi-Fi"));
  map.append(svg, legend);
  devices.forEach(([name, id], i) => {
    const point = make("button", "node");
    point.id = "dev" + i;
    point.style.left = (100 + 250 * (i >= 6 ? i - 5 : i % 3)) / 7 + "%";
    point.style.top = (70 + 150 * Math.floor(i / 3)) / 4.4 + "%";
    point.append(icon(id), elemen("span", name));
    point.onclick = () => {
      endRun();
      sim.selected = i;
      renderLab();
    };
    map.append(point);
  });
  $("wan").onclick = () => selectRoute(false);
  $("lan").onclick = () => selectRoute(true);
  $("run").onclick = () => {
    if (sim.timer) {
      endRun();
      renderLab();
      return;
    }
    advance(0);
  };
}
function endRun() {
  clearTimeout(sim.timer);
  sim.timer = null;
  sim.stage = -1;
}
function selectRoute(local) {
  endRun();
  sim.local = local;
  sim.selected = local ? 3 : 0;
  renderLab();
}
function itinerary() {
  return sim.local ? [7, 5, 4, 3] : [7, 5, 4, 2, 1, 0];
}
function advance(i) {
  const path = itinerary();
  sim.selected = path[i];
  sim.stage = i;
  sim.timer = i < path.length - 1 ? setTimeout(() => advance(i + 1), 1250) : null;
  renderLab();
}
function renderLab() {
  if (!$("dev0")) drawNetwork();
  const route = itinerary(),
    idx = sim.selected,
    chosen = devices[idx],
    done = sim.stage === route.length - 1;
  $("map").setAttribute("aria-label", t("networkLabel"));
  $("map").setAttribute("role", "group");
  $("wan").setAttribute("aria-pressed", String(!sim.local));
  $("lan").setAttribute("aria-pressed", String(sim.local));
  devices.forEach((_, i) => {
    const b = $("dev" + i);
    b.setAttribute("aria-pressed", String(i === idx));
    b.classList.toggle("visited", route.slice(0, sim.stage + 1).includes(i));
  });
  for (const [a, b] of edges) {
    const edge = $("edge" + a + "-" + b),
      pos = route.indexOf(a);
    const on = pos >= 0 && route[pos + 1] === b;
    edge.classList.toggle("chosen", on);
    edge.classList.toggle("passed", on && sim.stage > pos);
    edge.classList.toggle("moving", on && sim.stage === pos);
  }
  const run = $("run");
  run.replaceChildren(
    icon(sim.timer ? "pause" : "play"),
    t(sim.timer ? "stop" : done ? "again" : "play"),
  );
  $("progress").textContent =
    sim.stage < 0
      ? "Laptop → " + devices[route.at(-1)][0]
      : (done ? t("arrived") : t("step") + " " + (sim.stage + 1) + " / " + route.length) +
        " · " +
        chosen[0];
  const pane = $("inspect"),
    code = make("div", "nodeId", t("device") + " 0" + (idx + 1));
  pane.replaceChildren(
    code,
    icon(chosen[1]),
    elemen("h2", chosen[0]),
    make("div", "deviceIP", t("demo") + " · " + chosen[2]),
    elemen("p", chosen[3 + bahasa.indexOf(lang)]),
  );
  const sequence = make("div", "sequence");
  route.forEach((i, j) => {
    const step = make("button", i === idx ? "current" : "", devices[i][0]);
    step.onclick = () => $("dev" + i).click();
    if (j) sequence.append(icon("next"));
    sequence.append(step);
  });
  pane.append(elemen("h3", t("route")), sequence);
}

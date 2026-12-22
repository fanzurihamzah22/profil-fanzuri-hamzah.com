const view = document.querySelector("main").dataset.view;
let loadState = db ? "loading" : "loadError";
const oldAnchors = {
  "#koleksi": "karya.html",
  "#kontak": "kontak.html",
  "#kirim": "kontak.html#kirim",
};
if (view === "about" && oldAnchors[location.hash])
  location.replace(oldAnchors[location.hash]);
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
function profil(p) {
  username = p.instagram;
  document.title = p.nama + " | " + p.profesi;
  $("nama").textContent = p.panggilan;
  $("logo").textContent = p.panggilan + ".";
  $("author").textContent = "© " + p.nama;
  $("intro").textContent = p.intro;
  $("bio").textContent = p.bio;
  $("foto").alt = p.nama;
  if (p.foto) $("foto").src = media(p.foto);
  $("tags").replaceChildren(
    ...p.keahlian
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => elemen("span", x)),
  );
  $("edit").href =
    "https://www.instagram.com/" + username + "/";
  if (p.cv) {
    const a = elemen("a", t("cv"));
    a.className = "btn";
    a.id = "cvLink";
    a.href = media(p.cv) + "?download=CV.pdf";
    $("intro").nextElementSibling.append(a);
  }
  const schema = document.querySelector('[type="application/ld+json"]');
  const meta = JSON.parse(schema.textContent);
  Object.assign(meta.mainEntity, {
    name: p.nama,
    jobTitle: p.profesi,
    sameAs: [$("edit").href],
  });
  schema.textContent = JSON.stringify(meta);
  document.querySelector("meta[name=description]").content = p.intro;
}
function koleksi(rows) {
  for (const jenis of jenisKonten) {
    const items = rows.filter((x) => x.jenis === jenis);
    if (!items.length) continue;
    const block = document.createElement("section"),
      list = document.createElement("div");
    block.id = jenis.toLowerCase();
    block.append(elemen("h2", t(jenis)), list);
    for (const item of items) {
      const box = document.createElement("details"),
        title = elemen("summary", item.judul);
      if (item.periode) title.append(elemen("small", item.periode));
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
  intro: $("intro")?.textContent.trim(),
  bio: $("bio")?.textContent.trim(),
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
};
terapkan();
if (db) {
  hasil(db.from("fh_profil").select("*").eq("id", 1).single())
    .then((p) => {
      publik = p;
      terapkan();
    })
    .catch(console.error);
  if (view === "work" || view === "photos") ambilDaftar();
  db.rpc("fh_hitung").then(({ error }) => {
    if (error) console.warn(error.message);
  });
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
          err.code === "P0001"
            ? err.message.includes("Tunggu")
              ? "wait"
              : "check"
            : "failed",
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
    daftar = await hasil(
      db
        .from(foto ? "fh_galeri" : "fh_konten")
        .select("*")
        .eq("terbit", true)
        .order(foto ? "tanggal" : "dibuat", { ascending: false }),
    );
    loadState = "";
  } catch {
    loadState = "loadError";
  }
  terapkan();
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
  for (const row of rows) {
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
    card.onclick = () => {
      $("fullPhoto").src = img.src;
      $("fullPhoto").alt = row.judul;
      $("caption").textContent = row.judul;
      $("desc").textContent = row.isi;
      dlg.showModal();
    };
    $("galeri").append(card);
    if (observer) observer.observe(card);
    else load(card);
  }
}

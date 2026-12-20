let username = "fanzurihamzah22";
const $ = (id) => document.getElementById(id);
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(username);
    $("copy").textContent = t("done");
    setTimeout(() => ($("copy").textContent = t("copy")), 1800);
  } catch {
    prompt(t("copy"), username);
  }
};
document.addEventListener("scroll", () => {
  let current = "beranda";
  for (const s of document.querySelectorAll("section"))
    if (s.getBoundingClientRect().top < innerHeight * 0.5)
      current = s.closest("#koleksi") ? "koleksi" : s.id;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    current = "kontak";
  for (const a of document.querySelectorAll("nav a"))
    a.classList.toggle("active", a.hash === "#" + current);
});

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
  $("mail").href = $("edit").href =
    "https://www.instagram.com/" + username + "/";
  $("mail").textContent = "@" + username + " ↗";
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
    sameAs: [$("mail").href],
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
  if (rows.length) {
    const a = elemen("a", t("work"));
    a.href = "#koleksi";
    document
      .querySelector("nav")
      .insertBefore(a, document.querySelector("nav").lastElementChild);
  }
}
const isiAwal = {
  intro: $("intro").textContent.trim(),
  bio: $("bio").textContent.trim(),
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
  hasil(
    db
      .from("fh_konten")
      .select("*")
      .eq("terbit", true)
      .order("dibuat", { ascending: false }),
  )
    .then((rows) => {
      daftar = rows;
      terapkan();
    })
    .catch(console.error);
  db.rpc("fh_hitung").then(({ error }) => {
    if (error) console.warn(error.message);
  });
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

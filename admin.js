const $ = (id) => document.getElementById(id);
let profilAktif,
  editId = null;
const info = (s) => ($("status").textContent = s);
function tab(id) {
  document
    .querySelectorAll("section")
    .forEach((el) => (el.hidden = el.id !== id));
  document
    .querySelectorAll("[data-tab]")
    .forEach((el) => el.classList.toggle("active", el.dataset.tab === id));
  info("");
}
for (const el of document.querySelectorAll("[data-tab]"))
  el.onclick = () => tab(el.dataset.tab);
for (const jenis of jenisKonten)
  $("item").elements.jenis.add(new Option(jenis, jenis));
pasangBahasa($("biodata"), ["profesi", "intro", "bio", "keahlian"]);
pasangBahasa($("item"), ["judul", "periode", "isi"]);
function isiForm(form, data) {
  isiBahasa(form, data);
  for (const el of form.elements) {
    if (!el.name || !(el.name in data)) continue;
    if (el.type === "checkbox") el.checked = data[el.name];
    else el.value = data[el.name];
  }
}
function aksi(label, fn) {
  const el = elemen("button", label);
  el.type = "button";
  if (label === "Hapus") el.className = "danger";
  el.onclick = async () => {
    el.disabled = true;
    try {
      await fn();
    } catch (e) {
      info(e.message);
    } finally {
      el.disabled = false;
    }
  };
  return el;
}
function submit(id, fn) {
  const form = $(id);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    btn.disabled = true;
    info("Memproses…");
    try {
      await fn(Object.fromEntries(new FormData(form)), form);
    } catch (err) {
      info("Gagal. " + err.message);
    } finally {
      btn.disabled = false;
    }
  };
}
function tampilkan(rows, box, tabel) {
  box.replaceChildren();
  if (!rows.length) box.append(elemen("p", "Belum ada data."));
  for (const r of rows) {
    const card = elemen("article", "");
    card.className = "card";
    const actions = elemen("div", "");
    actions.className = "flex";
    if (tabel === "fh_konten") {
      card.append(
        elemen("small", r.jenis + " · " + (r.terbit ? "Terbit" : "Draf")),
        elemen("h2", r.judul),
        elemen("p", r.periode),
      );
      actions.append(
        aksi("Edit", () => {
          editId = r.id;
          isiForm($("item"), r);
          $("formTitle").textContent = "Edit konten";
          $("item").scrollIntoView();
        }),
      );
    } else {
      card.append(
        elemen("small", new Date(r.dibuat).toLocaleString("id-ID")),
        elemen("h2", r.nama),
        elemen("p", r.email),
        elemen("p", r.isi),
      );
    }
    actions.append(
      aksi("Hapus", async () => {
        if (!confirm("Hapus data ini secara permanen?")) return;
        await hasil(
          db.from(tabel).delete().eq("id", r.id).select("id").single(),
        );
        if (editId === r.id) $("item").reset();
        await muat();
        info("Data dihapus.");
      }),
    );
    card.append(actions);
    box.append(card);
  }
}
async function muat() {
  const [items, pesan, stats] = await Promise.all([
    hasil(
      db.from("fh_konten").select("*").order("dibuat", { ascending: false }),
    ),
    hasil(
      db.from("fh_pesan").select("*").order("dibuat", { ascending: false }),
    ),
    hasil(
      db
        .from("fh_statistik")
        .select("*")
        .order("hari", { ascending: false })
        .limit(366),
    ),
  ]);
  tampilkan(items, $("list"), "fh_konten");
  tampilkan(pesan, $("inbox"), "fh_pesan");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  $("stats").replaceChildren();
  for (const [label, value] of [
    ["Tayangan hari ini", stats.find((r) => r.hari === today)?.tayangan || 0],
    ["Konten terbit", items.filter((r) => r.terbit).length],
    ["Pesan masuk", pesan.length],
  ]) {
    const card = elemen("div", label);
    card.className = "card";
    card.append(elemen("strong", value));
    $("stats").append(card);
  }
  grafik(stats, today);
}
async function masuk() {
  $("out").hidden = false;
  if (!(await hasil(db.rpc("fh_is_admin")))) {
    await db.auth.signOut({ scope: "local" });
    $("out").hidden = true;
    throw Error("Akun tidak memiliki izin admin.");
  }
  profilAktif = await hasil(db.from("fh_profil").select("*").single());
  isiForm($("biodata"), profilAktif);
  await muat();
  $("login").hidden = true;
  $("login").reset();
  $("panel").hidden = false;
  tab(location.hash === "#pesan" ? "pesan" : "ringkas");
}
submit("login", async (data) => {
  await hasil(db.auth.signInWithPassword(data));
  await masuk();
});
$("out").onclick = async () => {
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) info(error.message);
  else location.reload();
};
$("item").onreset = () => {
  editId = null;
  $("formTitle").textContent = "Tambah konten";
};
submit("item", async (data, form) => {
  data.terjemahan = bacaBahasa(form);
  data.terbit = form.elements.terbit.checked;
  const table = db.from("fh_konten");
  await hasil(
    (editId ? table.update(data).eq("id", editId) : table.insert(data))
      .select("id")
      .single(),
  );
  form.reset();
  await muat();
  info("Konten tersimpan.");
});
submit("password", async (data, form) => {
  await hasil(db.auth.updateUser({ password: data.baru }));
  form.reset();
  info("Kata sandi diubah.");
});
submit("biodata", async (data, form) => {
  data.terjemahan = bacaBahasa(form);
  const storage = db.storage.from("fh-media"),
    baru = [],
    lama = [];
  try {
    for (const key of ["foto", "cv"]) {
      const file = $(key).files[0];
      const reset = $(key === "foto" ? "resetFoto" : "hapusCv").checked;
      if (file && reset)
        throw Error("Pilih unggah atau hapus untuk " + key + ".");
      if (!file && !reset) continue;
      if (profilAktif[key]) lama.push(profilAktif[key]);
      data[key] = null;
      if (file) {
        const ext = {
          "application/pdf": "pdf",
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        }[file.type];
        if (!ext || (key === "cv") !== (ext === "pdf") || file.size > 5242880)
          throw Error("Periksa jenis dan ukuran file " + key + ".");
        const path = crypto.randomUUID() + "." + ext;
        await hasil(storage.upload(path, file));
        baru.push(path);
        data[key] = path;
      }
    }
    profilAktif = await hasil(
      db.from("fh_profil").update(data).eq("id", 1).select().single(),
    );
  } catch (e) {
    if (baru.length) await storage.remove(baru);
    throw e;
  }
  form.reset();
  isiForm(form, profilAktif);
  info("Profil tersimpan. Muat ulang halaman publik untuk melihat perubahan.");
  if (lama.length && (await storage.remove(lama)).error)
    info("Profil tersimpan. Periksa file lama di Storage.");
});
async function mulai() {
  if (!db)
    return info(
      "Supabase belum terhubung. Isi SUPABASE_URL dan SUPABASE_KEY di config.js sesuai README.md.",
    );
  $("login").hidden = false;
  info("");
  if ((await hasil(db.auth.getSession())).session) await masuk();
}
mulai().catch((e) => info(e.message));

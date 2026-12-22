const $ = (id) => document.getElementById(id);
let profilAktif,
  editId = null;
const info = (s) => ($("status").textContent = s);
function tab(id) {
  document.querySelectorAll("section").forEach((el) => (el.hidden = el.id !== id));
  document
    .querySelectorAll("[data-tab]")
    .forEach((el) => el.classList.toggle("active", el.dataset.tab === id));
  info("");
  if (id === "album") muatFoto();
}
for (const el of document.querySelectorAll("[data-tab]")) el.onclick = () => tab(el.dataset.tab);
for (const jenis of jenisKonten) {
  $("item").elements.jenis.add(new Option(jenis, jenis));
  $("filter").add(new Option(jenis, jenis));
}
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
    const btn = form.querySelector("button.primary");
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
          if (saving) return;
          $("item").reset();
          editId = r.id;
          editing = r;
          setFields(r.jenis);
          showFiles();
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
      actions.append(balasEmail(r));
    }
    actions.append(
      aksi("Hapus", async () => {
        if (saving && tabel === "fh_konten") return;
        if (!confirm("Hapus data ini beserta lampirannya secara permanen?")) return;
        await hasil(db.from(tabel).delete().eq("id", r.id).select("id").single());
        if (editId === r.id) $("item").reset();
        await muat();
        const cleaned = tabel !== "fh_konten" || (await removeDocs(r.lampiran || []));
        info(cleaned ? "Data dihapus." : "Data dihapus. Periksa sisa file di bucket fh-karya.");
      }),
    );
    card.append(actions);
    box.append(card);
  }
}
async function muat() {
  const [items, pesan, stats] = await Promise.all([
    hasil(db.from("fh_konten").select("*").order("dibuat", { ascending: false })),
    hasil(db.from("fh_pesan").select("*").order("dibuat", { ascending: false })),
    hasil(db.from("fh_statistik").select("*").order("hari", { ascending: false }).limit(366)),
  ]);
  $("filter").onchange = () =>
    tampilkan(
      items.filter((x) => !$("filter").value || x.jenis === $("filter").value),
      $("list"),
      "fh_konten",
    );
  $("filter").onchange();
  tampilkan(pesan, $("inbox"), "fh_pesan");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  $("stats").replaceChildren();
  for (const [label, value] of [
    ["Tayangan hari ini", stats.find((r) => r.hari === today)?.tayangan || 0],
    ["Unduhan CV hari ini", stats.find((r) => r.hari === today)?.unduhan_cv || 0],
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
// V5. Baris lama tanpa lampiran tetap bisa dikelola.
let editing = null,
  saving = false;
const itemForm = $("item");
function setFields(kind) {
  const cert = kind === "Sertifikasi",
    project = kind === "Portofolio";
  for (const [id, enabled] of [
    ["credential", cert],
    ["project", project],
    ["docs", cert || project],
  ]) {
    $(id).hidden = $(id).disabled = !enabled;
  }
  const input = $("newDocs");
  input.value = "";
  input.multiple = project;
  input.accept = "image/jpeg,image/webp,image/png" + (cert ? ",application/pdf" : "");
  $("fileHelp").textContent = cert
    ? "Satu JPG, PNG, WebP atau PDF hingga 5 MB. Berkas baru menggantikan berkas lama."
    : "Hingga 6 gambar JPG, PNG atau WebP. Maksimal 5 MB per file. Gambar pertama menjadi sampul.";
  $("picked").textContent = "";
  itemForm.elements.jenis.disabled = !!editing?.lampiran?.length;
}
itemForm.elements.jenis.onchange = (e) => setFields(e.target.value);
$("newDocs").onchange = () =>
  ($("picked").textContent = Array.from($("newDocs").files, (f) => f.name).join(" • "));
function showFiles() {
  $("oldDocs").replaceChildren();
  (editing?.lampiran || []).forEach((path, i) => {
    const tag = elemen("label", ""),
      check = document.createElement("input");
    check.type = "checkbox";
    check.value = path;
    tag.append(check, " Lepas file " + (i + 1) + " (" + path.split(".").pop() + ")");
    const link = aksi("Lihat", async () => {
      const blob = await hasil(db.storage.from("fh-karya").download(path));
      const url = URL.createObjectURL(blob);
      const a = elemen("a", "");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
    const row = elemen("div", "");
    row.className = "flex";
    row.append(tag, link);
    $("oldDocs").append(row);
  });
  if (editing?.lampiran?.length)
    $("oldDocs").append(
      elemen("p", "Lepas semua lampiran lalu simpan jika ingin mengganti kategori."),
    );
}
itemForm.onreset = (e) => {
  if (saving) {
    e.preventDefault();
    return;
  }
  editId = editing = null;
  $("formTitle").textContent = "Tambah konten";
  setFields(jenisKonten[0]);
  showFiles();
};
function begin(kind) {
  if (saving) return;
  itemForm.reset();
  $("filter").value = kind;
  $("filter").onchange();
  itemForm.elements.jenis.value = kind;
  setFields(kind);
  itemForm.elements.judul.focus();
}
$("addProject").onclick = () => begin("Portofolio");
$("addCert").onclick = () => begin("Sertifikasi");
async function removeDocs(paths) {
  if (!paths.length) return true;
  try {
    return !(await db.storage.from("fh-karya").remove(paths)).error;
  } catch {
    return false;
  }
}
async function validateDocs(files, cert) {
  const result = [];
  for (const f of files) {
    const ext = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "application/pdf": "pdf",
    }[f.type];
    if (!ext || (ext === "pdf" && !cert) || f.size > 5242880 || !f.size)
      throw Error("Periksa format dan ukuran setiap berkas.");
    if (ext === "pdf") {
      if (!((await f.slice(0, 5).text()) === "%PDF-")) throw Error("PDF tidak valid.");
    } else {
      const img = await createImageBitmap(f);
      img.close();
    }
    result.push({ path: crypto.randomUUID() + "." + ext, file: f });
  }
  return result;
}
submit("item", async (data, form) => {
  if (saving) return;
  const id = editId,
    kind = form.elements.jenis.value,
    cert = kind === "Sertifikasi",
    project = kind === "Portofolio";
  const files = cert || project ? Array.from($("newDocs").files) : [];
  const old = editing?.lampiran || [];
  const deleteSet = new Set(
    Array.from($("oldDocs").querySelectorAll(":checked"), (el) => el.value),
  );
  const keep = cert && files.length ? [] : old.filter((path) => !deleteSet.has(path));
  if (keep.length + files.length > (cert ? 1 : 6)) throw Error("Jumlah lampiran melebihi batas.");
  data.jenis = kind;
  data.terjemahan = bacaBahasa(form);
  data.terbit = form.elements.terbit.checked;
  data.berlaku = data.berlaku || null;
  for (const key of ["penerbit", "nomor", "verifikasi", "teknologi"])
    data[key] = (data[key] || "").trim();
  const added = [];
  saving = true;
  form.inert = true;
  let sent = false;
  try {
    for (const { path, file } of await validateDocs(files, cert)) {
      await hasil(db.storage.from("fh-karya").upload(path, file, { cacheControl: "60" }));
      added.push(path);
    }
    data.lampiran = keep.concat(added);
    const table = db.from("fh_konten");
    sent = true;
    const response = await (id ? table.update(data).eq("id", id) : table.insert(data))
      .select("id")
      .single();
    if (response.error) {
      sent = !response.status || response.status >= 500;
      throw Error(response.error.message);
    }
  } catch (e) {
    if (!sent) await removeDocs(added);
    if (sent)
      throw Error("Respons server belum pasti. Muat ulang dan cek daftar sebelum mencoba lagi.");
    throw e;
  } finally {
    saving = false;
    form.inert = false;
  }
  form.reset();
  const cleaned = await removeDocs(old.filter((path) => !keep.includes(path)));
  if ($("filter").value) $("filter").value = kind;
  try {
    await muat();
  } catch {
    info("Konten sudah tersimpan. Muat ulang untuk melihat daftar terbaru.");
    return;
  }
  info(cleaned ? "Konten tersimpan." : "Konten tersimpan. Periksa file lama di bucket fh-karya.");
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
      if (file && reset) throw Error("Pilih unggah atau hapus untuk " + key + ".");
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
    profilAktif = await hasil(db.from("fh_profil").update(data).eq("id", 1).select().single());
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

// Satu penerima saja, tanpa header atau parameter dari input pengunjung.
function balasEmail(row) {
  const wrap = elemen("details", "");
  wrap.className = "reply";
  wrap.append(elemen("summary", "Balas via email"));
  const email = row.email.trim();
  const valid = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(email);
  if (!valid) {
    wrap.append(elemen("p", "Periksa alamat ini secara manual sebelum membalas."));
    return wrap;
  }
  const subject = elemen("input", ""),
    body = elemen("textarea", "");
  const field = (label, el) => {
    const l = elemen("label", label);
    l.append(el);
    return l;
  };
  subject.value = "Balasan untuk pesan di website Fanzuri Hamzah";
  subject.maxLength = 120;
  body.rows = 6;
  body.value =
    "Halo " +
    row.nama.replace(/[\r\n]+/g, " ").trim() +
    ",\n\nTerima kasih sudah menghubungi saya.\n\nSalam,\n" +
    profilAktif.nama;
  const buttons = elemen("div", "");
  buttons.className = "flex";
  const open = (useGmail) => {
    const query =
      "subject=" + encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(body.value);
    const url = useGmail
      ? "https://mail.google.com/mail/?view=cm&fs=1&to=" +
        encodeURIComponent(email) +
        "&su=" +
        encodeURIComponent(subject.value) +
        "&body=" +
        encodeURIComponent(body.value)
      : "mailto:" + email + "?" + query;
    if (url.length > 1950) {
      info("Draf panjang. Salin balasan lalu tempel di aplikasi email.");
      return;
    }
    if (useGmail) window.open(url, "_blank", "noopener,noreferrer");
    else location.href = url;
  };
  buttons.append(
    aksi("Aplikasi email", () => open(false)),
    aksi("Gmail ↗", () => open(true)),
    aksi("Salin balasan", async () => {
      try {
        await navigator.clipboard.writeText(body.value);
        info("Balasan disalin.");
      } catch {
        body.focus();
        body.select();
        info("Tekan Ctrl+C untuk menyalin.");
      }
    }),
  );
  wrap.append(
    elemen("p", "Kepada " + email),
    field("Subjek", subject),
    field("Isi balasan", body),
    buttons,
    elemen(
      "p",
      "Periksa penerima dan pilih Kirim di aplikasi email. Draf tidak disimpan di dashboard. Gmail akan menerima alamat dan isi draf saat dibuka.",
    ),
  );
  return wrap;
}

const albumForm = $("uploadForm");
let editFoto = null;
pasangBahasa(albumForm, ["judul", "isi"]);
albumForm.onreset = () => {
  editFoto = null;
  $("gambar").required = true;
  $("photoTitle").textContent = "Tambah foto";
  $("fileNote").textContent = "Pilih foto yang boleh dipublikasikan.";
};
async function hapusBerkas(path) {
  const { error } = await db.storage.from("fh-kegiatan").remove([path]);
  if (error)
    info("Perubahan disimpan, tetapi file lama belum terhapus. Periksa Storage → fh-kegiatan.");
}
async function muatFoto() {
  const list = $("albumList");
  list.textContent = "Memuat…";
  try {
    const rows = await hasil(
      db.from("fh_galeri").select("*").order("tanggal", { ascending: false }),
    );
    list.textContent = rows.length ? "" : "Belum ada foto.";
    if (!rows.length) return;
    const signed = await hasil(
      db.storage.from("fh-kegiatan").createSignedUrls(
        rows.map((r) => r.path),
        600,
      ),
    );
    const previews = new Map(signed.map((x) => [x.path, x.signedUrl]));
    for (const row of rows) {
      const card = elemen("article", ""),
        buttons = elemen("div", ""),
        img = document.createElement("img");
      buttons.className = "flex";
      card.className = "card";
      img.loading = "lazy";
      img.alt = row.judul;
      if (previews.get(row.path)) img.src = previews.get(row.path);
      buttons.append(
        aksi("Edit", () => {
          albumForm.reset();
          editFoto = row;
          isiForm(albumForm, row);
          $("gambar").required = false;
          $("photoTitle").textContent = "Edit foto";
          $("fileNote").textContent = "Biarkan file kosong untuk mempertahankan foto lama.";
          albumForm.scrollIntoView();
        }),
        aksi("Hapus", async () => {
          if (!confirm("Hapus foto ini dan keterangannya?")) return;
          await hasil(
            db
              .from("fh_galeri")
              .delete()
              .eq("id", row.id)
              .eq("path", row.path)
              .select("id")
              .single(),
          );
          if (editFoto?.id === row.id) albumForm.reset();
          info("Foto dihapus.");
          await hapusBerkas(row.path);
          await muatFoto();
        }),
      );
      card.append(
        img,
        elemen("small", row.tanggal + " · " + (row.terbit ? "Terbit" : "Draf")),
        elemen("h2", row.judul),
        buttons,
      );
      list.append(card);
    }
  } catch (err) {
    list.textContent = "Galeri belum dapat dimuat. Periksa galeri.sql dan koneksi. " + err.message;
  }
}
submit("uploadForm", async (data, form) => {
  const file = $("gambar").files[0],
    old = editFoto;
  data.terjemahan = bacaBahasa(form);
  data.terbit = form.elements.terbit.checked;
  data.judul = data.judul.trim();
  if (!data.judul) throw Error("Isi judul kegiatan.");
  if (file) {
    const ext = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[file.type];
    if (!ext || file.size > 5242880) throw Error("Gunakan JPG, PNG atau WebP maksimal 5 MB.");
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    data.path = crypto.randomUUID() + "." + ext;
    await hasil(db.storage.from("fh-kegiatan").upload(data.path, file, { cacheControl: "60" }));
  } else if (!old) throw Error("Pilih foto terlebih dahulu.");
  const table = db.from("fh_galeri");
  try {
    await hasil(
      (old ? table.update(data).eq("id", old.id).eq("path", old.path) : table.insert(data))
        .select("id")
        .single(),
    );
  } catch (e) {
    if (data.path && e.code) await hapusBerkas(data.path);
    throw e;
  }
  form.reset();
  info("Foto tersimpan.");
  if (file && old) await hapusBerkas(old.path);
  await muatFoto();
});

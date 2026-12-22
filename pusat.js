// V6 | Sesi, pesan, dan aktivitas admin. Semua operasi data tunduk pada RLS.
const statusLabels = {
  baru: "Belum dibaca",
  dibaca: "Dibaca",
  dibalas: "Dibalas",
  lama: "Sebelum V6",
};
const dateWIB = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});
function wibDay() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(new Date());
}
function glyph(name) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
    use = document.createElementNS(node.namespaceURI, "use");
  node.classList.add("ico");
  node.setAttribute("viewBox", "0 0 24 24");
  node.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#ic-" + name);
  node.append(use);
  return node;
}
function node6(tag, cls, text = "") {
  const el = elemen(tag, text);
  el.className = cls;
  return el;
}
function collapseNav() {
  $("navigation").classList.remove("open");
  $("navToggle").setAttribute("aria-expanded", "false");
}
let pendingFactor = null,
  channel = null,
  timer = null,
  sessionUser = null;
const mfa = () => db.auth.mfa;
async function logout() {
  clearInterval(timer);
  clearEnrollment();
  if (channel) db.removeChannel(channel).catch(() => {});
  $("panel").hidden = true;
  try {
    await hasil(db.auth.signOut({ scope: "local" }));
    location.reload();
  } catch {
    $("abortLogin").hidden = false;
    info("Keluar belum berhasil. Coba lagi atau tutup tab ini.");
  }
}
async function readyForAdmin() {
  const factors = await hasil(mfa().listFactors());
  const aal = await hasil(mfa().getAuthenticatorAssuranceLevel());
  if (
    aal.currentLevel !== "aal2" &&
    (factors.all.some((x) => x.status === "verified") || aal.nextLevel === "aal2")
  ) {
    if (!factors.totp.length)
      throw Error(
        "Gunakan faktor yang didukung atau hubungi pemilik proyek untuk memulihkan akses.",
      );
    $("factor").replaceChildren(
      ...factors.totp.map((x, i) => new Option(x.friendly_name || "Autentikator " + (i + 1), x.id)),
    );
    $("factorLabel").hidden = factors.totp.length < 2;
    $("verifyLogin").hidden = false;
    $("loginCode").focus();
    return false;
  }
  $("verifyLogin").hidden = true;
  const session = await hasil(db.auth.getSession());
  sessionUser = session.session?.user?.id;
  return true;
}
function clearEnrollment() {
  pendingFactor = null;
  $("qr").removeAttribute("src");
  $("confirmEnroll").hidden = true;
  $("confirmEnroll").reset();
}
async function showFactors() {
  const data = await hasil(mfa().listFactors());
  $("mfaInfo").textContent = data.totp.length
    ? "Aktif. Login berikutnya memerlukan kode dari aplikasi autentikator."
    : "Belum aktif. Tambahkan kode sekali pakai untuk melindungi akses admin.";
  $("enroll").hidden = !!pendingFactor || data.totp.length > 0;
  $("factorList").replaceChildren();
  for (const factor of data.all.filter((f) => f.factor_type === "totp" && f.id !== pendingFactor)) {
    const verified = factor.status === "verified";
    const row = node6("div", "factorRow");
    const remove = aksi(verified ? "Nonaktifkan" : "Batalkan pendaftaran", async () => {
      if (
        !confirm(
          verified
            ? "Hapus faktor ini? Jika ini satu-satunya faktor, login akan cukup dengan kata sandi."
            : "Hapus pendaftaran yang belum selesai?",
        )
      )
        return;
      await hasil(mfa().unenroll({ factorId: factor.id }));
      if (verified) await hasil(db.auth.refreshSession());
      await showFactors();
      info("Pengaturan autentikator diperbarui.");
    });
    row.append(
      elemen(
        "span",
        (factor.friendly_name || "Autentikator") + (verified ? "" : " · Belum dikonfirmasi"),
      ),
      remove,
    );
    $("factorList").append(row);
  }
}
function setupSecurity() {
  submit("verifyLogin", async () => {
    const code = $("loginCode").value;
    $("loginCode").value = "";
    await hasil(mfa().challengeAndVerify({ factorId: $("factor").value, code }));
    await masuk();
  });
  $("enroll").onclick = async () => {
    $("enroll").disabled = true;
    try {
      const data = await hasil(
        mfa().enroll({
          factorType: "totp",
          issuer: "Fanzuri",
          friendlyName: "Profil Fanzuri " + Date.now().toString().slice(-6),
        }),
      );
      pendingFactor = data.id;
      const qr = data.totp.qr_code;
      // Gunakan QR lokal dari Auth. Jangan meneruskan secret ke layanan pihak ketiga.
      $("qr").src = qr.startsWith("data:image/svg+xml;utf-8,<")
        ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr.slice(qr.indexOf(",") + 1))
        : qr;
      $("confirmEnroll").hidden = false;
      $("enroll").hidden = true;
      info("");
    } catch (e) {
      info("Gagal memulai. Periksa TOTP di Supabase Auth. " + e.message);
    } finally {
      $("enroll").disabled = false;
    }
  };
  $("cancelEnroll").onclick = async () => {
    try {
      if (pendingFactor) await hasil(mfa().unenroll({ factorId: pendingFactor }));
    } catch {
      info("Periksa pendaftaran yang belum dikonfirmasi.");
    } finally {
      clearEnrollment();
      showFactors().catch((e) => info(e.message));
    }
  };
  submit("confirmEnroll", async () => {
    if (!pendingFactor) return;
    const code = $("enrollCode").value;
    $("enrollCode").value = "";
    $("cancelEnroll").disabled = true;
    try {
      await hasil(mfa().challengeAndVerify({ factorId: pendingFactor, code }));
      clearEnrollment();
      if (!(await hasil(db.rpc("fh_is_admin")))) return logout();
      await showFactors();
      info("2FA aktif. Gunakan kode aplikasi saat login berikutnya.");
    } finally {
      $("cancelEnroll").disabled = false;
    }
  });
}

// Pertahankan node formulir balasan yang sedang diketik saat sinyal baru tiba.
let mails = [],
  mailRequest = 0,
  mailReady = false;
const mailCards = new Map();
function mailCard(r) {
  const card = node6("article", "card mail");
  const head = node6("div", "mailHead");
  const date = elemen("small", dateWIB.format(new Date(r.dibuat)) + " WIB");
  const select = elemen("select", "");
  select.setAttribute("aria-label", "Status pesan dari " + r.nama);
  for (const [code, label] of Object.entries(statusLabels)) {
    const opt = new Option(label, code);
    opt.disabled = code === "lama";
    select.add(opt);
  }
  select.onchange = async () => {
    const next = select.value;
    select.disabled = true;
    try {
      await hasil(
        db.from("fh_pesan").update({ status: next }).eq("id", r.id).select("id").single(),
      );
      await syncMail();
      info("Status pesan diperbarui.");
    } catch (e) {
      select.value = mails.find((x) => x.id === r.id)?.status || r.status;
      info(e.message);
    } finally {
      select.disabled = false;
    }
  };
  head.append(date, select);
  const actions = node6("div", "flex");
  actions.append(
    balasEmail(r),
    aksi("Hapus", async () => {
      if (!confirm("Hapus pesan ini secara permanen?")) return;
      await hasil(db.from("fh_pesan").delete().eq("id", r.id).select("id").single());
      await syncMail();
      info("Pesan dihapus.");
    }),
  );
  card.append(
    head,
    elemen("h2", r.nama),
    elemen("p", r.email),
    node6("p", "messageBody", r.isi),
    actions,
  );
  return card;
}
function filterMail() {
  const key = $("searchMail").value.trim().toLowerCase(),
    s = $("mailFilter").value;
  let count = 0;
  for (const row of mails) {
    const show =
      (!s || s === row.status) &&
      (!key || [row.nama, row.email, row.isi].some((v) => v.toLowerCase().includes(key)));
    mailCards.get(row.id).hidden = !show;
    if (show) count++;
  }
  $("mailCount").textContent =
    count + " dari " + mails.length + " pesan · Tandai Dibalas setelah mengirim email.";
}
async function syncMail() {
  const request = ++mailRequest;
  let start = 0;
  const incoming = new Map();
  while (true) {
    const response = await db
      .from("fh_pesan")
      .select("*", { count: "exact" })
      .order("dibuat", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + 299);
    if (response.error) throw response.error;
    const rows = response.data;
    for (const row of rows) incoming.set(row.id, row);
    start += rows.length;
    if (!rows.length || start >= (response.count ?? start)) break;
  }
  if (request !== mailRequest) return;
  for (const [key, card] of mailCards)
    if (!incoming.has(key)) {
      card.remove();
      mailCards.delete(key);
    }
  mails = [...incoming.values()];
  let newCount = 0;
  for (const row of [...mails].reverse()) {
    if (!mailCards.has(row.id)) {
      if (mailReady && row.status === "baru") newCount++;
      const card = mailCard(row);
      mailCards.set(row.id, card);
      $("inbox").prepend(card);
    }
    const card = mailCards.get(row.id);
    card.dataset.status = row.status;
    card.querySelector("select").value = row.status;
  }
  mailReady = true;
  const unread = mails.filter((x) => x.status === "baru").length;
  $("badge").textContent = unread;
  $("badge").hidden = !unread;
  if ($("mailValue")) $("mailValue").textContent = unread;
  if (newCount) {
    $("notify").hidden = false;
    $("notify").textContent = newCount + " pesan baru · Buka kotak masuk →";
  }
  filterMail();
}
let signalVersion = null,
  connected = false;
async function checkMail() {
  try {
    const { versi } = await hasil(db.from("fh_sinyal").select("versi").eq("id", 1).single());
    if (signalVersion !== versi) {
      await syncMail();
      signalVersion = versi;
    }
    setConnection(connected ? "Realtime" : "Cek berkala", connected);
  } catch {
    setConnection("Koneksi terputus", false);
  }
}
function setConnection(text, live) {
  $("connect").textContent = text;
  $("connect").classList.toggle("online", live);
}
function startRealtime() {
  if (timer) return;
  const fallback = () => {
    connected = false;
    setConnection("Cek berkala", false);
  };
  fallback();
  // Pemeriksaan berkala tetap berjalan bila Realtime mati atau koneksi pulih.
  timer = setInterval(() => {
    if (!document.hidden) checkMail();
  }, 45000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkMail();
  });
  try {
    channel = db
      .channel("fh-inbox-v6")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "fh_sinyal" }, checkMail)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          connected = true;
          setConnection("Realtime", true);
          checkMail();
        } else fallback();
      });
  } catch {
    fallback();
  }
}
const objects6 = {
  fh_pesan: "Pesan",
  fh_profil: "Profil",
  fh_konten: "Konten",
  fh_galeri: "Foto kegiatan",
};
const verbs6 = {
  INSERT: "Ditambahkan",
  DELETE: "Dihapus",
  UPDATE: "Diperbarui",
  baru: "Ditandai belum dibaca",
  dibaca: "Ditandai dibaca",
  dibalas: "Ditandai dibalas",
};
let logCursor = null,
  logVersion = 0;
async function loadLog(more = false) {
  const ticket = ++logVersion;
  try {
    let q = db.from("fh_aktivitas").select("*").order("id", { ascending: false }).limit(31);
    if (more && logCursor) q = q.lt("id", logCursor);
    const rows = await hasil(q);
    if (ticket !== logVersion) return;
    if (!more) $("history").replaceChildren();
    for (const r of rows.slice(0, 30)) {
      const row = node6("div", "historyRow");
      row.append(
        elemen("span", dateWIB.format(new Date(r.waktu))),
        elemen("b", objects6[r.objek] + " · " + r.entri.slice(0, 8)),
        elemen("span", verbs6[r.aksi] || r.aksi),
        elemen("small", sessionUser === r.pelaku ? "Saya" : r.pelaku.slice(0, 8)),
      );
      $("history").append(row);
      logCursor = r.id;
    }
    if (!$("history").children.length)
      $("history").textContent = "Belum ada aktivitas sejak pembaruan V6.";
    $("moreLog").hidden = rows.length <= 30;
  } catch (e) {
    info(e.message);
  }
}
function initV6() {
  setupSecurity();
  $("navToggle").onclick = () => {
    $("navToggle").setAttribute("aria-expanded", String($("navigation").classList.toggle("open")));
  };
  $("notify").onclick = () => {
    $("mailFilter").value = "";
    $("searchMail").value = "";
    filterMail();
    tab("pesan");
  };
  $("mailFilter").onchange = $("searchMail").oninput = filterMail;
  $("refreshLog").onclick = () => loadLog();
  $("moreLog").onclick = () => loadLog(true);
  for (const [id, fn] of [
    ["refresh", muat],
    ["refreshMail", syncMail],
  ]) {
    $(id).onclick = async () => {
      $(id).disabled = true;
      info("");
      try {
        await fn();
      } catch (e) {
        info(e.message);
      } finally {
        $(id).disabled = false;
      }
    };
  }
  if (db)
    db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && !$("panel").hidden) {
        $("panel").hidden = true;
        location.reload();
      }
    });
}

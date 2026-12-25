// Urutan setiap baris: Indonesia, English, Deutsch.
const bahasa = ["id", "en", "de"];
let lang = "id";
try {
  const saved = localStorage.getItem("fh-lang");
  if (bahasa.includes(saved)) lang = saved;
} catch {}
const kata = {
  home: ["Beranda", "Home", "Start"],
  about: ["Tentang saya", "About me", "Über mich"],
  contact: ["Kontak", "Contact", "Kontakt"],
  hello: ["Halo, saya", "Hi, I’m", "Hallo, ich bin"],
  personal: ["Profil pribadi", "Personal profile", "Mein Profil"],
  reach: ["Hubungi saya", "Contact me", "Kontakt aufnehmen"],
  more: ["Kenalan dulu", "Get to know me", "Kurz vorgestellt"],
  chat: ["Mari ngobrol!", "Let’s talk!", "Schreib mir!"],
  invite: [
    "Ingin berkenalan atau berdiskusi seputar jaringan komputer? Hubungi saya lewat Instagram.",
    "Want to get in touch or discuss networking? Message me on Instagram.",
    "Du möchtest mich kennenlernen oder über Netzwerke sprechen? Schreib mir auf Instagram.",
  ],
  copy: ["Salin username", "Copy username", "Nutzernamen kopieren"],
  done: ["Tersalin ✓", "Copied ✓", "Kopiert ✓"],
  private: ["Kirim pesan pribadi", "Send a private message", "Private Nachricht senden"],
  name: ["Nama", "Name", "Name"],
  email: ["Email balasan", "Reply email", "E-Mail für die Antwort"],
  message: ["Pesan", "Message", "Nachricht"],
  privacy: [
    "Nama, email, dan pesan disimpan untuk dibaca oleh pengelola situs.",
    "Your name, email and message are saved for the site owner to read.",
    "Name, E-Mail-Adresse und Nachricht werden für den Seitenbetreiber gespeichert.",
  ],
  send: ["Kirim pesan ↗", "Send message ↗", "Nachricht senden ↗"],
  sending: ["Mengirim…", "Sending…", "Wird gesendet…"],
  sent: [
    "Pesan terkirim. Terima kasih!",
    "Message sent. Thank you!",
    "Nachricht gesendet. Vielen Dank!",
  ],
  failed: [
    "Pengiriman gagal. Coba lagi atau hubungi lewat Instagram.",
    "Could not send your message. Try again or contact me on Instagram.",
    "Senden fehlgeschlagen. Versuche es erneut oder schreib mir auf Instagram.",
  ],
  wait: [
    "Tunggu satu menit sebelum mengirim lagi.",
    "Please wait a minute before sending again.",
    "Bitte warte eine Minute vor dem nächsten Versuch.",
  ],
  check: [
    "Periksa nama, email dan isi pesan.",
    "Check your name, email and message.",
    "Überprüfe Name, E-Mail-Adresse und Nachricht.",
  ],
  top: ["Kembali ke atas", "Back to top", "Nach oben"],
  cv: ["Unduh CV", "Download CV", "Lebenslauf herunterladen"],
  portfolio: ["Portofolio Proyek","Project Portfolio","Projektportfolio"],
  view10: ["Lihat portofolio","View portfolio","Portfolio ansehen"],
  other10: ["Proyek lainnya","More projects","Weitere Projekte"],
  pdf10: ["Unduh portofolio (PDF)","Download portfolio (PDF)","Portfolio herunterladen (PDF)"],
  work: ["Pendidikan dan Pengalaman", "Education and Experience", "Ausbildung und Erfahrung"],
  open: ["Buka tautan ↗", "Open link ↗", "Link öffnen ↗"],
  Pendidikan: ["Pendidikan", "Education", "Ausbildung"],
  Pengalaman: ["Pengalaman", "Experience", "Berufserfahrung"],
  Sertifikasi: ["Sertifikasi", "Certifications", "Zertifikate"],
  Portofolio: ["Portofolio", "Portfolio", "Portfolio"],
  Artikel: ["Artikel", "Articles", "Artikel"],
};
Object.assign(kata, {
  skills: ["Keahlian", "Skills", "Fähigkeiten"],
  next: ["Foto berikutnya", "Next photo", "Nächstes Foto"],
  prev: ["Foto sebelumnya", "Previous photo", "Vorheriges Foto"],
  dark: ["Mode gelap", "Dark theme", "Dunkler Modus"],
  light: ["Mode terang", "Light theme", "Heller Modus"],
  menu: ["Menu navigasi", "Navigation menu", "Navigationsmenü"],
  read: ["Baca selengkapnya", "Read more", "Mehr lesen"],
  less: ["Tampilkan lebih sedikit", "Show less", "Weniger anzeigen"],
  summary: [
    "Saya merancang dan mengelola jaringan komputer agar koneksi tetap stabil, aman, dan efisien.",
    "I design and manage computer networks to keep connections reliable, secure and efficient.",
    "Ich plane und betreue Computernetzwerke für stabile, sichere und effiziente Verbindungen.",
  ],
  photos: ["Foto Kegiatan", "Activity photos", "Fotogalerie"],
  loading: ["Memuat…", "Loading…", "Wird geladen…"],
  empty: [
    "Belum ada konten yang diterbitkan.",
    "Nothing published yet.",
    "Noch keine Einträge veröffentlicht.",
  ],
  noPhotos: [
    "Belum ada foto yang diterbitkan.",
    "No photos published yet.",
    "Noch keine Fotos veröffentlicht.",
  ],
  loadError: [
    "Gagal memuat data. Muat ulang untuk mencoba lagi.",
    "Unable to load. Reload to retry.",
    "Laden fehlgeschlagen. Bitte neu laden.",
  ],
  close: ["Tutup", "Close", "Schließen"],
  photoError: ["Foto tidak tersedia", "Image unavailable", "Foto nicht verfügbar"],
});
const t = (key) => kata[key][bahasa.indexOf(lang)];
function lokal(row, fields) {
  const next = { ...row };
  for (const key of fields) {
    const value = row.terjemahan?.[lang]?.[key];
    if (typeof value === "string" && value.trim()) next[key] = value;
  }
  return next;
}
let publik = null,
  daftar = [];
function terapkan() {
  document.documentElement.lang = lang;
  $("bahasa").value = lang;
  $("bahasa").setAttribute("aria-label", { id: "Bahasa", en: "Language", de: "Sprache" }[lang]);
  updateTheme();
  $("toggle").setAttribute("aria-label", t("menu"));
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  for (const [sel, key] of Object.entries({
    "#kontak .eyebrow": "contact",
    "#kontak h1": "chat",
    "#pesan": "invite",
    "#copy": "copy",
    "#kirim h3": "private",
    "#kirim label:nth-of-type(1)": "name",
    "#kirim label:nth-of-type(2)": "email",
    "#kirim label:nth-of-type(3)": "message",
    "#kirim p": "privacy",
    "#kirim button": "send",
  })) {
    const node = document.querySelector(sel);
    if (!node) continue;
    const txt = [...node.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (txt) txt.textContent = t(key);
  }
  const out = document.querySelector("#kirim output");
  if (out?.dataset.key) out.textContent = t(out.dataset.key);

  document.querySelectorAll("nav [data-page]").forEach((a) => (a.textContent = t(a.dataset.page)));
  const p = lokal(publik, ["profesi", "intro", "bio", "keahlian"]);
  if (view === "about") {
    profil(p);
  } else document.title = t(view) + " | " + p.nama;
  $("author").textContent = "© " + p.nama;
  $("logo").textContent = p.panggilan + ".";
  username = p.instagram;
  $("edit").href = "https://www.instagram.com/" + username + "/";
  $("edit").querySelector("span").textContent = "@" + username;
  if ($("mail")) {
    $("mail").href = $("edit").href;
    $("mail").textContent = "@" + username + " ↗";
  }
  if (document.querySelector(".pageHead")) {
    document.querySelector(".pageHead h1").textContent = t(view);
    document.querySelector(".pageHead .eyebrow").textContent = p.nama;
  }
  if (view === "work" || view === "photos") {
    revealObserver?.disconnect();
    const box = $(view === "work" ? "koleksi" : "galeri");
    box.replaceChildren();
    if (loadState || !daftar.length)
      box.append(elemen("p", t(loadState || (view === "work" ? "empty" : "noPhotos"))));
    else if (view === "work") koleksi(daftar.map((r) => lokal(r, ["judul", "periode", "isi"])));
    else tampilFoto(daftar.map((r) => lokal(r, ["judul", "isi"])));
  }
  if (view === "lab") renderLab();
  if (view === "portfolio" || view === "project") render10();
  page7(p);
  reveal();
}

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
  private: [
    "Kirim pesan pribadi",
    "Send a private message",
    "Private Nachricht senden",
  ],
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
  top: ["Kembali ke atas ↑", "Back to top ↑", "Nach oben ↑"],
  cv: ["Unduh CV ↓", "Download CV ↓", "Lebenslauf herunterladen ↓"],
  work: ["Karya & riwayat", "Work & background", "Projekte & Werdegang"],
  open: ["Buka tautan ↗", "Open link ↗", "Link öffnen ↗"],
  Pendidikan: ["Pendidikan", "Education", "Ausbildung"],
  Pengalaman: ["Pengalaman", "Experience", "Berufserfahrung"],
  Sertifikasi: ["Sertifikasi", "Certifications", "Zertifikate"],
  Portofolio: ["Portofolio", "Portfolio", "Portfolio"],
  Artikel: ["Artikel", "Articles", "Artikel"],
};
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
  $("bahasa").setAttribute(
    "aria-label",
    { id: "Bahasa", en: "Language", de: "Sprache" }[lang],
  );
  for (const [sel, key] of Object.entries({
    'nav a[href="#beranda"]': "home",
    'nav a[href="#tentang"]': "about",
    'nav a[href="#kontak"]': "contact",
    "#beranda .eyebrow": "personal",
    "#beranda h1": "hello",
    '#beranda a[href="#kontak"]': "reach",
    '#beranda a[href="#tentang"]': "about",
    "#tentang .eyebrow": "more",
    "#tentang h2": "about",
    "#kontak .eyebrow": "contact",
    "#kontak h2": "chat",
    "#pesan": "invite",
    "#copy": "copy",
    "#kirim h3": "private",
    "#kirim label:nth-of-type(1)": "name",
    "#kirim label:nth-of-type(2)": "email",
    "#kirim label:nth-of-type(3)": "message",
    "#kirim p": "privacy",
    "#kirim button": "send",
    "footer a": "top",
  })) {
    const node = document.querySelector(sel);
    const txt = [...node.childNodes].find(
      (n) => n.nodeType === 3 && n.textContent.trim(),
    );
    if (txt) txt.textContent = t(key);
  }
  const out = document.querySelector("#kirim output");
  if (out.dataset.key) out.textContent = t(out.dataset.key);
  document.querySelector('nav a[href="#koleksi"]')?.remove();
  $("koleksi").replaceChildren();
  $("cvLink")?.remove();
  if (publik) profil(lokal(publik, ["profesi", "intro", "bio", "keahlian"]));
  koleksi(daftar.map((r) => lokal(r, ["judul", "periode", "isi"])));
}

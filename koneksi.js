const db =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL) &&
  SUPABASE_KEY.startsWith("sb_publishable_")
    ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { storage: sessionStorage, detectSessionInUrl: false },
      })
    : null;
const jenisKonten = [
  "Pendidikan",
  "Pengalaman",
  "Sertifikasi",
  "Portofolio",
  "Artikel",
];
async function hasil(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
function elemen(tag, isi) {
  const el = document.createElement(tag);
  el.textContent = isi;
  return el;
}
function media(path) {
  return db.storage.from("fh-media").getPublicUrl(path).data.publicUrl;
}

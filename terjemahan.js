function pasangBahasa(form, fields) {
  const ref =
    form.querySelector("button.primary").closest(".flex") ||
    form.querySelector("button.primary");
  const detail = elemen("details", "");
  detail.className = "translations";
  detail.append(
    elemen("summary", "Terjemahan Inggris dan Jerman"),
    elemen(
      "p",
      "Kosongkan kolom untuk memakai teks asli. Jika teks asli sudah berbahasa Inggris, isi versi Indonesianya di sini.",
    ),
  );
  for (const [kode, nama] of [
    ["en", "English"],
    ["de", "Deutsch"],
    ["id", "Indonesia (opsional)"],
  ]) {
    const group = elemen("details", "");
    group.className = "translations";
    group.append(elemen("summary", nama));
    for (const field of fields) {
      const label = elemen("label", field[0].toUpperCase() + field.slice(1));
      const el = document.createElement(
        ["intro", "bio", "isi"].includes(field) ? "textarea" : "input",
      );
      el.dataset.lang = kode;
      el.dataset.field = field;
      el.lang = kode;
      if (el.tagName === "TEXTAREA") el.rows = 5;
      label.append(el);
      group.append(label);
    }
    detail.append(group);
  }
  ref.before(detail);
}
function isiBahasa(form, data) {
  for (const el of form.querySelectorAll("[data-lang]"))
    el.value = data.terjemahan?.[el.dataset.lang]?.[el.dataset.field] || "";
}
function bacaBahasa(form) {
  const result = {};
  for (const el of form.querySelectorAll("[data-lang]")) {
    const { lang, field } = el.dataset;
    if (el.value.trim()) (result[lang] ??= {})[field] = el.value.trim();
  }
  return result;
}

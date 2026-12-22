function dataGrafik(rows, hari, range) {
  const bulanan = range === 12;
  const hitung = new Map();
  for (const r of rows) {
    if (r.hari > hari) continue;
    const key = bulanan ? r.hari.slice(0, 7) : r.hari;
    hitung.set(key, (hitung.get(key) || 0) + Number(r.tayangan));
  }
  const akhir = new Date(hari + "T00:00:00Z");
  const fmt = (d, opts) => new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...opts }).format(d);
  return Array.from({ length: range }, (_, i) => {
    const d = new Date(akhir),
      delta = i - range + 1;
    if (bulanan) d.setUTCMonth(d.getUTCMonth() + delta, 1);
    else d.setUTCDate(d.getUTCDate() + delta);
    const key = d.toISOString().slice(0, bulanan ? 7 : 10);
    return {
      key,
      angka: hitung.get(key) || 0,
      pendek: fmt(d, bulanan ? { month: "short" } : { day: "numeric", month: "short" }),
      label: fmt(d, {
        day: bulanan ? undefined : "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  });
}
function grafik(rows, hari) {
  const target = $("days"),
    pilih = $("rentang");
  function gambar() {
    const metric = $("metrik").value,
      unit = metric === "tayangan" ? "tayangan" : "unduhan CV";
    const n = Number(pilih.value),
      seri = dataGrafik(
        rows.map((r) => ({ hari: r.hari, tayangan: r[metric] || 0 })),
        hari,
        n,
      );
    const total = seri.reduce((s, r) => s + r.angka, 0);
    const peak = Math.max(...seri.map((r) => r.angka));
    const nf = new Intl.NumberFormat("id-ID");
    const keterangan = elemen("p", seri[0].label + " – " + seri.at(-1).label + " · WIB");
    const ringkas = elemen("strong", nf.format(total) + " " + unit);
    const detail = elemen("output", "");
    detail.className = "readout";
    const scroll = elemen("div", "");
    scroll.className = "scroll";
    const grafik = elemen("div", "");
    grafik.className = "bars";
    grafik.style.minWidth = (n === 30 ? 750 : n * 48) + "px";
    const tabel = document.createElement("details");
    tabel.append(elemen("summary", "Rincian angka"));
    const show = (i) => {
      const r = seri[i];
      detail.textContent = r.label + " · " + nf.format(r.angka) + " " + unit;
      [...grafik.children].forEach((el, j) => el.classList.toggle("picked", j === i));
    };
    seri.forEach((r, i) => {
      const b = elemen("button", "");
      b.type = "button";
      b.title = r.label + " · " + r.angka + " " + unit;
      b.setAttribute("aria-label", b.title);
      b.onfocus = b.onmouseenter = b.onclick = () => show(i);
      const bar = elemen("span", "");
      bar.style.height = (peak ? (r.angka / peak) * 85 : 0) + "%";
      bar.className = r.angka ? "fill" : "zero";
      const label = elemen("small", n === 30 ? String(Number(r.key.slice(-2))) : r.pendek);
      b.append(bar, label);
      grafik.append(b);
      tabel.append(elemen("div", b.title));
    });
    scroll.append(grafik);
    target.replaceChildren(ringkas, keterangan, detail, scroll, tabel);
    if (!total) target.append(elemen("p", "Belum ada " + unit + " tercatat pada rentang ini."));
    show(n - 1);
    scroll.scrollLeft = scroll.scrollWidth;
  }
  $("metrik").onchange = pilih.onchange = gambar;
  gambar();
}

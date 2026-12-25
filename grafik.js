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
const pageNames = {
  about: "Tentang saya",
  work: "Pendidikan dan Pengalaman",
  lab: "Lab jaringan",
  photos: "Foto kegiatan",
  contact: "Kontak",
  project: "Portofolio dan detail proyek",
  terminal: "Terminal",
  blog: "Blog",
  article: "Artikel",
  misi: "Misi jaringan",
};
const deviceNames = { desktop: "Desktop", hp: "HP", tablet: "Tablet" };
const fmt6 = (n) => Number(n).toLocaleString("id-ID");
const tones = ["#245ee8", "#09a99b", "#f3a638"];
let graphVersion = 0,
  currentReport = null;
function renderStats(rows, items, today) {
  $("today").textContent = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  const day = rows.find((r) => r.hari === today);
  $("stats").replaceChildren();
  for (const [label, value, name] of [
    ["Tayangan hari ini", day?.tayangan || 0, "eye"],
    ["Unduhan CV hari ini", day?.unduhan_cv || 0, "unduh"],
    ["Konten terbit", items.filter((r) => r.terbit).length, "brief"],
    ["Belum dibaca", mails.filter((x) => x.status === "baru").length, "pesan"],
  ]) {
    const card = node6(name === "pesan" ? "button" : "div", "card kpi");
    const number = elemen("strong", fmt6(value));
    if (name === "pesan") {
      number.id = "mailValue";
      card.onclick = () => {
        $("mailFilter").value = "baru";
        $("searchMail").value = "";
        filterMail();
        tab("pesan");
      };
    }
    card.append(glyph(name), elemen("span", label), number);
    $("stats").append(card);
  }
}
function plot(report) {
  const cv = $("metrik").value === "unduhan_cv",
    unit = cv ? "unduhan CV" : "tayangan";
  const series = cv ? report.cv : report.views;
  const peak = Math.max(1, ...series.map((r) => r.angka));
  const step = Math.max(1, Math.ceil(peak / 4)),
    max = step * 4;
  const caption = node6("div", "caption6"),
    readout = node6("span", "readout");
  caption.append(
    elemen("b", fmt6(series.reduce((s, r) => s + r.angka, 0)) + " " + unit),
    elemen("span", series[0].label + " – " + series.at(-1).label + " · WIB"),
    readout,
  );
  const chart = node6("div", "line6"),
    axis = node6("div", "axis6");
  for (let i = 4; i >= 0; i--) axis.append(elemen("span", fmt6(i * step)));
  const frame = node6("div", "frame6");
  const coords = series.map((r, i) => [
    (i * 1000) / (series.length - 1),
    200 - (200 * r.angka) / max,
  ]);
  const route = coords.map((pair) => pair.join(",")).join(" ");
  frame.innerHTML =
    '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="blue6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#478bff" stop-opacity=".32"/><stop offset="1" stop-color="#478bff" stop-opacity=".015"/></linearGradient></defs><polygon fill="url(#blue6)" points="0,200 ' +
    route +
    ' 1000,200"/><polyline fill="none" stroke="#245ee8" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="' +
    route +
    '"/></svg>';
  const details = node6("details", "daily6");
  details.append(elemen("summary", "Rincian angka"));
  series.forEach((r, i) => {
    const b = node6("button", "point6");
    b.type = "button";
    const text = r.label + " · " + fmt6(r.angka) + " " + unit;
    b.setAttribute("aria-label", text);
    b.style.left = coords[i][0] / 10 + "%";
    b.style.top = coords[i][1] / 2 + "%";
    b.onclick =
      b.onfocus =
      b.onmouseenter =
        () => {
          readout.textContent = text;
          frame.querySelector(".picked")?.classList.remove("picked");
          b.classList.add("picked");
        };
    frame.append(b);
    details.append(elemen("div", text));
    const skip = series.length === 30 ? 5 : series.length === 12 ? 2 : 1;
    if (i % skip === 0 || i === series.length - 1) {
      const label = node6("span", "x6", r.pendek);
      label.style.left = coords[i][0] / 10 + "%";
      if (i % 2 && i !== series.length - 1) label.classList.add("smallSkip");
      frame.append(label);
    }
    if (i === series.length - 1) b.onclick();
  });
  chart.append(axis, frame);
  $("days").replaceChildren(caption, chart, details);
}
function breakdown(report) {
  const sums = (names, key) =>
    Object.entries(names).map(([k, name]) => ({
      name,
      k,
      n: report.detail.filter((r) => r[key] === k).reduce((s, r) => s + Number(r.jumlah), 0),
    }));
  const pages = sums(pageNames, "halaman").sort((a, b) => b.n - a.n),
    devices = sums(deviceNames, "perangkat");
  const total = devices.reduce((s, x) => s + x.n, 0),
    percent = (v) => (total ? (v / total) * 100 : 0);
  const overall = report.views.reduce((s, r) => s + r.angka, 0);
  $("coverage").textContent =
    "Rincian V6 tersedia untuk " +
    fmt6(total) +
    " dari " +
    fmt6(overall) +
    " tayangan pada periode ini. Angka perangkat merupakan perkiraan.";
  $("pages").replaceChildren();
  for (const r of pages) {
    const row = node6("div", "page6"),
      bar = elemen("span", ""),
      fill = elemen("i", "");
    fill.style.width = percent(r.n) + "%";
    bar.append(fill);
    row.append(elemen("div", r.name), bar, elemen("b", fmt6(r.n)));
    $("pages").append(row);
  }
  const donut = node6("div", "donut6"),
    labels = node6("div", "legend6"),
    center = node6("div", "center6");
  center.append(elemen("b", fmt6(total)), elemen("span", "Tayangan"));
  donut.append(center);
  let pos = 0;
  const slices = [];
  devices.forEach((d, i) => {
    const line = elemen("div", ""),
      mark = node6("span", "mark6");
    mark.style.backgroundColor = tones[i];
    const end = pos + percent(d.n);
    slices.push(tones[i] + " " + pos + "% " + end + "%");
    pos = end;
    line.append(
      mark,
      elemen("span", d.name),
      elemen("b", fmt6(d.n)),
      elemen("small", Math.round(percent(d.n)) + "%"),
    );
    labels.append(line);
  });
  if (total) donut.style.background = "conic-gradient(" + slices.join(",") + ")";
  $("devices").replaceChildren(donut, labels);
}
async function grafik(items) {
  const ticket = ++graphVersion;
  const today = wibDay();
  const n = Number($("rentang").value);
  const first = dataGrafik([], today, n)[0].key + (n === 12 ? "-01" : "");
  $("rentang").onchange = () => grafik(items);
  $("metrik").onchange = null;
  currentReport = null;
  $("export").disabled = true;
  $("pages").textContent = $("devices").textContent = $("days").textContent = "Memuat…";
  $("coverage").textContent = "";
  $("articleRows").textContent = "Memuat…";
  $("articleSum").textContent = $("articlePeriod").textContent = "";
  $("allArticles").hidden = true;
  try {
    const {
      tren: rows,
      rincian: detail,
      artikel: articles,
    } = await hasil(db.rpc("fh_rekap", { p_awal: first, p_akhir: today }));
    if (ticket !== graphVersion) return;
    const views = dataGrafik(rows, today, n),
      cv = dataGrafik(
        rows.map((r) => ({ hari: r.hari, tayangan: r.unduhan_cv || 0 })),
        today,
        n,
      );
    const report = { views, cv, first, today, detail, articles };
    articleRanking8(report);
    renderStats(rows, items, today);
    $("metrik").onchange = () => plot(report);
    plot(report);
    breakdown(report);
    currentReport = report;
    $("export").disabled = false;
  } catch (e) {
    if (ticket !== graphVersion) return;
    $("stats").replaceChildren();
    $("articleRows").textContent = "Data belum tersedia.";
    $("days").textContent = "Statistik belum dapat dimuat. Periksa koneksi dan upgrade-v8.sql.";
    $("pages").textContent = $("devices").textContent = "Data belum tersedia.";
  }
}
async function downloadReport(report) {
  if (!window.ExcelJS)
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "exceljs.min.js?v=4.4.0";
      script.onload = resolve;
      script.onerror = () => reject(Error("File exceljs.min.js belum tersedia."));
      document.head.append(script);
    });
  const wb = new ExcelJS.Workbook();
  wb.creator = "Fanzuri Hamzah";
  const title = "Periode " + report.first + " sampai " + report.today + " · WIB";
  function sheet(name, label, head, widths, rows) {
    const ws = wb.addWorksheet(name, {
      views: [{ state: "frozen", ySplit: 4, showGridLines: false }],
    });
    widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
    for (const [r, text] of [
      [1, label],
      [2, title],
    ]) {
      ws.mergeCells(r, 1, r, head.length);
      const cell = ws.getCell(r, 1);
      cell.value = text;
      cell.font = { bold: r === 1, size: r === 1 ? 15 : 11, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: r === 1 ? "FF112744" : "FF2256B2" },
      };
      cell.alignment = { vertical: "middle", indent: 1 };
      ws.getRow(r).height = r === 1 ? 34 : 25;
    }
    ws.getRow(4).values = head;
    for (const line of rows) ws.addRow(line);
    for (let i = 4; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      row.height = 23;
      row.eachCell((cell) => {
        cell.font = { bold: i === 4, color: { argb: i === 4 ? "FFFFFFFF" : "FF18304E" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: i === 4 ? "FF08776F" : i % 2 ? "FFEFF6FB" : "FFFFFFFF" },
        };
        cell.alignment = {
          vertical: "middle",
          horizontal: typeof cell.value === "number" ? "right" : "left",
          indent: 1,
        };
        if (typeof cell.value === "number") cell.numFmt = "#,##0";
      });
    }
    ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: ws.rowCount, column: head.length } };
    return ws;
  }
  // Hanya angka dan kategori yang diizinkan. Tidak ada teks kiriman atau email.
  const trend = sheet(
    "Tren",
    "Statistik website Fanzuri",
    ["Periode", "Tayangan", "Unduhan CV"],
    [31, 21, 22],
    report.views.map((r, i) => [r.label, r.angka, report.cv[i].angka]),
  );
  const last = trend.rowCount;
  const total = trend.addRow([
    "Total",
    ...["B", "C"].map((col, i) => ({
      formula: "SUM(" + col + "5:" + col + last + ")",
      result: (i ? report.cv : report.views).reduce((s, r) => s + r.angka, 0),
    })),
  ]);
  total.font = { bold: true, color: { argb: "FF123655" } };
  total.height = 25;
  const data = Object.entries(pageNames).map(([key, name]) => {
    const parts = Object.keys(deviceNames).map((k) =>
      Number(report.detail.find((r) => r.halaman === key && r.perangkat === k)?.jumlah || 0),
    );
    return [name, ...parts, parts.reduce((a, b) => a + b, 0)];
  });
  const detail = sheet(
    "Rincian",
    "Tayangan per halaman dan perangkat sejak V6",
    ["Halaman", ...Object.values(deviceNames), "Total"],
    [30, 16, 15, 15, 16],
    data,
  );
  const sums = detail.addRow([
    "Total",
    ...["B", "C", "D", "E"].map((col, i) => ({
      formula: "SUM(" + col + "5:" + col + (data.length + 4) + ")",
      result: data.reduce((n, r) => n + r[i + 1], 0),
    })),
  ]);
  sums.font = total.font;
  sums.height = 25;
  const noteRow = data.length + 7;
  detail.mergeCells("A" + noteRow + ":E" + noteRow);
  detail.getCell("A" + noteRow).value =
    "Perangkat diperkirakan dari lebar layar. Data lama hanya masuk di Tren.";
  if (Array.isArray(report.articles)) {
    const articleSheet = sheet(
      "Artikel",
      "Tayangan per artikel sejak V8",
      ["Judul", "Status", "Tayangan", "Hari aktif", "Terakhir (WIB)", "ID artikel"],
      [62, 16, 15, 15, 23, 43],
      report.articles.map((a) => [
        String(a.judul),
        a.terbit ? "Terbit" : "Draf",
        Number(a.jumlah),
        Number(a.hari_aktif),
        a.terakhir || "—",
        String(a.id),
      ]),
    );
    articleSheet.getColumn(1).alignment = { wrapText: true, vertical: "middle" };
    report.articles.forEach(
      (a, i) => (articleSheet.getRow(i + 5).height = 23 * Math.ceil(a.judul.length / 46)),
    );
    const value = report.articles.reduce((v, a) => v + Number(a.jumlah), 0);
    const tot = articleSheet.addRow([
      "Total",
      "",
      report.articles.length
        ? { formula: "SUM(C5:C" + articleSheet.rowCount + ")", result: value }
        : 0,
    ]);
    tot.font = total.font;
    tot.height = 25;
  }
  const name = "Statistik-Fanzuri-" + report.first + "-" + report.today + ".xlsx";
  const blob = new Blob([await wb.xlsx.writeBuffer()], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const a = elemen("a", "");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
document.getElementById("export").onclick = async () => {
  if (!currentReport) return;
  $("export").disabled = true;
  try {
    await downloadReport(currentReport);
    info("Laporan Excel siap. Periksa folder unduhan.");
  } catch (e) {
    info("Ekspor gagal. " + e.message);
  } finally {
    $("export").disabled = !currentReport;
  }
};

// Data mengikuti periode grafik. Artikel dengan judul yang sama dibedakan oleh UUID.
function articleRanking8({ articles, first, today }) {
  const list = $("articleRows"),
    button = $("allArticles");
  if (!Array.isArray(articles)) {
    list.textContent = "Jalankan upgrade-v8.sql di Supabase untuk melihat statistik artikel.";
    return;
  }
  const date = (iso) =>
    new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", dateStyle: "medium" }).format(
      new Date(iso + "T00:00:00Z"),
    );
  $("articlePeriod").textContent = date(first) + " – " + date(today) + " · WIB";
  const sum = articles.reduce((x, r) => x + Number(r.jumlah), 0);
  $("articleSum").textContent = fmt6(sum) + " tayangan";
  const peak = Math.max(1, Number(articles[0]?.jumlah || 0));
  let expanded = false;
  function update() {
    list.replaceChildren();
    if (!articles.length) list.textContent = "Belum ada artikel. Buat melalui Konten → + Artikel.";
    for (const [i, row] of articles.slice(0, expanded ? articles.length : 5).entries()) {
      const box = node6("div", "rank8"),
        label = node6("div", "rankTitle"),
        name = elemen(row.terbit ? "a" : "span", row.judul);
      if (row.terbit) {
        name.href = "artikel.html?id=" + encodeURIComponent(row.id);
        name.target = "_blank";
        name.rel = "noopener noreferrer";
      }
      name.title = row.id;
      const track = node6("div", "track8"),
        fill = elemen("div", "");
      fill.style.width = (Number(row.jumlah) / peak) * 100 + "%";
      track.append(fill);
      label.append(
        name,
        elemen(
          "small",
          (row.terbit ? "Terbit" : "Draf") +
            " · " +
            fmt6(row.hari_aktif) +
            " hari aktif" +
            (row.terakhir ? " · Terakhir " + date(row.terakhir) : ""),
        ),
        track,
      );
      box.append(
        elemen("small", String(i + 1).padStart(2, "0")),
        label,
        elemen("strong", fmt6(row.jumlah)),
      );
      list.append(box);
    }
    button.hidden = articles.length <= 5;
    button.textContent = expanded ? "Ringkas daftar" : "Lihat semua (" + articles.length + ")";
  }
  button.onclick = () => {
    expanded = !expanded;
    update();
  };
  update();
}

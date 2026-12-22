// Bengkel kabel. Semua koneksi dan gerakan hanya berlangsung di browser.
const bengkel = (() => {
  const by = (id) => document.getElementById(id),
    L = (id, en, de) => ({ id, en, de })[lang];
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const colors = ["#ff821d", "#26b965", "#2481ff", "#b86538"];
  const wireColor = (i) => colors[Math.floor(i / 2)];
  const names = () => [
    L("Putih-oranye", "White-orange", "Weiß-orange"),
    L("Oranye", "Orange", "Orange"),
    L("Putih-hijau", "White-green", "Weiß-grün"),
    L("Hijau", "Green", "Grün"),
    L("Putih-biru", "White-blue", "Weiß-blau"),
    L("Biru", "Blue", "Blau"),
    L("Putih-cokelat", "White-brown", "Weiß-braun"),
    L("Cokelat", "Brown", "Braun"),
  ];
  const standards = { B: [0, 1, 2, 5, 4, 3, 6, 7], A: [2, 3, 0, 5, 4, 1, 6, 7] };
  const schemes = ["BB", "AA", "AB", "BA"];
  const emptyEnd = () => ({
    step: 0,
    pins: Array(8).fill(-1),
    order: [0, 1, 2, 3, 4, 5, 6, 7],
    undo: [],
  });
  const blank = () => ({
    page: 0,
    end: 0,
    type: "BB",
    ends: [emptyEnd(), emptyEnd()],
    tested: false,
    links: Array(6).fill(-1),
  });
  let s = blank(),
    selected = -1,
    busy = false,
    scan = -1,
    note = "",
    drag = null,
    guide = true,
    stored = true,
    infoOpen = false;
  const key = "fh-cable-1";
  const validArray = (v, len, limit) =>
    Array.isArray(v) &&
    v.length === len &&
    v.every((x) => Number.isInteger(x) && x >= -1 && x < limit) &&
    new Set(v.filter((x) => x >= 0)).size === v.filter((x) => x >= 0).length;
  try {
    const a = JSON.parse(localStorage.getItem(key));
    if (
      a &&
      schemes.includes(a.type) &&
      [0, 1, 2].includes(a.page) &&
      [0, 1].includes(a.end) &&
      validArray(a.links, 6, 8) &&
      Array.isArray(a.ends) &&
      a.ends.length === 2 &&
      a.ends.every(
        (e) =>
          [0, 1, 2, 3, 4].includes(e.step) &&
          validArray(e.pins, 8, 8) &&
          (e.step < 3 || !e.pins.includes(-1)) &&
          validArray(e.order, 8, 8) &&
          !e.order.includes(-1),
      )
    ) {
      s = a;
      s.ends.forEach((e) => (e.undo = []));
      s.tested = !!s.tested && s.ends.every((e) => e.step === 4);
    }
  } catch {
    stored = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      stored = false;
    }
  }
  const end = () => s.ends[s.end];
  const crimped = () => s.ends.every((e) => e.step === 4);
  const spec = (i = s.end) => standards[s.type[i]];
  const mismatch = (i) =>
    spec(i)
      .map((w, k) => (s.ends[i].pins[k] === w ? 0 : k + 1))
      .filter(Boolean);
  const pass = () => s.tested && crimped() && !mismatch(0).length && !mismatch(1).length;
  const wireMap = () => s.ends[0].pins.map((w) => s.ends[1].pins.indexOf(w) + 1);
  const goal = () => spec(0).map((w) => spec(1).indexOf(w) + 1);
  const tag = (i) => L("Ujung ", "End ", "Ende ") + (i ? "B" : "A");
  const types = (i) => (i[0] === i[1] ? "Straight" : "Crossover") + " · " + i[0] + "–" + i[1];
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icon = (k) =>
    `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
      {
        reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
        cable: '<path d="M5 3h14v12h-4v3H9v-3H5Zm3 0v5m4-5v5m4-5v5m-4 10v4"/>',
        scan: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
        rack: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M5 14h1m3 0h1m4-4h5v4h-5Z"/>',
        check: '<path d="m4 12 5 5L20 6"/>',
        back: '<path d="M3 9h12a6 6 0 1 1 0 12h-4M9 3 3 9l6 6"/>',
        arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
      }[k]
    }</svg>`;
  const btn = (id, text, dis = false, style = "") =>
    `<button type="button" class="${style}" id="${id}" ${dis || busy ? "disabled" : ""}>${text}</button>`;
  const rect = (x, y, w, h, r, c, st = "none", extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${st}" ${extra}/>`;
  const txt = (x, y, v, size = 18, c = "#d3e8ff", anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${size}">${v}</text>`;
  const path = (d, c, w, attr = "") =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${attr}/>`;
  const grad = (id, colors, vert = false) =>
    `<linearGradient id="${id}" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${colors.map((v, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${v}"/>`).join("")}</linearGradient>`;
  function defs() {
    return `<defs>
 ${grad("case", ["#7186a0", "#eaf2ff", "#b6c7dc", "#eff6ff", "#849ab5"])}
 ${grad("jacket", ["#111f6c", "#224ac9", "#5397ff", "#1c67eb", "#1738a5", "#0b2166"])}
 ${grad("gold", ["#8b5215", "#ffc555", "#fff7be", "#f6ba49", "#8e5115"])}
 ${grad("glass", ["#5787a9", "#baeaff", "#6185a5", "#2c587a", "#a6dbef"])}
 ${grad("steel", ["#34425c", "#93aac0", "#445979", "#1a293c"], true)}
 ${grad("face", ["#fafcff", "#d4e0ef", "#96adc8"], true)}
 <pattern id="mat" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 28V0H28" stroke="#759dd4" stroke-width="1" opacity=".16" fill="none"/></pattern>
 <filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#000" flood-opacity=".5"/></filter>
 </defs>`;
  }
  const hit = (id, label, body) =>
    `<g class="handleK" data-k="${id}" tabindex="0" role="button" aria-label="${label}"><title>${label}</title>${body}</g>`;
  const canvas = (
    content,
    label,
  ) => `<svg id="workK" viewBox="0 0 760 488" role="group" aria-label="${label}">${defs()}${rect(0, 0, 760, 488, 0, "url(#mat)")}
 ${range(4, (i) => `<path d="M-7 0H7M0 -7V7" transform="translate(${i % 2 ? 739 : 21} ${i > 1 ? 467 : 21})" stroke="#496387" stroke-width="1.5"/>`)}${content}</svg>`;
  function strand(i, d, w = 17) {
    const c = wireColor(i);
    return (
      path(d, "#081223", w + 4) +
      path(d, c, w) +
      (!(i % 2) ? path(d, "#f7faff", w, 'stroke-dasharray="16 8"') : "") +
      path(d, "#0003", 3, 'transform="translate(5 0)"') +
      path(d, "#fff5", 2.5, 'transform="translate(-4 0)"')
    );
  }
  const slotX = (i) => 380 + (i - 3.5) * 43;
  const looseX = (i) => 380 + (i - 3.5) * 83;
  function wires(move = null) {
    const e = end(),
      insert = e.step >= 3;
    const base = insert ? 243 : 442;
    if (e.step === 0) {
      const ring = range(8, (i) => {
        const a = (Math.PI * i) / 4,
          x = 380 + Math.cos(a) * 39,
          y = 274 + Math.sin(a) * 10;
        return `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="${wireColor(i)}" stroke="${i % 2 ? "#20324a" : "#fff"}" stroke-width="2"/>`;
      });
      return `<g class="jacketK">
         ${rect(320, 270, 120, 390, 9, "url(#jacket)", "#5699f5")}
         <ellipse cx="380" cy="274" rx="60" ry="20" fill="#102656" stroke="#75afff" stroke-width="6"/>
         ${ring}${txt(380, 326, "CAT 6", 19, "#c3dbff")}${txt(380, 351, "U/UTP", 16, "#c3dbff")}
      </g><g class="cutlineK">
         ${path("M292 406H467", "#ffcb6b", 3, 'stroke-dasharray="9 7"')}
         ${path("M470 406H530L560 369H612", "#94bdde", 1.8)}
         ${txt(615, 355, L("Jaket luar", "Jacket", "Mantel"), 19, "#c4d9f4")}
      </g>`;
    }
    const order = e.order;
    let strands = "",
      handles = "";
    for (const w of order) {
      const pin = e.pins.indexOf(w),
        loose = order.indexOf(w),
        used = pin >= 0;
      const x = used ? slotX(pin) : looseX(loose);
      const y = insert ? 83 : used ? 155 : 301;
      const from = 380 + (w - 3.5) * 11;
      if (e.step < 2) {
        const mid = 380 + (Math.floor(w / 2) - 1.5) * 139;
        const k = w % 2 ? 1 : -1;
        let d = `M${from} ${base + 12} Q${mid} 378 ${mid + k * 10} 357`;
        for (let j = 0; j < 4; j++) {
          const sign = j % 2 === 0 ? k : -k;
          d += ` c0 -11 ${-sign * 20} -9 ${-sign * 20} -20`;
        }
        strands += strand(w, d, 15);
        continue;
      }
      const dx = move && w === move.w ? move.x : x,
        dy = move && w === move.w ? move.y : y;
      const d = insert
        ? `M${from} 257 C${from} 210 ${dx} 230 ${dx} 175 V${dy}`
        : `M${from} ${base + 12} C${from} ${base - 65} ${dx} ${dy + 73} ${dx} ${dy}`;
      strands += strand(w, d, insert ? 19 : 17);
      if (!used && !move)
        handles += hit(
          "w" + w,
          names()[w],
          rect(x - 29, y - 19, 58, 79, 17, "#ffffff08", "#91c9f066", 'stroke-width="1.5"') +
            rect(x - 9, y - 4, 18, 6, 2, wireColor(w)) +
            rect(x - 7, y - 6, 14, 4, 1, "#ffcf86") +
            rect(x - 20, y + 17, 40, 23, 7, "#081a33", "#45618a") +
            txt(x, y + 34, ["W/O", "O", "W/G", "G", "W/B", "B", "W/Br", "Br"][w], 14),
        );
    }
    const jacket = `<g class="jacketK">${rect(320, base, 120, 320, 15, "url(#jacket)", "#5699f5")}${rect(320, base, 120, 9, 4, "#83baff", "#2c58b9")}${rect(326, base + 9, 108, 4, 1, "#09287f")}${txt(380, base + 36, "CAT 6", 18, "#c3dbff")}${insert ? txt(380, base + 65, "U/UTP", 15, "#b2d7ff") : ""}</g>`;
    return strands + jacket + handles;
  }
  function head() {
    const e = end(),
      locked = e.step === 4,
      insert = e.step >= 3;
    const top = `<g filter="url(#shadow)">
  ${rect(188, 62, 384, 160, 13, "#254a68", "#b1d9f3", 'stroke-width="3"')}
  ${rect(200, 71, 360, 140, 7, "#152941", "#638cad", 'stroke-width="2"')}
  ${rect(210, 62, 340, 11, 3, "#b8dbfb77")}
  ${range(
    8,
    (i) =>
      rect(slotX(i) - 17, 74, 34, 131, 6, "#09192c", "#4e738d") +
      rect(slotX(i) - 13, 78, 26, 39, 3, "url(#gold)", "#ffdb91") +
      rect(slotX(i) - 11, 85, 22, 4, 1, "#fff1a7"),
  )}
  </g>`;
    const front = `<g>
   ${range(8, (i) => {
     const x = slotX(i),
       id = e.pins[i],
       selectedPin = selected === i,
       shade = selectedPin ? "#ffcf64" : id !== -1 ? "#4ff7c2" : "#76c2fa";
     const layer =
       rect(x - 18, 14, 36, 34, 9, selectedPin ? "#4b3914" : "#0c1b31", shade) +
       txt(x, 38, i + 1, 21, shade) +
       rect(x - 14, locked ? 91 : 77, 28, locked ? 45 : 38, 4, "url(#gold)", "#ffe4a2") +
       path(`M${x - 9} 95h18`, "#ffec98", 4) +
       (id === -1 ? path(`M${x} 134v51`, "#7793af", 2, 'stroke-dasharray="5 5"') : "") +
       rect(
         x - 20,
         12,
         40,
         208,
         6,
         "transparent",
         selectedPin ? "#ffcf64" : "none",
         'stroke-width="3"',
       );
     return e.step === 2
       ? hit(
           "p" + i,
           "Pin " + (i + 1) + " " + (id < 0 ? L("kosong", "empty", "frei") : names()[id]),
           layer,
         )
       : layer;
   })}
   <g pointer-events="none">
   ${rect(188, 62, 384, 163, 13, "#aff3ff0a", "#a3daff", 'stroke-width="3"')}
   ${rect(188, 68, 11, 151, 5, "url(#glass)")}
   ${rect(561, 68, 11, 151, 5, "url(#glass)")}
   ${rect(195, 118, 370, 10, 3, "#b7eeff50", "#ddf8ff88")}
   ${rect(195, 199, 370, 18, 5, "#b7eeff30", "#ddf8ff99")}
   ${rect(245, 207, 270, insert ? 92 : 37, 9, "#5d90af44", "#b5f2ffa8", 'stroke-width="3"')}
   ${rect(268, insert ? 259 : 222, 224, locked ? 24 : 12, 4, locked ? "#88d9ee99" : "#b8edff44", "#d3faffb0")}
   ${range(8, (i) => path(`M${slotX(i) - 18} 78v126`, "#c8f4ff55", 2))}
   </g></g>`;
    return top + '<g id="leadsK">' + wires() + "</g>" + front;
  }
  function jaws() {
    return `<g id="pressK" pointer-events="none">
   <g class="movK">${rect(135, 23, 490, 91, 10, "url(#steel)", "#adc2dc")}${rect(151, 29, 457, 53, 8, "#19283e", "#526987")}
   ${txt(380, 65, "8P8C   •   RJ45", 23, "#d2e7ff")}
   ${range(8, (i) => rect(slotX(i) - 11, 97, 22, 39, 3, "url(#case)", "#15283e"))}</g>
   ${rect(136, 75, 46, 242, 12, "url(#steel)", "#95a9c4")}${rect(578, 75, 46, 242, 12, "url(#steel)", "#95a9c4")}
   ${range(
     2,
     (i) => `<g transform="${i ? "translate(760 0) scale(-1 1)" : ""}"><g class="gripK">
   <path d="M160 279 254 369 115 535" stroke-width="43" stroke="#19293f" fill="none"/>
   <path d="M160 279 254 369 115 535" stroke-width="30" stroke="#95afcb" fill="none"/>
   <path d="M235 392 109 548" stroke-linecap="round" stroke-width="56" stroke="#121c2d"/>
   <path d="M235 392 109 548" stroke-linecap="round" stroke-width="39" stroke="#ff9f32"/>
   </g>${rect(136, 279, 169, 42, 5, "url(#steel)", "#b2c5df")}<circle cx="160" cy="298" r="14" fill="#102139" stroke="#c6e4fc" stroke-width="4"/></g>`,
   )}
   </g>`;
  }
  function drawPlug() {
    return canvas(
      `${txt(36, 95, "8P8C", 20, "#90c8ff", "start")}${txt(36, 124, "RJ45", 20, "#90c8ff", "start")}
     ${path("M40 146H135L177 116", "#7894b9", 1.5)}
     ${txt(724, 96, "T568" + s.type[s.end], 21, "#68f5f9", "end")}${txt(724, 125, "01 → 08", 17, "#aed0ee", "end")}
     ${head()}`,
      L("Konektor dan delapan inti kabel", "Plug and eight conductors", "Stecker und acht Adern"),
    );
  }
  const phases = () => [
    [
      L("Kupas jaket luar", "Strip the jacket", "Mantel absetzen"),
      L(
        "Kabel UTP memiliki empat pasang inti berpilin. Kupas jaket luar secukupnya tanpa melukai isolasi inti.",
        "A UTP cable has four twisted pairs. Strip only the outer jacket. Keep the wire insulation intact.",
        "UTP hat vier verdrillte Paare. Entferne nur den Außenmantel und schone die Aderisolierung.",
      ),
      L("Kupas kabel", "Strip cable", "Abmanteln"),
    ],
    [
      L("Buka pilinan", "Separate the pairs", "Paare trennen"),
      L(
        "Pisahkan pasangan dan luruskan ujungnya. Pertahankan pilinan sedekat mungkin dengan konektor.",
        "Separate the pairs and straighten their tips. Keep the twists as close to the plug as possible.",
        "Trenne die Paare und richte die Enden aus. Erhalte die Verdrillung möglichst nah am Stecker.",
      ),
      L("Luruskan inti", "Straighten wires", "Adern ausrichten"),
    ],
    [
      L("Susun delapan inti", "Arrange all eight wires", "Acht Adern sortieren"),
      L(
        "Seret inti ke pin atau ketuk warna untuk mengisi pin kosong berikutnya. Ketuk pin terisi untuk melepasnya.",
        "Drag a wire to a pin or tap a color to fill the next free pin. Tap a filled pin to remove it.",
        "Ziehe eine Ader auf einen Pin oder tippe eine Farbe für den nächsten freien Pin an. Tippe einen belegten Pin zum Lösen an.",
      ),
      L("Ratakan & masukkan", "Trim & insert", "Kürzen & einführen"),
    ],
    [
      L("Tekan tang crimping", "Crimp the plug", "Stecker crimpen"),
      L(
        "Inti sudah rata dan mencapai ujung kanal. Pastikan jaket ikut masuk di bawah penjepit. Setelah ditekan, konektor tidak dapat dipakai ulang.",
        "The wires reach the channel ends. Check the jacket is under the strain relief. A crimped plug cannot be reused.",
        "Die Adern liegen ganz vorne. Prüfe, dass der Mantel unter der Zugentlastung sitzt. Ein gecrimpter Stecker ist nicht wiederverwendbar.",
      ),
      L("Crimp sekarang", "Crimp now", "Jetzt crimpen"),
    ],
    [
      L("Konektor terpasang", "Plug crimped", "Stecker fertig"),
      L(
        "Kontak logam telah menembus isolasi dan penjepit menahan jaket kabel.",
        "Metal contacts have pierced the insulation and the clamp secures the jacket.",
        "Die Kontakte durchdringen die Isolierung. Die Zugentlastung hält den Mantel.",
      ),
      crimped()
        ? L("Buka LAN tester", "Open tester", "Tester öffnen")
        : L("Rakit ujung lain", "Build the other end", "Anderes Ende montieren"),
    ],
  ];
  function swatch(w) {
    return `<span class="swatchK ${w % 2 ? "" : "stripedK"}" style="--wire:${wireColor(w)}"></span>`;
  }
  function colorGuide() {
    return `<div class="ruleK"><strong>T568${s.type[s.end]} · ${L("Urutan pin", "Pin order", "Pinbelegung")}</strong><button id="guideK">${guide ? L("Sembunyikan", "Hide", "Ausblenden") : L("Tampilkan", "Show", "Einblenden")}</button></div>
   ${
     guide
       ? `<div class="chipsK">${spec()
           .map((v, i) => `<div><b>${i + 1}</b>${swatch(v)}${names()[v]}</div>`)
           .join("")}</div>`
       : ""
   }`;
  }
  function buildPanel() {
    const e = end(),
      [title, desc, action] = phases()[e.step],
      count = e.pins.filter((n) => n !== -1).length;
    const wires = e.order;
    return `<div class="choiceK"><label for="typeK">${L("Skema", "Wiring", "Belegung")}</label><select id="typeK" ${busy ? "disabled" : ""}>${schemes.map((t) => `<option value="${t}" ${s.type === t ? "selected" : ""}>${types(t)}</option>`).join("")}</select></div>
   <div class="endsK">${s.ends.map((x, j) => btn("endK" + j, (x.step === 4 ? "✓ " : "") + tag(j) + " · T568" + s.type[j], false, j === s.end ? "activeK" : "")).join("")}</div>
   <h2>${title}</h2><p>${desc}</p>
   ${
     e.step === 2
       ? `<div class="pickK">${wires.map((w) => `<button data-wire="${w}" ${e.pins.includes(w) || busy ? "disabled" : ""} title="${names()[w]}" aria-label="${names()[w]}">${e.pins.includes(w) ? "✓" : swatch(w)}</button>`).join("")}</div>
   <div class="ruleK"><strong>${count}/8 ${selected !== -1 ? " · Pin " + (selected + 1) : ""}</strong>${btn("undoK", icon("back") + L("Urungkan", "Undo", "Zurück"), !e.undo.length)}</div>`
       : ""
   }
   ${btn("actK", action + icon("arrow"), e.step === 2 && count < 8, "primaryK")}
   ${e.step >= 3 ? btn("cutK", e.step === 4 ? L("Potong & ganti konektor", "Cut off & replace plug", "Stecker ersetzen") : L("Perbaiki urutan", "Adjust order", "Reihenfolge ändern"), false, "ghostK") : ""}
   ${colorGuide()}`;
  }
  function snapshot() {
    const e = end();
    e.undo.push(e.pins.slice());
    if (e.undo.length > 40) e.undo.shift();
  }
  function place(w, p) {
    if (end().step !== 2 || busy) return;
    const e = end(),
      old = e.pins.indexOf(w);
    if (p < 0 || p > 7 || old === p) return;
    snapshot();
    if (old !== -1) e.pins[old] = e.pins[p];
    e.pins[p] = w;
    selected = -1;
    render();
  }
  function selectPin(i) {
    if (end().step !== 2 || busy) return;
    if (end().pins[i] !== -1) {
      snapshot();
      end().pins[i] = -1;
      selected = i;
    } else selected = selected === i ? -1 : i;
    render();
  }
  function changeScheme(t) {
    if (t === s.type) return;
    if (
      s.ends.some((e) => e.step > 0) &&
      !confirm(
        L(
          "Mulai ulang kedua ujung dengan skema baru?",
          "Restart both ends with the new scheme?",
          "Beide Enden mit der neuen Belegung neu starten?",
        ),
      )
    ) {
      render();
      return;
    }
    if (pass()) s.links[0] = s.links[1] = -1;
    s.type = t;
    s.ends = [emptyEnd(), emptyEnd()];
    s.end = 0;
    s.tested = false;
    selected = -1;
    render();
  }
  function cut() {
    const e = end();
    if (
      e.step === 4 &&
      !confirm(
        L(
          "Ganti konektor di ujung ini dan uji ulang?",
          "Replace this plug and test again?",
          "Diesen Stecker ersetzen und erneut prüfen?",
        ),
      )
    )
      return;
    if (pass()) s.links[0] = s.links[1] = -1;
    if (e.step === 4) {
      e.pins = Array(8).fill(-1);
      e.undo = [];
    }
    e.step = 2;
    selected = -1;
    s.tested = false;
    render();
  }
  function shuffle(e) {
    for (let i = 7; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [e.order[i], e.order[j]] = [e.order[j], e.order[i]];
    }
  }
  const wait = (ms) => new Promise((res) => setTimeout(res, reduce() ? 0 : ms));
  async function advance() {
    const e = end();
    if (busy || (e.step === 2 && e.pins.includes(-1))) return;
    if (e.step === 4) {
      if (crimped()) go(1);
      else switchEnd(1 - s.end);
      return;
    }
    const step = e.step;
    busy = true;
    selected = -1;
    render();
    revealBoard();
    const svg = by("workK");
    if (step === 3) {
      svg.insertAdjacentHTML("beforeend", jaws());
      await wait(1460);
    } else {
      if (step === 0) {
        svg.classList.add("peelK");
        await wait(580);
      } else if (step === 1) {
        shuffle(e);
        svg.classList.add("splitK");
        await wait(360);
      } else {
        svg.insertAdjacentHTML(
          "beforeend",
          `<g class="bladeK">${path("M179 155H580", "#f3be60", 2, 'stroke-dasharray="10 6"')}${rect(142, 140, 65, 28, 5, "url(#steel)", "#bdd9e2")}${rect(165, 136, 42, 11, 3, "#ff982a")}</g>`,
        );
        await wait(700);
      }
    }
    e.step++;
    busy = false;
    render();
    if (step === 2) by("workK").classList.add("seatK");
  }
  function revealBoard() {
    const panel = by("workK");
    const y = panel.getBoundingClientRect().top;
    if (y < 86) window.scrollBy({ top: y - 86, behavior: "instant" });
  }
  function switchEnd(i) {
    if (busy) return;
    s.end = i;
    selected = -1;
    note = "";
    render();
  }
  function tester() {
    const checked = s.tested,
      actual = wireMap(),
      needed = goal();
    function unit(remote) {
      const x = remote ? 451 : 65,
        w = 244;
      const leds = range(8, (i) => {
        const n = remote ? actual.indexOf(i + 1) : i,
          live = scan === n,
          on = checked || (scan >= 0 && scan >= n);
        const color = !on ? "#445461" : actual[n] === needed[n] ? "#55ffae" : "#ff7459";
        const y = 165 + i * 32;
        return (
          txt(x + 79, y + 7, i + 1, 20, "#263b50") +
          rect(x + 110, y - 9, 40, 17, 6, "#172637") +
          rect(
            x + 114,
            y - 6,
            32,
            11,
            4,
            color,
            "none",
            on ? 'style="filter:drop-shadow(0 0 4px ' + color + ')"' : "",
          ) +
          (live ? txt(x + 177, y + 6, "◀", 17, "#0a714a") : "")
        );
      });
      return `<g filter="url(#shadow)">${rect(x, 80, w, 374, 24, "url(#face)", "#ebf8ff")}
     ${rect(x + 7, 87, w - 14, 50, 17, "#142b45")}${txt(x + w / 2, 119, remote ? "B   REMOTE" : "A   MASTER", 20, "#b1fbff")}
     ${leds}${txt(x + w / 2, 434, "RJ45   /   8P8C", 15, "#2b4260")}</g>`;
    }
    const links = range(8, (i) => {
      if (!s.tested && !(scan >= i)) return "";
      const y = 165 + 32 * i,
        y2 = 165 + 32 * (actual[i] - 1);
      return path(
        `M309 ${y}C375 ${y} 385 ${y2} 451 ${y2}`,
        actual[i] === needed[i] ? "#50e6c0" : "#ff936b",
        scan === i ? 6 : 2.5,
      );
    });
    return canvas(
      (crimped()
        ? path("M187 89V70Q187 28 242 28H518Q573 28 573 70V89", "#07193f", 25) +
          path("M187 89V70Q187 28 242 28H518Q573 28 573 70V89", "#267dff", 17) +
          rect(167, 52, 40, 40, 6, "url(#steel)") +
          rect(553, 52, 40, 40, 6, "url(#steel)")
        : "") +
        links +
        unit(false) +
        unit(true),
      "LAN tester",
    );
  }
  function testPanel() {
    const wrong = [0, 1].filter((i) => mismatch(i).length);
    const match = wireMap().join() === goal().join();
    return `<div class="subK">${types(s.type)}</div><h2>${!crimped() ? L("Kabel belum siap", "Cable not ready", "Kabel noch nicht fertig") : busy ? L("Menguji pin…", "Testing pins…", "Prüfe Pins…") : pass() ? L("Kabel lulus uji", "Cable passed", "Test bestanden") : s.tested ? L("Periksa susunan", "Check the wiring", "Belegung prüfen") : L("Uji kontinuitas", "Continuity test", "Durchgang testen")}</h2>
   <p>${!crimped() ? L("Crimp kedua ujung sebelum menguji sambungan.", "Crimp both ends before testing.", "Crimpe zuerst beide Enden.") : L("Tester menelusuri pin dari ujung A ke B. Bandingkan jalurnya dengan skema pilihan.", "The tester traces pins from end A to B. Compare the map with the chosen scheme.", "Der Tester verfolgt die Pins von Ende A zu B. Vergleiche sie mit der gewählten Belegung.")}</p>
   <div class="meterK">${[
     ["A", [1, 2, 3, 4, 5, 6, 7, 8]],
     [L("Target", "Target", "Soll"), goal()],
     [L("Hasil", "Result", "Ist"), wireMap()],
   ]
     .map(
       ([label, arr], row) =>
         `<div><strong>${label}</strong>${arr.map((v, i) => `<span class="${row === 2 && (s.tested || scan >= i) ? (v === goal()[i] ? "okK" : "badK") : ""}">${row === 2 && !s.tested && scan < i ? "–" : v}</span>`).join("")}</div>`,
     )
     .join("")}</div>
   ${s.tested ? `<p class="noticeK ${pass() ? "okK" : "badK"}">${pass() ? L("Jalur dan warna sesuai. Sekarang coba pasang kabel ke router.", "Map and colors match. Now connect the router.", "Belegung und Farben stimmen. Schließe den Router an.") : (match ? L("Kontinuitas sesuai, tetapi warna salah. ", "Continuity matches, but colors are wrong. ", "Durchgang stimmt, Farben nicht. ") : "") + wrong.map((i) => tag(i) + " · pin " + mismatch(i).join(", ")).join(" / ")}</p>` : ""}
   ${btn("actK", !crimped() ? L("Lanjut merakit", "Resume build", "Weiterbauen") : pass() ? L("Pasang ke router", "Connect router", "Router verbinden") : L("Jalankan tester", "Run tester", "Test starten"), false, "primaryK")}
   ${s.tested ? wrong.map((i) => btn("fix" + i, L("Perbaiki ", "Repair ", "Reparieren · ") + tag(i), false, "ghostK")).join("") : ""}
   ${pass() ? btn("retestK", L("Uji ulang", "Retest", "Erneut testen"), false, "ghostK") : ""}`;
  }
  async function testCable() {
    if (busy || !crimped()) return;
    if (pass()) s.links[0] = s.links[1] = -1;
    revealBoard();
    busy = true;
    s.tested = false;
    for (scan = 0; scan < 8; scan++) {
      render();
      await wait(295);
    }
    scan = -1;
    busy = false;
    s.tested = true;
    if (pass()) s.links[0] = s.links[1] = -1;
    render();
  }
  // Port 0–4 milik router. Port 5–7 ada pada modem, laptop dan AP.
  const socket = (i) => (i < 5 ? [254 + i * 98, 115] : [174 + (i - 5) * 250, 397]);
  const berth = (i) => [66 + Math.floor(i / 2) * 250 + (i % 2) * 127, 229];
  const cables = ["#4f9aff", "#ffb339", "#31dab0"];
  const device = (i) => ["Modem", "Laptop", "Access Point"][i];
  const nameSocket = (p) => (p < 5 ? "ether" + (p + 1) : device(p - 5));
  function neighbor(p) {
    const j = s.links.indexOf(p);
    return j < 0 ? -1 : s.links[j ^ 1];
  }
  function correct(p) {
    const q = neighbor(p);
    if (q < 0) return false;
    if (p < 5) return q === 5 ? p === 0 : q >= 6 && p > 0;
    return p === 5 ? q === 0 : q >= 1 && q < 5;
  }
  const total = () => [5, 6, 7].filter(correct).length;
  function jack(p) {
    const [x, y] = socket(p),
      occupied = s.links.includes(p),
      active = neighbor(p) !== -1;
    const light = active ? (correct(p) ? "#27ff99" : "#ff941e") : "#556574";
    const pins = range(8, (i) => rect(-20 + i * 5.3, -13, 3, 15, 1, "url(#gold)"));
    const face =
      rect(-39, -34, 78, 67, 6, "url(#steel)", "#485c70") +
      rect(-36, -30, 72, 60, 4, "#dfe5eb") +
      '<path d="M-30 -22H30V14H17V20H11V25H-11V20H-17V14H-30Z" fill="#07101b" stroke="#334865" stroke-width="4"/>' +
      pins +
      rect(-32, 19, 10, 7, 2, light) +
      rect(22, 19, 10, 7, 2, light) +
      rect(
        -43,
        -38,
        86,
        75,
        8,
        "transparent",
        selected >= 0 && !occupied ? "#09b8d3" : "transparent",
        'stroke-width="2.5" class="frameK"',
      );
    return `<g transform="translate(${x} ${y})">${occupied ? face : hit("j" + p, nameSocket(p), face)}</g>`;
  }
  function caseArt() {
    const chassis = `<g filter="url(#shadow)">
    <path d="M45 51 72 22H688L715 51Z" fill="#9fb5ce" stroke="#c3d2dd"/>
    ${rect(44, 46, 672, 136, 12, "url(#face)", "#c9deef")}
    ${rect(51, 51, 658, 122, 9, "#e9f0f6", "#a3b7ce")}
    ${txt(127, 96, "MikroTik", 25, "#1c3951")}
    ${txt(127, 118, "ROUTER • LAB", 13, "#34506e")}
    ${range(11, (i) => rect(72 + i * 10, 137, 5, 20, 2, "#526578"))}
    ${range(5, (i) => txt(socket(i)[0], 73, nameSocket(i), 17, i ? "#24364d" : "#115a93") + txt(socket(i)[0], 168, i ? "LAN" : "WAN", 13, i ? "#324765" : "#115a93"))}
    </g>`;
    const icons = [
      '<rect width="52" height="30" rx="5" fill="none"/><path d="M9 18h5m7 0h5m7 0h10"/>',
      '<path d="M6 29V0h41v29M0 31h53l-4 6H4Z"/>',
      '<path d="M0 8Q26 -13 52 8M8 18Q26 3 44 18M16 28Q26 19 36 28"/><circle cx="26" cy="35" r="2"/>',
    ];
    return (
      chassis +
      range(
        3,
        (i) => `<g transform="translate(${i * 250 + 19} 342)">
     ${rect(0, 0, 222, 112, 15, "url(#steel)", "#62819d")}
     ${rect(5, 5, 212, 102, 12, "#132842", "#456487")}
     <g transform="translate(33 24)" stroke="#70ddff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[i]}</g>
     ${txt(61, 87, device(i), i === 2 ? 15 : 17)}</g>`,
      ) +
      range(8, jack)
    );
  }
  function plug(n, x, y, angle) {
    const color = cables[n >> 1],
      p = s.links[n],
      isOn = p !== -1;
    return hit(
      "u" + n,
      L("Kabel ", "Cable ", "Kabel ") +
        (1 + (n >> 1)) +
        "/" +
        (n % 2 ? "B" : "A") +
        (isOn ? " " + nameSocket(p) : ""),
      `
    <g transform="translate(${x} ${y}) rotate(${angle})">
    ${rect(-32, -30, 64, 86, 12, "transparent", selected === n ? "#fded98" : "transparent", 'stroke-width="3"')}
    ${rect(-23, -20, 46, 45, 4, "#9ccae6", "#e2faff", 'stroke-width="2"')}
    ${rect(-19, -17, 38, 30, 2, "#385274")}
    ${range(8, (i) => rect(-17 + i * 4.5, -15, 3, 20, 1, "url(#gold)"))}
    ${rect(-25, 8, 50, 26, 5, color, "#193766")}
    ${range(3, (i) => rect(-19 + i * 2, 33 + 6 * i, 38 - 4 * i, 5, 2, color))}
    ${rect(-20, 12, 40, 3, 2, "#ffffff66")}
    </g>` +
        txt(x, y + (angle ? -15 : 27), String(1 + (n >> 1)) + (n % 2 ? "B" : "A"), 14, "#081a2f"),
    );
  }
  function patch(move = null) {
    let lines = "",
      plugs = "";
    const data = s.links.map((p, i) =>
      move && move.n === i
        ? [move.x, move.y, 0]
        : [...(p === -1 ? berth(i) : socket(p)), p >= 5 ? 180 : 0],
    );
    for (let i = 0; i < 3; i++) {
      const [a, b] = data.slice(i * 2, i * 2 + 2);
      const [x, y, angle] = a,
        [u, v, beta] = b;
      const a0 = angle ? -1 : 1,
        b0 = beta ? -1 : 1;
      const d = `M${x} ${y + 40 * a0}C${x} ${y + 131 * a0} ${u} ${v + 131 * b0} ${u} ${v + 40 * b0}`;
      lines +=
        path(d, "#03091a", 19) +
        path(d, cables[i], 14) +
        path(d, "#ffffff50", 3, 'transform="translate(-2 -2)"');
      if (!move && s.links[i * 2] >= 0 && correct(s.links[i * 2]))
        lines += path(
          d,
          "#fff",
          5,
          'pathLength="100" stroke-dasharray="4 96" stroke-linecap="round" class="trafficK"',
        );
    }
    data.forEach(([x, y, a], n) => {
      if (n !== move?.n) plugs += plug(n, x, y, a);
    });
    if (move) plugs += plug(move.n, move.x, move.y, 0);
    return '<g pointer-events="none">' + lines + "</g>" + plugs;
  }
  function rack() {
    return canvas(
      caseArt() + '<g id="patchK">' + patch() + "</g>",
      L(
        "Router virtual dan tiga kabel",
        "Virtual router and three cables",
        "Virtueller Router mit drei Kabeln",
      ),
    );
  }
  function rackPanel() {
    return `<div class="ruleK"><strong>${total()}/3 ${L("tersambung", "connected", "verbunden")}</strong>${btn(
      "clearK",
      L("Lepas semua", "Unplug all", "Alle lösen"),
      s.links.every((x) => x < 0),
    )}</div>
   <h2>${total() === 3 ? L("Jaringan siap!", "Network ready!", "Netzwerk bereit!") : L("Hubungkan perangkat", "Connect devices", "Geräte verbinden")}</h2>
   <p>${L("Seret kepala kabel ke port, atau ketuk kepala lalu port. Ketuk lagi kabel yang terpasang untuk melepasnya.", "Drag a plug to a port, or tap the plug and then the port. Tap an inserted plug to unplug it.", "Ziehe einen Stecker auf eine Buchse oder tippe nacheinander auf beide. Tippe erneut auf den eingesteckten Stecker zum Lösen.")}</p>
   <div class="listK">${range(3, (i) => {
     const p = i + 5,
       q = neighbor(p);
     return `<div class="${correct(p) ? "okK" : q >= 0 ? "badK" : ""}"><span>${device(i)}</span><b>${q === -1 ? (i === 0 ? "ether1" : "ether2–5") : nameSocket(q)}</b><span>${correct(p) ? icon("check") : q !== -1 ? "×" : "○"}</span></div>`;
   })}</div>
   <p class="noticeK" role="status">${note || (selected !== -1 ? L("Pilih port kosong.", "Select an empty port.", "Wähle eine freie Buchse.") : total() === 3 ? L("Tiga jalur tepat. Coba lepas satu kabel dan amati indikatornya.", "All three paths are correct. Unplug a cable and watch the indicators.", "Alle drei Verbindungen stimmen. Ziehe ein Kabel ab und beobachte die LEDs.") : L("Dalam latihan ini ether1 untuk modem (WAN), ether2–5 untuk laptop dan access point (LAN).", "This exercise uses ether1 for the modem (WAN), ether2–5 for the laptop and access point (LAN).", "Hier ist ether1 für das Modem (WAN), ether2–5 sind für Laptop und Access Point (LAN)."))}</p>
   ${s.tested && !pass() ? `<p class="badK">${L("Kabel rakitanmu belum lulus. Gunakan kabel latihan di sini sambil memperbaikinya.", "Your cable has not passed yet. Use a practice cable here until you fix it.", "Dein Kabel hat den Test noch nicht bestanden. Nutze vorerst ein Übungskabel.")}</p>` : ""}
   <div class="legendK">${range(3, (i) => `<div><i style="background:${cables[i]}"></i>${i + 1} · ${i === 0 && pass() ? L("Rakitanmu", "Your build", "Dein Kabel") : L("Kabel latihan", "Practice cable", "Übungskabel")}</div>`)}</div>
   <p class="tinyK">${L("Simulasi port logis. Penetapan WAN/LAN pada router asli mengikuti konfigurasi. Lampu kuning menunjukkan tujuan salah dalam game.", "Logical simulation. WAN and LAN roles on real routers depend on configuration. Amber indicates a wrong connection in this game.", "Logische Simulation. Echte WAN/LAN-Rollen hängen von der Konfiguration ab. Gelb bedeutet hier ein falsches Ziel.")}</p>`;
  }
  function attach(n, p) {
    note = "";
    if (p >= 0 && s.links.includes(p) && s.links[n] !== p) {
      note = L(
        "Port terisi. Lepas kabel lama dulu.",
        "Port occupied. Remove the plug first.",
        "Buchse belegt. Zuerst den Stecker lösen.",
      );
      render();
      return;
    }
    const other = s.links[n ^ 1];
    if (p >= 0 && other >= 0 && p < 5 === other < 5) {
      note = L(
        "Sambungkan satu ujung ke router dan satu ujung ke perangkat. Hindari loop antarport.",
        "Connect one end to the router and one to a device. Avoid port loops.",
        "Verbinde Router und Endgerät. Vermeide Schleifen zwischen Ports.",
      );
      render();
      return;
    }
    s.links[n] = p;
    selected = p >= 0 && other === -1 ? n ^ 1 : -1;
    if (p >= 0 && other >= 0 && !correct(p))
      note = L(
        "Port tidak sesuai. Modem harus ke ether1 dan perangkat lokal ke ether2–5.",
        "Wrong role. Use ether1 for the modem and ether2–5 for local devices.",
        "Falsche Zuordnung. Modem an ether1, lokale Geräte an ether2–5.",
      );
    render();
  }
  function tap(key) {
    if (busy || !key) return;
    const n = Number(key.slice(1));
    note = "";
    if (key[0] === "u") {
      if (s.links[n] !== -1) {
        attach(n, -1);
        return;
      }
      selected = selected === n ? -1 : n;
      render();
    } else if (key[0] === "j") {
      const j = selected >= 0 ? selected : s.links.findIndex((p) => p === -1);
      if (j !== -1) attach(j, n);
    } else if (key[0] === "w") place(n, selected >= 0 ? selected : end().pins.indexOf(-1));
    else if (key[0] === "p") selectPin(n);
  }
  // Pointer Events menyatukan sentuhan, pena, dan mouse. Ketuk atau Enter juga berfungsi.
  function gestures() {
    const svg = by("workK");
    const pos = (e) =>
      new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    svg.onpointerdown = (e) => {
      const node = e.target.closest("[data-k]");
      if (!node || busy || e.button !== 0 || !e.isPrimary) return;
      const id = node.dataset.k;
      drag = { id, from: pos(e), pid: e.pointerId, active: false };
      svg.setPointerCapture(e.pointerId);
    };
    svg.onpointermove = (e) => {
      if (!drag || drag.pid !== e.pointerId) return;
      const { x, y } = pos(e),
        n = Number(drag.id.slice(1));
      if (!drag.active && Math.hypot(x - drag.from.x, y - drag.from.y) < 10) return;
      const item = drag.id[0];
      if (item === "j" || (item === "p" && end().pins[n] === -1)) return;
      drag.active = true;
      if (item === "u") by("patchK").innerHTML = patch({ n, x, y });
      else by("leadsK").innerHTML = wires({ w: item === "p" ? end().pins[n] : n, x, y });
    };
    svg.onpointercancel = () => {
      drag = null;
      render();
    };
    svg.onpointerup = (e) => {
      if (!drag || drag.pid !== e.pointerId) return;
      const { x, y } = pos(e),
        { id, active } = drag;
      drag = null;
      if (!active) {
        tap(id);
        return;
      }
      const n = Number(id.slice(1));
      if (id[0] === "u") {
        const p = Array.from({ length: 8 }, (_, i) => i).find(
          (i) => Math.abs(x - socket(i)[0]) <= 47 && Math.abs(y - socket(i)[1]) <= 46,
        );
        attach(n, p ?? -1);
      } else {
        const slot = Math.round((x - slotX(0)) / 43);
        if (slot < 0 || slot > 7 || y < 0 || y > 246) {
          if (id[0] === "p") selectPin(n);
          else render();
          return;
        }
        if (id[0] === "p" && n === slot) {
          render();
          return;
        }
        place(id[0] === "p" ? end().pins[n] : n, slot);
      }
    };
    svg.onclick = (e) => {
      if (e.detail === 0) tap(e.target.closest("[data-k]")?.dataset.k);
    };
    svg.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const id = e.target.closest("[data-k]")?.dataset.k;
        if (!id) return;
        e.preventDefault();
        tap(id);
        (
          document.querySelector('[data-k="' + id + '"]') || document.querySelector("[data-k]")
        )?.focus({ preventScroll: true });
      }
    };
  }
  function manual() {
    return `<details id="guidebookK" ${infoOpen ? "open" : ""}><summary>${L("Panduan dasar kabel jaringan", "Network cable basics", "Grundlagen der Netzwerkkabel")}</summary>
   <div class="readK">
   <div><h3>UTP · 8P8C</h3><p>${L("UTP berisi empat pasang kabel tembaga berpilin untuk mengurangi gangguan. Konektor Ethernet 8P8C sering disebut RJ45. Gunakan konektor dan tang yang cocok dengan kategori kabel dan jenis konduktornya.", "UTP has four twisted copper pairs that reduce interference. Ethernet 8P8C plugs are often called RJ45. Match the plug and crimper to your cable category and conductor type.", "UTP enthält vier verdrillte Kupferpaare gegen Störungen. Der 8P8C-Stecker heißt oft RJ45. Nutze passende Stecker und Zange für Kabelkategorie und Leitertyp.")}</p></div>
   <div><h3>T568A / T568B</h3><p>${L("Hadapkan kontak emas ke atas, klip di bawah, ujung konektor menjauh dan kabel ke arahmu. Pin 1 di kiri. Pasangan menempati pin 1–2, 3–6, 4–5 dan 7–8. A dan B menukar pasangan hijau dan oranye.", "Gold contacts up, latch underneath, plug tip away, cable toward you. Pin 1 is on the left. The pairs use 1–2, 3–6, 4–5 and 7–8. A and B swap the green and orange pairs.", "Goldkontakte oben, Lasche unten, Spitze nach vorne, Kabel zu dir. Pin 1 ist links. Paare sind 1–2, 3–6, 4–5 und 7–8. A und B tauschen Grün und Orange.")}</p></div>
   <div><h3>Straight / Crossover</h3><p>${L("A–A atau B–B adalah kabel lurus. A–B atau B–A di sini adalah crossover klasik 10/100 Mb/s. Banyak port modern mendukung Auto MDI-X. Untuk latihan router biasa pilih B–B.", "A–A and B–B are straight-through. A–B and B–A model classic 10/100 Mb/s crossover. Many modern ports support Auto MDI-X. Use B–B for normal router practice.", "A–A oder B–B sind gerade Kabel. A–B und B–A sind klassische 10/100-Mbit/s-Crossover-Kabel. Viele moderne Ports unterstützen Auto MDI-X. Nutze B–B zur Routerübung.")}</p></div>
   <div><h3>${L("Praktik aman", "Safe practice", "Sicher arbeiten")}</h3><p>${L("Lepas kedua ujung dari perangkat dan sumber PoE sebelum merakit. Jangan kupas isolasi tiap inti. Rapikan, masukkan hingga mentok, lalu crimp. Tester kontinuitas tidak membuktikan kualitas sinyal atau kecepatan. Simulasi ini juga memeriksa warna secara visual.", "Disconnect both ends and PoE before assembly. Leave individual wires insulated. Trim evenly, insert fully and crimp. Continuity alone does not prove signal quality or speed. This simulation adds a visual color check.", "Beide Enden und PoE vor der Montage trennen. Aderisolierung belassen. Gerade kürzen, ganz einführen und crimpen. Durchgang allein belegt weder Signalqualität noch Geschwindigkeit. Die Simulation prüft zusätzlich die Farben.")}</p></div>
   </div></details>`;
  }
  function go(i) {
    if (busy) return;
    s.page = i;
    selected = -1;
    drag = null;
    note = "";
    render();
    revealBoard();
  }
  function render() {
    drag = null;
    if (!busy) save();
    const tasks = [
      L("Rakit RJ45", "Build RJ45", "RJ45 crimpen"),
      "LAN tester",
      L("Port MikroTik", "MikroTik ports", "MikroTik-Ports"),
    ];
    const done = [crimped(), pass(), total() === 3];
    const title = [
      tag(s.end) + "  /  T568" + s.type[s.end],
      "LAN tester",
      "MikroTik  /  5 × Ethernet",
    ][s.page];
    const sub = [
      L(
        "Kontak emas di atas · Klip di bawah · Pin 1 di kiri",
        "Gold contacts up · Latch down · Pin 1 on the left",
        "Kontakte oben · Lasche unten · Pin 1 links",
      ),
      L(
        "LED hijau sesuai target · Merah salah jalur",
        "Green matches the target · Red marks a mismatch",
        "Grün passt zum Ziel · Rot zeigt einen Fehler",
      ),
      L(
        "Seret kepala kabel ke port atau ketuk keduanya",
        "Drag the plug to a port or tap both",
        "Stecker ziehen oder Stecker und Port antippen",
      ),
    ][s.page];
    const status = [
      end().step === 4 ? L("Selesai", "Done", "Fertig") : end().step + 1 + " / 5",
      busy ? "…" : s.tested ? (pass() ? "PASS" : "FAIL") : "8P8C",
      total() + " / 3",
    ][s.page];
    by("bench").innerHTML = `
    <div class="railK">${tasks.map((task, i) => `<button type="button" class="${done[i] ? "passedK" : ""}" data-pagek="${i}" aria-pressed="${i === s.page}" ${busy ? "disabled" : ""}>${done[i] ? icon("check") : icon(["cable", "scan", "rack"][i])}<span>${task}</span></button>`).join("")}
    <div class="medalK" role="status">★ ${done.filter(Boolean).length}/3</div>
    <button id="resetK" title="${L("Ulangi semua", "Reset all", "Alles zurücksetzen")}" aria-label="${L("Ulangi semua", "Reset all", "Alles zurücksetzen")}" ${busy ? "disabled" : ""}>${icon("reset")}</button></div>
    <div class="gridK"><section class="deskK">
     <div class="topK"><h2>${title}</h2><span>${status}</span></div>
     <div class="viewK">${s.page === 0 ? drawPlug() : s.page === 1 ? tester() : rack()}</div>
     <div class="subbarK">${sub}</div>
    </section>
    <aside class="sideK">${s.page === 0 ? buildPanel() : s.page === 1 ? testPanel() : rackPanel()}</aside></div>
    ${manual()}
    <p class="endnoteK">${stored ? L("Progres disimpan di browser ini.", "Progress saved in this browser.", "Fortschritt in diesem Browser gespeichert.") : L("Progres hanya untuk sesi ini.", "Session progress only.", "Fortschritt nur für diese Sitzung.")}</p>`;
    by("guidebookK").ontoggle = (e) => {
      if (e.target.isConnected) infoOpen = e.target.open;
    };
    if (busy) return;
    const on = (id, fn) => {
      if (by(id)) by(id).onclick = fn;
    };
    by("bench")
      .querySelectorAll("[data-pagek]")
      .forEach((b) => (b.onclick = () => go(+b.dataset.pagek)));
    by("bench")
      .querySelectorAll("[data-wire]")
      .forEach((b) => (b.onclick = () => tap("w" + b.dataset.wire)));
    if (by("typeK")) by("typeK").onchange = (e) => changeScheme(e.target.value);
    for (let i = 0; i < 2; i++) {
      on("endK" + i, () => switchEnd(i));
      on("fix" + i, () => {
        s.end = i;
        go(0);
      });
    }
    on("undoK", () => {
      if (end().undo.length) end().pins = end().undo.pop();
      selected = -1;
      render();
    });
    on("guideK", () => {
      guide = !guide;
      render();
    });
    on("cutK", cut);
    on("retestK", testCable);
    on("actK", () => {
      if (s.page === 0) advance();
      else if (!crimped()) {
        s.end = s.ends[0].step === 4 ? 1 : 0;
        go(0);
      } else if (pass()) go(2);
      else testCable();
    });
    on("clearK", () => {
      s.links.fill(-1);
      go(2);
    });
    on("resetK", () => {
      if (
        confirm(
          L(
            "Ulangi semua latihan kabel dari awal?",
            "Reset all cable exercises?",
            "Alle Kabelübungen zurücksetzen?",
          ),
        )
      ) {
        s = blank();
        guide = true;
        go(0);
      }
    });
    gestures();
  }
  return { render };
})();

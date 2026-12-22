// Format tulisan yang sama untuk pratinjau admin dan pembaca. HTML tidak dieksekusi.
function isiTulisan7(body) {
  const result = elemen("div", "");
  result.className = "prose7";
  let list = null,
    code = null;
  for (const raw of body.replaceAll("\r", "").split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      list = null;
      if (code) code = null;
      else {
        code = elemen("pre", "");
        result.append(code);
      }
      continue;
    }
    if (code) {
      code.append(document.createTextNode(raw + "\n"));
      continue;
    }
    if (line.startsWith("- ")) {
      if (!list) {
        list = elemen("ul", "");
        result.append(list);
      }
      list.append(elemen("li", line.slice(2)));
      continue;
    }
    list = null;
    if (!line) continue;
    if (line.startsWith("## ")) result.append(elemen("h2", line.slice(3)));
    else if (line.startsWith("> ")) result.append(elemen("blockquote", line.slice(2)));
    else result.append(elemen("p", line));
  }
  return result;
}
function topics7(row) {
  return [
    ...new Set(
      (row.teknologi || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}
// Ilustrasi vektor lokal, dipilih dari topik pertama.
function cover7(row) {
  const label = topics7(row)[0] || "";
  const type = /wi-?fi|wireless|wlan|nirkabel/i.test(label)
    ? 2
    : /lan|switch|server|vlan|linux|ethernet/i.test(label)
      ? 1
      : 0;
  const box = elemen("div", "");
  box.className = "cover7 c" + type;
  box.setAttribute("aria-hidden", "true");
  const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const mesh = series(
    11,
    (i) => `<path d="M0 ${i * 30}h540M${i * 54} 0v300" stroke="currentColor" opacity=".09"/>`,
  );
  const art = [
    `<g transform="translate(270 150) rotate(-18)" fill="none">
    <circle r="121" stroke="#75a7ff" stroke-dasharray="2 6"/><circle r="102" fill="#133c9e" stroke="#76e9ff" stroke-width="2.6"/>
    ${series(7, (i) => `<ellipse rx="${i * 15 + 1}" ry="102" stroke="#67c2ff" opacity=".62"/>`)}
    ${series(9, (i) => `<path d="M${-Math.sqrt(102 ** 2 - ((i - 4) * 22) ** 2)} ${(i - 4) * 22}h${2 * Math.sqrt(102 ** 2 - ((i - 4) * 22) ** 2)}" stroke="#58e9ff" opacity=".65"/>`)}
    <path d="M-102 -6C-45 -94 64 -96 102 -15M-88 -53Q-43 38 80 62M-87 52Q-60 -4 102 -15" stroke="#caefff" stroke-width="2"/>
    ${series(3, (i) => `<ellipse rx="${154 + i * 27}" ry="${55 + i * 8}" transform="rotate(${i * 17 - 18})" stroke="#86daff" opacity="${1 - 0.25 * i}"/>`)}
    ${[
      [-87, 52],
      [102, -15],
      [80, 62],
      [-88, -53],
      [145, -18],
      [-177, -14],
      [36, -71],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="13" fill="#59f7ff" opacity=".3"/><circle cx="${x}" cy="${y}" r="5" fill="#efffff"/>`,
      )
      .join("")}
  </g>`,
    `<g transform="translate(270 190)"><g fill="none" stroke="#43d9c7" stroke-width="2" opacity=".72">${series(5, (i) => `<path transform="translate(0 ${i * 12})" d="M0 0l-140 -70h-130M0 0l140 -70h130M0 0l220 110M0 0l-220 110"/>`)}</g>
  ${series(
    3,
    (
      i,
    ) => `<g transform="translate(0 ${-i * 47})"><path d="M-106 0 0 -53 106 0 0 53Z" fill="#39cbbd" stroke="#a0fff0" stroke-width="2"/><path d="M-106 0 0 53V88L-106 35Z" fill="#125b70" stroke="#85f6fa"/><path d="M106 0 0 53V88L106 35Z" fill="#0a3146" stroke="#51deb9"/><path d="M14 66 89 29M14 74 89 37" stroke="#1d8293" stroke-width="4"/>
  ${series(6, (k) => `<path d="M${-94 + k * 14} ${19 + k * 7}l8 4" stroke="${k === 1 ? "#fff29c" : "#6bffe4"}" stroke-width="6"/>`)}</g>`,
  )}
  </g>`,
    `<g transform="translate(270 120)" fill="none" stroke="currentColor">
  ${series(6, (i) => `<ellipse cy="125" rx="${65 + i * 36}" ry="${9 + i * 6}" opacity="${1 - i * 0.13}"/>`)}
  ${series(5, (i) => `<path d="M${-26 - i * 19} ${-23 - i * 16} q${-26 - i * 18} ${23 + i * 16} 0 ${46 + i * 32} M${26 + i * 19} ${-23 - i * 16} q${26 + i * 18} ${23 + i * 16} 0 ${46 + i * 32}" stroke-width="5" stroke-linecap="round" opacity="${1 - i * 0.19}"/>`)}
  <path d="M-44 125 0 0 44 125M-16 50l45 36 -66 21m53 -57 -45 36 66 21" stroke="#ffd595" stroke-width="5"/>
  <circle r="27" fill="#ffc292" opacity=".22"/><circle r="13" fill="#ffedb8"/></g>`,
  ];
  box.innerHTML = `<svg viewBox="0 0 540 300" preserveAspectRatio="xMidYMid slice">${mesh}${art[type]}</svg>`;
  return box;
}

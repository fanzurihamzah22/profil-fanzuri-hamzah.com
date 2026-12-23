// Fanzuri V9 • lab edukasi lokal. Tidak ada perintah yang dikirim ke perangkat.
const praktik9 = (() => {
  const root = document.getElementById("lab9");
  const L = (id, en, de) => ({ id, en, de })[lang] || id;
  const esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const ids = ["mikrotik", "vlan", "diagnosis", "subnetting"];
  let page = Math.max(0, ids.indexOf(location.hash.slice(1)));
  const labels = () => [
    "MikroTik",
    "VLAN & DHCP",
    L("Diagnosis", "Troubleshooting", "Diagnose"),
    "Subnetting",
  ];
  const more = () => L("Petunjuk", "Hint", "Hinweis");
  const key = "fh-praktik-9";
  let record = { best: [0, 0], router: false, vlan: false, solved: [] },
    stored = true;
  try {
    const a = JSON.parse(localStorage.getItem(key));
    if (a && Array.isArray(a.best) && Array.isArray(a.solved)) {
      record.best = [0, 1].map((i) =>
        Number.isInteger(a.best[i]) && a.best[i] >= 0 && a.best[i] <= 100 ? a.best[i] : 0,
      );
      record.router = !!a.router;
      record.vlan = !!a.vlan;
      record.solved = [0, 1, 2, 3, 4].filter((n) => a.solved.includes(n));
    }
  } catch {
    stored = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(record));
    } catch {
      stored = false;
    }
  }
  const action = (k, label, cls = "", disabled = false) =>
    `<button type="button" class="${cls}" data-do="${k}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const primary = (label) =>
    `<button type="submit" class="primary9">${label} <span aria-hidden="true">→</span></button>`;
  const field = (name, label, value, ph = "") =>
    `<label>${label}<input autocomplete="off" spellcheck="false" maxlength="22" name="${name}" value="${esc(value)}" placeholder="${ph}"></label>`;
  const pick = (name, label, val, arr) =>
    `<label>${label}<select name="${name}">${arr.map(([v, title]) => `<option value="${v}" ${String(val) === String(v) ? "selected" : ""}>${title}</option>`).join("")}</select></label>`;
  const toggle = (name, label, on) =>
    `<label class="toggle9"><input type="checkbox" name="${name}" ${on ? "checked" : ""}>${label}</label>`;
  const hint = (text, title = more()) =>
    `<details><summary>${title}</summary><div>${text}</div></details>`;
  const note = (text, ok = null) =>
    `<div tabindex="-1" role="status" class="note9 ${ok === null ? "" : ok ? "good9" : "bad9"}">${ok === null ? "" : ok ? "✓ " : "! "}${text}</div>`;
  const list = (rows) =>
    `<div class="rows9">${rows.map(([title, value, ok]) => `<div><span>${title}</span><b class="${ok == null ? "" : ok ? "yes9" : "no9"}">${value}</b></div>`).join("")}</div>`;
  const head = (k, title, desc) => `<div class="kicker9">${k}</div><h2>${title}</h2><p>${desc}</p>`;
  const layout = (board, info, panel) =>
    `<div class="work9"><section class="device9">${board}<div class="read9">${info}</div></section><section class="panel9">${panel}</section></div>`;
  const colors = ["#52e3ed", "#ffbe62", "#84a6ca", "#67e5ac"];
  const svgLabel = (x, y, str, c = "#e5f1ff", size = 18) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${str}</text>`;
  const symbol = [
    "M3 10h18v9H3z M7 14h.1M11 14h.1M16 14h2M6 10V4m12 6V4",
    "M9 3h6v5H9zm-6 13h6v5H3zm12 0h6v5h-6zM12 8v4m-6 4v-4h12v4",
    "M2 12h5l3-8 4 16 3-8h5",
    "M3 4h18v16H3zM7 8h10M7 12h1m4 0h1m4 0h.1M7 16h1m4 0h1m4 0h.1",
  ];
  function device(type, x, y, name, sub, accent) {
    const art = {
      pc: `<path d="M-56 24h112l16 15-5 6H-67l-5-6Z" fill="#95b5d3"/><path d="M-55 23H55l16 15H-71Z" fill="url(#metal9)"/><path d="M-43 25h86l7 7H-50Z" fill="#253955"/><rect x="-55" y="-44" width="110" height="70" rx="7" fill="#09172e" stroke="#c2def3" stroke-width="4"/><rect x="-49" y="-38" width="98" height="57" rx="3" fill="url(#glass9)"/><path d="m-18 -21 10 9-10 9m16 0h20" stroke="${accent}" stroke-width="5" fill="none"/>`,
      net: `<circle r="49" fill="url(#glass9)" stroke="${accent}" stroke-width="3"/><g fill="none" stroke="${accent}" stroke-width="2" opacity=".8"><ellipse rx="22" ry="49"/><path d="M-49 0H49 M0 -49V49 M-42 -25Q0 -11 42 -25 M-42 25Q0 11 42 25"/></g><circle cx="20" cy="21" r="6" fill="white"/><circle cx="-19" cy="-20" r="5" fill="white"/>`,
      box: `<path d="M-87 -12 -62 -44H62L87 -12V6H-87Z" fill="url(#metal9)"/><path d="m-84 -14 22 -29H62l22 29Z" fill="#dfeefd"/>${svgLabel(0, -22, "MikroTik", "#203958", 16)}<rect x="-88" y="-13" width="176" height="48" rx="5" fill="url(#metal9)" stroke="#edf7ff" stroke-width="2"/><rect x="-81" y="-7" width="162" height="35" rx="4" fill="#1c3656"/>${Array.from({ length: 5 }, (_, i) => `<g transform="translate(${-75 + 31 * i},1)"><rect width="26" height="21" rx="2" fill="#060f20" stroke="#84a2c1"/><path d="M5 2v7m4-7v7m4-7v7m4-7v7m4-7v7" stroke="#ffce6c" stroke-width="2"/><path d="M1 -4h9" stroke="${i < 2 ? accent : "#527399"}" stroke-width="3"/></g>`).join("")}`,
    };
    return `<g transform="translate(${x} ${y})"><ellipse cy="44" rx="67" ry="9" fill="#031025" opacity=".6"/>${art[type]}${svgLabel(0, 78, name)}${svgLabel(0, 103, sub, accent, 16)}</g>`;
  }
  function wire(d, c, active) {
    return `<path d="${d}" stroke="#020d1c" stroke-width="12" fill="none"/><path d="${d}" stroke="${c}" stroke-width="5" opacity=".82" fill="none" ${active ? "" : 'stroke-dasharray="9 5"'}/>${active ? `<path d="${d}" stroke-linecap="round" class="pulse9" pathLength="100" stroke-dasharray="7 93" stroke="white" stroke-width="5" fill="none"/>` : ""}`;
  }
  function board(title, tag, contents, h = 274) {
    return `<div class="scene9"><div class="bar9"><strong>${title}</strong><span>${tag}</span></div><svg viewBox="0 0 700 ${h}" role="img" aria-label="${title}"><defs>
 <linearGradient id="metal9" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#8ca9c8"/></linearGradient>
 <linearGradient id="glass9" x2="1" y2="1"><stop stop-color="#1a5075"/><stop offset="1" stop-color="#081c38"/></linearGradient>
 </defs>${contents}</svg></div>`;
  }
  function pathBoard(left, right, pc, wan, tag) {
    const c = (i) => (i == null ? colors[2] : i ? colors[0] : colors[1]);
    return board(
      L("Jalur paket", "Packet path", "Paketpfad"),
      tag,
      wire("M165 123H267", c(left), left) +
        wire("M433 123H545", c(right), right) +
        svgLabel(211, 102, "ether2", c(left), 16) +
        svgLabel(489, 102, "ether1", c(right), 16) +
        device("pc", 106, 115, "PC-01", pc, c(left)) +
        device("box", 350, 115, "R1", "RouterOS", c(left)) +
        device("net", 594, 115, "ISP", wan, c(right)),
    );
  }
  // Latihan satu jaringan kecil dengan alamat dokumentasi RFC 5737.
  const freshR = () => ({ lan: "192.168.88.1/24", wan: "", gw: "", dns: "", nat: false });
  let r = freshR(),
    applied = null;
  const ref = {
    lan: "192.168.88.1/24",
    wan: "192.0.2.2/30",
    gw: "192.0.2.1",
    dns: "1.1.1.1",
    nat: true,
  };
  const lanLabel = "ether2 · LAN",
    wanLabel = "ether1 · WAN";
  // Penerjemah perintah terbatas. Hanya mengubah objek konfigurasi lokal.
  let cliMode = false,
    history9 = [],
    draft = "";
  const samples = [
    "/ip address add address=192.168.88.1/24 interface=ether2",
    "/ip address add address=192.0.2.2/30 interface=ether1",
    "/ip route add dst-address=0.0.0.0/0 gateway=192.0.2.1",
    "/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade",
    "/ip dns set servers=1.1.1.1",
    "/ip address print",
    "/ip route print",
    "/ip firewall nat print",
    "/ip dns print",
    "/ping 192.0.2.1",
    "/ping 203.0.113.8",
    "/ping lab.example",
  ];
  function validIPv4(s) {
    const oct = s?.split(".") || [];
    return oct.length === 4 && oct.every((x) => /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255);
  }
  function runLine(raw) {
    const line = raw
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/^\/ip\//, "/ip ")
      .replace(/^\/ip firewall\//, "/ip firewall ");
    const invalid = L(
      "Perintah atau parameter tidak sesuai. Coba help.",
      "Invalid command or parameter. Try help.",
      "Unbekannter Befehl oder Parameter. Versuche help.",
    );
    if (line === "help" || line === "?") return samples.join("\n");
    if (line === "/ip address print")
      return "ether1  " + (r.wan || "—") + "\nether2  " + (r.lan || "—");
    if (line === "/ip route print") return r.gw ? "0.0.0.0/0 → " + r.gw : "—";
    if (line === "/ip firewall nat print") return r.nat ? "srcnat  masquerade  ether1" : "—";
    if (line === "/ip dns print") return "servers  " + (r.dns || "—");
    if (line.startsWith("/ping ")) {
      const target = line.slice(6);
      const wan = r.wan === ref.wan,
        remote = wan && r.gw === ref.gw;
      const routes = {
        "192.0.2.1": wan,
        "203.0.113.8": remote,
        "lab.example": remote && r.dns === ref.dns,
      };
      if (!Object.hasOwn(routes, target)) return invalid;
      return routes[target]
        ? "3/3 · 0% loss · 8 ms"
        : "0/3 · " + (target === "lab.example" && r.dns !== ref.dns ? "DNS error" : "timeout");
    }
    const tokens = line.split(" "),
      params = new Map();
    const path = [];
    for (const token of tokens) {
      if (!token.includes("=")) {
        path.push(token);
        continue;
      }
      const [key, value, ...extra] = token.split("=");
      if (extra.length || !value || params.has(key)) return invalid;
      params.set(key, value);
    }
    const cmd = path.join(" "),
      p = Object.fromEntries(params);
    if (
      cmd === "/ip address add" &&
      params.size === 2 &&
      ["ether1", "ether2"].includes(p.interface)
    ) {
      const [address, prefix, ...tail] = (p.address || "").split("/");
      if (!validIPv4(address) || !/^([1-9]|[12]\d|3[0-2])$/.test(prefix) || tail.length)
        return invalid;
      r[p.interface === "ether1" ? "wan" : "lan"] = p.address;
    } else if (
      cmd === "/ip route add" &&
      validIPv4(p.gateway) &&
      ((params.size === 2 && p["dst-address"] === "0.0.0.0/0") || params.size === 1)
    )
      r.gw = p.gateway;
    else if (cmd === "/ip dns set" && params.size === 1 && validIPv4(p.servers)) r.dns = p.servers;
    else if (
      cmd === "/ip firewall nat add" &&
      params.size === 3 &&
      p.chain === "srcnat" &&
      p.action === "masquerade" &&
      p["out-interface"] === "ether1"
    )
      r.nat = true;
    else return invalid;
    return L("Konfigurasi diperbarui.", "Configuration updated.", "Konfiguration aktualisiert.");
  }
  function terminalPanel() {
    return `<p>${L("Ping berasal dari R1. Tes PC di diagram juga memerlukan NAT. Setiap perintah add mengganti satu nilai di simulator ini.", "Ping originates at R1. The PC test in the diagram also needs NAT. In this simulator add replaces one setting.", "Ping startet auf R1. Der PC-Test benötigt zusätzlich NAT. Hier ersetzt add jeweils einen Wert.")}</p>
 <div class="console9 log9" role="log">${history9.length ? history9.map((row) => `<div><span>› ${esc(row[0])}</span>\n${esc(row[1])}</div>`).join("") : L("Ketik help atau pilih contoh di bawah.", "Type help or choose a sample below.", "Gib help ein oder wähle ein Beispiel.")}</div>
 <form id="cli9">${pick("sample", L("Contoh perintah", "Command examples", "Beispielbefehle"), "", [["", "—"], ...samples.map((cmd, i) => [i, cmd])])}
 <label>[admin@R1] &gt;<textarea name="line" rows="3" autocapitalize="none" maxlength="160" autocomplete="off" spellcheck="false" required>${esc(draft)}</textarea></label>
 ${primary(L("Jalankan", "Execute", "Ausführen"))}</form>`;
  }

  function router() {
    const a = applied,
      checks = a ? ["lan", "wan", "gw", "nat", "dns"].map((k) => a[k] === ref[k]) : [];
    const good = checks.length > 0 && checks.every(Boolean),
      bad = checks.indexOf(false);
    const reasons = [
      L(
        "Alamat LAN harus sama dengan gateway PC, termasuk prefiks /24.",
        "Match the LAN address to the PC gateway, including /24.",
        "Die LAN-Adresse muss zum PC-Gateway passen, inklusive /24.",
      ),
      L(
        "Gunakan IP WAN dari ISP beserta /30. Alamat .1 milik ISP.",
        "Use the assigned WAN IP with /30. The ISP owns .1.",
        "Verwende die WAN-IP mit /30. Die .1 gehört dem ISP.",
      ),
      L(
        "Rute default perlu mengarah ke 192.0.2.1, tanpa prefiks.",
        "Point the default route to 192.0.2.1 without a prefix.",
        "Die Standardroute benötigt 192.0.2.1 ohne Präfix.",
      ),
      L(
        "ISP tidak punya rute balik ke LAN privat. Aktifkan masquerade di ether1.",
        "The ISP has no return route to the private LAN. Enable masquerade on ether1.",
        "Dem ISP fehlt die Rückroute ins LAN. Aktiviere Masquerade an ether1.",
      ),
      L(
        "IP publik terjangkau. Gunakan resolver 1.1.1.1 pada router.",
        "Public IP reachable. Set the router resolver to 1.1.1.1.",
        "Externe IP erreichbar. Setze den Router-DNS auf 1.1.1.1.",
      ),
    ];
    const link = a && checks[0],
      online = a && checks.slice(0, 4).every(Boolean);
    const tag = !a
      ? L("Belum diuji", "Not tested", "Ungetestet")
      : good
        ? "✓ ONLINE"
        : L("Terhenti", "Blocked", "Blockiert");
    const state = (ok) => (!a ? "—" : ok ? "✓ OK" : "× FAIL");
    const details = list([
      [L("Gateway PC", "PC gateway", "PC-Gateway"), ref.lan],
      [L("IP dari ISP", "Assigned WAN", "WAN vom ISP"), ref.wan],
      ["Default route", ref.gw],
      ["DNS · R1", ref.dns],
    ]);
    const tests = list([
      ["PC → 192.168.88.1", state(link), link],
      ["PC → 203.0.113.8", state(online), online],
      [
        "R1 → lab.example",
        state(a && checks[1] && checks[2] && checks[4]),
        a && checks[1] && checks[2] && checks[4],
      ],
    ]);
    return layout(
      pathBoard(link, online, "192.168.88.10", ref.gw, tag),
      `<h3>${L("Rencana alamat", "Address plan", "Adressplan")}</h3>${details}${a ? tests : ""}`,
      head(
        "01 / ROUTEROS",
        L("Hubungkan kantor", "Connect the office", "Büro verbinden"),
        L(
          "Isi konfigurasi sesuai rencana alamat. Gunakan NAT untuk LAN privat, lalu uji akses IP dan DNS.",
          "Follow the address plan. Enable NAT for the private LAN, then test IP and DNS.",
          "Übernimm den Adressplan. Aktiviere NAT für das private LAN und teste IP und DNS.",
        ),
      ) +
        `<div class="level9">${action("formMode", L("Formulir", "Form", "Formular"), cliMode ? "" : "chosen9")}${action("cliMode", "RouterOS CLI", cliMode ? "chosen9" : "")}</div>` +
        (cliMode
          ? terminalPanel()
          : `<form id="r9"><div class="fields9">${field("lan", lanLabel, r.lan, "IP/prefix")}${field("wan", wanLabel, r.wan, "IP/prefix")}${field("gw", "Default gateway", r.gw, "IPv4")}${field("dns", "DNS server", r.dns, "IPv4")}</div>
 ${toggle("nat", "srcnat · masquerade → ether1", r.nat)}
 ${primary(L("Terapkan & uji", "Apply & test", "Anwenden und testen"))}</form>`) +
        (a
          ? note(
              good
                ? L(
                    "LAN, NAT, rute dan DNS berfungsi. Lanjut ke VLAN & DHCP.",
                    "LAN, NAT, routing and DNS work. Continue to VLAN & DHCP.",
                    "LAN, NAT, Routing und DNS funktionieren. Weiter zu VLAN & DHCP.",
                  )
                : reasons[bad],
              good,
            )
          : "") +
        hint(
          `<p>${L("Contoh untuk router virtual kosong. WAN dan LAN berada di port terpisah.", "Example for a blank virtual router with separate WAN and LAN ports.", "Beispiel für einen leeren virtuellen Router mit separaten WAN- und LAN-Ports.")}</p><pre>${samples.slice(0, 5).join("\n")}</pre>`,
          L(
            "Lihat contoh perintah RouterOS",
            "Show RouterOS commands",
            "RouterOS-Befehle anzeigen",
          ),
        ),
    );
  }

  // Dua port akses dan satu trunk ke router dengan subinterface VLAN 10 dan 20.
  const freshV = () => ({
    p1: "10",
    p2: "10",
    trunk: "10",
    dh10: true,
    dh20: false,
    lo: "100",
    hi: "150",
  });
  let v = freshV(),
    lease = null;
  const vlanSpec = () => [
    ["10", "10 · " + L("Staf", "Staff", "Team")],
    ["20", "20 · " + L("Tamu", "Guests", "Gäste")],
  ];
  function simulateDHCP(o) {
    const next = { 10: Number(o.lo), 20: Number(o.lo) };
    if (
      ![o.lo, o.hi].every((n) => /^[1-9]\d{0,2}$/.test(n) && +n >= 2 && +n <= 254) ||
      +o.lo > +o.hi
    )
      return { error: true };
    return {
      rows: [o.p1, o.p2].map((vid, i) => {
        const base = "192.168." + vid + ".";
        const error = !(o.trunk === "both" || o.trunk === vid)
          ? "trunk"
          : !o["dh" + vid]
            ? "off"
            : next[vid] > Number(o.hi)
              ? "pool"
              : "";
        return {
          vid,
          ip: error ? "" : base + next[vid]++,
          gw: base + "1",
          error,
          ok: !error && Number(vid) === (i + 1) * 10,
        };
      }),
    };
  }
  function vlanBoard(net, tag, rows) {
    const ports = Array.from(
      { length: 8 },
      (_, i) =>
        `<rect x="${265 + 22 * i}" y="221" width="16" height="15" rx="2" fill="#071521" stroke="#6a8aaa"/><path d="M${268 + i * 22} 224h10" stroke="#ffd376" stroke-width="3"/>`,
    ).join("");
    const box = `<path d="M249 214l16-23h170l16 23" fill="#95b5d3"/><rect x="249" y="213" width="202" height="31" rx="5" fill="#234364" stroke="#a5c4dc" stroke-width="2"/>${ports}${svgLabel(350, 207, "SW1", "#0a1b2d", 15)}`;
    const trunk =
      wire(
        "M344 101V192",
        tag === "20" ? colors[2] : colors[0],
        rows?.some((x) => x.ip && x.vid === "10"),
      ) +
      wire(
        "M356 101V192",
        tag === "10" ? colors[2] : colors[1],
        rows?.some((x) => x.ip && x.vid === "20"),
      );
    return board(
      "802.1Q · DHCPv4",
      "TRUNK  " + tag,
      net +
        trunk +
        device("box", 350, 62, "", "", colors[0]) +
        svgLabel(222, 69, "R1", colors[0], 19) +
        svgLabel(426, 152, "802.1Q", colors[2], 17) +
        box +
        svgLabel(350, 314, "DHCP", colors[2]) +
        svgLabel(350, 345, rows ? rows.filter((x) => x.ip).length + " / 2" : "—", colors[0], 25),
      450,
    );
  }

  function vlan() {
    const options = vlanSpec(),
      rows = lease?.rows;
    const success = rows?.every((x) => x.ok);
    const errors = {
      trunk: L("VLAN diblokir trunk", "Trunk blocks VLAN", "Trunk blockiert VLAN"),
      off: L("DHCP nonaktif", "DHCP off", "DHCP aus"),
      pool: L("Pool habis", "Pool exhausted", "Pool erschöpft"),
    };
    const net = [v.p1, v.p2]
      .map((id, i) => {
        const c = colors[id === "10" ? 0 : 1],
          x = i ? 566 : 134;
        const d = i ? "M428 226H546Q566 226 566 246V275" : "M272 226H154Q134 226 134 246V275";
        return (
          wire(d, c, !!rows?.[i].ip) +
          svgLabel(x, 198, "P" + (i + 1) + " · VLAN " + id, c) +
          device("pc", x, 319, i ? "PC-B" : "PC-A", rows?.[i].ip || "—", c)
        );
      })
      .join("");
    const tag = v.trunk === "both" ? "10 + 20" : v.trunk;
    const visual = vlanBoard(net, tag, rows);
    const info = rows
      ? rows
          .map(
            (row, i) =>
              `<div class="lease9"><strong>PC-${i ? "B" : "A"} · VLAN ${row.vid}</strong> <b class="${row.ok ? "yes9" : "no9"}">${row.error ? errors[row.error] : row.ok ? "✓ BOUND" : L("VLAN salah", "Wrong VLAN", "Falsches VLAN")}</b><small>${row.error ? "DISCOVER → TIMEOUT" : "DISCOVER → OFFER → REQUEST → ACK"}</small>${row.ip ? `<small>${row.ip}/24 · GW ${row.gw}</small>` : ""}</div>`,
          )
          .join("")
      : list([
          ["VLAN 10 · GW", "192.168.10.1/24"],
          ["VLAN 20 · GW", "192.168.20.1/24"],
        ]);
    const result = lease?.error
      ? L(
          "Rentang host harus 2–254 dan nilai awal tidak boleh lebih besar dari akhir.",
          "Use host numbers 2–254 in ascending order.",
          "Verwende Hostnummern 2–254 in aufsteigender Reihenfolge.",
        )
      : success
        ? L(
            "Kedua PC menerima IP dari VLAN yang tepat. Broadcast DHCP tetap terpisah.",
            "Both clients received the right leases. DHCP broadcasts stay separate.",
            "Beide PCs haben passende Adressen. DHCP-Broadcasts bleiben getrennt.",
          )
        : L(
            "Periksa PVID, izin trunk dan layanan DHCP untuk tiap VLAN.",
            "Check each PVID, trunk allowance and DHCP service.",
            "Prüfe PVID, zugelassene VLANs und DHCP-Dienste.",
          );
    return layout(
      visual,
      info,
      head(
        "02 / SWITCHING",
        L("Pisahkan staf dan tamu", "Separate staff and guests", "Team und Gäste trennen"),
        L(
          "Tempatkan PC-A di VLAN 10 dan PC-B di VLAN 20. Izinkan keduanya di trunk menuju R1 dan aktifkan DHCP.",
          "Place PC-A in VLAN 10 and PC-B in VLAN 20. Allow both on the trunk to R1 and enable DHCP.",
          "PC-A gehört zu VLAN 10, PC-B zu VLAN 20. Erlaube beide am Trunk zu R1 und aktiviere DHCP.",
        ),
      ) +
        `<form id="v9"><div class="fields9">${pick("p1", "P1 · PC-A (PVID)", v.p1, options)}${pick("p2", "P2 · PC-B (PVID)", v.p2, options)}</div>
 ${pick("trunk", "SW1 → R1 · Tagged VLAN", v.trunk, [
   ["10", "10"],
   ["20", "20"],
   ["both", "10 + 20"],
 ])}
 <div class="checks9">${toggle("dh10", "DHCP 10", v.dh10)}${toggle("dh20", "DHCP 20", v.dh20)}</div>
 <div class="fields9">${field("lo", L("Host awal", "First host", "Erster Host"), v.lo)}${field("hi", L("Host akhir", "Last host", "Letzter Host"), v.hi)}</div>
 ${primary(L("Minta alamat IP", "Request IP addresses", "IP-Adressen anfordern"))}</form>` +
        (lease
          ? note(
              result +
                (rows && !success
                  ? "<br>" +
                    rows
                      .map((row, i) =>
                        row.ok
                          ? ""
                          : "PC-" +
                            (i ? "B" : "A") +
                            " · " +
                            (row.error
                              ? errors[row.error]
                              : L("VLAN salah", "Wrong VLAN", "Falsches VLAN")),
                      )
                      .filter(Boolean)
                      .join("<br>")
                  : ""),
              !!success,
            )
          : "") +
        hint(
          L(
            "PVID menentukan VLAN untuk frame masuk tanpa tag. Trunk membawa frame bertag ke R1. Tiap VLAN punya pool /24 sendiri dengan rentang nomor host di atas. Setiap pengujian memulai ulang lease.",
            "The PVID assigns untagged frames to a VLAN. The trunk carries tagged frames to R1. Each /24 has its own pool using the host range above. Each test starts with fresh leases.",
            "Die PVID ordnet unmarkierte Frames einem VLAN zu. Der Trunk führt markierte Frames zu R1. Jedes /24 hat einen eigenen Pool mit dem gewählten Hostbereich. Jeder Test startet mit neuen Leases.",
          ),
        ),
    );
  }
  // Lima tiket dukungan. Pemeriksaan dan perbaikan memakai kondisi perangkat yang sama.
  const cases = () => [
    L(
      "PC baru tidak bisa menjangkau server kantor.",
      "A new PC cannot reach the office server.",
      "Ein neuer PC erreicht den Büroserver nicht.",
    ),
    L(
      "Setelah meja dipindah, akses jaringan hilang.",
      "Network access stopped after a desk move.",
      "Nach dem Umzug fehlt der Netzzugang.",
    ),
    L(
      "PC bisa membuka intranet, tetapi akses luar gagal.",
      "The intranet works but external access fails.",
      "Das Intranet funktioniert, externe Ziele sind nicht erreichbar.",
    ),
    L(
      "Halaman lab.example tidak dapat dibuka.",
      "The page lab.example does not open.",
      "Die Seite lab.example öffnet sich nicht.",
    ),
    L(
      "PC ber-IP statis gagal mengakses kantor setelah switch diganti.",
      "A PC with a static IP lost access after a switch change.",
      "Ein PC mit fester IP hat nach dem Switchtausch keinen Zugang.",
    ),
  ];
  const baseline = {
    ip: "192.168.10.25",
    link: "up",
    gw: "192.168.10.1",
    dns: "1.1.1.1",
    port: "10",
  };
  const broken = {
    ip: "192.168.11.25",
    link: "down",
    gw: "192.168.10.254",
    dns: "192.0.2.99",
    port: "20",
  };
  const keys = Object.keys(baseline);
  let ticket = 0,
    model,
    logs,
    verified;
  function openTicket(n) {
    ticket = n;
    model = { ...baseline, [keys[n]]: broken[keys[n]] };
    logs = [];
    verified = false;
  }
  openTicket(0);
  function condition() {
    const link = model.link === "up",
      local = link && model.ip === baseline.ip && model.port === "10";
    const internet = local && model.gw === baseline.gw;
    return { link, local, internet, dns: internet && model.dns === baseline.dns };
  }
  function diagnosis() {
    const state = condition();
    const tests = [
      ["Link / VLAN", `ether2  ${state.link ? "UP" : "DOWN"}   PVID ${model.port}`],
      ["ipconfig", `IPv4  ${model.ip}/24\nGW    ${model.gw}\nDNS   ${model.dns}`],
      ["ping 192.168.10.1", state.local ? "4/4 · TTL=64 · 1 ms" : "0/4 · Timeout"],
      ["ping 203.0.113.8", state.internet ? "4/4 · TTL=61 · 13 ms" : "0/4 · Timeout"],
      ["nslookup lab.example", state.dns ? "lab.example → 203.0.113.8" : "DNS timeout"],
    ];
    const title = L("Tiket", "Ticket", "Ticket") + " " + (ticket + 1) + " / 5";
    const options = [1, 4, 0, 2, 3].map((i) => [
      keys[i],
      [
        L("Atur IP PC", "Set PC IP", "PC-IP setzen"),
        L("Sambungkan kabel", "Connect cable", "Kabel anschließen"),
        L("Atur gateway", "Set gateway", "Gateway setzen"),
        L("Atur DNS", "Set DNS", "DNS setzen"),
        L("Atur PVID", "Set PVID", "PVID setzen"),
      ][i] +
        " · " +
        baseline[keys[i]],
    ]);
    const solved = verified && state.dns;
    const diagnosisText = [
      L(
        "IP 192.168.11.25/24 berada di luar subnet gateway. IP 192.168.10.25/24 mengembalikan keduanya ke subnet yang sama.",
        "192.168.11.25/24 was outside the gateway subnet. The new address shares its /24.",
        "192.168.11.25/24 lag außerhalb des Gateway-Subnetzes. Beide Adressen liegen jetzt im selben /24.",
      ),
      L(
        "Link fisik terputus. Periksa kabel dan indikator port sebelum mengubah alamat IP.",
        "The physical link was down. Check the cable and port LEDs before changing IP settings.",
        "Der Link war unterbrochen. Prüfe Kabel und Port-LEDs vor den IP-Einstellungen.",
      ),
      L(
        "Gateway lama tidak meneruskan paket. PC dapat menjangkau jaringan lokal tetapi perlu gateway yang tepat untuk keluar.",
        "The old gateway did not forward traffic. A working default gateway is needed beyond the LAN.",
        "Das alte Gateway leitete keine Pakete weiter. Für externe Ziele wird das richtige Gateway benötigt.",
      ),
      L(
        "Alamat IP luar bisa dijangkau, tetapi resolver lama gagal menerjemahkan lab.example menjadi IP.",
        "External IP connectivity worked, but the original resolver could not resolve lab.example.",
        "Die externe IP war erreichbar, aber der bisherige DNS-Server konnte lab.example nicht auflösen.",
      ),
      L(
        "Frame tanpa tag masuk ke VLAN 20. Setelah PVID menjadi 10, PC kembali satu domain broadcast dengan gateway.",
        "Untagged frames entered VLAN 20. PVID 10 restores the broadcast domain shared with the gateway.",
        "Untagged Frames landeten in VLAN 20. PVID 10 stellt die gemeinsame Broadcast-Domäne mit dem Gateway wieder her.",
      ),
    ][ticket];
    const panel =
      head(
        "03 / " + title,
        L("Cari sumber gangguan", "Find the fault", "Fehler finden"),
        cases()[ticket],
      ) +
      `<div class="tickets9">${cases()
        .map((x, i) =>
          action(
            "ticket" + i,
            i + 1 + (record.solved.includes(i) ? " ✓" : ""),
            i === ticket ? "chosen9" : "",
          ),
        )
        .join("")}</div>
 <h3>${L("Pilih pemeriksaan", "Run a check", "Prüfung wählen")}</h3>
 <div class="probes9">${tests.map(([k], i) => action("probe" + i, k, logs.includes(i) ? "checked9" : "")).join("")}</div>
 <form id="fix9">${pick("fix", L("Tindakan perbaikan", "Repair action", "Reparatur"), "", [["", L("Pilih tindakan…", "Choose action…", "Aktion wählen…")], ...options])}
 ${primary(L("Perbaiki & uji ulang", "Repair & retest", "Beheben und testen"))}</form>` +
      (verified
        ? note(
            solved
              ? L(
                  "Pulih. PC dapat membuka lab.example.",
                  "Resolved. The PC can open lab.example.",
                  "Behoben. Der PC erreicht lab.example.",
                ) +
                  " " +
                  diagnosisText
              : L(
                  "Belum pulih. Periksa hasil tes dan cocokkan dengan acuan.",
                  "Still offline. Compare your test results with the reference.",
                  "Noch gestört. Vergleiche die Tests mit den Sollwerten.",
                ),
            solved,
          )
        : "") +
      (solved
        ? action("nextcase", L("Tiket berikutnya →", "Next ticket →", "Nächstes Ticket →"), "next9")
        : "") +
      hint(
        L(
          "Mulai dari link dan PVID, lalu IP PC. Jika gateway dapat dijangkau, uji IP luar. Jika IP luar merespons tetapi nama gagal, cek DNS.",
          "Check link, PVID and PC IP first. If the gateway responds, test an external IP. If the IP works but the name fails, check DNS.",
          "Prüfe Link, PVID und PC-IP. Antwortet das Gateway, teste eine externe IP. Funktioniert nur die IP, prüfe DNS.",
        ),
      );
    const prev = verified || logs.includes(2) || logs.includes(3),
      out = verified || logs.includes(3);
    const info =
      `<h3>${L("Hasil pemeriksaan", "Test results", "Prüfergebnisse")}</h3><div class="console9" role="log">${logs.length ? logs.map((i) => `<div><span>› ${tests[i][0]}</span>\n${tests[i][1]}</div>`).join("") : L("Jalankan pemeriksaan untuk melihat hasil.", "Run a check to see the results.", "Starte eine Prüfung für die Ergebnisse.")}</div>` +
      hint(
        list([
          ["PVID / Link", "10 / UP"],
          ["IPv4", baseline.ip + "/24"],
          ["Gateway", baseline.gw],
          ["DNS", baseline.dns],
        ]),
        L("Konfigurasi acuan", "Reference settings", "Sollwerte"),
      );
    return layout(
      pathBoard(
        prev ? state.local : null,
        out ? state.internet : null,
        logs.includes(1) ? model.ip : logs.includes(0) ? "VLAN " + model.port : "VLAN ?",
        "203.0.113.8",
        L("Tuntas", "Solved", "Gelöst") + " " + record.solved.length + "/5",
      ),
      info,
      panel,
    );
  }

  // IPv4 dihitung sebagai bilangan tanpa tanda 0..2^32-1. Soal hanya untuk /16 sampai /30.
  const ip = (n) => [24, 16, 8, 0].map((b) => (n >>> b) & 255).join(".");
  function subnet(n, p) {
    const size = 2 ** (32 - p),
      net = Math.floor(n / size) * size;
    return [
      ip(net),
      ip(net + size - 1),
      ip(net + 1),
      ip(net + size - 2),
      String(size - 2),
      ip(2 ** 32 - size),
    ];
  }
  const rand = (n) => Math.floor(Math.random() * n);
  function shuffled(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function generate(level) {
    const types = [0, ...shuffled([1, 2, 3, 4, 5, 0, 1, 4, 5])];
    const prefixes = shuffled(
      level ? [16, 17, 18, 19, 20, 21, 22, 23, 25, 29] : [24, 24, 25, 25, 26, 26, 27, 28, 29, 30],
    );
    return types.map((type, i) => {
      const p = prefixes[i],
        size = 2 ** (32 - p),
        n = 10 * 2 ** 24 + rand(2 ** 24 / size) * size + 1 + rand(size - 2);
      const vals = subnet(n, p),
        correct = vals[type];
      let distractors =
        type === 4
          ? [size, size - 1, 2 * size - 2, size / 2 - 2].map(String)
          : type === 5
            ? [p + 1, p - 1, p - 2, p + 2, p - 3].filter((x) => x <= 30).map((x) => subnet(n, x)[5])
            : [...vals.slice(0, 4), ip(n), subnet(n + size, p)[type]];
      return {
        p,
        n,
        type,
        correct,
        choices: shuffled([
          correct,
          ...shuffled([...new Set(distractors)].filter((x) => x !== correct)).slice(0, 3),
        ]),
      };
    });
  }
  let level = 0,
    questions = generate(0),
    answers = [],
    finished = false;
  function startGame(n) {
    level = n;
    questions = generate(n);
    answers = [];
    finished = false;
  }
  function quiz() {
    const names = [
      L("Alamat jaringan", "Network address", "Netzadresse"),
      "Broadcast",
      L("Host pertama", "First host", "Erster Host"),
      L("Host terakhir", "Last host", "Letzter Host"),
      L("Jumlah host yang bisa dipakai", "Usable host count", "Nutzbare Hosts"),
      "Subnet mask",
    ];
    const current = chosen === null ? answers : [...answers, chosen];
    const done = current.length,
      score = current.reduce(
        (s, a, i) => s + (questions[i].choices[a] === questions[i].correct ? 10 : 0),
        0,
      );
    const bar = `<div class="score9"><strong>${L("Skor", "Score", "Punkte")} ${score}/100</strong><span>${L("Rekor", "Best", "Rekord")} ${record.best[level]}</span></div><div class="track9">${questions.map((q, i) => `<span class="${i >= done ? "" : q.choices[current[i]] === q.correct ? "hit9" : "miss9"}">${i >= done ? i + 1 : q.choices[current[i]] === q.correct ? "✓" : "×"}</span>`).join("")}</div>`;
    if (finished) {
      return `<div class="review9">${head("04 / IPv4", L("Ronde selesai", "Round complete", "Runde beendet"), L("Bandingkan jawabanmu dengan hasil perhitungan.", "Compare your answers with the calculated results.", "Vergleiche deine Antworten mit den Ergebnissen."))}${bar}${action("again", L("Main lagi", "Play again", "Erneut spielen"), "primary9")}
 ${questions.map((q, i) => `<div class="answer9"><div>${i + 1}. ${names[q.type]}<br><code>${ip(q.n)}/${q.p}</code></div><code class="${q.choices[current[i]] === q.correct ? "yes9" : "no9"}">${q.choices[current[i]] === q.correct ? "✓ " + q.correct : "× " + q.choices[answers[i]] + " → " + q.correct}</code></div>`).join("")}</div>`;
    }
    const i = answers.length,
      q = questions[i],
      { n, p, type } = q,
      values = subnet(n, p),
      size = 2 ** (32 - p);
    const pickIndex = chosen,
      locked = pickIndex !== null,
      correct = locked && q.choices[pickIndex] === q.correct;
    const bits = n.toString(2).padStart(32, "0");
    const octets = ip(n)
      .split(".")
      .map((oct, k) => {
        const x = 16 + 169 * k;
        return (
          svgLabel(x + 80, 150, oct, "#eff7ff", 32) +
          Array.from({ length: 8 }, (_, j) => {
            const idx = 8 * k + j,
              c = idx < p ? colors[0] : colors[1];
            return `<rect x="${x + 20 * j}" y="173" width="18" height="37" rx="3" fill="${c}" opacity=".16"/>${svgLabel(x + 9 + 20 * j, 198, bits[idx], c, 19)}`;
          }).join("")
        );
      })
      .join("");
    const visual = board(
      "IPv4 · CIDR",
      L("Soal", "Question", "Frage") + " " + (i + 1) + " / 10",
      svgLabel(350, 77, ip(n) + "/" + p, "#e6f5ff", 44) +
        octets +
        svgLabel(180, 255, "NET · " + p + " bit", colors[0], 22) +
        svgLabel(522, 255, "HOST · " + (32 - p) + " bit", colors[1], 22),
      296,
    );
    const levels = `<div class="level9">${action("level0", L("Dasar", "Basic", "Basis") + " /24–30", level ? "" : "chosen9")}${action("level1", L("Lanjut", "Advanced", "Profi") + " /16–29", level ? "chosen9" : "")}</div>`;
    const answer = locked
      ? note(
          (correct
            ? L("Benar! +10", "Correct! +10", "Richtig! +10")
            : L("Jawaban tepat", "Correct answer", "Richtige Antwort") + " · " + q.correct) +
            `<br>2^${32 - p} = ${size} ${L("alamat per blok", "addresses per block", "Adressen je Block")}. ${size} − 2 = ${size - 2} host.<br>${values[0]} – ${values[1]}<br>${names[type]} · ${q.correct}`,
          correct,
        ) +
        action(
          "nextq",
          i === 9
            ? L("Lihat hasil", "Review round", "Auswertung")
            : L("Soal berikutnya →", "Next question →", "Nächste Frage →"),
          "primary9",
        )
      : "";
    return layout(
      visual,
      bar +
        hint(
          L(
            "Gunakan 32 − prefiks untuk menghitung bit host. Ukuran blok = 2 pangkat bit host. Nolkan bit host untuk alamat jaringan, isi dengan 1 untuk broadcast. Host berada di antaranya. Mask memakai bit 1 sebanyak prefiks, diikuti nol.",
            "Host bits = 32 − prefix. Block size = 2 to the power of host bits. Set all host bits to 0 for the network and 1 for broadcast. Hosts lie in between. The mask begins with prefix-length ones followed by zeros.",
            "Hostbits = 32 − Präfix. Blockgröße = 2 hoch Hostbits. Alle Hostbits null ergeben die Netzadresse, alle eins den Broadcast. Hosts liegen dazwischen. Die Maske beginnt mit Präfixlänge Einsen, dann folgen Nullen.",
          ),
        ),
      head(
        "04 / SUBNETTING · " + ip(n) + "/" + p,
        names[type],
        L(
          "Pilih satu jawaban. Setiap jawaban benar bernilai 10 poin.",
          "Select one answer. Each correct choice earns 10 points.",
          "Wähle eine Antwort. Jede richtige Antwort bringt 10 Punkte.",
        ),
      ) +
        levels +
        `<div class="options9">${q.choices.map((x, j) => action("ans" + j, `<span>${"ABCD"[j]}</span>${x} ${locked ? (x === q.correct ? "✓" : pickIndex === j ? "×" : "") : ""}`, locked ? (x === q.correct ? "right9" : pickIndex === j ? "wrong9" : "") : "", locked)).join("")}</div>` +
        answer,
    );
  }
  let chosen = null;
  const resetText = () => L("Ulangi latihan ini?", "Restart this exercise?", "Übung neu starten?");
  function navigate(i) {
    page = i;
    try {
      history.replaceState(null, "", "#" + ids[i]);
    } catch {}
    draw();
  }
  function draw() {
    const titles = labels();
    const focused = document.activeElement?.dataset.do;
    const completed = [
      record.router,
      record.vlan,
      record.solved.length === 5,
      record.best.some((x) => x === 100),
    ];
    root.innerHTML = `<div class="nav9">${titles.map((title, i) => `<button type="button" data-do="nav${i}" aria-pressed="${page === i}"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="${symbol[i]}" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${title}${completed[i] ? " ✓" : ""}</button>`).join("")}</div>
 ${[router, vlan, diagnosis, quiz][page]()}
 <div class="footer9"><span>${L("Simulasi lokal. Tidak terhubung ke perangkat asli.", "Local simulation. No connection to real devices.", "Lokale Simulation ohne Verbindung zu echten Geräten.")} ${stored ? L("Rekor dan pencapaian tersimpan di browser.", "Records and achievements saved in this browser.", "Rekorde und Erfolge werden im Browser gespeichert.") : L("Progres hanya untuk sesi ini.", "Session progress only.", "Fortschritt nur in dieser Sitzung.")}</span>${action("reset", "↺ " + L("Ulangi latihan", "Restart exercise", "Übung neu starten"))}</div>`;
    if (focused && /^[a-z0-9]+$/.test(focused))
      root
        .querySelector('[data-do="' + focused + '"]:not(:disabled)')
        ?.focus({ preventScroll: true });
  }
  function see(selector) {
    const el = root.querySelector(selector);
    if (!el) return;
    if (el.matches("button,[tabindex]")) el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect();
    if (r.top < 5 || r.bottom > innerHeight - 10)
      el.scrollIntoView({ block: "center", behavior: "instant" });
  }
  function restart(i = level) {
    if (!confirm(resetText())) return;
    if (page === 0) {
      r = freshR();
      applied = null;
      history9 = [];
      draft = "";
    }
    if (page === 1) {
      v = freshV();
      lease = null;
    }
    if (page === 2) openTicket(ticket);
    if (page === 3) {
      chosen = null;
      startGame(i);
    }
    draw();
    see(".nav9");
  }
  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.name === "line") {
      draft = el.value;
      return;
    }
    if (el.name === "sample" && el.value !== "") {
      const input = root.querySelector("textarea");
      input.value = draft = samples[+el.value];
      input.focus();
      return;
    }
    if (page !== 0 && page !== 1) return;
    const state = page ? v : r;
    if (!Object.hasOwn(state, el.name)) return;
    state[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
    if ((page === 1 && (lease || el.tagName === "SELECT")) || applied) {
      if (page === 0) applied = null;
      else lease = null;
      const pos = el.selectionStart;
      draw();
      const next = root.querySelector('[name="' + el.name + '"]');
      next.focus({ preventScroll: true });
      if (pos != null) next.setSelectionRange(pos, pos);
    }
  });
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "cli9") {
      const cmd = e.target.elements.line.value.trim();
      if (!cmd) return;
      const reply = runLine(cmd);
      history9.push([cmd, reply]);
      history9 = history9.slice(-12);
      draft = "";
    }
    if (page === 0) {
      applied = { ...r };
      if (keysEqual(applied, ref)) record.router = true;
    }
    if (page === 1) {
      lease = simulateDHCP(v);
      if (lease.rows?.every((x) => x.ok)) record.vlan = true;
    }
    if (page === 2) {
      const k = e.target.elements.fix.value;
      if (!keys.includes(k)) {
        e.target.elements.fix.required = true;
        e.target.reportValidity();
        return;
      }
      model[k] = baseline[k];
      verified = true;
      logs = [0, 1, 2, 3, 4];
      if (condition().dns && !record.solved.includes(ticket)) record.solved.push(ticket);
    }
    save();
    draw();
    if (page === 0 && cliMode) {
      const log = root.querySelector(".log9");
      log.scrollTop = log.scrollHeight;
      root.querySelector("textarea").focus({ preventScroll: true });
      return;
    }
    see(".note9");
  });
  function keysEqual(a, b) {
    return Object.keys(b).every((k) => a[k] === b[k]);
  }
  root.addEventListener("keydown", (e) => {
    if (e.target.name === "line" && e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      e.target.form.requestSubmit();
    }
  });
  root.addEventListener("click", (e) => {
    const k = e.target.closest("button[data-do]")?.dataset.do;
    if (!k) return;
    const n = Number(k.at(-1));
    if (k.startsWith("nav")) return navigate(n);
    if (k === "cliMode" || k === "formMode") {
      cliMode = k === "cliMode";
      draw();
      const log = root.querySelector(".log9");
      if (log) log.scrollTop = log.scrollHeight;
      return;
    }
    if (k === "reset") return restart();
    if (k.startsWith("ticket")) {
      openTicket(n);
      draw();
      return;
    }
    if (k === "nextcase") {
      openTicket((ticket + 1) % 5);
      draw();
      see(".panel9 h2");
      return;
    }
    if (k.startsWith("probe")) {
      logs = [n, ...logs.filter((x) => x !== n)];
      draw();
      see(".console9 div");
      return;
    }
    if (k.startsWith("level") && level !== n) {
      if (answers.length || chosen !== null) return restart(n);
      startGame(n);
      draw();
      return;
    }
    if (k.startsWith("ans") && chosen === null && !finished) {
      chosen = n;
      draw();
      see(".note9");
      return;
    }
    if (k === "nextq" && chosen !== null) {
      answers.push(chosen);
      chosen = null;
      if (answers.length === 10) {
        finished = true;
        const score = answers.reduce(
          (s, a, i) => s + (questions[i].choices[a] === questions[i].correct ? 10 : 0),
          0,
        );
        record.best[level] = Math.max(record.best[level], score);
        save();
      }
      draw();
      see(finished ? ".review9 h2" : ".scene9");
      return;
    }
    if (k === "again") {
      startGame(level);
      chosen = null;
      draw();
      see(".scene9");
    }
  });
  window.addEventListener("hashchange", () => {
    const i = ids.indexOf(location.hash.slice(1));
    if (i !== -1) {
      page = i;
      draw();
    }
  });
  return { draw };
})();

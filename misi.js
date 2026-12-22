// Semua latihan memakai perangkat virtual. Hanya nomor misi yang selesai
// dan posisi terakhir yang disimpan di browser.
const misi8 = (() => {
  const art = topology7(true);
  const L = (id, en, de) => ({ id, en, de })[lang];
  const key = "fh-misi-v8";
  let experiment = false,
    prefix = 26;
  let done = new Set(),
    index = 0,
    storage = true,
    answer = "",
    chosen = [],
    state = "ready",
    reason = "",
    timer,
    hint = false,
    earned = false,
    shownLang;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    if (Array.isArray(saved.done))
      done = new Set(saved.done.filter((n) => Number.isInteger(n) && n >= 0 && n < 9));
    if (Number.isInteger(saved.index) && saved.index >= 0 && saved.index < 9) index = saved.index;
  } catch {
    storage = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ done: [...done], index }));
    } catch {
      storage = false;
    }
  }
  const hex = (n) => String(n).padStart(2, "0");
  const chapters = () => [L("Alamat IP", "IP addressing", "IP-Adressen"), "Switching", "Routing"];
  const missions = () => [
    [
      L("Hubungkan laptop", "Connect the laptop", "Laptop verbinden"),
      L(
        "Isi angka terakhir alamat IPv4 laptop agar bisa mengirim paket ke server dalam subnet yang sama. Alamat .1 dan .20 sudah dipakai.",
        "Enter the laptop’s last IPv4 octet to reach the server in the same subnet. Addresses .1 and .20 are taken.",
        "Gib das letzte Oktett der Laptop-IP ein, um den Server im selben Subnetz zu erreichen. .1 und .20 sind belegt.",
      ),
      L(
        "Pada /24, tiga bagian pertama tetap. Gunakan angka 1–254 yang masih bebas. Coba 42.",
        "With /24, the first three octets stay fixed. Pick an unused value from 1 to 254. Try 42.",
        "Bei /24 bleiben die ersten drei Oktette gleich. Wähle eine freie Zahl von 1 bis 254, etwa 42.",
      ),
      L(
        "Alamat berbeda, subnet sama. Laptop dan server dapat bertukar data melalui switch tanpa router.",
        "Different addresses, same subnet. The switch connects the laptop and server without a router.",
        "Verschiedene Adressen im selben Subnetz. Der Switch verbindet beide Geräte ohne Router.",
      ),
    ],
    [
      L("Pecah subnet", "Split a subnet", "Subnetz aufteilen"),
      L(
        "Pilih alamat laptop yang berada di subnet 192.168.10.64/26. Gateway memakai .65 dan server memakai .90.",
        "Pick an address in 192.168.10.64/26. The gateway uses .65 and the server uses .90.",
        "Wähle eine Adresse in 192.168.10.64/26. .65 ist das Gateway und .90 der Server.",
      ),
      L(
        "Enam bit host memberi 64 alamat, dari .64 sampai .127. Dua ujungnya tidak bisa dipakai host.",
        "Six host bits give 64 addresses from .64 through .127. The two endpoints are reserved.",
        "Sechs Hostbits ergeben 64 Adressen von .64 bis .127. Beide Enden sind reserviert.",
      ),
      L(
        "Mask /26 membagi /24 menjadi empat blok. Host di blok ini memakai .65 sampai .126.",
        "A /26 splits a /24 into four blocks. This block has hosts .65 to .126.",
        "Ein /26 teilt ein /24 in vier Blöcke. Hier nutzen Hosts .65 bis .126.",
      ),
    ],
    [
      L("Atur gateway", "Set the gateway", "Gateway festlegen"),
      L(
        "Server berada di jaringan lain. Lengkapi alamat default gateway laptop dengan alamat antarmuka router di sisi laptop.",
        "The server is on another network. Complete the gateway address using the router interface on the laptop’s subnet.",
        "Der Server ist in einem anderen Netz. Ergänze das Gateway mit der Routeradresse im Netz des Laptops.",
      ),
      L(
        "Cari IP di bawah router. Paket keluar harus menuju tetangga yang bisa dijangkau langsung.",
        "Read the IP under the router. The first hop must be reachable on the local network.",
        "Lies die IP unter dem Router ab. Der erste Hop muss lokal erreichbar sein.",
      ),
      L(
        "Paket menuju 10.20.3.20 dikirim lewat gateway lokal 10.20.2.1.",
        "The packet for 10.20.3.20 goes through the local gateway 10.20.2.1.",
        "Das Paket an 10.20.3.20 geht über das lokale Gateway 10.20.2.1.",
      ),
    ],
    [
      L("Pelajari MAC sumber", "Learn the source MAC", "Quell-MAC lernen"),
      L(
        "Frame dari laptop masuk ke switch. Pilih port yang harus dicatat untuk MAC sumber …:0A pada tabel MAC.",
        "A laptop frame enters the switch. Choose the port to record for source MAC …:0A in the MAC table.",
        "Ein Frame vom Laptop trifft ein. An welchem Port lernt der Switch die Quell-MAC …:0A?",
      ),
      L(
        "Ikuti kabel dari laptop. Switch mempelajari alamat sumber dari port masuk.",
        "Trace the laptop cable. A switch learns a source address on its incoming port.",
        "Folge dem Laptopkabel. Der Switch lernt die Quelladresse am Eingangsport.",
      ),
      L(
        "Switch menyimpan …:0A pada P1 di VLAN 10. Frame balasan ke laptop bisa diteruskan langsung ke P1.",
        "The switch records …:0A on P1 in VLAN 10. Replies to the laptop can now use P1.",
        "Der Switch lernt …:0A an P1 im VLAN 10. Antworten an den Laptop gehen jetzt an P1.",
      ),
    ],
    [
      L("Kirim unicast", "Forward a unicast", "Unicast weiterleiten"),
      L(
        "MAC tujuan berakhir dengan …:0C. Gunakan tabel MAC pada diagram untuk memilih satu port keluar.",
        "The destination MAC ends in …:0C. Use the diagram’s MAC table to select one outgoing port.",
        "Die Ziel-MAC endet auf …:0C. Wähle mit der MAC-Tabelle im Diagramm den Ausgangsport.",
      ),
      L(
        "Cocokkan MAC tujuan dengan perangkat di sebelah kanan.",
        "Match the destination MAC to a device on the right.",
        "Suche rechts das Gerät mit der Ziel-MAC.",
      ),
      L(
        "Tujuan sudah dikenal, jadi frame cukup keluar melalui P3.",
        "The destination is known. Only P3 receives the frame.",
        "Das Ziel ist bekannt. Nur P3 erhält den Frame.",
      ),
    ],
    [
      L("Batasi broadcast", "Contain a broadcast", "Broadcast begrenzen"),
      L(
        "Broadcast masuk dari P1 di VLAN 10. Pilih semua port keluar yang harus menerimanya.",
        "A broadcast arrives on P1 in VLAN 10. Select every output port that should receive it.",
        "Ein Broadcast kommt an P1 in VLAN 10 an. Wähle alle passenden Ausgangsports.",
      ),
      L(
        "Kirim ke semua port aktif dalam VLAN yang sama, kecuali port masuk.",
        "Use all active ports in the same VLAN except the incoming port.",
        "Nutze alle aktiven Ports im selben VLAN außer dem Eingangsport.",
      ),
      L(
        "P2 dan P4 menerima salinan. P3 berada di VLAN 20 dan P1 adalah port masuk.",
        "P2 and P4 get copies. P3 belongs to VLAN 20 and P1 is the input.",
        "P2 und P4 bekommen Kopien. P3 gehört zu VLAN 20 und P1 ist der Eingang.",
      ),
    ],
    [
      L("Pilih jaringan tujuan", "Choose a network", "Zielnetz wählen"),
      L(
        "Router menerima paket untuk 10.2.0.45. Pilih rute yang mencakup alamat itu.",
        "The router receives a packet for 10.2.0.45. Select the matching route.",
        "Ein Paket für 10.2.0.45 trifft ein. Wähle die passende Route.",
      ),
      L(
        "Pada /24, bandingkan tiga angka pertama alamat tujuan dengan jaringan di tabel.",
        "For /24, match the first three octets of the destination to a route.",
        "Bei /24 müssen die ersten drei Oktette des Ziels und der Route übereinstimmen.",
      ),
      L(
        "10.2.0.45 berada di jaringan 10.2.0.0/24. Router meneruskannya lewat R2.",
        "10.2.0.45 belongs to 10.2.0.0/24. The router forwards it via R2.",
        "10.2.0.45 gehört zu 10.2.0.0/24. Das Paket geht über R2.",
      ),
    ],
    [
      L("Gunakan rute default", "Use the default route", "Standardroute nutzen"),
      L(
        "Tujuan paket adalah 203.0.113.9. Pilih jalur keluar jika tidak ada rute khusus yang cocok.",
        "The destination is 203.0.113.9. Choose an exit when no specific route matches.",
        "Das Ziel lautet 203.0.113.9. Wähle den Weg, wenn keine spezifische Route passt.",
      ),
      L(
        "Prefiks /0 cocok dengan semua alamat IPv4. Gunakan bila tidak ada rute lebih spesifik.",
        "A /0 prefix matches every IPv4 address. Use it when no more specific route matches.",
        "Ein /0 passt zu jeder IPv4-Adresse, wenn keine spezifischere Route passt.",
      ),
      L(
        "Kedua jaringan lokal tidak cocok. Rute default lewat R3 dipakai sebagai jalan keluar.",
        "Neither local network matches. R3 is the default path.",
        "Beide lokalen Netze passen nicht. R3 ist der Standardweg.",
      ),
    ],
    [
      L("Rute paling spesifik", "Longest prefix match", "Längstes Präfix"),
      L(
        "Paket untuk 10.2.0.170 cocok dengan tiga rute. Pilih rute dengan prefiks terpanjang.",
        "Three routes match 10.2.0.170. Select the longest matching prefix.",
        "Drei Routen passen zu 10.2.0.170. Wähle das längste passende Präfix.",
      ),
      L(
        "Bandingkan /24, /25 dan /0. Blok 10.2.0.128/25 mencakup .128 sampai .255.",
        "Compare /24, /25 and /0. The block 10.2.0.128/25 spans .128 to .255.",
        "Vergleiche /24, /25 und /0. 10.2.0.128/25 reicht von .128 bis .255.",
      ),
      L(
        "/25 lebih spesifik daripada /24 dan /0. Paket lewat R1 karena .170 berada pada blok .128–.255.",
        "The /25 is more specific than /24 or /0. R1 wins because .170 is in .128–.255.",
        "Das /25 ist spezifischer als /24 und /0. R1 gewinnt, weil .170 im Bereich .128–.255 liegt.",
      ),
    ],
  ];
  const network = () => (index === 2 ? "10.20.2." : "192.168.10.");
  const routes = () =>
    [
      ["10.1.0.0/24", "10.2.0.0/24", "10.3.0.0/24"],
      ["10.1.0.0/24", "10.2.0.0/24", "0.0.0.0/0"],
      ["10.2.0.128/25", "10.2.0.0/24", "0.0.0.0/0"],
    ][index - 6];
  const destinations = ["10.2.0.45", "203.0.113.9", "10.2.0.170"];
  function chooseRoute() {
    const ip = (s) => s.split(".").reduce((v, n) => v * 256 + Number(n), 0);
    const dest = ip(destinations[index - 6]);
    let best = -1,
      port = -1;
    routes().forEach((s, i) => {
      const [base, mask] = s.split("/"),
        size = 2 ** (32 - Number(mask));
      if (Math.floor(ip(base) / size) === Math.floor(dest / size) && Number(mask) > best) {
        best = Number(mask);
        port = i + 1;
      }
    });
    return port;
  }
  function check() {
    if (index < 3) {
      if (!/^(0|[1-9][0-9]{0,2})$/.test(answer) || Number(answer) > 255) return "octet";
      const n = Number(answer),
        low = index === 1 ? 64 : 0,
        high = index === 1 ? 127 : 255;
      if (n < low || n > high) return "range";
      if (n === low) return "base";
      if (n === high) return "broadcast";
      if (index === 2) return n === 1 ? "" : "gateway";
      if (n === low + 1 || n === (index === 0 ? 20 : 90)) return "taken";
      return "";
    }
    if (!chosen.length) return "choose";
    if (index === 3) return chosen[0] === 1 ? "" : "source";
    if (index === 4) return chosen[0] === 3 ? "" : "mac";
    if (index === 5)
      return chosen.includes(1)
        ? "input"
        : chosen.includes(3)
          ? "vlan"
          : chosen.length < 2
            ? "missing"
            : "";
    return chosen[0] === chooseRoute() ? "" : index === 8 ? "prefix" : "route";
  }
  const errors = () => ({
    octet: L(
      "Masukkan bilangan 0–255 tanpa nol di depan.",
      "Use a number from 0 to 255 without leading zeros.",
      "Nutze 0–255 ohne führende Nullen.",
    ),
    range: L(
      "Di luar subnet /26 ini. Periksa rentang .64–.127.",
      "Outside this /26. Check the .64–.127 range.",
      "Außerhalb des /26. Prüfe den Bereich .64–.127.",
    ),
    base: L(
      "Itu alamat jaringan. Pilih alamat host setelahnya.",
      "That is the network address. Pick a higher host address.",
      "Das ist die Netzadresse. Wähle eine höhere Hostadresse.",
    ),
    broadcast: L(
      "Itu alamat broadcast. Pilih angka lebih kecil.",
      "That is the broadcast address. Pick a smaller value.",
      "Das ist die Broadcastadresse. Wähle eine kleinere Zahl.",
    ),
    taken: L(
      "Alamat sudah dipakai. Dua perangkat tidak boleh memakai IP yang sama di sini.",
      "Address in use. Two devices here cannot share one IP.",
      "Adresse belegt. Hier brauchen beide Geräte eigene IPs.",
    ),
    gateway: L(
      "Gateway harus cocok dengan IP router di sisi laptop.",
      "The gateway must match the router on the laptop’s side.",
      "Nutze die Routeradresse im Netz des Laptops.",
    ),
    choose: L("Pilih jalur terlebih dahulu.", "Select a path first.", "Wähle zuerst einen Weg."),
    source: L(
      "Cek port masuk frame dari laptop.",
      "Check where the laptop frame entered.",
      "Prüfe den Eingangsport des Laptops.",
    ),
    mac: L(
      "MAC tujuan tidak cocok. Cari …:0C.",
      "The destination MAC does not match. Find …:0C.",
      "Ziel-MAC passt nicht. Suche …:0C.",
    ),
    input: L(
      "Jangan kembalikan frame ke port masuk P1.",
      "Do not send the frame back to P1.",
      "Nicht zum Eingangsport P1 zurücksenden.",
    ),
    vlan: L(
      "P3 berada di VLAN berbeda.",
      "P3 belongs to another VLAN.",
      "P3 gehört zu einem anderen VLAN.",
    ),
    missing: L(
      "Ada satu port VLAN 10 lagi yang perlu dipilih.",
      "Select the other VLAN 10 output as well.",
      "Wähle auch den zweiten VLAN-10-Ausgang.",
    ),
    route: L(
      "Rute ini tidak mencakup IP tujuan. Periksa prefiksnya.",
      "This route does not cover the target IP. Check the prefix.",
      "Diese Route deckt das Ziel nicht ab. Prüfe das Präfix.",
    ),
    prefix: L(
      "Rute ini cocok, tetapi ada prefiks yang lebih panjang.",
      "The route matches, but another match has a longer prefix.",
      "Diese Route passt, aber ein längeres Präfix passt auch.",
    ),
  });

  // Ilustrasi isometrik dan lintasan paket. Hanya angka yang tervalidasi dan
  // label bawaan ada dalam markup SVG.
  function station(x, y, device, title, subtitle, scale = 1.25, side = false) {
    return `<g transform="translate(${x} ${y})">
 <g transform="scale(${scale})">
 <path d="M-67 0 0 35 67 0V8L0 43 -67 8Z" fill="#16325b"/>
 <path d="M-67 0 0 -35 67 0 0 35Z" fill="#12395c" stroke="#45bbef" stroke-width="1.6"/>
 <path d="M-59 0 0 -30 59 0 0 30Z" fill="#102c50" stroke="#256289"/>
 <g transform="translate(0 -12)">${art.drawings[device]}</g>
 </g>
 <g transform="translate(${side ? 75 : 0} ${side ? -6 : scale * 43 + 27})" text-anchor="${side ? "start" : "middle"}">
 <text class="label8">${title}</text><text class="addr8" y="27">${subtitle}</text></g></g>`;
  }
  function packet(d, delay = 0) {
    if (motion?.matches) return "";
    return `<g class="packet8"><g opacity="0">
 <path d="M-14 -9h28v18h-28Z" fill="#e4ffff" stroke="#00689f" stroke-width="2"/><path d="M-13 -8 0 2 13 -8" fill="none" stroke="#107eae" stroke-width="2"/>
 <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.04;0.96;1" begin="${delay}s" dur="0.81s"/>
 </g><animateMotion path="${d}" dur="0.81s" begin="${delay}s" calcMode="linear"/></g>`;
  }
  function diagram() {
    const ip = index < 3,
      sw = index >= 3 && index < 6,
      checking = state === "running",
      ok = state === "win",
      bad = state === "fail";
    const tone = bad ? "#ff826f" : ok ? "#61f7b9" : "#46ddec";
    const val = /^\d{1,3}$/.test(answer) ? answer : "?";
    let wires = "",
      nodes = "",
      anim = "";
    function line(d, on = true, step = 0) {
      wires += `<path d="${d}" stroke="#06172c" stroke-width="12"/><path d="${d}" stroke="${on ? tone : "#45688b"}" stroke-width="4" ${on ? "" : 'stroke-dasharray="7 8"'}/>`;
      if (on && checking) anim += packet(d, step * 0.81);
    }
    let summary;
    if (ip) {
      line("M114 234 350 112");
      line("M350 112 586 234", !bad && !(checking && reason), 1);
      nodes =
        station(114, 234, 0, "Laptop", index === 2 ? "10.20.2.45" : network() + val) +
        station(
          350,
          112,
          index === 2 ? 4 : 1,
          index === 2 ? "Router" : "Switch",
          index === 2 ? "10.20.2.1" : "VLAN 10",
        ) +
        station(586, 234, 2, "Server", ["192.168.10.20", "192.168.10.90", "10.20.3.20"][index]);
      summary = [
        "192.168.10.0/24  ·  255.255.255.0",
        "192.168.10.64/26  ·  255.255.255.192",
        "10.20.2.0/24  →  10.20.3.0/24",
      ][index];
    } else {
      line("M97 180H294");
      nodes =
        station(97, 180, 0, "Laptop", sw ? "…:0A" : "10.0.0.8", 1.05) +
        station(294, 180, sw ? 1 : 4, sw ? "Switch" : "Router", sw ? "SW-01" : "R0", 1.05);
      if (sw) nodes += '<text x="194" y="158" class="addr8" text-anchor="middle">P1</text>';
      [70, 180, 290].forEach((y, j) => {
        const port = j + (sw ? 2 : 1),
          selected = chosen.includes(port) && index !== 3;
        const d = "M294 180L" + (y === 180 ? "463 180" : "392 " + y + "H463");
        line(d, selected, 1);
        nodes += station(
          463,
          y,
          sw ? (j === 1 ? 2 : 0) : 4,
          (sw ? "P" : "R") + port,
          sw
            ? index === 5
              ? ["VLAN 10", "VLAN 20", "VLAN 10"][j]
              : ["…:0B", "…:0C", "…:0D"][j]
            : routes()[j],
          0.72,
          true,
        );
      });
      summary = sw
        ? ["MAC …:0A   →   ?", "MAC …:0C   →   ?", "P1   ·   VLAN 10   ·   FF:FF:FF:FF:FF:FF"][
            index - 3
          ]
        : "IPv4   →   " + destinations[index - 6];
    }
    $("map8").innerHTML = `<svg viewBox="0 0 700 368" aria-hidden="true">${art.defs}
 <rect width="700" height="368" fill="url(#grid7)"/>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">${wires}</g>${nodes}${anim}</svg>`;
    $("summary8").textContent = summary;
    $("map8").setAttribute(
      "aria-label",
      Array.from($("map8").querySelectorAll("text"), (e) => e.textContent).join(" · "),
    );
  }
  const star =
    '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="m12 1 3.3 7 7.7 1-5.5 5.5 1.4 7.5-6.9-3.6L5.1 22l1.4-7.5L1 9l7.7-1Z"/></svg>';
  function start(n) {
    clearTimeout(timer);
    index = n;
    answer = "";
    chosen = [];
    reason = "";
    state = "ready";
    hint = false;
    earned = false;
    save();
    draw(true);
  }
  function test() {
    if (state === "running") return;
    if (state === "win") {
      if (done.size === 9) {
        state = "final";
        draw(true);
        return;
      }
      const next = Array.from({ length: 9 }, (_, n) => (index + n + 1) % 9).find(
        (n) => !done.has(n),
      );
      start(next);
      return;
    }
    reason = check();
    if (reason === "octet" || reason === "choose") {
      state = "fail";
      draw(true);
      return;
    }
    state = "running";
    draw(true);
    function finish() {
      if (!reason) {
        earned = !done.has(index);
        done.add(index);
        save();
      }
      state = reason ? "fail" : "win";
      draw(true);
      if (state === "win") $("send8").focus({ preventScroll: true });
    }
    if (motion?.matches) finish();
    else timer = setTimeout(finish, index === 3 || (index < 3 && reason) ? 880 : 1690);
  }
  function reset() {
    if (
      confirm(
        L(
          "Hapus progres sembilan misi di browser ini?",
          "Clear progress for all nine missions in this browser?",
          "Fortschritt aller neun Missionen in diesem Browser löschen?",
        ),
      )
    ) {
      done.clear();
      start(0);
    }
  }
  function draw(force = false) {
    if (!force && shownLang === lang) return;
    shownLang = lang;
    const host = $("game8"),
      all = missions(),
      level = all[index],
      part = Math.floor(index / 3);
    const success = state === "win",
      running = state === "running",
      fail = state === "fail",
      final = state === "final";
    const m = L("Misi", "Mission", "Mission"),
      locked = success || running;
    const status = success
      ? L("Berhasil", "Success", "Erfolg")
      : running
        ? L("Mengirim…", "Sending…", "Sende…")
        : fail
          ? L("Coba lagi", "Try again", "Nochmal")
          : L("Siap", "Ready", "Bereit");
    const next =
      done.size === 9
        ? L("Lihat hasil", "View results", "Ergebnis")
        : L("Misi berikutnya", "Next mission", "Weiter");
    const cta = success
      ? next
      : running
        ? status
        : index === 3
          ? L("Simpan MAC", "Learn MAC", "MAC lernen")
          : index < 3 || index >= 6
            ? L("Kirim paket", "Send packet", "Paket senden")
            : L("Kirim frame", "Send frame", "Frame senden");
    const heading = L("Diagram jaringan", "Network diagram", "Netzwerkdiagramm");
    const steps = chapters()
      .map(
        (s, i) =>
          `<div class="module8 ${part === i ? "live8" : ""}"><strong>${s}</strong><div>${[0, 1, 2]
            .map((j) => {
              const n = i * 3 + j;
              return `<button type="button" data-step="${n}" ${index === n ? 'aria-current="step"' : ""} class="${done.has(n) ? "done8" : ""}" title="${all[n][0]}" aria-label="${m} ${n + 1} · ${all[n][0]}${done.has(n) ? " ✓" : ""}">${n + 1}</button>`;
            })
            .join("")}</div></div>`,
      )
      .join("");
    const controls =
      index < 3
        ? `<label for="octet8">${index === 2 ? "Default gateway" : L("Alamat IPv4 laptop", "Laptop IPv4 address", "IPv4-Adresse des Laptops")}</label>
 <div class="input8"><span>${network()}</span><input id="octet8" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="?" value="${answer}" ${locked ? "disabled" : ""}/>${index === 2 ? "" : "<small>/" + (index === 1 ? 26 : 24) + "</small>"}</div>`
        : `<div class="choices8 ${index >= 6 ? "router8" : ""}">${(index < 6 ? [1, 2, 3, 4] : [1, 2, 3]).map((n) => `<button type="button" data-val="${n}" aria-pressed="${chosen.includes(n)}" ${locked ? "disabled" : ""}>${index < 6 ? "P" + n : "<b>R" + n + "</b>" + routes()[n - 1]}</button>`).join("")}</div>`;
    host.innerHTML = `<div class="levels8">${steps}<div class="xp8">${star}<b>${done.size * 100} XP</b></div></div>
 ${
   final
     ? `<div class="complete8">${star}<h2>${L("Sembilan misi tuntas!", "All nine missions complete!", "Alle neun Missionen gelöst!")}</h2>
 <p>${L("Kamu sudah mengatur IP, meneruskan frame dan memilih rute. Coba perintah di terminal untuk latihan berikutnya.", "You configured addresses, switched frames and selected routes. Try the terminal next.", "Du hast IPs vergeben, Frames weitergeleitet und Routen gewählt. Probiere jetzt das Terminal.")}</p>
 <a class="btn primary" href="terminal.html">${t("openCLI")} →</a></div>`
     : `<div class="play8" data-status="${state}">
 <section class="board8"><div class="team8"><h2>${heading}</h2><span>${status}</span></div>
 <div id="map8" role="img"></div><div id="summary8"></div></section>
 <form id="task8">
 <div class="order8"><span>${m} ${hex(index + 1)} / 09</span><span>${done.has(index) && !earned ? "✓ " : "+"}100 XP</span></div>
 <h2>${level[0]}</h2><p>${level[1]}</p>
 <div class="action8">${controls}</div>
 <div role="status" id="message8">${success ? level[3] : fail ? errors()[reason] : ""}</div>
 <button class="btn primary" id="send8" ${running ? "disabled" : ""}>${cta} ${running ? "" : "→"}</button>
 ${success ? `<button type="button" id="again8">${L("Ulangi misi", "Replay mission", "Wiederholen")}</button>` : `<details id="hint8" ${hint ? "open" : ""}><summary>${L("Petunjuk", "Hint", "Hinweis")}</summary><p>${level[2]}</p></details>`}
 </form></div>`
 }
 <details id="explore8" ${experiment ? "open" : ""}>
 <summary>${L("Eksperimen subnet IPv4", "IPv4 subnet explorer", "IPv4-Subnetze erkunden")}</summary>
 <p>${L("Geser panjang prefiks untuk melihat subnet yang memuat 192.168.10.90. Bit biru menentukan jaringan dan bit kuning menentukan host. Alamat pertama untuk jaringan, alamat terakhir untuk broadcast.", "Move the prefix slider to explore the subnet containing 192.168.10.90. Blue bits identify the network and yellow bits the host. The first address identifies the network and the last is for broadcast.", "Verschiebe die Präfixlänge für 192.168.10.90. Blaue Bits stehen für das Netz, gelbe für den Host. Die erste Adresse ist die Netzadresse, die letzte der Broadcast.")}</p>
 <div class="exper8">
   <div><label for="prefix8">192.168.10.90<b id="cidr8"></b></label><input type="range" id="prefix8" min="24" max="30" step="1" value="${prefix}"/>
   <div id="bits8"></div><small>${L("Oktet terakhir · 90 dalam biner", "Last octet · 90 in binary", "Letztes Oktett · 90 binär")}</small></div>
   <div id="block8" aria-live="polite"></div>
 </div>
 </details>
 <div class="foot8"><span>${done.size}/9 · ${storage ? L("Progres tersimpan di browser ini", "Progress saved in this browser", "Fortschritt in diesem Browser gespeichert") : L("Progres hanya untuk sesi ini", "Session progress only", "Nur für diese Sitzung")}</span><button id="reset8">${L("Atur ulang", "Reset progress", "Zurücksetzen")}</button></div>`;
    $("reset8").onclick = reset;
    $("explore8").ontoggle = (e) => {
      if (e.target.isConnected) experiment = e.target.open;
    };
    $("prefix8").oninput = (e) => {
      prefix = Number(e.target.value);
      subnet();
    };
    subnet();
    for (const el of host.querySelectorAll("[data-step]"))
      el.onclick = () => start(Number(el.dataset.step));
    if (final) return;
    diagram();
    $("task8").onsubmit = (e) => {
      e.preventDefault();
      test();
    };
    if ($("again8")) $("again8").onclick = () => start(index);
    if ($("hint8"))
      $("hint8").ontoggle = (e) => {
        if (e.target.isConnected) hint = e.target.open;
      };
    function clearError() {
      if (state !== "fail") return;
      state = "ready";
      reason = "";
      $("message8").textContent = "";
      host.querySelector(".play8").dataset.status = "ready";
      host.querySelector(".team8 span").textContent = L("Siap", "Ready", "Bereit");
    }
    if ($("octet8"))
      $("octet8").oninput = (e) => {
        clearError();
        answer = e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3);
        diagram();
      };
    for (const el of host.querySelectorAll("[data-val]"))
      el.onclick = () => {
        clearError();
        const n = Number(el.dataset.val);
        if (index === 5)
          chosen = chosen.includes(n) ? chosen.filter((x) => x !== n) : [...chosen, n];
        else chosen = [n];
        for (const b of host.querySelectorAll("[data-val]"))
          b.setAttribute("aria-pressed", String(chosen.includes(Number(b.dataset.val))));
        diagram();
      };
  }
  function subnet() {
    const size = 2 ** (32 - prefix),
      base = Math.floor(90 / size) * size,
      ip = "192.168.10.";
    $("cidr8").textContent = "/" + prefix;
    $("bits8").replaceChildren(
      ...[..."01011010"].map((d, i) => make("b", i < prefix - 24 ? "net8" : "host8", d)),
    );
    $("block8").replaceChildren();
    for (const [label, value] of [
      [L("Jaringan", "Network", "Netz"), ip + base],
      ["Mask", "255.255.255." + (256 - size)],
      ["Broadcast", ip + (base + size - 1)],
      [size - 2 + L(" host", " hosts", " Hosts"), ip + (base + 1) + " – ." + (base + size - 2)],
    ]) {
      const row = elemen("div", "");
      row.append(elemen("span", label), elemen("b", value));
      $("block8").append(row);
    }
  }
  return { draw };
})();

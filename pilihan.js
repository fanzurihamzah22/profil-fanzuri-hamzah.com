// Studi kasus bawaan V10. Halaman tetap dapat dibaca saat Supabase tidak terhubung.
const pilihan10 = [
  {
    id:"network-lab", title:["Fanzuri Network Lab","Fanzuri Network Lab","Fanzuri Network Lab"],
    type:["Simulasi jaringan","Network simulation","Netzwerksimulation"],
    intro:["Saya membuat lab virtual untuk berlatih konfigurasi MikroTik, memisahkan jaringan staf dan tamu, serta menelusuri gangguan langsung di browser.",
    "I built a browser lab to practise MikroTik configuration, separate staff and guest networks, and diagnose connection problems.",
    "In meinem virtuellen Labor lassen sich MikroTik-Konfiguration, getrennte Netze für Gäste und Personal und die Fehlersuche im Browser üben."],
    stack:"MikroTik, VLAN, DHCP, JavaScript",src:"praktik.js",demo:"praktik.html",cover:"network.svg",
    shots:["vlan","router"], flow:["PC-A / PC-B","SW1 · 802.1Q","R1 · DHCP"],
    story:[
      ["Bagaimana cara melatih konfigurasi jaringan kantor tanpa mengubah perangkat yang sedang digunakan?",
      "Saya memodelkan router, switch dan dua PC dengan JavaScript. Formulir dan terminal memakai konfigurasi yang sama. Setiap perubahan memengaruhi jalur paket dan hasil tes simulasi.",
      "Dengan PVID 10 dan 20, trunk untuk kedua VLAN dan DHCP aktif, PC staf mendapat 192.168.10.100 dan PC tamu 192.168.20.100. Jika VLAN 20 dikeluarkan dari trunk, hanya PC tamu yang gagal meminta IP."],
      ["How can learners configure an office network without touching live equipment?",
      "I modelled a router, a switch and two PCs in JavaScript. The form and command line share one configuration. Changes affect simulated packet paths and test results.",
      "With PVIDs 10 and 20, both VLANs on the trunk and DHCP enabled, staff receive 192.168.10.100 and guests 192.168.20.100. Removing VLAN 20 from the trunk only disrupts the guest lease."],
      ["Wie lässt sich ein Büronetz konfigurieren, ohne in den laufenden Betrieb einzugreifen?",
      "Ich habe Router, Switch und zwei PCs mit JavaScript modelliert. Formular und Konsole greifen auf dieselbe Konfiguration zu. Änderungen wirken sich auf die simulierten Paketwege und Tests aus.",
      "Mit PVID 10 und 20, beiden VLANs am Trunk und aktivem DHCP erhalten die PCs 192.168.10.100 und 192.168.20.100. Ohne VLAN 20 am Trunk bekommt nur der Gast-PC keine Adresse."]
    ]
  },
  {
    id:"rj45", title:["Bengkel Kabel RJ45","RJ45 Cable Workshop","RJ45-Kabelwerkstatt"],
    type:["Infrastruktur","Infrastructure","Infrastruktur"],
    intro:["Rakit kabel dari delapan inti, uji setiap pin dan hubungkan perangkat ke port MikroTik.","Assemble eight wires, test every pin and connect devices to MikroTik ports.","Acht Adern anordnen, jeden Pin prüfen und Geräte mit MikroTik-Ports verbinden."],
    stack:"T568A, T568B, SVG, JavaScript",src:"kabel.js",demo:"kabel.html",cover:"kabel.jpg",shots:["port"],video:"rj45.mp4",
    flow:["RJ45 · A","LAN tester","RJ45 · B"],
    story:[
      ["Kabel bisa lolos uji kontinuitas walaupun urutan warnanya salah. Bagaimana memperlihatkan perbedaannya?",
      "Saya memisahkan pemeriksaan susunan warna T568A atau T568B dari pemetaan pin antarkonektor. Pengguna dapat menyeret inti, melakukan crimping lalu memeriksa indikator tester.",
      "Tukar pin 1 dan 2 di kedua ujung kabel B-B. Jalurnya tetap lurus, tetapi simulator menunjukkan kesalahan warna pada kedua ujung."],
      ["A continuity test can pass even when the colours are out of order. How can learners see the difference?",
      "I separated the T568A and T568B colour checks from the pin map between connectors. Users can drag wires, crimp both plugs and read each tester light.",
      "Swap pins 1 and 2 at both ends of a B-B cable. The path remains straight, yet the simulation flags the colours at both ends."],
      ["Ein Durchgangstest kann trotz falscher Farben erfolgreich sein. Wie lässt sich der Unterschied zeigen?",
      "Ich prüfe die Farbreihenfolge nach T568A oder T568B getrennt von der Pinbelegung. Nutzer ziehen die Adern an ihren Platz, crimpen die Stecker und prüfen die LEDs.",
      "Vertauscht man Pin 1 und 2 an beiden Enden eines B-B-Kabels, bleibt der Durchgang korrekt. Die Simulation erkennt beide Farbfehler."]
    ]
  },
  {
    id:"misi",title:["Misi Jaringan","Network Missions","Netzwerkmissionen"],
    type:["Gim edukasi","Learning game","Lernspiel"],
    intro:["Sembilan misi untuk memilih alamat host, meneruskan frame dan mencari rute terbaik.","Nine missions on host addressing, frame forwarding and route selection.","Neun Aufgaben zu Hostadressen, Frame-Weiterleitung und Routenwahl."],
    stack:"IPv4, Switching, Routing, SVG",src:"misi.js",demo:"misi.html",cover:"misi.jpg",shots:["misi-full"],
    flow:["IPv4","Switching","Routing"],
    story:[
      ["Menghafal subnet mask saja belum membantu saat harus memilih IP yang masih tersedia.",
      "Saya membagi latihan menjadi tiga misi IPv4, tiga switching dan tiga routing. Setiap jawaban yang keliru mendapat penjelasan sesuai penyebabnya.",
      "Pada misi kedua, blok /26 dimulai dari .64. Alamat .64 adalah alamat jaringan, .65 sudah dipakai dan .66 valid. Mengulang misi yang sama tidak menambah XP."],
      ["Memorising a subnet mask alone does not tell you which IP is available.",
      "I split the game into three IPv4, three switching and three routing missions. Each wrong answer triggers feedback tied to the underlying mistake.",
      "In mission two the /26 block starts at .64. This is the network address, .65 is taken and .66 is valid. Replaying a completed mission awards no extra XP."],
      ["Die Subnetzmaske allein verrät nicht, welche Adresse noch frei ist.",
      "Ich habe je drei Aufgaben zu IPv4, Switching und Routing entwickelt. Bei einem Fehler erklärt das Spiel den Grund.",
      "In Aufgabe zwei beginnt das /26-Netz bei .64. Das ist die Netzadresse, .65 ist belegt und .66 ist gültig. Wiederholungen geben keine zusätzlichen XP."]
    ]
  },
  {
    id:"website",title:["Website dan Dashboard","Website and Dashboard","Website und Dashboard"],
    type:["Aplikasi web","Web application","Webanwendung"],
    intro:["Situs tiga bahasa dengan pengelolaan konten, statistik artikel dan notifikasi Telegram.","A multilingual site with content management, article analytics and Telegram alerts.","Dreisprachige Website mit Inhaltsverwaltung, Artikelstatistiken und Telegram-Benachrichtigungen."],
    stack:"Supabase, PostgreSQL, Telegram Bot API",src:"script.js",demo:"index.html",cover:"web.jpg",shots:["web"],
    flow:["GitHub Pages","Supabase","Telegram"],
    story:[
      ["Bagaimana saya dapat menerbitkan artikel dan memantau pesan tanpa mengedit HTML setiap kali?",
      "Saya menghubungkan GitHub Pages ke Supabase. Dashboard mengelola konten tiga bahasa. Pesan masuk memicu webhook ke Edge Function yang mengirim notifikasi melalui Telegram.",
      "Artikel berstatus draf tetap di dashboard. Setelah diterbitkan, artikel bisa dibuka melalui tautan langsung dan tayangannya tercatat per hari."],
      ["How can I publish posts and monitor messages without editing the HTML each time?",
      "I connected GitHub Pages to Supabase. The dashboard manages content in three languages. An incoming message triggers a webhook to an Edge Function that sends a Telegram alert.",
      "Drafts stay in the dashboard. Once published, a post has a direct link and its views are counted by day."],
      ["Wie kann ich Beiträge veröffentlichen und Nachrichten verfolgen, ohne jedes Mal HTML zu bearbeiten?",
      "Ich habe GitHub Pages mit Supabase verbunden. Das Dashboard verwaltet Inhalte in drei Sprachen. Bei einer Nachricht ruft ein Webhook eine Edge Function auf, die Telegram benachrichtigt.",
      "Entwürfe bleiben im Dashboard. Nach der Veröffentlichung hat jeder Beitrag einen Direktlink und eine tägliche Aufrufstatistik."]
    ]
  }
];
const repo10 = "https://github.com/fanzurihamzah22/profil-fanzuri-hamzah.com";
const live10 = "https://fanzurihamzah22.github.io/profil-fanzuri-hamzah.com/";
const source10 = p => repo10 + "/blob/main/" + p.src;
const slot10 = row => row?.terjemahan?.proyek?.slot;
const built10 = id => pilihan10.find(p=>p.id === id);

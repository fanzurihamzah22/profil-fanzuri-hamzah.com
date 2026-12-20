const $ = (id) => document.getElementById(id);
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("fanzurihamzah22");
    $("copy").textContent = "Tersalin ✓";
    setTimeout(() => ($("copy").textContent = "Salin username"), 1800);
  } catch {
    prompt("Salin username", "fanzurihamzah22");
  }
};
document.addEventListener("scroll", () => {
  let current = "beranda";
  for (const s of document.querySelectorAll("section"))
    if (s.getBoundingClientRect().top < innerHeight * 0.5) current = s.id;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    current = "kontak";
  for (const a of document.querySelectorAll("nav a"))
    a.classList.toggle("active", a.hash === "#" + current);
});

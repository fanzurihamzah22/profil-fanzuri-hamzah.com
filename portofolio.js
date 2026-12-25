// Tampilan publik. Teks dari Supabase selalu dipasang melalui textContent.
const words10=(id,en,de)=>({id,en,de})[lang]||id;
function jump10(href,label,cls="text7"){
  const a=make("a",cls,label);a.href=href;return a;
}
function actions10(url,source,video,local=false){
  const row=make("div","buttons10");
  const label=words10("Buka demo","Live demo","Demo öffnen");
  const demo=local ? jump10(url,label) : external(url,label);
  if(demo){demo.className="btn primary";demo.append(icon("diagonal"));row.append(demo)}
  for(const [path,name] of [[source,words10("Kode sumber","Source code","Quellcode")],[video,"Video"]]){
    const a=external(path,name);
    if(a){a.className="btn";a.append(icon("diagonal"));row.append(a)}
  }
  return row;
}
function picture10(path,alt){
  const img=new Image();
  img.src="folio/"+path;img.alt=alt;return img;
}
function model10(p){
  const i=bahasa.indexOf(lang);
  const original=daftar.find(r=>r.terbit && r.jenis==="Portofolio" && slot10(r)===p.id);
  const r=original && lokal(original,["judul","isi"]);
  return {...p,judul:r?.judul||p.title[i],isi:r?.isi||p.intro[i],teknologi:r?.teknologi||p.stack,
    tag:p.type[i],body:p.story[i],actual:r,code:r ? r.terjemahan.proyek.source : source10(p),
    href:r?.tautan||p.demo,extra:r?.terjemahan?.proyek?.video};
}
function visual10(p,heading){
  const a=jump10("proyek.html?id="+p.id,"","cover10");
  a.setAttribute("aria-label",t("detail")+" · "+p.judul);
  const img=picture10(p.cover,"");
  img.loading=heading?"eager":"lazy";a.append(img);
  return a;
}
function render10(){
  const title=words10("Studi kasus","Case study","Fallstudie");
  if(view==="project"){
    const base=built10(new URLSearchParams(location.search).get("id"));
    if(!base)return showProject();
    const p=model10(base);
    document.title=p.judul+" | "+publik.nama;
    const top=make("div","caseHead10"),intro=make("div","intro10");
    intro.append(make("div","eyebrow",p.tag),elemen("h1",p.judul),elemen("p",p.isi),technologies(p),
      actions10(p.href,p.code,p.extra,!p.actual?.tautan));
    const media=make("div","media10");
    if(p.video){
      const vid=elemen("video","");
      vid.controls=true;vid.playsInline=true;vid.preload="none";vid.poster="folio/"+p.cover;
      vid.src="folio/"+p.video;vid.setAttribute("aria-label",p.judul);media.append(vid);
    }else{
      media.append(picture10(p.shots[0]+".jpg",p.judul+" · "+p.flow.join(" → ")));
    }
    top.append(intro,media);
    const diagram=make("div","flow10");
    p.flow.forEach((s,i)=>{if(i)diagram.append(elemen("b","→"));diagram.append(elemen("span",s))});
    const body=make("div","story10");
    const labels=[words10("Tantangan","Challenge","Aufgabe"),words10("Pendekatan","Approach","Umsetzung"),words10("Hasil uji","Test result","Testergebnis")];
    p.body.forEach((para,i)=>{
      const col=elemen("section","");col.append(elemen("h2",labels[i]),elemen("p",para));body.append(col);
    });
    const box=$("projectDetail");
    box.replaceChildren(top,diagram,body);
    const docs=make("div","docs10");
    for (const shot of p.shots.slice(p.video?0:1)){
      const img=picture10(shot+".jpg",p.judul+" · "+t("documentation"));
      img.loading="lazy";docs.append(img)
    }
    p.actual?.lampiran?.forEach((_,i)=>docs.append(photo(p.actual,i)));
    if(docs.childElementCount)box.append(docs);
    const next=pilihan10[(pilihan10.indexOf(base)+1)%pilihan10.length];
    box.append(jump10("proyek.html?id="+next.id,words10("Proyek berikutnya","Next project","Nächstes Projekt")+" →","text7 next10"));
    return;
  }
  const [hero,...others]=pilihan10.map(model10);
  const lead=make("div","lead10");
  const h=elemen("h1",hero.judul);
  if(hero.judul==="Fanzuri Network Lab")h.replaceChildren("Fanzuri ",elemen("span","Network Lab"));
  lead.append(make("div","eyebrow",t("portfolio")),h,elemen("p",hero.isi),technologies(hero));
  const actions=actions10(hero.href,null,null,!hero.actual?.tautan);
  actions.append(jump10("proyek.html?id="+hero.id,title+" →","btn"));
  lead.append(actions);
  $("feature10").replaceChildren(lead,visual10(hero,true));
  const cards=$("collection10");
  cards.replaceChildren();
  for(const p of others){
    const tile=make("article","tile10");
    const details=jump10("proyek.html?id="+p.id,title+" →");
    tile.append(visual10(p,false),elemen("small",p.tag),elemen("h3",p.judul),elemen("p",p.isi),details);
    cards.append(tile)
  }
  for(const item of daftar){
    if(item.terbit && item.jenis==="Portofolio" && !built10(slot10(item)))
      cards.append(workCard(lokal(item,["judul","isi","periode"])));
  }
  $("dbNote10").hidden=!db||loadState!=="loadError";
  $("dbNote10").textContent=words10("Proyek tambahan belum termuat. Muat ulang untuk mencoba lagi.","Additional projects could not be loaded. Reload to retry.","Weitere Projekte konnten nicht geladen werden. Bitte Seite neu laden.");
}

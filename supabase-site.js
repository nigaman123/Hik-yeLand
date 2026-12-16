(() => {
"use strict";
const SUPABASE_URL = "https://oltmeoiygsrteeqzwhie.supabase.co";
const SUPABASE_KEY = "sb_publishable_X3o2bh6SAQ3F2SsW_9rcIg_kSvp_FoB";
const css = `
#hl-admin-open{position:absolute;top:14px;right:14px;z-index:5;border:1px solid #9b5de5;background:#171126eF;color:#fff;border-radius:30px;padding:10px 14px;font-weight:800;box-shadow:0 5px 18px #0006}#hl-admin-open.hl-maintenance-admin{position:fixed;top:14px;right:14px;z-index:101}#hl-admin-open.hl-maintenance-admin{position:fixed;top:14px;right:14px;z-index:101}
#hl-admin-layer{position:fixed;inset:0;z-index:100;display:none;place-items:center;padding:14px;background:#05030deF;overflow:auto}
#hl-admin-layer.open{display:grid}
#hl-admin-box{width:min(720px,100%);max-height:94vh;overflow:auto;background:#171126;color:#fff;border:1px solid #9b5de5;border-radius:20px;padding:18px;box-shadow:0 20px 80px #000b}
#hl-admin-box input,#hl-admin-box textarea,#hl-admin-box select{box-sizing:border-box;width:100%;margin:6px 0 12px;padding:11px;border:1px solid #ffffff35;border-radius:9px;background:#0d0a17;color:#fff}
#hl-admin-box textarea{min-height:90px;resize:vertical}
#hl-admin-box button{border:1px solid #ffffff35;border-radius:9px;background:#583987;color:#fff;padding:9px 13px;margin:3px;font-weight:700}
#hl-admin-box .hl-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#hl-admin-box .hl-section{border-top:1px solid #ffffff25;margin-top:16px;padding-top:12px}
#hl-admin-box .hl-status{color:#d9b6ff;min-height:24px}
#hl-admin-box .hl-item{padding:9px 0;border-bottom:1px solid #ffffff22}
#hl-site-notice{display:none;padding:24px;text-align:center;background:#171126;color:white;font-weight:700}
.hl-announcement-band{width:100%;margin:16px 0 20px;padding:13px 15px;border:1px solid color-mix(in srgb,var(--hl-accent,#64b5ff) 65%,transparent);border-left:4px solid var(--hl-primary,#9b5de5);border-radius:15px;background:linear-gradient(110deg,color-mix(in srgb,var(--hl-primary,#9b5de5) 17%,transparent),color-mix(in srgb,var(--hl-surface,#171126) 45%,transparent));backdrop-filter:blur(12px)}
.hl-announcement-label{font-size:.72rem;font-weight:900;letter-spacing:.18em;color:var(--hl-accent,#64b5ff);margin-bottom:8px}
.hl-announcement-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:9px}
.hl-announcement-item{padding:10px 12px;border-radius:10px;background:#ffffff0b;border:1px solid #ffffff17;min-width:0}
.hl-announcement-item h3{font-size:.98rem;margin:0 0 5px;color:#fff}
.hl-announcement-item p{font-size:.88rem;line-height:1.45;margin:0;color:#ffffffd9;overflow-wrap:anywhere}
#hl-theme-preset{max-width:100%}
#hl-site-notice.show{display:grid;place-items:center;position:fixed;inset:0;z-index:4;pointer-events:none;font-size:clamp(1.1rem,4vw,1.8rem);border:8px solid #9b5de5}
#hl-page-view{position:fixed;inset:0;z-index:80;display:none;overflow:auto;background:#090713;color:#fff;padding:24px}
#hl-page-view.open{display:block}
`;
const style=document.createElement("style");style.textContent=css;document.head.append(style);
let supabaseLoadPromise=null;
const load=()=>{
 if(window.supabase)return Promise.resolve();
 if(supabaseLoadPromise)return supabaseLoadPromise;
 supabaseLoadPromise=new Promise((resolve,reject)=>{
  const s=document.createElement("script");
  s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  s.onload=()=>window.supabase?resolve():reject(Error("Supabase kütüphanesi yüklendi ancak istemci bulunamadı."));
  s.onerror=()=>{supabaseLoadPromise=null;reject(Error("Supabase bağlantı kütüphanesi yüklenemedi. İnternet bağlantısını kontrol et."))};
  document.head.append(s);
 });
 return supabaseLoadPromise;
};
const notice=document.createElement("div");notice.id="hl-site-notice";document.body.prepend(notice);
const open=document.createElement("button");open.id="hl-admin-open";open.type="button";open.textContent="⚙ Yönetici";const adminMenu=document.querySelector("#main .menu-card");if(adminMenu){adminMenu.append(open)}
const layer=document.createElement("div");layer.id="hl-admin-layer";
layer.innerHTML=`<section id="hl-admin-box"><div class="hl-row" style="justify-content:space-between"><h2>HikyeLand Yönetim Paneli</h2><button id="hl-close">Kapat ✕</button></div>
<div id="hl-auth"><p>Yönetici hesabınla giriş yap.</p><label>E-posta</label><input id="hl-email" type="email" autocomplete="username"><label>Şifre</label><input id="hl-password" type="password" autocomplete="current-password"><button id="hl-login">Giriş yap</button></div>
<div id="hl-tools" hidden>
<div class="hl-section"><h3>Site görünümü</h3><label>Site başlığı</label><input id="hl-title" maxlength="80"><label>Logo bağlantısı (isteğe bağlı)</label><input id="hl-logo" maxlength="500"><label>Hazır tema</label><select id="hl-theme-preset"><option value="custom">Özel renkler</option><option value="violet">Mor gece</option><option value="ocean">Okyanus</option><option value="emerald">Zümrüt</option><option value="sunset">Gün batımı</option></select><div class="hl-row"><label>Arka plan <input id="hl-bg" type="color" value="#090713"></label><label>Panel <input id="hl-surface" type="color" value="#171126"></label><label>Ana renk <input id="hl-primary" type="color" value="#9b5de5"></label><label>Vurgu <input id="hl-accent" type="color" value="#64b5ff"></label></div><button id="hl-save-settings">Görünümü kaydet</button></div>
<div class="hl-section"><h3>Duyuru</h3><input id="hl-ann-title" placeholder="Duyuru başlığı" maxlength="120"><textarea id="hl-ann-body" placeholder="Duyuru metni"></textarea><label><input id="hl-ann-pub" type="checkbox" checked style="width:auto"> Herkese yayınla</label><button id="hl-add-ann">Duyuru ekle</button><div id="hl-ann-list"></div></div>
<div class="hl-section"><h3>Özel sayfa oluştur</h3><input id="hl-page-title" placeholder="Sayfa başlığı" maxlength="100"><input id="hl-page-slug" placeholder="sayfa-adresi (ör. hakkimizda)" maxlength="70"><textarea id="hl-page-content" placeholder="Sayfa içeriği"></textarea><label><input id="hl-page-pub" type="checkbox" checked style="width:auto"> Herkese yayınla</label><button id="hl-add-page">Sayfa oluştur</button><div id="hl-page-list"></div></div>
<div class="hl-section"><h3>Bakım modu</h3><label><input id="hl-maint" type="checkbox" style="width:auto"> Bakım modunu aç</label><textarea id="hl-maint-msg" placeholder="Ziyaretçilere gösterilecek mesaj"></textarea><button id="hl-save-maint">Bakım ayarını kaydet</button></div>
<div class="hl-section"><h3>Yönetici işlem geçmişi</h3><div id="hl-audit"></div></div>
<div class="hl-row"><button id="hl-logout">Oturumu kapat</button></div>
</div><p class="hl-status" id="hl-status" role="status"></p></section>`;
document.body.append(layer);
const pageView=document.createElement("div");pageView.id="hl-page-view";pageView.innerHTML='<button id="hl-page-close">← Siteye dön</button><div id="hl-page-content-view"></div>';document.body.append(pageView);
const $=id=>document.getElementById(id);let client=null,settings={};
const say=m=>{const el=$("hl-status");el.textContent=String(m||"");el.style.display="block";el.style.position="sticky";el.style.top="0";el.style.zIndex="5";el.style.padding="10px";el.style.margin="8px 0";el.style.borderRadius="9px";el.style.background="#090713";el.style.border="1px solid #9b5de5";el.scrollIntoView({block:"nearest",behavior:"smooth"})};
const log=async(action,details={})=>{
 if(!client)return;
 const {error}=await client.from("admin_audit_log").insert({action,details});
 if(error)console.warn("İşlem geçmişine yazılamadı:",error.message);
};
const applySettings=s=>{
 settings=s||{};
 const c=settings.colors||{};
 const defaults={background:"#090713",surface:"#171126",primary:"#9b5de5",accent:"#64b5ff",text:"#ffffff"};
 for(const [k,v] of Object.entries({...defaults,...c}))document.documentElement.style.setProperty("--hl-"+k,v);
 if(settings.title){document.title=settings.title;document.querySelectorAll("#intro h1,#main h1").forEach(h=>h.textContent=settings.title)}
 const theme=document.getElementById("hl-live-theme")||document.createElement("style");
 theme.id="hl-live-theme";
 theme.textContent="body{background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--hl-background) 65%,#56317c 35%) 0,color-mix(in srgb,var(--hl-background) 85%,#21172f 15%) 45%,var(--hl-background) 100%)!important;color:var(--hl-text)!important}.welcome,.menu-card,.panel,.video-card{background-color:color-mix(in srgb,var(--hl-surface) 20%,transparent)!important}.start,.choice{background:var(--hl-primary)!important}.back,.choice.alt{border-color:var(--hl-accent)!important}.hl-announcement-band{border-color:color-mix(in srgb,var(--hl-accent) 65%,transparent);border-left-color:var(--hl-primary)}";
 if(!theme.isConnected)document.head.append(theme);
 if(settings.logo){const img=document.querySelector("#intro .photo-tilt");if(img)img.src=settings.logo}
 const m=settings.maintenance||{};
 notice.textContent=m.message||"Bakım çalışması yapıyoruz. Lütfen daha sonra tekrar ziyaret edin.";
 notice.classList.toggle("show",!!m.enabled);
 notice.setAttribute("aria-hidden",String(!m.enabled));
 if(m.enabled){
  open.classList.add("hl-maintenance-admin");
  if(open.parentElement!==document.body)document.body.append(open);
 }else{
  open.classList.remove("hl-maintenance-admin");
  if(adminMenu&&open.parentElement!==adminMenu)adminMenu.append(open);
 }
};
const getSettings=async()=>{const {data,error}=await client.from("site_settings").select("settings").eq("id",true).maybeSingle();if(error)throw error;applySettings(data?.settings||{});return data?.settings||{}};
const saveSettings=async(next,action)=>{
 const {data,error}=await client.from("site_settings")
  .update({settings:next,updated_at:new Date().toISOString()})
  .eq("id",true).select("id").maybeSingle();
 if(error)throw error;
 if(!data)throw Error("Ayarlar kaydedilmedi. Yönetici yetkisi yok veya site_settings kaydı bulunamadı. Giriş yaptığın hesabın yönetici e-postası olduğundan emin ol.");
 settings=next;applySettings(next);await log(action,{settings:next});
 say("Kaydedildi. Değişiklikler tüm ziyaretçilere uygulanır.");
};
const renderAnnouncements=async()=>{const {data,error}=await client.from("announcements").select("*").eq("published",true).order("created_at",{ascending:false}).limit(5);if(error)throw error;const old=document.getElementById("hl-announcements");if(old)old.remove();if(!data?.length)return;const box=document.createElement("section");box.id="hl-announcements";box.className="hl-announcement-band";const label=document.createElement("div");label.className="hl-announcement-label";label.textContent="DUYURULAR";box.append(label);const items=document.createElement("div");items.className="hl-announcement-items";data.forEach(a=>{const item=document.createElement("article");item.className="hl-announcement-item";const h=document.createElement("h3");h.textContent=a.title;const p=document.createElement("p");p.textContent=a.body||"";item.append(h,p);items.append(item)});box.append(items);const card=document.querySelector("#main .menu-card");if(card)card.insertBefore(box,card.querySelector(".choices"));else document.getElementById("main")?.prepend(box)};
const loadAdminLists=async()=>{
 const {data:anns,error:ae}=await client.from("announcements").select("*").order("created_at",{ascending:false});if(ae)throw ae;
 $("hl-ann-list").replaceChildren();(anns||[]).forEach(a=>{const row=document.createElement("div");row.className="hl-item";const t=document.createElement("span");t.textContent=a.title+" — "+(a.published?"Yayında":"Taslak");const toggle=document.createElement("button");toggle.textContent=a.published?"Yayından kaldır":"Yayınla";toggle.onclick=async()=>{toggle.disabled=true;try{const {data,error}=await client.from("announcements").update({published:!a.published,updated_at:new Date().toISOString()}).eq("id",a.id).select("id").maybeSingle();if(error)throw error;if(!data)throw Error("Duyuru değiştirilemedi: yönetici yetkisi doğrulanamadı.");await log("Duyuru durumu değişti",{id:a.id});await loadAdminLists();await renderAnnouncements();say("Duyuru durumu güncellendi.")}catch(e){say("Duyuru güncellenemedi: "+e.message);console.error(e)}finally{toggle.disabled=false}};const del=document.createElement("button");del.textContent="Sil";del.onclick=async()=>{if(!confirm("Duyuru silinsin mi?"))return;del.disabled=true;try{const {data,error}=await client.from("announcements").delete().eq("id",a.id).select("id").maybeSingle();if(error)throw error;if(!data)throw Error("Duyuru silinemedi: yönetici yetkisi doğrulanamadı.");await log("Duyuru silindi",{id:a.id});await loadAdminLists();await renderAnnouncements();say("Duyuru silindi.")}catch(e){say("Duyuru silinemedi: "+e.message);console.error(e)}finally{del.disabled=false}};row.append(t,toggle,del);$("hl-ann-list").append(row)});
 const {data:pages,error:pe}=await client.from("site_pages").select("*").order("created_at",{ascending:false});if(pe)throw pe;
 $("hl-page-list").replaceChildren();(pages||[]).forEach(p=>{const row=document.createElement("div");row.className="hl-item";const t=document.createElement("span");t.textContent=p.title+" ("+p.slug+") — "+(p.published?"Yayında":"Taslak");const toggle=document.createElement("button");toggle.textContent=p.published?"Gizle":"Yayınla";toggle.onclick=async()=>{toggle.disabled=true;try{const {data,error}=await client.from("site_pages").update({published:!p.published,updated_at:new Date().toISOString()}).eq("id",p.id).select("id").maybeSingle();if(error)throw error;if(!data)throw Error("Sayfa güncellenemedi: yönetici yetkisi doğrulanamadı.");await log("Sayfa durumu değişti",{slug:p.slug});await loadAdminLists();await renderPages();say("Sayfa durumu güncellendi.")}catch(e){say("Sayfa güncellenemedi: "+e.message);console.error(e)}finally{toggle.disabled=false}};const del=document.createElement("button");del.textContent="Sil";del.onclick=async()=>{if(!confirm("Sayfa silinsin mi?"))return;del.disabled=true;try{const {data,error}=await client.from("site_pages").delete().eq("id",p.id).select("id").maybeSingle();if(error)throw error;if(!data)throw Error("Sayfa silinemedi: yönetici yetkisi doğrulanamadı.");await log("Sayfa silindi",{slug:p.slug});await loadAdminLists();await renderPages();say("Sayfa silindi.")}catch(e){say("Sayfa silinemedi: "+e.message);console.error(e)}finally{del.disabled=false}};row.append(t,toggle,del);$("hl-page-list").append(row)});
 const {data:audit,error:le}=await client.from("admin_audit_log").select("*").order("created_at",{ascending:false}).limit(15);if(le)throw le;$("hl-audit").replaceChildren();(audit||[]).forEach(x=>{const p=document.createElement("p");p.textContent=new Date(x.created_at).toLocaleString("tr-TR")+" — "+x.action;$("hl-audit").append(p)});
};
const renderPages=async()=>{const {data,error}=await client.from("site_pages").select("slug,title,content").eq("published",true).order("title");if(error)throw error;const nav=document.getElementById("hl-public-pages");if(nav)nav.remove();if(!data?.length)return;const box=document.createElement("div");box.id="hl-public-pages";box.style.cssText="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px";data.forEach(p=>{const b=document.createElement("button");b.textContent=p.title;b.style.cssText="padding:8px 12px;border-radius:10px;border:1px solid #9b5de5;background:#171126;color:white";b.onclick=()=>{ $("hl-page-content-view").replaceChildren();const h=document.createElement("h1");h.textContent=p.title;const body=document.createElement("p");body.style.whiteSpace="pre-wrap";body.textContent=p.content;$("hl-page-content-view").append(h,body);pageView.classList.add("open")};box.append(b)});const main=document.getElementById("main");(main||document.body).append(box)};
const showLastUpdated=()=>{const meta=document.querySelector('meta[name="hl-last-updated"]');const target=document.getElementById("hl-last-updated");if(!meta||!target)return;const d=new Date(meta.content+"T12:00:00");if(Number.isNaN(d.getTime()))return;target.textContent="Son güncelleme: "+new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(d)};
const start=async()=>{showLastUpdated();try{await load();client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);await getSettings();await renderAnnouncements();await renderPages()}catch(e){console.warn("HikyeLand Supabase:",e.message)}};
open.onclick=()=>{layer.classList.add("open");$("hl-auth").hidden=false;$("hl-tools").hidden=true;say("")};
$("hl-close").onclick=()=>layer.classList.remove("open");
$("hl-page-close").onclick=()=>pageView.classList.remove("open");
$("hl-login").onclick=async()=>{
 try{
  await load();if(!client)client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const email=$("hl-email").value.trim(),password=$("hl-password").value;
  if(!email||!password)throw Error("E-posta ve şifre alanlarını doldur.");
  say("Giriş yapılıyor…");
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error)throw error;
  if(!data.session)throw Error("Giriş tamamlanamadı: oturum oluşturulmadı.");
  say("Yönetici yetkisi doğrulanıyor…");
  const {data:isAdmin,error:roleError}=await client.rpc("hikyeland_is_admin");
  if(roleError)throw Error("Yönetici kontrolü yapılamadı: "+roleError.message);
  if(isAdmin!==true)throw Error("Bu hesap giriş yaptı ancak yönetici olarak tanımlı değil. Supabase'deki hikyeland_is_admin() fonksiyonunda bu hesabın e-posta adresi doğru olmalı.");
  await getSettings();
  const s=settings,c=s.colors||{},m=s.maintenance||{};
  $("hl-title").value=s.title||"";$("hl-logo").value=s.logo||"";
  $("hl-theme-preset").value=s.themePreset||"custom";
  $("hl-bg").value=c.background||"#090713";$("hl-surface").value=c.surface||"#171126";
  $("hl-primary").value=c.primary||"#9b5de5";$("hl-accent").value=c.accent||"#64b5ff";
  $("hl-maint").checked=!!m.enabled;$("hl-maint-msg").value=m.message||"";
  await loadAdminLists();
  $("hl-auth").hidden=true;$("hl-tools").hidden=false;
  say("Yönetici girişi başarılı. Veritabanı bağlantısı ve yetkiler doğrulandı.");
 }catch(e){say(e.message||"Giriş başarısız.");console.error("HikyeLand admin login:",e)}
};
const themePresets={violet:{background:"#090713",surface:"#171126",primary:"#9b5de5",accent:"#64b5ff"},ocean:{background:"#07131d",surface:"#102638",primary:"#168aad",accent:"#67d5e8"},emerald:{background:"#071610",surface:"#10291e",primary:"#238b62",accent:"#8bd9a7"},sunset:{background:"#1a0c13",surface:"#301521",primary:"#c65375",accent:"#ffb36b"}};
$("hl-theme-preset").onchange=()=>{const p=themePresets[$("hl-theme-preset").value];if(!p)return;for(const [key,value] of Object.entries(p))$("hl-"+(key==="background"?"bg":key==="surface"?"surface":key==="primary"?"primary":"accent")).value=value};
$("hl-save-settings").onclick=async()=>{try{const next={...settings,title:$("hl-title").value.trim()||"HikyeLand",logo:$("hl-logo").value.trim(),themePreset:$("hl-theme-preset").value,colors:{background:$("hl-bg").value,surface:$("hl-surface").value,primary:$("hl-primary").value,accent:$("hl-accent").value,text:"#ffffff"}};await saveSettings(next,"Site görünümü güncellendi")}catch(e){say(e.message)}};
$("hl-save-maint").onclick=async()=>{try{const next={...settings,maintenance:{enabled:$("hl-maint").checked,message:$("hl-maint-msg").value.trim()||"Bakım çalışması yapıyoruz. Lütfen daha sonra tekrar ziyaret edin."}};await saveSettings(next,"Bakım modu güncellendi")}catch(e){say(e.message)}};
$("hl-add-ann").onclick=async()=>{try{const title=$("hl-ann-title").value.trim(),body=$("hl-ann-body").value.trim();if(!title)throw Error("Duyuru başlığı yaz.");const {error}=await client.from("announcements").insert({title,body,published:$("hl-ann-pub").checked});if(error)throw error;await log("Duyuru oluşturuldu",{title});$("hl-ann-title").value="";$("hl-ann-body").value="";await loadAdminLists();await renderAnnouncements();say("Duyuru eklendi.")}catch(e){say(e.message)}};
$("hl-add-page").onclick=async()=>{try{const title=$("hl-page-title").value.trim(),rawSlug=$("hl-page-slug").value.trim().toLowerCase(),slug=rawSlug.replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,""),content=$("hl-page-content").value;if(!title||!slug)throw Error("Sayfa başlığı ve geçerli adres gerekli. Adreste İngilizce harf, rakam ve tire kullan.");if(title.length>100||slug.length>70||content.length>20000)throw Error("Başlık, adres veya içerik izin verilen uzunluğu aşıyor.");const {error}=await client.from("site_pages").insert({title,slug,content,published:$("hl-page-pub").checked});if(error)throw error;await log("Özel sayfa oluşturuldu",{slug});$("hl-page-title").value="";$("hl-page-slug").value="";$("hl-page-content").value="";await loadAdminLists();await renderPages();say("Sayfa oluşturuldu.")}catch(e){say(e.message)}};
$("hl-logout").onclick=async()=>{if(client)await client.auth.signOut();$("hl-tools").hidden=true;$("hl-auth").hidden=false;$("hl-password").value="";say("Oturum kapatıldı.")};

// All admin actions get a visible, consistent execution state and error report.
const ensureClient=async()=>{
 await load();
 if(!client)client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 return client;
};
for(const id of ["hl-login","hl-save-settings","hl-save-maint","hl-add-ann","hl-add-page","hl-logout"]){
 const button=$(id);
 if(!button)continue;
 const original=button.onclick;
 if(typeof original!=="function")continue;
 button.onclick=async function(event){
   this.disabled=true;
   try{
     await ensureClient();
     say(id==="hl-login"?"Giriş kontrol ediliyor…":"İşlem yapılıyor…");
     await original.call(this,event);
   }catch(error){
     const message=error?.message||String(error)||"Bilinmeyen hata";
     say("İşlem başarısız: "+message);
     console.error("HikyeLand admin action:",id,error);
   }finally{this.disabled=false}
 };
}
start();
})();
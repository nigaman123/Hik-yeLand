const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization"
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const enc = new TextEncoder();
function b64(bytes) {
  let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}
async function tokenValid(token, secret) {
  if (!token || !secret) return false;
  const parts = token.split("."); if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  let data; try { data = JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/"))); } catch { return false; }
  if (!data.exp || data.exp < Date.now()) return false;
  return (await sign(payload, secret)) === sig;
}
async function readJson(bucket, key, fallback) {
  const obj = await bucket.get(key); if (!obj) return fallback;
  try { return await obj.json(); } catch { return fallback; }
}
async function writeJson(bucket, key, value) {
  await bucket.put(key, JSON.stringify(value), { httpMetadata: { contentType:"application/json; charset=utf-8" } });
}
function safeName(name) { return (name || "media").replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100); }
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    const url = new URL(request.url), path = url.pathname;
    if (!path.startsWith("/api/") && !path.startsWith("/media/")) return json({error:"Not found"},404);
    if (!env.MEDIA_BUCKET) return json({error:"R2 MEDIA_BUCKET binding is missing"},503);
    if (path === "/api/login" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      if (!env.SESSION_SECRET) return json({error:"SESSION_SECRET is not configured"},503);
      if (typeof body.password !== "string" || body.password.length > 256 || body.password !== "yavuzbubapiro") {
        return json({error:"Kod hatalı"},401);
      }
      const payload = b64(enc.encode(JSON.stringify({exp:Date.now()+6*60*60*1000})));
      return json({token:payload+"."+await sign(payload,env.SESSION_SECRET),expiresIn:21600});
    }
    if (path === "/api/media" && request.method === "GET") {
      return json({items:await readJson(env.MEDIA_BUCKET,"data/media.json",[])});
    }
    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ") || !(await tokenValid(auth.slice(7),env.SESSION_SECRET))) return json({error:"Yönetici girişi gerekli"},401);
    if (path === "/api/media" && request.method === "POST") {
      const form = await request.formData(), file = form.get("file");
      if (!(file instanceof File) || !file.size || file.size > 250*1024*1024) return json({error:"Dosya boş veya 250 MB sınırını aşıyor"},400);
      if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return json({error:"Yalnızca JPG, PNG, WEBP ve GIF fotoğrafları yüklenebilir"},415);
      const id = crypto.randomUUID(), key = "media/"+id+"-"+safeName(file.name);
      await env.MEDIA_BUCKET.put(key,file.stream(),{httpMetadata:{contentType:file.type}});
      const items = await readJson(env.MEDIA_BUCKET,"data/media.json",[]);
      const item = {id,key,title:String(form.get("title")||file.name).slice(0,120),type:"photo",createdAt:new Date().toISOString()};
      items.push(item); await writeJson(env.MEDIA_BUCKET,"data/media.json",items);
      return json({item},201);
    }
    if (path.startsWith("/api/media/") && request.method === "PUT") {
      const id = decodeURIComponent(path.slice("/api/media/".length));
      const items = await readJson(env.MEDIA_BUCKET,"data/media.json",[]);
      const index = items.findIndex(x=>x.id===id); if (index < 0) return json({error:"İçerik bulunamadı"},404);
      if (items[index].type === "video") return json({error:"Videolar yönetim panelinden düzenlenemez"},403);
      const body = await request.json().catch(()=>({}));
      if (typeof body.title === "string") items[index].title = body.title.slice(0,120);
      if (typeof body.cover === "string") items[index].cover = body.cover.slice(0,500);
      if (body.move === "up" && index > 0) [items[index-1],items[index]] = [items[index],items[index-1]];
      if (body.move === "down" && index < items.length-1) [items[index+1],items[index]] = [items[index],items[index+1]];
      await writeJson(env.MEDIA_BUCKET,"data/media.json",items); return json({ok:true,items});
    }
    if (path.startsWith("/api/media/") && request.method === "DELETE") {
      const id = decodeURIComponent(path.slice("/api/media/".length));
      const items = await readJson(env.MEDIA_BUCKET,"data/media.json",[]);
      const item = items.find(x=>x.id===id); if (!item) return json({error:"İçerik bulunamadı"},404);
      if (item.type === "video") return json({error:"Videolar yönetim panelinden silinemez"},403);
      await env.MEDIA_BUCKET.delete(item.key);
      await writeJson(env.MEDIA_BUCKET,"data/media.json",items.filter(x=>x.id!==id));
      return json({ok:true});
    }
    if (path === "/api/settings" && request.method === "GET") return json(await readJson(env.MEDIA_BUCKET,"data/settings.json",{}));
    if (path === "/api/settings" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const settings = {title:String(body.title||"").slice(0,80),logo:String(body.logo||"").slice(0,500)};
      await writeJson(env.MEDIA_BUCKET,"data/settings.json",settings); return json({ok:true,settings});
    }
    if (path.startsWith("/media/") && request.method === "GET") {
      const obj = await env.MEDIA_BUCKET.get(path.slice(1));
      if (!obj) return new Response("Not found",{status:404,headers:cors});
      const headers = new Headers(cors); obj.writeHttpMetadata(headers); headers.set("etag",obj.httpEtag); headers.set("Cache-Control","public, max-age=86400");
      return new Response(obj.body,{headers});
    }
    return json({error:"Not found"},404);
  }
};
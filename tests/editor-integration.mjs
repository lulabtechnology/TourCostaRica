/**
 * Local test only. Start a production build with BLOG_LOCAL=1 and supply
 * the same throwaway BLOG_TEST_PASSWORD to this script as the local verifier.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

const origin = "http://localhost:3978";
const password = process.env.BLOG_TEST_PASSWORD;
const headers = { origin, "x-blog": "1", "content-type": "application/json" };
const email = "info@costaricatravelandliving.com";
let cookie = "";
const request = (path, data, auth = true, method = "POST") => fetch(origin + path, {
  method, headers: { ...headers, ...(auth ? {cookie} : {}), ...(Buffer.isBuffer(data) && { "content-type": "image/jpeg" }) },
  body: Buffer.isBuffer(data) ? data : data && JSON.stringify(data)
});
async function expectJSON(response, status=200) {
  const result = await response.json();
  assert.equal(response.status, status, JSON.stringify(result).slice(0,250));
  return result;
}
async function fetchPage(path, status=200) {
  const response = await fetch(origin + path);
  assert.equal(response.status,status,path);
  return response.text();
}
test("Authenticated editing, private photos, preview, publish, revise, archive and revoke", { skip: !password }, async () => {
  const session = "/api/admin/session";
  const posts = "/api/admin/posts";
  await expectJSON(await request(posts, {operation:"draft"}, false),401);
  const forged = await fetch(origin+session,{method:"POST",headers:{...headers,origin:"https://example.net"},body:"{}"});
  assert.equal(forged.status,403);
  await expectJSON(await request(session,{email,password:"wrong"}),401);
  const signed = await request(session,{email,password});
  await expectJSON(signed);
  const flags=signed.headers.get("set-cookie");
  assert.match(flags,/httponly/i);
  assert.match(flags,/samesite=strict/i);
  cookie=flags.split(";")[0];
  await expectJSON(await request("/api/admin/images",Buffer.from("invalid image")),415);
  const images=[];
  for(const name of ["arenal","tortuguero"]){
    const photo=await expectJSON(await request("/api/admin/images",fs.readFileSync(`public/images/social/${name}.jpg`)));
    assert.match(photo.src,/^\/media\/[a-f0-9-]+\.webp$/);
    assert.equal((await fetch(origin+photo.src)).status,404);
    const privatePhoto=await fetch(origin+photo.src,{headers:{cookie}});
    assert.equal(privatePhoto.headers.get("content-type"),"image/webp");
    assert.match(privatePhoto.headers.get("cache-control"),/no-store/);
    images.push(photo.src);
  }
  const slug="local-"+randomUUID().slice(0,8);
  const path="/es/blog/"+slug;
  const input={ title:"Arenal & Tortuguero", slug, locale:"es", author:"", excerpt:"Guía de prueba", cover:images[0], coverAlt:"Bosque",
    html:`<h2>Visita</h2><p>Primer párrafo</p><img src="${images[0]}" alt="Catarata" width="340"><p><span style="font-size: 24px; font-family: Georgia; color: rgb(15, 45, 0)">Texto central</span></p><img src="${images[1]}" alt="Agua"/><p>Fin</p><script>alert('no')</script>` };
  const preview=await expectJSON(await request(posts,{operation:"preview",post:input}));
  assert.doesNotMatch(preview.post.html,/script|alert/);
  assert.match(preview.post.html,/font-size:\s*24px/);
  assert.match(preview.post.html,/font-family:\s*Georgia/);
  assert.equal(preview.post.images.length,2);
  const mutate=async(operation,entry,post=input)=> (await expectJSON(await request(posts,{operation,post,id:entry?.id,version:entry?.draft.version}))).entry;
  const draft=await mutate("draft");
  await fetchPage(path,404);
  assert.ok(!(await fetchPage("/sitemap.xml")).includes(slug));
  await expectJSON(await request(posts,{operation:"draft",post:input}),409);
  const live=await mutate("publish",draft);
  for(const url of [path,"/es/blog","/sitemap.xml","/llms.txt","/es/blog/feed.xml"]){
    const text=await fetchPage(url);
    assert.ok(text.includes(slug),url);
    if(url===path) {
      assert.match(text,/BlogPosting/);
      assert.match(text,/Primer párrafo.*Catarata.*Texto central.*Agua.*Fin/s);
    }
  }
  for(const url of ["/en/blog", "/en/blog/feed.xml"]) assert.ok(!(await fetchPage(url)).includes(slug));
  await fetchPage("/en/blog/"+slug,404);
  const english={...input,locale:"en",title:"Arenal travel guide",slug:"english-"+slug,translationOf:slug,
    excerpt:"Plan your week",html:"<p>Discover Arenal</p>"};
  const translation=await mutate("draft",undefined,english);
  const englishPath="/en/blog/"+english.slug;
  assert.ok(!(await fetchPage(path)).includes(englishPath));
  const translated=await mutate("publish",translation,english);
  await expectJSON(await request(posts,{operation:"publish",post:{...english,slug:"duplicate-"+slug}}),409);
  for(const [language,other,expected,excluded] of [["en","es",englishPath,path],["es","en",path,englishPath]]){
    for(const suffix of ["","/feed.xml"]){
      const index=await fetchPage("/"+language+"/blog"+suffix);
      assert.ok(index.includes(expected) && !index.includes(excluded));
    }
    const story=await fetchPage(expected);
    assert.ok(story.includes('href="'+excluded+'"'));
    assert.match(story,new RegExp('hrefLang="'+other+'"[^>]*href="https://costaricatravelandliving.com'+excluded+'"',"i"));
    const alternate=await fetch(origin+excluded.replace("/"+other+"/","/"+language+"/"),{redirect:"manual"});
    assert.equal(alternate.status,307);
    assert.equal(new URL(alternate.headers.get("location"),origin).pathname,expected);
  }
  await mutate("unpublish",translated,english);
  assert.ok(!(await fetchPage(path)).includes(englishPath));
  assert.ok(!(await fetchPage("/sitemap.xml")).includes(englishPath));
  await fetchPage(englishPath,404);
  assert.equal((await fetch(origin+images[0])).status,200);
  await expectJSON(await request(posts,{operation:"draft",post:input,id:draft.id,version:draft.draft.version}),409);
  const revision=await mutate("draft",live,{...input,title:"NUEVO BORRADOR"});
  assert.ok(!(await fetchPage(path)).includes("NUEVO BORRADOR"));
  assert.ok(!(await fetchPage("/es/blog")).includes("NUEVO BORRADOR"));
  const details=await expectJSON(await request(posts+"?id="+live.id,undefined,true,"GET"));
  assert.equal(details.post.title,"NUEVO BORRADOR");
  const retired=await mutate("unpublish",revision);
  await fetchPage(path,404);
  await fetchPage(images[1],404);
  const archived=await mutate("archive",retired);
  assert.equal(archived.archived,true);
  assert.ok(!(await fetchPage("/sitemap.xml")).includes(slug));
  assert.equal((await mutate("restore",archived)).archived,false);
  await expectJSON(await request(session,undefined,true,"DELETE"));
  await expectJSON(await request(posts,undefined,true,"GET"),401);
});

"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Archive, Camera, Check, ExternalLink, Eye, FileText, Globe2, LogOut, PenLine, Plus, RotateCcw, Search, X } from "lucide-react";
import { articlePath, emptyPost, shortDate, slugify, wordCount, type Article, type Entry, type Operation, type PostInput } from "@/lib/blog";
import { BRAND_MARK, BRAND_NAME } from "@/lib/brand";
import { JournalArticle } from "@/components/Journal";
import { api, RequestError, upload } from "./api";

const RichText = dynamic(() => import("./RichText"), { ssr: false, loading: () => <div className="editor-wait">Preparando el editor…</div> });
type Work = { entry?: Entry; post: PostInput };
const recovery = "crtl:editor:unsaved";
const entryStatus = (entry: Entry) => entry.archived ? "Archivado" : !entry.live ? "Borrador"
  : entry.live.version !== entry.draft.version ? "Cambios en borrador" : "Publicado";

function Brand() {
  return <div className="studio-brand"><img src={BRAND_MARK} width="46" height="46" alt="" /><span>Costa Rica<br/>Travel and Living</span></div>;
}

export function Studio() {
  const [signed, setSigned] = useState<boolean | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [work, setWork] = useState<Work | null>(null);
  const [pending, setPending] = useState<Work | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<Article | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const coverPicker = useRef<HTMLInputElement>(null);
  const post = work?.post;
  const entry = work?.entry;
  const language = post?.locale === "en" ? "inglés" : "español";
  const otherLanguage = post?.locale === "en" ? "español" : "inglés";

  const report = useCallback((err: unknown) => {
    if (err instanceof RequestError && err.status === 401) { setSigned(false); setPreview(null); }
    setError(err instanceof Error ? err.message : "No se pudo completar la operación.");
  }, []);
  const load = useCallback(async () => {
    try {
      const data = await api<{entries: Entry[]}>("posts");
      setEntries(data.entries);
      setSigned(true);
      try {
        const copy = sessionStorage.getItem(recovery);
        if (copy) setPending(JSON.parse(copy));
      } catch { /* Storage is optional. */ }
    } catch (e) {
      setSigned(false);
      if (!(e instanceof RequestError && e.status === 401)) report(e);
    }
  }, [report]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!work || !dirty) return;
    try { sessionStorage.setItem(recovery, JSON.stringify(work)); } catch { /* Use explicit server save. */ }
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [work, dirty]);
  useEffect(() => {
    if (!preview) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setPreview(null); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [preview]);

  function clearRecovery() {
    setPending(null);
    try { sessionStorage.removeItem(recovery); } catch { /* optional */ }
  }
  async function attempt(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setSaving(true); setError(""); setNote("");
    try { await action(); } catch (e) { report(e); } finally { setBusy(false); setSaving(false); }
  }
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    void attempt(async () => {
      await api("session", { email: data.get("email"), password: data.get("password") });
      await load();
    });
  }
  function logout() {
    if (busy || ((dirty || pending) && !window.confirm("Hay cambios sin guardar. ¿Salir y descartarlos?"))) return;
    void attempt(async () => {
      await api("session", undefined, "DELETE");
      clearRecovery(); setWork(null); setDirty(false); setEntries([]); setSigned(false);
    });
  }
  function open(next: Work | null, restore = false) {
    if (busy || (dirty && !window.confirm("¿Descartar los cambios sin guardar?"))) return;
    if (next && pending && !restore && !window.confirm("¿Descartar la copia local pendiente y abrir otro artículo?")) return;
    clearRecovery(); setDirty(restore); setWork(next); setError(""); setNote(""); setPreview(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function modify(patch: Partial<PostInput>) {
    setDirty(true); setNote("");
    setWork(current => current && { ...current, post: { ...current.post, ...patch } });
  }
  async function editEntry(row: Entry) {
    if (pending && !window.confirm("¿Descartar la copia local pendiente y editar este artículo?")) return;
    await attempt(async () => {
      const data = await api<Work>("posts?id=" + row.id);
      clearRecovery(); setWork(data); setDirty(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  function act(operation: Operation | "preview", target = entry) {
    const descriptions = {
      archive: "¿Archivar este artículo? Se retirará del sitio y podrás restaurarlo como borrador.",
      unpublish: "¿Retirar la publicación y conservar el borrador?",
      publish: target?.live ? `¿Actualizar la versión en ${language} del artículo?` : `¿Publicar este artículo en el blog en ${language}?`,
      draft: "", preview: "", restore: ""
    };
    if (descriptions[operation] && !window.confirm(descriptions[operation])) return;
    void attempt(async () => {
      const data = { id: target?.id, version: target?.draft.version, operation, post };
      if (operation === "preview") {
        const result = await api<{post: Article}>("posts", data);
        setPreview({ ...result.post, published: target?.draft.published || result.post.published });
        return;
      }
      const { entry: saved } = await api<{entry: Entry}>("posts", data);
      setEntries(rows => [saved, ...rows.filter(r => r.id !== saved.id)]);
      if (work && post) {
        setWork({ entry: saved, post: { ...post, slug: saved.draft.slug } });
        setDirty(false); clearRecovery();
      }
      setNote(({ draft: "Borrador guardado", publish: "Artículo publicado", restore: "Borrador restaurado",
        unpublish: "Artículo retirado del blog", archive: "Artículo archivado" })[operation]);
    });
  }

  const message = error ? <div role="alert" className="studio-error">{error}<button aria-label="Cerrar aviso" onClick={() => setError("")}><X size={16}/></button></div>
    : note ? <span role="status" className="studio-note"><Check size={16}/>{note}</span> : null;
  if (!signed) return <main className="studio sign-in">
    <div className="login-art"><Brand /></div>
    <div className="login-panel">
      {signed === null ? <p aria-live="polite">Comprobando sesión…</p> : <form onSubmit={login}>
        <p className="studio-kicker">Costa Rica Travel and Living</p>
        <h1>Panel del blog</h1>
        <label>Correo electrónico<input type="email" name="email" required autoComplete="username" placeholder="info@costaricatravelandliving.com"/></label>
        <label>Contraseña<input type="password" required name="password" autoComplete="current-password" /></label>
        {message}
        <button className="action" disabled={busy}>{busy ? "Verificando…" : "Iniciar sesión"}<ArrowRight size={18}/></button>
        <a className="plain-link" href="/es/blog">Volver al blog</a>
      </form>}
    </div>
  </main>;

  const active = entries.filter(row => !row.archived);
  const otherVersions = active.filter(row => row.id !== entry?.id && row.draft.locale !== post?.locale);
  const linked = entry?.draft.published && otherVersions.find(row =>
    row.draft.translationOf === entry.draft.slug || row.live?.translationOf === entry.draft.slug);
  const taken = new Set(active.filter(row => row.id !== entry?.id && row.draft.locale === post?.locale)
    .flatMap(row => [row.draft.translationOf, row.live?.translationOf]));
  const originals = otherVersions.filter(row => row.live && !row.live.translationOf
    && !row.draft.translationOf && !taken.has(row.live.slug));
  const displayed = entries.filter(row => {
    if (filter === "Archivados" ? !row.archived : row.archived) return false;
    if (filter === "Publicados" && !row.live) return false;
    if (filter === "Borradores" && row.live?.version === row.draft.version) return false;
    return row.draft.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  });

  return <>
    <div className="studio desk" inert={!!preview}>
      <header className="studio-top"><div>
        <Brand />
        <a href={`/${post?.locale || "es"}/blog`} target="_blank" rel="noopener">Ver blog <ExternalLink size={14}/></a>
        <button onClick={logout} disabled={busy}><LogOut size={16}/> Salir</button>
      </div></header>
      {!post ? <main className="studio-shell">
        <div className="desk-intro">
          <div><p className="studio-kicker">Panel del blog</p><h1>Artículos</h1></div>
          <button className="action" disabled={busy} onClick={() => open({ post: { ...emptyPost } })}><Plus size={18}/> Nuevo artículo</button>
        </div>
        {message}
        {pending && <div className="recover"><span>Hay una copia local sin guardar.</span>
          <button onClick={() => open(pending, true)}>Recuperar</button><button onClick={clearRecovery}>Descartar</button></div>}
        <div className="list-tools">
          <div>{["Todos", "Publicados", "Borradores", "Archivados"].map(tab =>
            <button key={tab} aria-pressed={filter === tab} onClick={() => setFilter(tab)}>{tab}{tab === "Todos" ? " · " + active.length : ""}</button>)}</div>
          <label className="search-field"><Search size={17}/><input aria-label="Buscar artículo" placeholder="Buscar por título" value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <section className="entries">
          {displayed.map(row => <div key={row.id} className="entry-row">
            {row.draft.cover ? <img src={row.draft.cover} width="82" height="64" alt=""/> : <div className="no-cover"><FileText size={24}/></div>}
            <div className="entry-title"><strong>{row.draft.title}</strong>
              <span>{row.draft.locale.toUpperCase()} &nbsp; · &nbsp; {shortDate(row.draft.updated, "es")}</span></div>
            <small className={row.live ? "live" : ""}>{entryStatus(row)}</small>
            <div className="row-buttons">
              {row.live && <><a href={articlePath(row.live)} target="_blank" rel="noopener" title="Ver artículo"><ExternalLink size={16}/></a>
                <button disabled={busy} onClick={() => act("unpublish", row)}>Retirar</button></>}
              {row.archived ? <button disabled={busy} onClick={() => act("restore", row)}><RotateCcw size={16}/> Restaurar</button>
                : <><button className="outline" disabled={busy} onClick={() => editEntry(row)}><PenLine size={15}/> Editar</button>
                  <button aria-label="Archivar" title="Archivar" disabled={busy} onClick={() => act("archive", row)}><Archive size={16}/></button></>}
            </div>
          </div>)}
          {!displayed.length && <div className="desk-empty">
            <FileText size={35} strokeWidth={1.4} />
            <h2>{entries.length ? "No hay artículos en esta vista" : "Escribe tu primer artículo"}</h2>
            {!entries.length && <p>Puedes guardar un borrador y ver cómo quedará en el blog antes de publicarlo.</p>}
          </div>}
        </section>
      </main> : <main className="studio-shell editing">
        <div className="editor-heading">
          <button onClick={() => open(null)} disabled={busy}><ArrowLeft size={17}/> Artículos</button>
          <span>{dirty ? "Sin guardar" : entry ? entryStatus(entry) : "Nuevo borrador"}</span>
          {entry?.live && <a href={articlePath(entry.live)} target="_blank" rel="noopener">Ver publicación <ExternalLink size={14}/></a>}
          <div>
            <button className="outline" disabled={busy} onClick={() => act("preview")}><Eye size={16}/> Vista previa</button>
            <button className="outline" disabled={busy} onClick={() => act("draft")}>Guardar borrador</button>
            <button className="action" disabled={busy} onClick={() => act("publish")}><Globe2 size={16}/> {entry?.live ? "Actualizar" : "Publicar"}</button>
          </div>
        </div>
        <div className="feedback">{message}</div>
        <div className="editor-grid">
          <section className="paper" inert={saving} lang={post.locale}>
            <textarea rows={1} maxLength={155} value={post.title} aria-label="Título del artículo" placeholder="Título del artículo" className="headline-input"
              disabled={busy} onChange={e => modify({ title: e.target.value })} />
            <RichText key={entry?.id || "new"} html={post.html} onChange={html => modify({ html })} onBusy={setBusy} onError={report} />
            <div className="word-count">{wordCount(post.html.replace(/<[^>]+>/g, " "))} palabras</div>
          </section>
          <aside className="settings">
            <h2>Detalles</h2>
            <label>Idioma del artículo<select disabled={busy || !!entry?.draft.published} value={post.locale} onChange={e => modify({locale: e.target.value as "es"|"en", translationOf: ""})}>
              <option value="es">Español</option><option value="en">English</option>
            </select>
              <small>Solo aparecerá en el blog en {language}.</small>
            </label>
            {linked ? <div className="translation-note">
              Versión en {otherLanguage}
              <button disabled={busy || dirty} onClick={() => editEntry(linked)}>{linked.draft.title} <ArrowRight size={14}/></button>
              {dirty && <small>Guarda los cambios antes de abrir la otra versión.</small>}
            </div> : <label>Traducción de
              <select value={post.translationOf || ""} disabled={busy} onChange={e => modify({translationOf: e.target.value})}>
                <option value="">Artículo independiente</option>
                {post.translationOf && !originals.some(row => row.live?.slug === post.translationOf) &&
                  <option value={post.translationOf}>{post.translationOf} (sin publicar)</option>}
                {originals.map(row => <option key={row.id} value={row.live!.slug}>{row.live!.title}</option>)}
              </select>
              <small>Si traduces una guía, elige el original en {otherLanguage}. El selector de idioma conectará ambas versiones cuando estén publicadas.</small>
            </label>}
            <label>Dirección del artículo<div className="slug-prefix">/{post.locale}/blog/</div>
              <input disabled={busy || !!entry?.draft.published} placeholder={slugify(post.title) || "titulo-del-articulo"} value={post.slug} maxLength={86} onChange={e => modify({slug:e.target.value})} onBlur={e => { if (e.target.value !== slugify(e.target.value)) modify({ slug: slugify(e.target.value) }); }} />
            </label>
            <label>Autor<input maxLength={100} disabled={busy} value={post.author} placeholder={BRAND_NAME} onChange={e => modify({author:e.target.value})} /></label>
            <label>Resumen para el blog y buscadores
              <textarea rows={4} disabled={busy} value={post.excerpt} maxLength={240} onChange={e => modify({excerpt:e.target.value})} placeholder="¿Qué aprenderá el lector?" />
              <small>{post.excerpt.length} / 240</small>
            </label>
            <span>Foto de portada</span>
            <button disabled={busy} className="pick-cover" onClick={() => coverPicker.current?.click()}>
              {post.cover && <img src={post.cover} alt=""/>}<Camera size={19}/>{post.cover ? "Cambiar portada" : "Subir portada"}
            </button>
            <input hidden type="file" ref={coverPicker} accept="image/jpeg,image/png,image/webp" onChange={e => {
              const file = e.target.files?.[0];
              if (file) void attempt(async () => modify({ cover: await upload(file), coverAlt: "" }));
              e.target.value = "";
            }} />
            {post.cover && <><label>Descripción de la portada<input disabled={busy} maxLength={240} value={post.coverAlt} onChange={e => modify({coverAlt:e.target.value})}/></label>
              <button className="remove-cover" disabled={busy} onClick={() => modify({cover:"",coverAlt:""})}>Quitar portada</button></>}
            <p>Para intercalar fotos, coloca el cursor en el texto y pulsa «Insertar imágenes». Selecciona una foto para cambiar su tamaño o descripción.</p>
          </aside>
        </div>
      </main>}
    </div>
    {preview && <div className="preview" role="dialog" aria-label="Vista previa del artículo" aria-modal="true">
      <div className="preview-bar"><span>Vista previa</span><button autoFocus onClick={() => setPreview(null)}><ArrowLeft size={16}/> Volver al editor</button></div>
      <div inert><JournalArticle post={preview} /></div>
    </div>}
  </>;
}

"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, RemoveFormatting, Strikethrough, Underline, Undo2, X } from "lucide-react";
import { fonts, sizes } from "@/lib/blog";
import { upload } from "./api";

type Props = {
  html: string; onChange: (html: string) => void;
  onBusy: (value: boolean) => void; onError: (error: unknown) => void;
};
export default function RichText({ html, onChange, onBusy, onError }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({ heading: { levels: [2,3,4] }, link: { openOnClick: false, defaultProtocol: "https" } }),
      TextStyle, FontFamily, FontSize, Color,
      TextAlign.configure({ types: ["heading", "paragraph"] }), Image
    ],
    editorProps: {
      attributes: { class: "article-body", "aria-label": "Contenido del artículo", role: "textbox", "aria-multiline": "true", spellcheck: "true" },
      transformPastedHTML: content => content.replace(/<img\b[^>]*>/gi, ""),
      handlePaste: (_, event) => {
        const files = Array.from(event.clipboardData?.files || []).filter(f => f.type.startsWith("image/"));
        if (!files.length) return false;
        void insertImages(files);
        return true;
      },
      handleDrop: (view, event, __, moved) => {
        const files = Array.from(event.dataTransfer?.files || []);
        if (moved || !files.length) return false;
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });
        void insertImages(files, pos?.pos);
        return true;
      }
    },
    content: html,
    onUpdate: ({ editor }) => onChange(editor.getHTML())
  });
  async function insertImages(files: File[], pos?: number) {
    if (!editor || loading || !files.length) return;
    const selection = pos ?? editor.state.selection.from;
    const nodes = [];
    onBusy(true);
    setLoading("Subiendo imágenes…");
    editor.setEditable(false, false);
    try {
      for (const file of files) {
        setLoading(`Subiendo foto ${nodes.length + 1} de ${files.length}…`);
        const src = await upload(file);
        nodes.push({ type: "image", attrs: { src, alt: "" } });
      }
    } catch (error) { onError(error); }
    finally {
      editor.setEditable(true, false);
      if (nodes.length) editor.chain().focus().insertContentAt(selection, [...nodes, { type: "paragraph" }]).run();
      setLoading("");
      onBusy(false);
    }
  }
  if (!editor) return <div className="editor-wait">Preparando el editor…</div>;
  const run = () => editor.chain().focus();
  const style = editor.getAttributes("textStyle");
  const heading = editor.getAttributes("heading").level;
  const image = editor.getAttributes("image");
  const tool = (label: string, Icon: typeof Bold, action: () => void, active = false, disabled = false) =>
    <button key={label} className="tool" aria-pressed={active} aria-label={label} title={label} disabled={disabled || !!loading}
      type="button" onMouseDown={e => e.preventDefault()} onClick={action}><Icon size={17} strokeWidth={2} /></button>;
  function applyLink() {
    if (!editor || link === null) return;
    const value = link.trim();
    if (!value) run().extendMarkRange("link").unsetLink().run();
    else {
      const href = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value) ? value : "https://" + value;
      if (/\s/.test(href) || /^(?:javascript|data|vbscript):/i.test(value)) return onError(new Error("Escribe un enlace válido."));
      const chain = run().extendMarkRange("link");
      if (editor.state.selection.empty && !editor.isActive("link")) {
        chain.insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href } }] }).run();
      } else chain.setLink({ href }).run();
    }
    setLink(null);
  }
  return <div className="writing">
    <div className="tool-dock">
      <div role="toolbar" aria-label="Formato del artículo" className="tools">
        <select aria-label="Estilo de párrafo" value={heading || "p"} onChange={e => e.target.value === "p"
          ? run().setParagraph().run() : run().setHeading({ level: Number(e.target.value) as 2|3|4 }).run()}>
          <option value="p">Párrafo</option><option value="2">Título 2</option><option value="3">Título 3</option><option value="4">Título 4</option>
        </select>
        <select aria-label="Tipografía" value={(style.fontFamily || "").replace(/['"]/g, "")}
          onChange={e => e.target.value ? run().setFontFamily(e.target.value).run() : run().unsetFontFamily().run()}>
          <option value="">Del sitio</option>{fonts.map(font => <option key={font} style={{fontFamily:font}}>{font}</option>)}
        </select>
        <select aria-label="Tamaño de letra" value={style.fontSize || ""} onChange={e => e.target.value ? run().setFontSize(e.target.value).run() : run().unsetFontSize().run()}>
          <option value="">Auto</option>{sizes.map(s => <option key={s} value={s + "px"}>{s} px</option>)}
        </select>
        <span className="tool-space" />
        {tool("Negrita (Ctrl+B)", Bold, () => run().toggleBold().run(), editor.isActive("bold"))}
        {tool("Cursiva (Ctrl+I)", Italic, () => run().toggleItalic().run(), editor.isActive("italic"))}
        {tool("Subrayado", Underline, () => run().toggleUnderline().run(), editor.isActive("underline"))}
        {tool("Tachado", Strikethrough, () => run().toggleStrike().run(), editor.isActive("strike"))}
        <label className="color-tool" title="Color de texto">A<input aria-label="Color de texto" type="color" value={style.color?.startsWith("#") ? style.color : "#0b3d2e"} onChange={e => run().setColor(e.target.value).run()} /></label>
        {tool("Limpiar formato", RemoveFormatting, () => run().unsetAllMarks().clearNodes().run())}
        <span className="tool-space" />
        {tool("Deshacer", Undo2, () => run().undo().run(), false, !editor.can().undo())}
        {tool("Rehacer", Redo2, () => run().redo().run(), false, !editor.can().redo())}
        <div className="tool-break" />
        {tool("Alinear a la izquierda", AlignLeft, () => run().setTextAlign("left").run(), editor.isActive({textAlign:"left"}))}
        {tool("Centrar", AlignCenter, () => run().setTextAlign("center").run(), editor.isActive({textAlign:"center"}))}
        {tool("Alinear a la derecha", AlignRight, () => run().setTextAlign("right").run(), editor.isActive({textAlign:"right"}))}
        {tool("Justificar", AlignJustify, () => run().setTextAlign("justify").run(), editor.isActive({textAlign:"justify"}))}
        <span className="tool-space" />
        {tool("Lista con viñetas", List, () => run().toggleBulletList().run(), editor.isActive("bulletList"))}
        {tool("Lista numerada", ListOrdered, () => run().toggleOrderedList().run(), editor.isActive("orderedList"))}
        {tool("Cita", Quote, () => run().toggleBlockquote().run(), editor.isActive("blockquote"))}
        {tool("Separador", Minus, () => run().setHorizontalRule().run())}
        {tool("Enlace", Link2, () => setLink(editor.getAttributes("link").href || ""), editor.isActive("link"))}
        <button type="button" className="add-photos" disabled={!!loading} onClick={() => picker.current?.click()}><ImagePlus size={17}/> Insertar imágenes</button>
        <input hidden ref={picker} type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={e => {
          void insertImages(Array.from(e.target.files || [])); e.target.value = "";
        }}/>
      </div>
      {link !== null && <div className="tool-detail">
        <input autoFocus aria-label="Dirección del enlace" placeholder="https://" value={link} onChange={e => setLink(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") applyLink(); if (e.key === "Escape") setLink(null); }} />
        <button onClick={applyLink}>{link.trim() ? "Aplicar" : "Quitar enlace"}</button>
        <button aria-label="Cerrar enlace" onClick={() => setLink(null)}><X size={16}/></button>
      </div>}
      {editor.isActive("image") && <div className="tool-detail">
        <input aria-label="Descripción de la foto" placeholder="Describe la foto para lectores de pantalla" maxLength={240} value={image.alt || ""}
          onChange={e => editor.commands.updateAttributes("image", { alt: e.target.value })} />
        <select aria-label="Ancho de la foto" value={image.width || ""} onChange={e => run().updateAttributes("image", { width: Number(e.target.value) || null }).run()}>
          <option value="">Completa</option><option value="520">Mediana</option><option value="340">Pequeña</option>
        </select>
        <button aria-label="Quitar foto" onClick={() => run().deleteSelection().run()}><X size={16}/></button>
      </div>}
      {loading && <div className="load-photos" role="status">{loading}</div>}
    </div>
    <EditorContent editor={editor} />
  </div>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Pilcrow, Quote, Undo2 } from "lucide-react";
import { MediaPicker } from "./media-picker";

const escape = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const TOOLS = [
  [Pilcrow, "Paragraph", "formatBlock", "p"],
  [Heading2, "Heading", "formatBlock", "h2"],
  [Heading3, "Subheading", "formatBlock", "h3"],
  [Bold, "Bold", "bold"],
  [Italic, "Italic", "italic"],
  [List, "Bulleted list", "insertUnorderedList"],
  [ListOrdered, "Numbered list", "insertOrderedList"],
  [Quote, "Quote", "formatBlock", "blockquote"],
  [Link2, "Link", "link"],
  [ImagePlus, "Image", "image"],
  [Undo2, "Undo", "undo"],
];

/** Small visual editor. The server cleans the HTML again before it is stored. */
export default function RichText({ label, value, onChange }) {
  const ref = useRef(null);
  const range = useRef(null);
  const [picking, setPicking] = useState(false);
  const initial = useRef(value);
  useEffect(() => {
    ref.current.innerHTML = initial.current || "<p><br></p>";
    document.execCommand("defaultParagraphSeparator", false, "p");
  }, []);

  const emit = () => onChange(ref.current.innerHTML);
  const run = (cmd, arg) => { ref.current.focus(); document.execCommand(cmd, false, arg); emit(); };
  const keep = () => { const s = getSelection(); range.current = s.rangeCount && ref.current.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; };
  const restore = () => { ref.current.focus(); if (range.current) { const s = getSelection(); s.removeAllRanges(); s.addRange(range.current); } };
  const apply = (cmd, arg) => {
    if (cmd === "image") {
      keep();
      setPicking(true);
    } else if (cmd === "link") {
      keep();
      const url = window.prompt("Link address, for example /shop or https://…");
      if (!url) return;
      restore();
      run("createLink", url);
    } else run(cmd, arg);
  };
  return (
    <div>
      <p className="mb-1.5 text-[14.5px] font-medium">{label}</p>
      <div className="overflow-hidden rounded-lg border border-[#d5cfc6] bg-white focus-within:border-forest">
        <div className="flex flex-wrap gap-0.5 border-b border-[#e4e0da] bg-[#fbfaf8] p-1.5" role="toolbar" aria-label="Formatting">
          {TOOLS.map(([Glyph, name, cmd, arg]) => <button key={name} type="button" title={name} aria-label={name} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(cmd, arg)} className="grid size-9 cursor-pointer place-items-center rounded-md hover:bg-[#efebe4]"><Glyph size={17} /></button>)}
        </div>
        <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} onInput={emit} onBlur={emit}
          onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
          className="prose-pf max-h-[60vh] min-h-52 overflow-y-auto px-5 py-4 outline-none" />
      </div>
      {picking && <MediaPicker kind="image" onClose={() => setPicking(false)} onPick={(m) => { setPicking(false); setTimeout(() => { restore(); run("insertHTML", `<img src="${escape(m.src)}" alt="${escape(m.alt)}">`); }); }} />}
    </div>
  );
}

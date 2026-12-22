"use client";

import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, mergeAttributes, Node, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type Editor, type NodeViewProps } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter, Bold, Film, Heading2, Heading3, Heading4, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, RemoveFormatting,
  Strikethrough, TextAlignEnd, TextAlignStart, Trash2, Underline, Undo2, type LucideIcon,
} from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import type { Lang } from "@/lib/admin/i18n";
import { isSafeHref } from "@/lib/cms/links";
import { sanitizeRichText, type RichDocument } from "@/lib/cms/rich-text";
import { parseYouTube } from "@/lib/video";
import { MediaPicker } from "../media/picker";
import { MediaThumb } from "../media/thumb";
import { useAdmin } from "../provider";
import { useForm } from "./context";
import { LinkInput } from "./link-input";

/**
 * The article editor. It works on the same small set of blocks that the website
 * can draw (lib/cms/rich-text.ts); pasted text is reduced to those blocks.
 */

const MediaImage = Node.create({
  name: "mediaImage",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ mediaId: { default: null }, caption: { default: "" } }),
  parseHTML: () => [{ tag: "figure[data-media-id]", getAttrs: (element) => ({ mediaId: element.dataset.mediaId, caption: element.textContent ?? "" }) }],
  renderHTML: ({ node }) => ["figure", mergeAttributes({ "data-media-id": node.attrs.mediaId }), node.attrs.caption],
  addNodeView: () => ReactNodeViewRenderer(ImageView),
});

const YouTube = Node.create({
  name: "youtube",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ videoId: { default: null }, portrait: { default: false } }),
  parseHTML: () => [{ tag: "div[data-youtube]", getAttrs: (element) => ({ videoId: element.dataset.youtube, portrait: element.dataset.portrait === "true" }) }],
  renderHTML: ({ node }) => ["div", { "data-youtube": node.attrs.videoId, "data-portrait": String(node.attrs.portrait) }],
  addNodeView: () => ReactNodeViewRenderer(YouTubeView),
});

function RemoveBlock({ onClick }: { onClick: () => void }) {
  const { tr } = useAdmin();
  return (
    <button type="button" aria-label={tr("احذف", "Remove")} onClick={onClick} className="adm-icon adm-icon--danger absolute end-2 top-2 bg-ivory">
      <Trash2 aria-hidden className="size-4" />
    </button>
  );
}

function ImageView({ node, updateAttributes, deleteNode }: NodeViewProps) {
  const { tr } = useAdmin();
  const { media: find } = useForm();
  const media = find(node.attrs.mediaId);
  return (
    <NodeViewWrapper className="relative my-4 max-w-lg border border-ink/15 bg-white" contentEditable={false} data-drag-handle>
      <div className="relative aspect-[3/2] overflow-hidden bg-ink">{media && <MediaThumb media={media} sizes="512px" />}</div>
      <input
        value={node.attrs.caption}
        dir="auto"
        maxLength={300}
        placeholder={tr("تعليق تحت الصورة (اختياري)", "Caption (optional)")}
        aria-label={tr("تعليق الصورة", "Image caption")}
        onChange={(event) => updateAttributes({ caption: event.target.value })}
        className="adm-input !border-0 text-sm"
      />
      <RemoveBlock onClick={deleteNode} />
    </NodeViewWrapper>
  );
}

function YouTubeView({ node, deleteNode }: NodeViewProps) {
  return (
    <NodeViewWrapper className="relative my-4 flex max-w-lg items-center gap-3 border border-ink/15 bg-ink p-5 text-lemon" contentEditable={false} data-drag-handle>
      <Film aria-hidden className="size-6 text-gold" />
      <span dir="ltr">YouTube · {node.attrs.videoId}</span>
      <RemoveBlock onClick={deleteNode} />
    </NodeViewWrapper>
  );
}

type Props = { id: string; lang: Lang; label: string; value: RichDocument | null; onChange: (value: RichDocument | null) => void };

export default function RichEditor({ id, lang, label, value, onChange }: Props) {
  const { tr } = useAdmin();
  const editor = useEditor({
    immediatelyRender: false,
    content: value,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", isAllowedUri: (url) => isSafeHref(url) },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["start", "center", "end"], defaultAlignment: null }),
      MediaImage,
      YouTube,
    ],
    editorProps: { attributes: { id, class: "adm-prose", dir: lang === "ar" ? "rtl" : "ltr", lang, role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor: current }) => {
      try {
        onChange(sanitizeRichText(current.getJSON()));
      } catch {
        // Far beyond a reasonable article: keep the last version that fits.
      }
    },
  });

  return (
    <div className="border border-ink/28 bg-white focus-within:border-gold focus-within:outline-2 focus-within:outline-gold">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
      {!editor && <div className="adm-skeleton h-72" />}
      <p className="border-t border-ink/10 px-4 py-2 text-xs text-stone">
        {tr("ابدأ العناوين من H2: عنوان المقال نفسه هو H1. النص يظهر على الموقع بعد النشر فقط.", "Start headings at H2: the article title is the H1. The text appears on the site only after publishing.")}
      </p>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const { tr } = useAdmin();
  const { addMedia } = useForm();
  const [dialog, setDialog] = useState<"link" | "youtube" | "image" | null>(null);
  const [address, setAddress] = useState("");
  const [invalid, setInvalid] = useState(false);
  const titleId = useId();
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      center: e.isActive({ textAlign: "center" }),
      end: e.isActive({ textAlign: "end" }),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const show = (kind: "link" | "youtube") => {
    setInvalid(false);
    setAddress(kind === "link" ? String(editor.getAttributes("link").href ?? "") : "");
    setDialog(kind);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (dialog === "link") {
      if (address && !isSafeHref(address)) return setInvalid(true);
      if (!address) chain().extendMarkRange("link").unsetLink().run();
      else if (editor.state.selection.empty && !state.link) {
        chain().insertContent({ type: "text", text: address, marks: [{ type: "link", attrs: { href: address } }] }).run();
      } else chain().extendMarkRange("link").setLink({ href: address }).run();
    } else {
      const video = parseYouTube(address.trim());
      if (!video) return setInvalid(true);
      chain().insertContent({ type: "youtube", attrs: { videoId: video.id, portrait: video.shorts } }).run();
    }
    setDialog(null);
  };

  const buttons: ([label: string, Icon: LucideIcon, run: () => void, active?: boolean, disabled?: boolean] | null)[] = [
    [tr("عنوان 2", "Heading 2"), Heading2, () => chain().toggleHeading({ level: 2 }).run(), state.h2],
    [tr("عنوان 3", "Heading 3"), Heading3, () => chain().toggleHeading({ level: 3 }).run(), state.h3],
    [tr("عنوان 4", "Heading 4"), Heading4, () => chain().toggleHeading({ level: 4 }).run(), state.h4],
    null,
    [tr("عريض", "Bold"), Bold, () => chain().toggleBold().run(), state.bold],
    [tr("مائل", "Italic"), Italic, () => chain().toggleItalic().run(), state.italic],
    [tr("تحته خط", "Underline"), Underline, () => chain().toggleUnderline().run(), state.underline],
    [tr("يتوسطه خط", "Strikethrough"), Strikethrough, () => chain().toggleStrike().run(), state.strike],
    [tr("رابط", "Link"), Link2, () => show("link"), state.link],
    null,
    [tr("قائمة نقطية", "Bulleted list"), List, () => chain().toggleBulletList().run(), state.bullet],
    [tr("قائمة مرقمة", "Numbered list"), ListOrdered, () => chain().toggleOrderedList().run(), state.ordered],
    [tr("اقتباس", "Quote"), Quote, () => chain().toggleBlockquote().run(), state.quote],
    [tr("خط فاصل", "Divider"), Minus, () => chain().setHorizontalRule().run()],
    null,
    [tr("محاذاة للبداية", "Align to start"), TextAlignStart, () => chain().unsetTextAlign().run()],
    [tr("توسيط", "Centre"), AlignCenter, () => chain().setTextAlign("center").run(), state.center],
    [tr("محاذاة للنهاية", "Align to end"), TextAlignEnd, () => chain().setTextAlign("end").run(), state.end],
    null,
    [tr("صورة", "Image"), ImagePlus, () => setDialog("image")],
    [tr("فيديو YouTube", "YouTube video"), Film, () => show("youtube")],
    null,
    [tr("إزالة التنسيق", "Clear formatting"), RemoveFormatting, () => chain().unsetAllMarks().clearNodes().run()],
    [tr("تراجع", "Undo"), Undo2, () => chain().undo().run(), false, !state.undo],
    [tr("إعادة", "Redo"), Redo2, () => chain().redo().run(), false, !state.redo],
  ];

  return (
    <div role="toolbar" aria-label={tr("تنسيق النص", "Text formatting")} className="sticky top-16 z-20 flex flex-wrap items-center border-b border-ink/12 bg-bone p-1">
      {buttons.map((button, i) => {
        if (!button) return <span key={i} aria-hidden className="mx-1 h-6 w-px bg-ink/15" />;
        const [label, Icon, run, active, disabled] = button;
        return (
          <button key={i} type="button" title={label} aria-label={label} aria-pressed={active ?? undefined} disabled={disabled} onClick={run} className="adm-icon !size-9 aria-pressed:bg-ink aria-pressed:text-lemon">
            <Icon aria-hidden className="size-4.5" strokeWidth={1.9} />
          </button>
        );
      })}

      <Modal open={dialog === "link" || dialog === "youtube"} onClose={() => setDialog(null)} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")} size="sm">
        <form onSubmit={submit} className="p-6 sm:p-8">
          <h2 id={titleId} className="mb-4 pe-12 text-xl font-bold">
            {dialog === "link" ? tr("رابط", "Link") : tr("فيديو YouTube", "YouTube video")}
          </h2>
          {dialog === "link" ? (
            <LinkInput aria={{ id: `${titleId}-address`, ...(invalid && { "aria-invalid": true }) }} value={address} onChange={setAddress} />
          ) : (
            <input
              aria-label={tr("رابط الفيديو", "Video address")}
              aria-invalid={invalid || undefined}
              dir="ltr"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=…"
              className="adm-input"
            />
          )}
          {invalid && <p className="mt-2 text-sm font-medium text-[#a3301a]">{tr("الرابط غير صحيح.", "This address is not valid.")}</p>}
          <button type="submit" className="adm-btn adm-btn--gold mt-5">
            {dialog === "link" && !address ? tr("إزالة الرابط", "Remove link") : tr("تم", "Apply")}
          </button>
        </form>
      </Modal>
      <MediaPicker
        open={dialog === "image"}
        onClose={() => setDialog(null)}
        kind="image"
        category="article"
        selected={[]}
        onPick={(media) => {
          addMedia(media);
          chain().insertContent({ type: "mediaImage", attrs: { mediaId: media.id, caption: "" } }).run();
          setDialog(null);
        }}
      />
    </div>
  );
}

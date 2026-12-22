"use client";

import { useId } from "react";
import { Modal } from "@/components/ui/modal";
import type { AdminMedia, MediaCategory } from "@/lib/admin/types";
import { useAdmin } from "../provider";
import { MediaLibrary } from "./library";

type Props = {
  open: boolean;
  onClose: () => void;
  kind: "image" | "video";
  category?: MediaCategory;
  /** Several files can be chosen; the dialog then stays open. */
  multiple?: boolean;
  selected: string[];
  onPick: (media: AdminMedia) => void;
};

/** The media library in a dialog, for choosing or uploading a file inside an editor. */
export function MediaPicker({ open, onClose, kind, category, multiple, selected, onPick }: Props) {
  const { tr } = useAdmin();
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")}>
      <div className="p-5 sm:p-8">
        <h2 id={titleId} className="mb-5 pe-12 text-xl font-bold">
          {kind === "video" ? tr("اختر ملف فيديو", "Choose a video file") : multiple ? tr("اختر الصور", "Choose images") : tr("اختر صورة", "Choose an image")}
        </h2>
        <MediaLibrary
          only={kind}
          category={category}
          selected={selected}
          onSelect={onPick}
          // A new upload is what the editor came for: use it right away.
          onUploaded={onPick}
        />
        {multiple && (
          <div className="sticky bottom-0 mt-6 bg-ivory/95 py-3">
            <button type="button" className="adm-btn adm-btn--gold" onClick={onClose}>
              {tr(`تم (${selected.length})`, `Done (${selected.length})`)}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

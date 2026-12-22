"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import type { Localized } from "@/content/types";
import { errors } from "@/lib/admin/errors";
import type { Lang } from "@/lib/admin/i18n";
import type { Failure } from "@/lib/admin/types";
import { cn } from "@/lib/cn";

type Toast = { id: number; kind: "good" | "bad"; text: string };
type ConfirmOptions = { title: string; body?: ReactNode; confirm: string; danger?: boolean };

type AdminContext = {
  lang: Lang;
  /** Text of the dashboard in its current language. */
  tr: (ar: string, en: string) => string;
  pick: (text: Localized) => string;
  toast: (kind: Toast["kind"], text: string) => void;
  /** Shows what went wrong with an action. */
  report: (failure: Failure) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Set by an open form that has unsaved changes; leaving then asks first. */
  setDirty: (dirty: boolean) => void;
};

const Context = createContext<AdminContext | null>(null);

export function useAdmin() {
  const value = use(Context);
  if (!value) throw new Error("useAdmin outside AdminProvider");
  return value;
}

export function AdminProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<(ConfirmOptions & { answer: (yes: boolean) => void }) | null>(null);
  const answered = useRef(false);
  const region = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const dirty = useRef(false);
  const titleId = useId();

  const toast = useCallback((kind: Toast["kind"], text: string) => {
    const id = nextId.current++;
    // A success makes earlier error messages out of date, so they go.
    setToasts((list) => [...(kind === "good" ? list.filter((entry) => entry.kind !== "bad") : list).slice(-2), { id, kind, text }]);
    window.setTimeout(() => setToasts((list) => list.filter((entry) => entry.id !== id)), kind === "bad" ? 9000 : 4500);
  }, []);

  // Re-opening the popover puts it above any dialog opened since.
  useEffect(() => {
    const element = region.current;
    if (!element?.showPopover) return;
    if (element.matches(":popover-open")) element.hidePopover();
    if (toasts.length) element.showPopover();
  }, [toasts]);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        answered.current = false;
        setQuestion({ ...options, answer: resolve });
      }),
    [],
  );
  const setDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  const tr = useCallback((ar: string, en: string) => (lang === "ar" ? ar : en), [lang]);
  const value = useMemo<AdminContext>(
    () => ({
      lang,
      tr,
      pick: (text) => text[lang],
      toast,
      report: (failure) => toast("bad", errors[failure.error][lang]),
      confirm,
      setDirty,
    }),
    [lang, tr, toast, confirm, setDirty],
  );

  // Unsaved changes: closing the tab warns natively, links inside the dashboard ask here.
  useEffect(() => {
    const onUnload = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      if (!dirty.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element).closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.origin !== location.origin) return;
      if (link.pathname === location.pathname && link.search === location.search) return;
      event.preventDefault();
      event.stopPropagation();
      void confirm({
        title: tr("عندك تعديلات لم تُحفظ", "You have unsaved changes"),
        body: tr("لو خرجت الآن ستفقد التعديلات على هذه الصفحة.", "Leaving now discards the changes on this page."),
        confirm: tr("اخرج بدون حفظ", "Leave without saving"),
        danger: true,
      }).then((yes) => {
        if (!yes) return;
        dirty.current = false;
        router.push(link.pathname + link.search + link.hash);
      });
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [confirm, router, tr]);

  const settle = (yes: boolean) => {
    if (!question || answered.current) return;
    answered.current = true;
    question.answer(yes);
    setQuestion(null);
  };

  return (
    <Context value={value}>
      {children}
      <Modal open={question !== null} onClose={() => settle(false)} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")} size="sm">
        {question && (
          <div className="p-6 sm:p-8">
            <h2 id={titleId} className="pe-12 text-xl leading-snug font-bold">
              {question.title}
            </h2>
            {question.body && <div className="mt-3 text-stone">{question.body}</div>}
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" className={cn("adm-btn", question.danger ? "adm-btn--danger" : "adm-btn--gold")} onClick={() => settle(true)}>
                {question.confirm}
              </button>
              <button type="button" className="adm-btn adm-btn--line" onClick={() => settle(false)}>
                {tr("رجوع", "Cancel")}
              </button>
            </div>
          </div>
        )}
      </Modal>
      <div ref={region} popover="manual" className="adm-toasts" role="status" aria-live="polite">
        <ul className="space-y-2">
          {toasts.map((entry) => (
            <li
              key={entry.id}
              className={cn(
                "adm-toast flex items-start gap-3 border-s-4 bg-ink p-4 text-sm text-ivory shadow-xl",
                entry.kind === "bad" ? "border-[#ff8a5f]" : "border-lemon",
              )}
            >
              {entry.kind === "bad" ? (
                <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none text-[#ff8a5f]" />
              ) : (
                <Check aria-hidden className="mt-0.5 size-4 flex-none text-lemon" strokeWidth={2.4} />
              )}
              <span className="grow">{entry.text}</span>
              <button
                type="button"
                aria-label={tr("إخفاء", "Dismiss")}
                className="-m-1 cursor-pointer p-1 text-mist hover:text-lemon"
                onClick={() => setToasts((list) => list.filter((other) => other.id !== entry.id))}
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Context>
  );
}

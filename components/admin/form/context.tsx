"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import type { Options } from "@/lib/admin/data";
import type { Lang } from "@/lib/admin/i18n";
import type { AdminMedia } from "@/lib/admin/types";
import type { FieldProblems } from "@/lib/cms/validate";

type FormContext = {
  /** Language of the content being edited (the AR / EN tabs). */
  contentLang: Lang;
  setContentLang: (lang: Lang) => void;
  options: Options;
  problems: FieldProblems;
  media: (id: unknown) => AdminMedia | undefined;
  addMedia: (media: AdminMedia) => void;
};

const Context = createContext<FormContext | null>(null);

export function useForm() {
  const value = use(Context);
  if (!value) throw new Error("useForm outside FormProvider");
  return value;
}

type Props = { options: Options; media: AdminMedia[]; problems: FieldProblems; contentLang: Lang; setContentLang: (lang: Lang) => void; children: ReactNode };

export function FormProvider({ options, media: initial, problems, contentLang, setContentLang, children }: Props) {
  const [added, setAdded] = useState<AdminMedia[]>([]);
  const byId = useMemo(() => new Map([...initial, ...added].map((entry) => [entry.id, entry])), [initial, added]);
  const media = useCallback((id: unknown) => (typeof id === "string" ? byId.get(id) : undefined), [byId]);
  const addMedia = useCallback((entry: AdminMedia) => setAdded((list) => [...list.filter((old) => old.id !== entry.id), entry]), []);
  const value = useMemo(
    () => ({ contentLang, setContentLang, options, problems, media, addMedia }),
    [contentLang, setContentLang, options, problems, media, addMedia],
  );
  return <Context value={value}>{children}</Context>;
}

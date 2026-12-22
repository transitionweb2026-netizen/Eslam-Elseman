"use client";

import {
  closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useAdmin } from "./provider";

type Props<T extends { id: string }> = {
  items: T[];
  onReorder: (items: T[]) => void;
  /** Items that cannot be moved, nor anything placed before them. */
  isFixed?: (item: T) => boolean;
  disabled?: boolean;
  grid?: boolean;
  className?: string;
  /** Name read aloud with the move buttons, e.g. "Move up: Testimonials". */
  nameOf?: (item: T) => string;
  /** Draws one item; `controls` holds the drag handle and the up/down buttons. */
  children: (item: T, controls: ReactNode, index: number) => ReactNode;
};

/** An ordered list: drag with mouse or touch, arrow keys on the handle, or the up/down buttons. */
export function SortableList<T extends { id: string }>({ items, onReorder, isFixed, disabled, grid, className, nameOf, children }: Props<T>) {
  const { tr } = useAdmin();
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const firstFree = isFixed ? items.filter(isFixed).length : 0;

  const move = (from: number, to: number) => {
    if (to < firstFree || to >= items.length || from === to || from < firstFree) return;
    onReorder(arrayMove(items, from, to));
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    move(items.findIndex((item) => item.id === active.id), items.findIndex((item) => item.id === over.id));
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: tr(
            "اضغط مسافة لحمل العنصر، ثم الأسهم لتحريكه، ثم مسافة لتركه أو Escape للإلغاء.",
            "Press space to pick up, the arrow keys to move, space to drop, or Escape to cancel.",
          ),
        },
      }}
    >
      <SortableContext items={items} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}>
        <ol className={className}>
          {items.map((item, index) => {
            const named = (label: string) => (nameOf ? `${label}: ${nameOf(item)}` : label);
            return (
              <SortableItem key={item.id} id={item.id} name={nameOf?.(item)} disabled={disabled || (isFixed?.(item) ?? false)}>
                {(handle) =>
                  children(
                    item,
                    isFixed?.(item) || disabled ? null : (
                      <span className={cn("flex flex-none items-center", grid && "bg-ivory/90")}>
                        {handle}
                        <span className={cn("flex", !grid && "flex-col")}>
                          <button
                            type="button"
                            disabled={index <= firstFree}
                            onClick={() => move(index, index - 1)}
                            aria-label={named(tr("نقل لأعلى", "Move up"))}
                            className="adm-icon !h-6 !w-7"
                          >
                            <ChevronUp aria-hidden className={cn("size-4", grid && "-rotate-90 rtl:rotate-90")} />
                          </button>
                          <button
                            type="button"
                            disabled={index === items.length - 1}
                            onClick={() => move(index, index + 1)}
                            aria-label={named(tr("نقل لأسفل", "Move down"))}
                            className="adm-icon !h-6 !w-7"
                          >
                            <ChevronDown aria-hidden className={cn("size-4", grid && "-rotate-90 rtl:rotate-90")} />
                          </button>
                        </span>
                      </span>
                    ),
                    index,
                  )
                }
              </SortableItem>
            );
          })}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableItem({ id, name, disabled, children }: { id: string; name?: string; disabled: boolean; children: (handle: ReactNode) => ReactNode }) {
  const { tr } = useAdmin();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn(isDragging && "relative z-10 opacity-85 shadow-xl")}>
      {children(
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={tr("اسحب لتغيير الترتيب", "Drag to reorder") + (name ? `: ${name}` : "")}
          className="adm-icon !w-8 cursor-grab touch-none active:cursor-grabbing"
        >
          <GripVertical aria-hidden className="size-4.5" />
        </button>,
      )}
    </li>
  );
}

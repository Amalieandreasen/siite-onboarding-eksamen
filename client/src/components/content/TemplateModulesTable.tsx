import { DotsSixVerticalIcon, XIcon } from "@phosphor-icons/react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslation } from "react-i18next";
import { moduleSteps } from "../../lib/moduleSteps";
import { sortableAccessibility } from "../../lib/sortableAccessibility";
import type { TemplateItem } from "../../types/template";

function SortableRow({
  item,
  onRemove,
}: {
  item: TemplateItem;
  onRemove: (moduleId: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.moduleId });
  const { t } = useTranslation();

  return (
    <tr
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(
          transform ? { ...transform, x: 0 } : null,
        ),
        transition,
      }}
      className={
        isDragging ? "relative z-10 bg-neutral-0 shadow-card-hover" : undefined
      }>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            ref={setActivatorNodeRef}
            aria-label={t("plan.move", { title: item.title })}
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded-md p-1 text-neutral-500 hover:bg-neutral-100 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-neutral-900">
            <DotsSixVerticalIcon aria-hidden="true" size={20} weight="bold" />
          </button>
          <span className="text-body-lg font-semibold text-neutral-900">
            {item.title}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        {t("common.minutes", { minutes: item.estimatedMinutes })}
      </td>
      <td className="px-6 py-4">{moduleSteps(item)}</td>
      <td className="px-6 py-4 text-right">
        <button
          type="button"
          aria-label={t("plan.removeTitle", { title: item.title })}
          onClick={() => onRemove(item.moduleId)}
          className="cursor-pointer rounded-full p-1 text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-900">
          <XIcon aria-hidden="true" size={20} />
        </button>
      </td>
    </tr>
  );
}

interface TemplateModulesTableProps {
  items: TemplateItem[];
  onChange: (items: TemplateItem[]) => void;
}

export default function TemplateModulesTable({
  items,
  onChange,
}: TemplateModulesTableProps) {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => item.moduleId === active.id);
    const to = items.findIndex((item) => item.moduleId === over.id);
    // almindelig state i formularen: opdateres i samme render, så intet hop
    onChange(arrayMove(items, from, to));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={sortableAccessibility(
        items.map((item) => ({ id: item.moduleId, title: item.title })),
      )}>
      <SortableContext
        items={items.map((item) => item.moduleId)}
        strategy={verticalListSortingStrategy}>
        <div className="overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
          <table className="w-full text-left">
            <caption className="sr-only">{t("template.caption")}</caption>
            <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
              <tr>
                <th scope="col" className="px-6 py-5">
                  {t("plan.colModule")}
                </th>
                <th scope="col" className="px-6 py-5">
                  {t("plan.colTime")}
                </th>
                <th scope="col" className="px-6 py-5">
                  {t("content.colSteps")}
                </th>
                <th scope="col" className="px-6 py-5">
                  <span className="sr-only">{t("common.remove")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-body">
              {items.map((item) => (
                <SortableRow
                  key={item.moduleId}
                  item={item}
                  onRemove={(moduleId) =>
                    onChange(items.filter((i) => i.moduleId !== moduleId))
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      </SortableContext>
    </DndContext>
  );
}

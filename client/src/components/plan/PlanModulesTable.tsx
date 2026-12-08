import { useState, type ReactNode } from "react";
import { Link } from "react-router";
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
import { sortableAccessibility } from "../../lib/sortableAccessibility";
import ProgressBadge from "../ui/ProgressBadge";
import ProgressBar from "../ui/ProgressBar";
import type { PlanItem } from "../../types/plan";

function ModuleCells({
  item,
  leading,
  onRemove,
  preview,
}: {
  item: PlanItem;
  leading: ReactNode;
  onRemove?: (item: PlanItem) => void;
  preview?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          {leading}
          <Link
            to={`/modules/${item.moduleId}`}
            className="text-body-lg font-semibold text-neutral-900 hover:underline">
            {item.title}
          </Link>
          {preview && (
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-small font-semibold text-neutral-700">
              {t("module.preview")}
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4">
        {t("common.minutes", { minutes: item.estimatedMinutes })}
      </td>
      <td className="px-6 py-4">
        <ProgressBar
          percent={item.progressPercent}
          label={t("plan.progressIn", { title: item.title })}
        />
      </td>
      <td className="px-6 py-4">
        <ProgressBadge status={item.status} />
      </td>
      <td className="px-6 py-4 font-semibold">
        {item.bestScore === null ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">{t("plan.noScore")}</span>
          </>
        ) : (
          `${item.bestScore}%`
        )}
      </td>
      {onRemove && (
        <td className="px-6 py-4 text-right">
          <button
            type="button"
            aria-label={t("plan.removeTitle", { title: item.title })}
            onClick={() => onRemove(item)}
            className="cursor-pointer rounded-full p-1 text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-900">
            <XIcon aria-hidden="true" size={20} />
          </button>
        </td>
      )}
    </>
  );
}

function SortableRow({
  item,
  onRemove,
  preview,
}: {
  item: PlanItem;
  onRemove?: (item: PlanItem) => void;
  preview?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.planItemId });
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
      <ModuleCells
        item={item}
        onRemove={onRemove}
        preview={preview}
        leading={
          <button
            type="button"
            ref={setActivatorNodeRef}
            aria-label={t("plan.move", { title: item.title })}
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded-md p-1 text-neutral-500 hover:bg-neutral-100 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-neutral-900">
            <DotsSixVerticalIcon aria-hidden="true" size={20} weight="bold" />
          </button>
        }
      />
    </tr>
  );
}

interface PlanModulesTableProps {
  items: PlanItem[];
  caption?: string;
  onRemove?: (item: PlanItem) => void;
  onReorder?: (planItemIds: number[]) => void;
  reorderDisabled?: boolean;
  preview?: boolean;
}

export default function PlanModulesTable({
  items,
  caption,
  onRemove,
  onReorder,
  reorderDisabled = false,
  preview,
}: PlanModulesTableProps) {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const [localOrder, setLocalOrder] = useState<number[] | null>(null);
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setLocalOrder(null);
  }

  const byId = new Map(items.map((item) => [item.planItemId, item]));
  const rows = localOrder ? localOrder.map((id) => byId.get(id)!) : items;

  const table = (
    <div className="overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
      <table className="w-full text-left">
        <caption className="sr-only">
          {caption ?? t("plan.captionYours")}
        </caption>
        <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
          <tr>
            <th scope="col" className="px-6 py-5">
              {t("plan.colModule")}
            </th>
            <th scope="col" className="px-6 py-5">
              {t("plan.colTime")}
            </th>
            <th scope="col" className="w-64 px-6 py-5">
              {t("plan.colProgress")}
            </th>
            <th scope="col" className="px-6 py-5">
              {t("common.status")}
            </th>
            <th scope="col" className="px-6 py-5">
              {t("plan.colBestScore")}
            </th>
            {onRemove && (
              <th scope="col" className="px-6 py-5">
                <span className="sr-only">{t("common.remove")}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 text-body">
          {rows.map((item, index) =>
            onReorder ? (
              <SortableRow
                key={item.planItemId}
                item={item}
                onRemove={onRemove}
                preview={preview}
              />
            ) : (
              <tr key={item.planItemId}>
                <ModuleCells
                  item={item}
                  onRemove={onRemove}
                  preview={preview}
                  leading={
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-500 text-body font-semibold">
                      {index + 1}
                    </span>
                  }
                />
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );

  if (!onReorder) return table;

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!onReorder || !over || active.id === over.id) return;
    const ids = rows.map((item) => item.planItemId);
    const next = arrayMove(
      ids,
      ids.indexOf(Number(active.id)),
      ids.indexOf(Number(over.id)),
    );
    setLocalOrder(next);
    onReorder(next);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={sortableAccessibility(
        rows.map((item) => ({ id: item.planItemId, title: item.title })),
      )}>
      <SortableContext
        items={rows.map((item) => item.planItemId)}
        strategy={verticalListSortingStrategy}
        disabled={reorderDisabled}>
        {table}
      </SortableContext>
    </DndContext>
  );
}

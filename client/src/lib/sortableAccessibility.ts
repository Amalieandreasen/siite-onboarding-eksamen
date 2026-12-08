import type {
  Announcements,
  ScreenReaderInstructions,
  UniqueIdentifier,
} from "@dnd-kit/core";
import i18n from "../i18n";

interface SortableEntry {
  id: UniqueIdentifier;
  title: string;
}

// skærmlæser-tekster til træk i en liste med moduler.
// dnd-kit læser dem op, så rækkefølgen også kan ændres med tastatur og skærmlæser.
// Positionen tælles fra 1, som en bruger tæller
export function sortableAccessibility(entries: SortableEntry[]): {
  screenReaderInstructions: ScreenReaderInstructions;
  announcements: Announcements;
} {
  const total = entries.length;
  const titleOf = (id: UniqueIdentifier) =>
    entries.find((entry) => entry.id === id)?.title ??
    i18n.t("sortable.theModule");
  const positionOf = (id: UniqueIdentifier) =>
    entries.findIndex((entry) => entry.id === id) + 1;

  return {
    screenReaderInstructions: {
      draggable: i18n.t("sortable.instructions"),
    },
    announcements: {
      onDragStart: ({ active }) =>
        i18n.t("sortable.pickedUp", {
          title: titleOf(active.id),
          position: positionOf(active.id),
          total,
        }),
      onDragOver: ({ active, over }) =>
        over
          ? i18n.t("sortable.over", {
              title: titleOf(active.id),
              position: positionOf(over.id),
              total,
            })
          : i18n.t("sortable.outside", { title: titleOf(active.id) }),
      onDragEnd: ({ active, over }) =>
        over
          ? i18n.t("sortable.dropped", {
              title: titleOf(active.id),
              position: positionOf(over.id),
              total,
            })
          : i18n.t("sortable.droppedNoPosition", { title: titleOf(active.id) }),
      onDragCancel: ({ active }) =>
        i18n.t("sortable.cancelled", { title: titleOf(active.id) }),
    },
  };
}

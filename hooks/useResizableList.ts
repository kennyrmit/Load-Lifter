import { useState } from "react";

type UseResizableListProps<TItem> = {
  createEmptyItem: () => TItem;
  initialCount?: number;
};

export function useResizableList<TItem>({
  createEmptyItem,
  initialCount = 1,
}: UseResizableListProps<TItem>) {
  const [items, setItems] = useState<TItem[]>(() =>
    Array.from({ length: initialCount }, () => createEmptyItem()),
  );

  const updateItem = (index: number, patch: Partial<TItem>) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const resizeItems = (nextCount: number | string) => {
    const count = Number(nextCount);

    setItems((current) => {
      if (current.length === count) {
        return current;
      }
      if (current.length > count) {
        return current.slice(0, count);
      }
      return [
        ...current,
        ...Array.from({ length: count - current.length }, () =>
          createEmptyItem(),
        ),
      ];
    });
  };
  return {
    items,
    setItems,
    updateItem,
    resizeItems,
  };
}

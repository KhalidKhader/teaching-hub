// Registry: VisualizerKey -> lazily loaded component (no props).
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { VisualizerKey } from "../../types/content";

export const visualizers: Record<VisualizerKey, LazyExoticComponent<ComponentType>> = {
  "adt-toggle": lazy(() => import("./AdtToggle")),
  stack: lazy(() => import("./StackViz")),
  "circular-queue": lazy(() => import("./CircularQueueViz")),
  "linked-list": lazy(() => import("./LinkedListViz")),
  "array-vs-linked": lazy(() => import("./ArrayVsLinkedViz")),
  "sorted-array-list": lazy(() => import("./SortedArrayListViz")),
  "dual-pointer": lazy(() => import("./DualPointerViz")),
  "doubly-linked": lazy(() => import("./DoublyLinkedViz")),
  recursion: lazy(() => import("./RecursionViz")),
  "search-stepper": lazy(() => import("./SearchStepper")),
  "hash-table": lazy(() => import("./HashTableViz")),
  bst: lazy(() => import("./BstViz")),
};

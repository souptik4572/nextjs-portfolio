import { create } from "zustand";

/** Index of the tour stop being shown; `null` while no tour is running. */
export const useTour = create<{ stop: number | null }>(() => ({ stop: null }));

export const startTour = () => useTour.setState({ stop: 0 });
export const endTour = () => useTour.setState({ stop: null });

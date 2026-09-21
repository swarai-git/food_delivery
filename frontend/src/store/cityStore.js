import { create } from "zustand";

const useCityStore = create((set) => ({
  selectedCity: "Mumbai",
  setCity: (city) => set({ selectedCity: city }),
}));

export default useCityStore;
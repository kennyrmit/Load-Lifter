import { footerCopy } from "../shared/footerCopy";

export const carsScreenCopy = {
  title: "Tell me about your car(s)",
  intro:
    "Add your car details so we can surface servicing, insurance and registration reminders before they sneak up on you.",
  carsCountLabel: "How many cars are you responsible for?",
  carMakeLabel: (carNumber: number) => `Car ${carNumber} nickname or model`,
  carRegistrationLabel: (carNumber: number) =>
    `Car ${carNumber} registration renewal month`,
  carInsuranceLabel: (carNumber: number) =>
    `Car ${carNumber} insurance renewal month`,
  carMakePlaceholder: "Enter a nickname or model",
  carRegistrationPlaceholder: "Enter the renewal month",
  carInsurancePlaceholder: "Enter the renewal month",
  ...footerCopy,
} as const;

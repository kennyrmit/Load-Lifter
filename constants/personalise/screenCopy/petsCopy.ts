import { footerCopy } from "../shared/footerCopy";

export const petsScreenCopy = {
  title: "Tell me about your pets",
  intro:
    "Pets bring joy and their own admin. Add names and types so we can surface grooming, vet, vaccination and registration reminders without you needing to remember them.",
  petsCountLabel: "How many pets are you carrying the load for?",
  petNameLabel: (petNumber: number) => `What is Pet ${petNumber}'s name?`,
  petTypeLabel: (petNumber: number) => `What is Pet ${petNumber}'s type?`,
  petNamePlaceholder: "Enter a name",
  petTypePlaceholder: "Select a pet type",
  ...footerCopy,
} as const;

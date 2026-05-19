import { footerCopy } from "../shared/footerCopy";

export const childrenScreenCopy = {
  title: "Tell me about your children",
  intro:
    "The more we know, the less you have to remember. Add names and birthdates so Load Lifter can tailor school, health and birthday tasks for each child and take the mental load off your plate.",
  childrenCountLabel: "How many children are you carrying the load for?",
  childNameLabel: (childNumber: number) =>
    `What is Child ${childNumber}'s nickname?`,
  childBirthdateLabel: (childNumber: number) =>
    `What is Child ${childNumber}'s birth details?`,
  childNamePlaceholder: "Enter a nickname",
  birthYearPlaceholder: "YYYY",
  birthMonthPlaceholder: "MM",
  ...footerCopy,
} as const;

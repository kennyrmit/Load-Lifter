import { footerCopy } from "../shared/footerCopy";

export const parentsScreenCopy = {
  title: "Tell me about your ageing parents",
  intro:
    "Add names and any specific needs so we can support elder care, safety and health tasks without you needing to hold it all in your head.",
  parentsCountLabel: "How many parents do you support?",
  parentNameLabel: (parentNumber: number) =>
    `Parent ${parentNumber}'s name or nickname`,
  parentNeedsLabel: (parentNumber: number) =>
    `Parent ${parentNumber}'s specific needs (optional)`,
  parentNamePlaceholder: "Enter a name or nickname",
  parentNeedsPlaceholder: "Enter any specific needs",
  ...footerCopy,
} as const;

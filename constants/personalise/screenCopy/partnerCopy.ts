import { footerCopy } from "../shared/footerCopy";

export const partnerScreenCopy = {
  title: "Tell me about your partner",
  intro:
    "Add your partner's details so we can personalise health, relationship and life admin reminders that support both of you without you needing to hold it all in your head.",
  partnerNameLabel: "What is your partner's nickname?",
  partnerAgeBracketLabel: "What is your partner's age bracket?",
  partnerGenderLabel: "What is your partner's gender?",
  partnerNamePlaceholder: "Enter a nickname",
  partnerAgeBracketPlaceholder: "Select an age bracket",
  partnerGenderPlaceholder: "Select a gender",
  ...footerCopy,
} as const;

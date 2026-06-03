import { footerCopy } from "../shared/footerCopy";

export const sportScreenCopy = {
  title: "Tell me about the sports and hobbies in your world",
  intro:
    "The more we know, the less you have to remember. Add the sports, activities or hobbies you (or your family) take part in so Load Lifter can handle registration, schedules, equipment and weekly routines for you.",
  appliesToLabel: "Who is this for?",
  appliesToPlaceholder: "Select a person",
  activityLabel: "What sport, activity or hobby do they/you do?",
  activityPlaceholder: "Select an activity",
  otherActivityLabel: "What's the name of the activity?",
  otherActivityPlaceholder: "Enter the activity name",
  notesLabel: "Anything else we should know?",
  notesPlaceholder:
    "e.g. two training days, season starts in April, needs special equipment…",
  ...footerCopy,
  footer: "You can update this any time.",
} as const;

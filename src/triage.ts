// Server only: the browser never loads this file.
import { createDecisionEngine } from "@theoklitosbam7/verdict-kit";

// Created on the first request. It reads DECISION_PROVIDER, OLLAMA_* and the other
// settings from process.env.
let engine: ReturnType<typeof createDecisionEngine> | undefined;

const questions = {
  team: {
    type: "choice",
    instructions: "Choose the team that should handle this support ticket.",
    criteria: {
      bug: "Something in the app is broken or shows an error.",
      billing: "Payments, invoices, refunds, or charges.",
      account: "Login, password, or profile settings.",
      feature: "A request for new behavior.",
    },
  },
  urgency: {
    type: "score",
    instructions: "Score how urgent this support ticket is.",
    criteria: [
      "Low: a question or a small inconvenience.",
      "Medium: a problem with a workaround.",
      "High: the customer cannot complete an important task.",
      "Critical: money is lost or many users are blocked.",
    ],
  },
  upset: {
    type: "noul",
    instructions: "Is the customer angry or frustrated?",
  },
} as const;

export async function triageTicket(ticket: string) {
  engine ??= createDecisionEngine();
  return engine.decide({ state: ticket, questions });
}

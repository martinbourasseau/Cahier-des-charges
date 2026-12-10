import "server-only";
import type { Prices } from "./spec";

// Indicative amounts, € HT, from the meeting report. Never imported by client code.
export const PRICES: Prices = {
  agent: { autonome: 1200, integre: 1500 },
  hubBase: 5000,
  hubOpts: { consultant: 1000, suivi: 1500, notifs: 500, historique: 700, perso: 1300 },
};

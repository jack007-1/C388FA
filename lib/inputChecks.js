// lib/inputChecks.js - the rules for what users can send.
// Used by the page (quick feedback) and the server (the check that counts).
import { CATEGORIES, getPlace } from "./places.js";

export const MAX_CHARS = 500;
export const MIN_DAYS = 1;
export const MAX_DAYS = 5;
export const BUDGETS = ["Low", "Mid", "High"];

// Returns null when fine, otherwise a message to show the user.
export function checkMessage(message) {
  if (typeof message !== "string" || message.trim() === "") {
    return "Type what you'd like to do in Singapore before sending.";
  }
  if (message.length > MAX_CHARS) {
    return `Keep your message under ${MAX_CHARS} characters (it's ${message.length} now).`;
  }
  return null;
}

export function checkTripOptions({ days, interests, budget, include = [] } = {}) {
  if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
    return `Pick between ${MIN_DAYS} and ${MAX_DAYS} days.`;
  }
  if (!Array.isArray(interests) || interests.some((i) => !CATEGORIES.includes(i))) {
    return "Pick interests from the list.";
  }
  if (!BUDGETS.includes(budget)) {
    return "Pick a budget from the list.";
  }
  if (!Array.isArray(include) || include.some((id) => !getPlace(id))) {
    return "That place isn't in our list.";
  }
  return null;
}

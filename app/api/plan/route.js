// app/api/plan/route.js - POST /api/plan
// Checks the input on the server, then returns a plan and a short chat reply.
// (Sample planner for now; the LLM call will replace planTrip later.)
import { checkMessage, checkTripOptions } from "../../../lib/inputChecks.js";
import { planTrip, describePlan } from "../../../lib/samplePlanner.js";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the request as JSON." }, { status: 400 });
  }

  const { message, days, interests, budget, include = [] } = body ?? {};
  const problem = checkMessage(message) ?? checkTripOptions({ days, interests, budget, include });
  if (problem) {
    return Response.json({ error: problem }, { status: 400 });
  }

  try {
    const plan = planTrip({ days, interests, budget, include });
    return Response.json({ plan, reply: describePlan(plan) });
  } catch {
    return Response.json({ error: "The planner couldn't make a plan. Try again." }, { status: 500 });
  }
}

import { MAX_QUESTION_LENGTH } from "@/lib/config";
import { isRateLimited } from "@/lib/rate-limit";
import { routeQuestion } from "@/lib/route-question";

export async function POST(request: Request) {
  // Vercel sets x-real-ip itself, so visitors can't spoof it.
  const ip = request.headers.get("x-real-ip") ?? "local";
  if (isRateLimited(ip)) {
    return Response.json({ error: "rate-limited" }, { status: 429 });
  }

  const body: unknown = await request.json().catch(() => null);
  const raw = body && typeof body === "object" && "question" in body ? body.question : null;
  const question = typeof raw === "string" ? raw.trim() : "";
  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return Response.json({ error: "invalid-question" }, { status: 400 });
  }

  return Response.json(await routeQuestion(question));
}

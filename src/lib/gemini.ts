export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function generateIssueDraft(input: {
  owner: string;
  name: string;
  why: string;
  urgency: number;
  critical: boolean;
}): Promise<{ title: string; body: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY missing");
  }

  const prompt = [
    "Write one GitHub issue for maintainers.",
    "Return JSON only with keys title and body.",
    "Title <= 72 chars. Body: short markdown with problem and next step.",
    "No secrets. No commands that mutate git.",
    `Repo: ${input.owner}/${input.name}`,
    `Why: ${input.why}`,
    `Urgency: ${input.urgency}`,
    `Critical: ${input.critical}`,
  ].join("\n");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(`Gemini failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ??
    "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Gemini returned no JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]) as { title?: string; body?: string };
  const title = (parsed.title ?? "").trim().slice(0, 72);
  const body = (parsed.body ?? "").trim();
  if (!title || !body) {
    throw new Error("Gemini draft incomplete");
  }
  return { title, body };
}

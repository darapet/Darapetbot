export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const endpoint = import.meta.env.VITE_DARAPET_AI_ENDPOINT?.trim();

/**
 * Calls DARAPET AI's secure server endpoint.
 * Provider keys must remain on the server and must never be shipped in this app.
 */
export async function requestAssistantReply(
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<string | null> {
  if (!endpoint) return null;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    signal,
    body: JSON.stringify({ messages })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(detail || `AI service returned HTTP ${response.status}`);
  }

  const data: unknown = await response.json();
  if (
    typeof data === "object" &&
    data !== null &&
    "reply" in data &&
    typeof (data as { reply?: unknown }).reply === "string"
  ) {
    return (data as { reply: string }).reply.trim();
  }

  throw new Error("AI service response must contain a text 'reply' field.");
}

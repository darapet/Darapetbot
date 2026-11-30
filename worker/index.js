const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_MESSAGES = 12;
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOTAL_CHARS = 12000;

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...(origin ? { "access-control-allow-origin": origin, "vary": "Origin" } : {})
    }
  });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "https://darapet.github.io,http://localhost:5173")
    .split(",").map(value => value.trim()).filter(Boolean);
  return allowed.includes(origin) ? origin : "";
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    const requestOrigin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      if (!origin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "POST, GET, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (requestOrigin && !origin) return json({ error: "Origin not allowed." }, 403);

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "darapet-ai-brain" }, 200, origin);
    }

    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return json({ error: "Not found." }, 404, origin);
    }

    if (!env.AI) return json({ error: "AI service is not configured yet." }, 503, origin);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return json({ error: "Send a non-empty messages array." }, 400, origin);
    }

    const incoming = body.messages.slice(-MAX_MESSAGES);
    let totalChars = 0;
    const messages = [];

    for (const item of incoming) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
        return json({ error: "Each message must have a user or assistant role and text content." }, 400, origin);
      }
      const content = item.content.trim();
      if (!content || content.length > MAX_MESSAGE_CHARS) {
        return json({ error: "Each message must contain between 1 and 4000 characters." }, 400, origin);
      }
      totalChars += content.length;
      messages.push({ role: item.role, content });
    }

    if (totalChars > MAX_TOTAL_CHARS) {
      return json({ error: "Conversation is too long. Please start a new chat." }, 413, origin);
    }
    if (messages[messages.length - 1].role !== "user") {
      return json({ error: "The latest message must be from the user." }, 400, origin);
    }

    const systemMessage = {
      role: "system",
      content: "You are Darapet, a helpful, clear and respectful personal AI assistant. Answer accurately, explain things in simple language when useful, and be honest when you are uncertain. Do not claim to have performed actions on the user's device unless a connected, approved tool confirms it. Keep replies focused and useful."
    };

    try {
      const result = await env.AI.run(env.MODEL || DEFAULT_MODEL, {
        messages: [systemMessage, ...messages],
        max_tokens: 900
      });

      const reply =
        result?.choices?.[0]?.message?.content ??
        result?.response ??
        result?.output_text;

      if (typeof reply !== "string" || !reply.trim()) {
        return json({ error: "The AI model returned an empty response. Please try again." }, 502, origin);
      }

      return json({ reply: reply.trim() }, 200, origin);
    } catch {
      return json({ error: "The AI service is temporarily unavailable. Please try again shortly." }, 502, origin);
    }
  }
};

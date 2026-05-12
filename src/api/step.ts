import Anthropic from "@anthropic-ai/sdk";
import { STEPS, SYSTEM_PROMPT } from "../steps";

export interface StepEnv {
  ANTHROPIC_API_KEY?: string;
  CF_AIG_TOKEN?: string;
  CF_ACCOUNT_ID?: string;
  CF_AI_GATEWAY?: string;
}

export async function handleStep(request: Request, env: StepEnv): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  let body: { stepKey?: string };
  try {
    body = (await request.json()) as { stepKey?: string };
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const stepKey = body.stepKey;
  if (!stepKey || !(stepKey in STEPS)) {
    return jsonError(400, `Unknown stepKey: ${stepKey}`);
  }

  const missing = [
    !env.ANTHROPIC_API_KEY && "ANTHROPIC_API_KEY",
    !env.CF_AIG_TOKEN && "CF_AIG_TOKEN",
    !env.CF_ACCOUNT_ID && "CF_ACCOUNT_ID",
    !env.CF_AI_GATEWAY && "CF_AI_GATEWAY",
  ].filter(Boolean);
  if (missing.length > 0) {
    return jsonError(503, `Missing config: ${missing.join(", ")}`);
  }

  const client = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
    baseURL: `https://gateway.ai.cloudflare.com/v1/${env.CF_ACCOUNT_ID}/${env.CF_AI_GATEWAY}/anthropic`,
    defaultHeaders: {
      "cf-aig-authorization": `Bearer ${env.CF_AIG_TOKEN}`,
    },
  });

  const step = STEPS[stepKey];

  const stream = client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: [
      { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: step.prompt }],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        controller.enqueue(encoder.encode(`\n\n[error: ${message}]`));
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function jsonError(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

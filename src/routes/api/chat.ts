import { createFileRoute } from "@tanstack/react-router";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { z } from "zod";

const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(8000),
      }),
    )
    .min(1)
    .max(40),
  systemPrompt: z.string().trim().max(4000).optional(),
});

function formatGatewayError(err: unknown): { status: number; message: string } {
  if (err instanceof PaymentRequiredError) {
    return {
      status: 402,
      message: "AI credits are exhausted. Please top up credits to continue chatting.",
    };
  }
  if (err instanceof RateLimitError) {
    return {
      status: 429,
      message: "Too many messages right now. Please wait a moment and try again.",
    };
  }
  if (err instanceof GatewayError) {
    return {
      status: err.httpStatus && err.httpStatus >= 400 ? err.httpStatus : 502,
      message: "The AI service couldn't complete this reply. Please try again.",
    };
  }
  return { status: 500, message: "Something went wrong generating a response." };
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let parsedBody: z.infer<typeof ChatRequestSchema>;
        try {
          const json: unknown = await request.json();
          const result = ChatRequestSchema.safeParse(json);
          if (!result.success) {
            return Response.json(
              { error: "Please enter a valid message." },
              { status: 400 },
            );
          }
          parsedBody = result.data;
        } catch {
          return Response.json({ error: "Invalid request body." }, { status: 400 });
        }

        const instructions =
          parsedBody.systemPrompt && parsedBody.systemPrompt.length > 0
            ? parsedBody.systemPrompt
            : "You are a helpful, friendly AI assistant.";

        try {
          const stream = await streamResponse(
            {
              model: "openai/gpt-6-astra",
              instructions,
              input: parsedBody.messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
            },
            { signal: request.signal },
          );

          const encoder = new TextEncoder();
          const body = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const event of stream) {
                  if (
                    event.type === "response.output_text.delta" &&
                    typeof event.delta === "string" &&
                    event.delta.length > 0
                  ) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ delta: event.delta })}\n\n`),
                    );
                  }
                }
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              } catch (err) {
                if (!request.signal.aborted) {
                  const { message } = formatGatewayError(err);
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`),
                  );
                }
              } finally {
                controller.close();
              }
            },
          });

          return new Response(body, {
            status: 200,
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
            },
          });
        } catch (err) {
          const { status, message } = formatGatewayError(err);
          return Response.json({ error: message }, { status });
        }
      },
    },
  },
});
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatWidget } from "@/components/ChatWidget";
import { DEFAULT_WIDGET_CONFIG } from "@/lib/widget-config";

const config = { ...DEFAULT_WIDGET_CONFIG, showPoweredBy: false };

function mockChatResponse(markdown: string) {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ delta: markdown })}\n\ndata: [DONE]\n\n`),
      );
      controller.close();
    },
  });

  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      }),
    ),
  );
}

async function sendMessage() {
  fireEvent.change(screen.getByLabelText("Chat message"), {
    target: { value: "Hello" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  await screen.findByText("Bold reply");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ChatWidget", () => {
  it("renders streamed AI responses as Markdown", async () => {
    mockChatResponse("**Bold reply**\n\n- First item\n\n`inline code`");
    render(<ChatWidget config={config} />);

    await sendMessage();

    expect(screen.getByText("Bold reply").tagName).toBe("STRONG");
    expect(screen.getByText("First item").tagName).toBe("LI");
    expect(screen.getByText("inline code").tagName).toBe("CODE");
  });

  it("resets the conversation to the welcome screen", async () => {
    mockChatResponse("**Bold reply**");
    render(<ChatWidget config={config} />);

    expect(screen.queryByRole("button", { name: "Reset chat" })).not.toBeInTheDocument();
    await sendMessage();
    fireEvent.change(screen.getByLabelText("Chat message"), {
      target: { value: "Unsent draft" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Reset chat" }));

    expect(
      screen.getByRole("heading", { name: `Welcome to ${config.name}` }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Bold reply")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset chat" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Chat message")).toHaveValue("");
  });
});

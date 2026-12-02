import { createFileRoute } from "@tanstack/react-router";
import { ChatWidget } from "@/components/ChatWidget";
import { parseWidgetConfigFromSearch, type WidgetConfig } from "@/lib/widget-config";

export const Route = createFileRoute("/Chat")({
  validateSearch: (search: Record<string, unknown>): WidgetConfig =>
    parseWidgetConfigFromSearch(search),
  head: () => ({
    meta: [
      { title: "RaspiAI Chat Widget" },
      {
        name: "description",
        content: "Embeddable AI chat widget powered by RaspiAI.",
      },
      { property: "og:title", content: "RaspiAI Chat Widget" },
      {
        property: "og:description",
        content: "Embeddable AI chat widget powered by RaspiAI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const config = Route.useSearch();
  return <ChatWidget config={config} fullHeight />;
}
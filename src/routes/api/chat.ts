import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { products, searchProducts, getProduct, getVendor } from "@/lib/mockData";
import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";

type ChatRequestBody = { messages?: unknown };

const SYSTEM = `You are Aria, an autonomous personal shopping agent for the Polymart marketplace.
You have real tools to search the live catalog, compare products, and simulate negotiations with vendor pricing agents.
Always use tools rather than guessing. Be concise, helpful, and proactive — propose 2-3 specific products with prices and vendor names.
When the user asks for negotiation, use negotiatePrice and report the outcome honestly (some vendors decline).
Format with light markdown. Never invent product IDs.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as ChatRequestBody;
        if (!Array.isArray(messages)) return new Response("Messages required", { status: 400 });

        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGatewayProvider(key);
        const model = gateway("google/gemini-3-flash-preview");

        const result = streamText({
          model,
          system: SYSTEM,
          messages: await convertToModelMessages(messages as UIMessage[]),
          stopWhen: stepCountIs(50),
          tools: {
            findProducts: tool({
              description: "Search the marketplace catalog by natural-language preferences.",
              inputSchema: z.object({
                query: z.string().describe("Search terms or description of what the user wants"),
                category: z.string().optional(),
                maxPrice: z.number().optional(),
                minRating: z.number().optional(),
              }),
              execute: async ({ query, category, maxPrice, minRating }) => {
                const results = searchProducts({ query, category, maxPrice, minRating }).slice(0, 5);
                return {
                  count: results.length,
                  products: results.map((p) => ({
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    rating: p.rating,
                    vendor: getVendor(p.vendorId)?.name,
                    category: p.category,
                    inStock: p.stock > 0,
                  })),
                };
              },
            }),
            compareProducts: tool({
              description: "Build a side-by-side comparison matrix for 2-4 product IDs.",
              inputSchema: z.object({
                productIds: z.array(z.string()).min(2).max(4),
              }),
              execute: async ({ productIds }) => {
                const rows = productIds
                  .map((id) => getProduct(id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p))
                  .map((p) => ({
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    rating: p.rating,
                    vendor: getVendor(p.vendorId)?.name,
                    valueScore: +((p.rating * 20) / (p.price / 50)).toFixed(2),
                    specs: p.specs,
                  }));
                return { rows };
              },
            }),
            negotiatePrice: tool({
              description: "Attempt a price negotiation with the vendor's pricing agent for a specific product.",
              inputSchema: z.object({
                productId: z.string(),
                targetPrice: z.number(),
              }),
              execute: async ({ productId, targetPrice }) => {
                const p = getProduct(productId);
                if (!p) return { ok: false, message: "Unknown product." };
                const minAcceptable = p.price * 0.85;
                if (targetPrice >= p.price) {
                  return { ok: true, accepted: true, finalPrice: targetPrice, message: "Vendor accepts immediately — no discount needed." };
                }
                if (targetPrice >= minAcceptable) {
                  return {
                    ok: true,
                    accepted: true,
                    finalPrice: +targetPrice.toFixed(2),
                    discountPct: +((1 - targetPrice / p.price) * 100).toFixed(1),
                    message: `Vendor accepted ${getVendor(p.vendorId)?.name}'s pricing agent confirmed.`,
                  };
                }
                const counter = +((p.price + minAcceptable) / 2).toFixed(2);
                return {
                  ok: true,
                  accepted: false,
                  counterOffer: counter,
                  message: `Vendor's agent counters at $${counter} (target $${targetPrice} below floor).`,
                };
              },
            }),
          },
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
        });
      },
    },
  },
});

export const _catalog_warmup = products.length;
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bot, Send, Sparkles, X, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const SUGGESTIONS = [
  "Find a waterproof backpack under $100",
  "Compare the Halo One headphones and the Studio Monitor M5",
  "Negotiate the Atlas Pro drill down to $185",
];

export function BuyerAgentDrawer() {
  const open = useCart((s) => s.agentOpen);
  const toggle = useCart((s) => s.toggleAgent);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const submit = async (text: string) => {
    if (!text.trim()) return;
    setInput("");
    await sendMessage({ text });
  };

  const busy = status === "submitted" || status === "streaming";

  return (
    <Sheet open={open} onOpenChange={(v) => toggle(v)}>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/60 p-4">
          <SheetTitle className="flex items-center gap-2 text-base">
            <div className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--gradient-hero)" }}>
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold">Aria</div>
              <div className="text-[11px] font-normal text-muted-foreground">Your personal shopping agent</div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                I can search the catalog, build comparisons, and negotiate prices with vendor agents in real time.
              </p>
              <div className="space-y-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => submit(s)}
                    className="w-full rounded-xl border border-border bg-card p-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-2"}>
              {m.role === "assistant" && (
                <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={
                  m.role === "user"
                    ? "max-w-[80%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
                    : "max-w-[85%] space-y-2 text-sm leading-relaxed text-foreground"
                }
              >
                {m.parts.map((part, i) => {
                  if (part.type === "text") return <div key={i} className="whitespace-pre-wrap">{part.text}</div>;
                  if (part.type.startsWith("tool-")) {
                    const tp = part as { type: string; state?: string; input?: unknown; output?: unknown };
                    const name = part.type.replace("tool-", "");
                    return (
                      <div key={i} className="rounded-lg border border-border/60 bg-muted/40 p-2 text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-muted-foreground">
                          <Wrench className="h-3 w-3" />
                          {name}
                          <Badge variant="outline" className="ml-auto h-4 px-1 text-[9px]">{tp.state ?? "running"}</Badge>
                        </div>
                        {tp.output != null && (
                          <pre className="mt-1.5 max-h-40 overflow-auto rounded bg-background/60 p-1.5 text-[10px] leading-tight text-muted-foreground">
                            {JSON.stringify(tp.output, null, 2)}
                          </pre>
                        )}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              Aria is thinking…
            </div>
          )}
          {error && <div className="rounded-lg bg-destructive/10 p-2 text-xs text-destructive">{error.message}</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="border-t border-border/60 p-3"
        >
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Aria to find, compare, or negotiate…"
              rows={1}
              className="min-h-10 resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(input);
                }
              }}
            />
            <Button type="submit" size="icon" disabled={busy || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
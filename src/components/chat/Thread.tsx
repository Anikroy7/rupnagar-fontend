import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, RotateCw, Send } from "lucide-react";
import { Avatar, btn, btnAlt } from "@/components/client/ui";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useMarkRead, useOutbox, useThread, type OutboxMessage } from "@/hooks/useChat";
import { apiErrorMessage, cn, formatChatDay, formatClock } from "@/lib/utils";
import { MAX_MESSAGE_LENGTH, type ChatMessage } from "@/services/chatService";

interface Row { key: string; text: string; mine: boolean; createdAt: string; status?: string; failed?: OutboxMessage }

/** Confirmed messages, with failed ones at the place they were written and unconfirmed ones at the end. */
const buildRows = (messages: ChatMessage[], outbox: OutboxMessage[]): Row[] => {
  const confirmed = new Set(messages.map((m) => m.clientKey).filter(Boolean));
  const waiting = outbox.filter((m) => !confirmed.has(m.key));
  const lastMine = [...messages].reverse().find((m) => m.mine);
  const toRow = (m: OutboxMessage): Row => ({
    key: m.key, text: m.text, mine: true, createdAt: m.createdAt,
    ...(m.status === "failed" ? { status: "Failed", failed: m } : { status: "Sent" }),
  });

  const failed = waiting.filter((m) => m.status === "failed");
  const rows: Row[] = [];
  for (const m of messages) {
    while (failed.length && (failed[0].afterId ?? "") < m._id) rows.push(toRow(failed.shift()!));
    rows.push({
      key: m.clientKey ?? m._id, text: m.text, mine: m.mine, createdAt: m.createdAt,
      status: m === lastMine ? (m.readAt ? "Seen" : "Delivered") : undefined,
    });
  }
  return [...rows, ...failed.map(toRow), ...waiting.filter((m) => m.status === "sent").map(toRow)];
};

/** One open chat. Mount it with key={peerId} so each chat keeps its own draft and scroll position. */
const Thread = ({ peerId }: { peerId: string }) => {
  const { user } = useAuth();
  const isClient = user?.role === "client";
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useThread(peerId);
  const { outbox, send, retry } = useOutbox(peerId);
  const { mutate: markRead } = useMarkRead(peerId);
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const scrollTop = useRef(0);
  const shown = useRef({ firstId: "", height: 0 });

  const messages = useMemo(() => [...(data?.pages ?? [])].reverse().flatMap((p) => p.messages), [data]);
  const rows = useMemo(() => buildRows(messages, outbox), [messages, outbox]);
  const firstId = messages[0]?._id;
  const lastKey = rows[rows.length - 1]?.key;
  const unreadUpTo = [...messages].reverse().find((m) => !m.mine && !m.readAt)?._id;

  // Opening a chat reads all of it, including unread messages older than the loaded page.
  const newestId = messages[messages.length - 1]?._id;
  const opened = useRef(false);
  useEffect(() => {
    const upTo = opened.current ? unreadUpTo : newestId;
    if (!upTo) return;
    opened.current = true;
    markRead(upTo);
  }, [unreadUpTo, newestId, markRead]);

  // Follow new messages unless the reader scrolled up; keep their place when older ones are added on top.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // ids grow over time, so a smaller first id means older messages were added
    if (firstId && firstId < shown.current.firstId) {
      el.scrollTop = scrollTop.current + el.scrollHeight - shown.current.height;
    } else if (atBottom.current) {
      el.scrollTop = el.scrollHeight;
    }
    shown.current = { firstId: firstId ?? "", height: el.scrollHeight };
  }, [firstId, lastKey, rows.length]);

  const loadOlder = async () => {
    const result = await fetchNextPage({ cancelRefetch: true });
    if (result.isError) toast.error("Could not load earlier messages");
  };

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    atBottom.current = true;
    send(value);
    setText("");
  };

  const page = data?.pages[0];
  if (!page) {
    return (
      <div className="p-4">
        <p className="text-muted-foreground">{error ? apiErrorMessage(error, "Could not open this chat.") : "Loading chat..."}</p>
        {error && <Link to="/messages" className={`${btnAlt} mt-2.5`}>Back to messages</Link>}
      </div>
    );
  }
  const { peer, canSend } = page;

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border p-3">
        <Link to="/messages" aria-label="Back to messages" className="rounded-full p-1.5 hover:bg-accent md:hidden"><ChevronLeft className="h-5 w-5" /></Link>
        <Avatar name={peer.name} image={peer.profileImage} className="h-10 w-10 rounded-full" />
        <h2 className="min-w-0 flex-1 truncate font-bold">
          {isClient ? <Link to={`/artist/${peer._id}`} className="hover:underline">{peer.name}</Link> : peer.name}
        </h2>
      </div>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          scrollTop.current = el.scrollTop;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-background/60 p-3"
      >
        {hasNextPage && (
          <div className="text-center">
            <button type="button" onClick={loadOlder} disabled={isFetchingNextPage} className={`${btnAlt} !py-1.5 text-sm`}>
              {isFetchingNextPage ? "Loading..." : "Earlier messages"}
            </button>
          </div>
        )}
        {!rows.length && <p className="py-8 text-center text-muted-foreground">Say hello to {peer.name}.</p>}
        {rows.map((m, i) => {
          const day = formatChatDay(m.createdAt);
          const newDay = i === 0 || day !== formatChatDay(rows[i - 1].createdAt);
          return (
            <Fragment key={m.key}>
              {newDay && <p className="py-1 text-center text-xs text-muted-foreground">{day}</p>}
              <div className={cn("flex flex-col", m.mine ? "items-end" : "items-start")}>
                <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2", m.mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-accent", m.failed && "opacity-60")}>
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
                  <p className={cn("mt-0.5 text-right text-[11px]", m.mine ? "text-primary-foreground/70" : "text-muted-foreground")}>{formatClock(m.createdAt)}</p>
                </div>
                {m.failed ? (
                  <button type="button" onClick={() => retry(m.failed!)} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline">
                    Failed. Tap to retry <RotateCw className="h-3 w-3" />
                  </button>
                ) : m.status && <p className="mt-0.5 text-xs text-muted-foreground">{m.status}</p>}
              </div>
            </Fragment>
          );
        })}
      </div>

      {canSend ? (
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-end gap-2 border-t border-border p-3">
          <textarea
            value={text} rows={1} maxLength={MAX_MESSAGE_LENGTH} aria-label="Message" placeholder="Type a message..."
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // isComposing: Enter confirms a word in Bangla and other input methods
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            className="max-h-32 min-w-0 flex-1 resize-none rounded-[10px] border border-border bg-card px-3 py-2.5 [field-sizing:content] focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button type="submit" disabled={!text.trim()} aria-label="Send" className={`${btn} h-11 w-11 shrink-0 !p-0`}><Send className="h-5 w-5" /></button>
        </form>
      ) : (
        <p className="border-t border-border p-3 text-center text-sm text-muted-foreground">This account is no longer active, so you can’t send messages.</p>
      )}
    </>
  );
};

export default Thread;

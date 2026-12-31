import { useCallback } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { chatService, type MessagePage } from "@/services/chatService";

// The API runs on serverless functions, which cannot hold a socket open, so chat polls.
// React Query pauses both intervals while the browser tab is hidden.
const THREAD_POLL_MS = 3_000;
const LIST_POLL_MS = 15_000;

const listKey = ["chats", "list"];
const threadKey = (peerId?: string) => ["chats", "thread", peerId];
const outboxKey = (peerId: string) => ["chat-outbox", peerId];

/** A message the server has not confirmed. Kept in memory only, so a reload drops the failed ones. */
export interface OutboxMessage {
  key: string; text: string; createdAt: string;
  status: "sent" | "failed";
  /** Failed messages keep their place: right after this message id. */
  afterId?: string;
}

export const useConversations = (enabled = true) =>
  useQuery({ queryKey: listKey, queryFn: chatService.conversations, enabled, refetchInterval: LIST_POLL_MS });

export const useUnreadCount = (enabled = true) =>
  (useConversations(enabled).data ?? []).reduce((sum, c) => sum + c.unread, 0);

/** The first page is the newest; fetchNextPage loads older messages. */
export const useThread = (peerId?: string) =>
  useInfiniteQuery({
    queryKey: threadKey(peerId),
    queryFn: ({ pageParam }) => chatService.messages(peerId!, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.hasMore ? last.messages[0]?._id : undefined),
    enabled: !!peerId,
    // stop polling a thread that failed to open
    refetchInterval: (q) => (q.state.status === "error" && !q.state.data ? false : THREAD_POLL_MS),
  });

const getThread = (qc: QueryClient, peerId: string) => qc.getQueryData<InfiniteData<MessagePage>>(threadKey(peerId));

/** One send at a time per chat, so messages typed quickly arrive in the order they were written. */
const queues = new Map<string, Promise<void>>();

const deliver = async (qc: QueryClient, peerId: string, { key, text }: OutboxMessage) => {
  const setOutbox = (update: (list: OutboxMessage[]) => OutboxMessage[]) =>
    qc.setQueryData<OutboxMessage[]>(outboxKey(peerId), (list) => list && update(list));
  // signed out or switched account while this was waiting: do not send it as someone else
  if (!qc.getQueryData<OutboxMessage[]>(outboxKey(peerId))?.some((m) => m.key === key)) return;
  try {
    const message = await chatService.send(peerId, text, key);
    // a poll that started before the send would put back a list without this message
    await qc.cancelQueries({ queryKey: threadKey(peerId) });
    qc.setQueryData<InfiniteData<MessagePage>>(threadKey(peerId), (data) => {
      if (!data || data.pages.some((p) => p.messages.some((m) => m._id === message._id))) return data;
      const [newest, ...older] = data.pages;
      return { ...data, pages: [{ ...newest, messages: [...newest.messages, message] }, ...older] };
    });
    setOutbox((list) => list.filter((m) => m.key !== key));
  } catch {
    const afterId = getThread(qc, peerId)?.pages[0].messages.at(-1)?._id;
    setOutbox((list) => list.map((m) => (m.key === key ? { ...m, status: "failed", afterId } : m)));
  }
  qc.invalidateQueries({ queryKey: threadKey(peerId) });
  qc.invalidateQueries({ queryKey: listKey });
};

/** Messages on their way out. They show at once; the server copy replaces them when it confirms. */
export const useOutbox = (peerId: string) => {
  const qc = useQueryClient();
  const { data: outbox } = useQuery<OutboxMessage[]>({
    queryKey: outboxKey(peerId), queryFn: () => [], initialData: [], staleTime: Infinity, gcTime: Infinity, enabled: false,
  });

  const push = useCallback((message: OutboxMessage) => {
    // a retry moves to the end and keeps its key, so the server can tell it already has it
    qc.setQueryData<OutboxMessage[]>(outboxKey(peerId), (list = []) => [...list.filter((m) => m.key !== message.key), message]);
    const next = (queues.get(peerId) ?? Promise.resolve()).then(() => deliver(qc, peerId, message));
    queues.set(peerId, next);
  }, [qc, peerId]);

  const send = useCallback((text: string) => push({
    key: Date.now().toString(36) + Math.random().toString(36).slice(2),
    text, createdAt: new Date().toISOString(), status: "sent",
  }), [push]);
  const retry = useCallback((m: OutboxMessage) => push({
    key: m.key, text: m.text, createdAt: new Date().toISOString(), status: "sent",
  }), [push]);

  return { outbox, send, retry };
};

export const useMarkRead = (peerId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (upTo: string) => chatService.markRead(peerId, upTo),
    onSuccess: () => qc.invalidateQueries({ queryKey: listKey }),
  });
};

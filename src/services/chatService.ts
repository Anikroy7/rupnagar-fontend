import { apiGet, apiPatch, apiPost } from "@/config/api";
import type { ApiResponse } from "./types";

export const MAX_MESSAGE_LENGTH = 2000;
/** After this long without an answer a message counts as failed. */
const SEND_TIMEOUT_MS = 20_000;

export interface ChatPeer { _id: string; name: string; profileImage?: string }
export interface ConversationItem {
  _id: string; peer: ChatPeer; lastMessage: string; lastMessageMine: boolean; lastMessageAt: string; unread: number;
}
export interface ChatMessage { _id: string; text: string; mine: boolean; createdAt: string; readAt: string | null; clientKey?: string }
/** Messages run oldest to newest. */
export interface MessagePage { peer: ChatPeer; canSend: boolean; hasMore: boolean; messages: ChatMessage[] }

/** Threads are addressed by the other person's user id. */
export const chatService = {
  conversations: async () => (await apiGet<ApiResponse<ConversationItem[]>>("/chats")).data.data,
  messages: async (peerId: string, before?: string) =>
    (await apiGet<ApiResponse<MessagePage>>(`/chats/${peerId}/messages`, { params: { before } })).data.data,
  /** Sending the same clientKey again returns the stored message instead of adding a second one. */
  send: async (peerId: string, text: string, clientKey: string) =>
    (await apiPost<{ text: string; clientKey: string }, ApiResponse<ChatMessage>>(
      `/chats/${peerId}/messages`, { text, clientKey }, { timeout: SEND_TIMEOUT_MS },
    )).data.data,
  markRead: async (peerId: string, upTo: string) => {
    await apiPatch(`/chats/${peerId}/read`, { upTo });
  },
};

import { msg } from "@/i18n/msg";
import type {
  BlockResult,
  CardActionInput,
  CardActionResult,
  ConfirmAdultInput,
  ConfirmAdultResult,
  SendMessageInput,
  SendMessageResult,
  StartConversationInput,
  StartConversationResult,
} from "./types";

/**
 * What a chat can do on the server (1号's Server Actions: components/messages/
 * actions.ts and components/blocks/actions.ts). The pages hand them to the
 * chat components, so the components work the same against the sample
 * chat's stand-ins (PREVIEW_ACTIONS), which send nothing.
 */
export interface ChatActions {
  sendMessage(input: SendMessageInput, locale: string): Promise<SendMessageResult>;
  startConversation(input: StartConversationInput, locale: string): Promise<StartConversationResult>;
  cardAction(input: CardActionInput, locale: string): Promise<CardActionResult>;
  confirmAdult(input: ConfirmAdultInput, locale: string): Promise<ConfirmAdultResult>;
  blockMember(userId: string, locale: string): Promise<BlockResult>;
  unblockMember(userId: string, locale: string): Promise<BlockResult>;
}

export const PREVIEW_ONLY = msg("Preview only: nothing was sent or saved yet.");

/**
 * The sample chat (/messages/preview): nothing reaches the server. Your text
 * shows as sent, on this page only (the page says nothing is saved); every
 * other action answers with the preview line, in its dialog.
 */
export const PREVIEW_ACTIONS: ChatActions = {
  sendMessage: async (input) => ({
    ok: true,
    message: {
      id: `preview:${input.clientId}`,
      conversation_id: input.conversationId,
      seq: 0,
      sender_id: null,
      body: input.body,
      loan_id: null,
      client_id: input.clientId,
      created_at: new Date().toISOString(),
      removed: false,
    },
  }),
  startConversation: async () => ({ ok: false, error: PREVIEW_ONLY }),
  cardAction: async () => ({ ok: false, error: PREVIEW_ONLY, delta: null }),
  confirmAdult: async () => ({ ok: false, error: PREVIEW_ONLY }),
  blockMember: async () => ({ ok: false, error: PREVIEW_ONLY }),
  unblockMember: async () => ({ ok: false, error: PREVIEW_ONLY }),
};

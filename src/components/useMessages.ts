import { createContext, use } from "react";

import { MESSAGES, type Messages } from "@/domain/i18n";

/** 画面の文言。`<MessagesContext value={…}>` で言語を渡す。 */
export const MessagesContext = createContext<Messages>(MESSAGES.ja);

export const useMessages = (): Messages => use(MessagesContext);

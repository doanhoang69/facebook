import type { IFriend } from "./user";

export type IConversation = {
  convId: string;
  lastMessage: {
    content: string;
    senderId: string;
    isRead: boolean;
    createdAt: Date;
  };
  partner: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
};

export type IMessage = {
  id: string;
  content: string;
  sender: IFriend;
  createdAt: string;
};

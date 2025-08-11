import { createContext, useContext, useState } from "react";
import type { IFriend } from "../types/user";

type ViewMode = "window" | "bubble";

interface ChatWindow {
  friend: IFriend;
  state: ViewMode;
}

interface ChatWindowContextType {
  chatWindows: ChatWindow[];
  openChat: (friend: IFriend) => void;
  closeChat: (friendId: string) => void;
  toggleState: (friendId: string) => void;
}

const ChatWindowContext = createContext<ChatWindowContextType | null>(null);

export const ChatWindowProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [chatWindows, setChatWindows] = useState<ChatWindow[]>([]);

  const openChat = (friend: IFriend) => {
    setChatWindows((prev) => {
      const exists = prev.find((w) => w.friend.id === friend.id);
      if (exists) {
        return prev.map((w) =>
          w.friend.id === friend.id && w.state === "bubble"
            ? { ...w, state: "window" }
            : w
        );
      }

      const newWindows = [...prev, { friend, state: "window" as ViewMode }];
      return newWindows.length > 3 ? newWindows.slice(1) : newWindows;
    });
  };

  const closeChat = (friendId: string) => {
    setChatWindows((prev) => prev.filter((w) => w.friend.id !== friendId));
  };

  const toggleState = (friendId: string) => {
    setChatWindows((prev) =>
      prev.map((w) =>
        w.friend.id === friendId
          ? { ...w, state: w.state === "window" ? "bubble" : "window" }
          : w
      )
    );
  };

  return (
    <ChatWindowContext.Provider
      value={{ chatWindows, openChat, closeChat, toggleState }}
    >
      {children}
    </ChatWindowContext.Provider>
  );
};

export const useChatWindow = () => {
  const ctx = useContext(ChatWindowContext);
  if (!ctx)
    throw new Error("useChatWindow must be used inside ChatWindowProvider");
  return ctx;
};

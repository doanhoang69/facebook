import { createPortal } from "react-dom";
import { useChatWindow } from "../../contexts/ChatWindowContext";
import Avatar from "../atoms/Avatar";
import ChatBox from "../elements/ChatBox";

const ChatList = () => {
  const { chatWindows, toggleState, closeChat } = useChatWindow();

  const windowChats = chatWindows.filter((w) => w.state === "window");
  const bubbleChats = chatWindows.filter((w) => w.state === "bubble");

  return createPortal(
    <>
      {/* Chat Windows */}
      <div className="fixed bottom-0 right-20 z-50 flex gap-[10px]">
        {windowChats.map(({ friend }) => (
          <ChatBox
            key={friend.id}
            friendInfo={friend}
            onOpen={() => toggleState(friend.id)}
            onDelete={() => closeChat(friend.id)}
          />
        ))}
      </div>

      {/* Chat Bubbles */}
      <div className="fixed bottom-10 right-4 z-50 flex flex-col items-end gap-2">
        {bubbleChats.map(({ friend }) => (
          <div key={friend.id} className="group relative size-12">
            <Avatar
              userId={friend.id}
              url={friend.avatarUrl}
              onClick={() => toggleState(friend.id)}
              size={12}
            />
            <button
              onClick={() => closeChat(friend.id)}
              className="absolute -top-1 -right-1.5 size-5 bg-white hover:bg-gray-100 rounded-full p-1 shadow-md hidden group-hover:flex justify-center items-center group-hover:cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-sm text-gray-600"></i>
            </button>
          </div>
        ))}
      </div>
    </>,
    document.getElementById("chat-root")!
  );
};

export default ChatList;

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { IFriend } from "../../types/user";
import Avatar from "../atoms/Avatar";
import { socket } from "../../lib/socket";
import { useSendMessage } from "../../hooks/chat/useSendMessage";
import { useMessages } from "../../hooks/conversation/useMessages";
import Spinner from "../atoms/Spinner";
import { useNavigate } from "react-router-dom";

interface ChatBoxProps {
  friendInfo: IFriend | null;
  onOpen: () => void;
  onDelete?: () => void;
}

const ChatBox = ({ friendInfo, onOpen, onDelete }: ChatBoxProps) => {
  const navigate = useNavigate();
  const { data, isFetching } = useMessages(friendInfo?.id);

  const messagesListRef = useRef<HTMLDivElement | null>(null);
  const [inputValue, setInputValue] = useState<string>("");
  const [messages, setMessages] = useState(data || []);

  const isTyping = inputValue.trim() !== "";

  const { mutate: sendMessage } = useSendMessage();

  useEffect(() => {
    if (data) {
      setMessages(data);
      if (messagesListRef.current) {
        messagesListRef.current.scrollTop =
          messagesListRef.current.scrollHeight;
      }
    }
  }, [data]);

  useEffect(() => {
    socket.on("newMessage", (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      socket.off("connect");
      socket.off("newMessage");
    };
  }, [friendInfo?.id]);

  useEffect(() => {
    if (messagesListRef.current) {
      messagesListRef.current.scrollTop = messagesListRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !friendInfo) return;

    sendMessage(
      { friendId: friendInfo.id, content: inputValue.trim() },
      {
        onSuccess: (newMessage) => {
          setInputValue("");
          setMessages((prev) => [...prev, newMessage]);
        },
        onError: (err) => {
          console.error("Lỗi gửi tin nhắn:", err);
        },
      }
    );
  };

  return (
    <div className="bg-white w-[328px] h-[455px] rounded-lg flex flex-col shadow-[0_-4px_8px_rgba(0,0,0,0.05),-4px_0_8px_rgba(0,0,0,0.05),4px_0_8px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-2 p-2 border-b-2 border-gray-200">
        <Avatar
          userId={friendInfo?.id!}
          url={friendInfo?.avatarUrl!}
          size={8}
          onClick={() => navigate(`/profile?id=${friendInfo?.id}`)}
        />
        <div className="grow">
          <p className="font-medium text-dark text-normal line-height-fit">
            {friendInfo?.firstName} {friendInfo?.lastName}
          </p>
          <p className="text-gray-primary text-[13px] line-height-fit">
            Active
          </p>
        </div>
        <div className="text-[#cc66ff] *:cursor-pointer *:size-7 *:rounded-full *:hover:bg-gray-100 *:flex *:justify-center *:items-center flex items-center gap-1">
          <div>
            <i className="fa-solid fa-phone text-md"></i>
          </div>
          <div>
            <i className="fa-solid fa-video text-md"></i>
          </div>
          <div onClick={onOpen}>
            <i className="fa-solid fa-minus text-2xl"></i>
          </div>
          <div onClick={onDelete}>
            <i className="fa-solid fa-xmark text-2xl"></i>
          </div>
        </div>
      </div>

      {/* MESSAGES */}
      <div
        ref={messagesListRef}
        className="grow overflow-y-auto flex flex-col gap-2 p-2"
      >
        {isFetching ? (
          <div className="h-full w-full flex justify-center items-center">
            <Spinner />
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2 items-center ${
                message.sender.id === friendInfo?.id ? "" : "self-end"
              }`}
            >
              {message.sender.id === friendInfo?.id && (
                <Avatar
                  userId={friendInfo.id}
                  url={friendInfo?.avatarUrl}
                  size={7}
                />
              )}

              <p
                className={`text-normal p-2 w-fit max-w-[212px] rounded-xl break-words whitespace-pre-wrap ${
                  message.sender.id === friendInfo?.id
                    ? "bg-[#f0f0f0] text-dark"
                    : "text-white chat-gradient"
                }`}
              >
                {message.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="text-primary flex items-center px-1 py-[11px] gap-2 border-t border-gray-300"
      >
        {!isTyping && (
          <div className="text-lg flex -space-x-1 *:size-9 *:rounded-full *:cursor-pointer *:flex *:justify-center *:items-center *:hover:bg-gray-100">
            <div>
              <i className="fa-solid fa-microphone"></i>
            </div>
            <div>
              <i className="fa-regular fa-image"></i>
            </div>
            <div>
              <i className="fa-solid fa-message-smile"></i>
            </div>
            <div>
              <i className="fa-solid fa-gif"></i>
            </div>
          </div>
        )}

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className={`bg-[#f0f2f5] rounded-2xl p-2 text-normal text-dark focus:outline-none transition-all duration-500 ${
            isTyping ? "w-full h-auto" : "max-w-34"
          }`}
          placeholder="Aa"
        />

        <div className="size-9 flex items-center justify-center rounded-full cursor-pointer text-xl hover:bg-gray-100">
          {!isTyping ? (
            <i className="fa-solid fa-thumbs-up"></i>
          ) : (
            <button type="submit" className="cursor-pointer">
              <i className="fa-solid fa-paper-plane-top"></i>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ChatBox;

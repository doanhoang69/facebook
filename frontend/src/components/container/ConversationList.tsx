import { useAuthContext } from "../../contexts/AuthContext";
import { useChatWindow } from "../../contexts/ChatWindowContext";
import type { IConversation } from "../../types/conversation";
import moment from "../../utils/moment-config";
import Avatar from "../atoms/Avatar";

interface ConversationListProps {
  conversations: IConversation[];
  onCloseTab: () => void;
}

const ConversationList = ({
  conversations,
  onCloseTab,
}: ConversationListProps) => {
  const { user } = useAuthContext();
  const { openChat } = useChatWindow();

  return (
    <div className="w-[360px] fixed top-14 right-5 bg-white shadow-[0_-4px_8px_rgba(0,0,0,0.05),-4px_0_8px_rgba(0,0,0,0.05),4px_0_8px_rgba(0,0,0,0.05)] p-2 z-50 rounded-[10px]">
      <div className="flex justify-between items-center mb-4">
        <p className="font-bold text-xl">Conversations</p>
        <button className="size-8 cursor-pointer rounded-full text-gray-400 hover:bg-gray-100 focus:outline-none dark:text-gray-primary dark:hover:bg-neutral-700">
          <i className="fas fa-ellipsis-h"></i>
        </button>
      </div>

      {conversations.map((conv) => (
        <div
          key={conv.convId}
          className="p-[6px] rounded-md flex gap-3 items-center cursor-pointer hover:bg-gray-100"
          onClick={() => {
            openChat(conv.partner);
            onCloseTab();
          }}
        >
          <div className="relative">
            <Avatar
              userId={conv.partner.id}
              url={conv.partner.avatarUrl}
              size={14}
            />
            <div className="absolute size-4 bottom-0 -right-0.5 bg-green-500 rounded-full border-2 border-white"></div>
          </div>

          <div>
            <p className="font-semibold text-dark text-normal">
              {conv.partner.firstName} {conv.partner.lastName}
            </p>
            <p
              className={`${
                !conv.lastMessage.isRead &&
                conv.lastMessage.senderId !== user?.id
                  ? "text-dark font-medium"
                  : "text-gray-primary"
              } text-[13px]`}
            >
              {conv.lastMessage.senderId === user?.id && "You:"}{" "}
              {conv.lastMessage.content} -{" "}
              <span className="text-gray-primary">
                {moment(conv.lastMessage.createdAt).fromNow()}
              </span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConversationList;

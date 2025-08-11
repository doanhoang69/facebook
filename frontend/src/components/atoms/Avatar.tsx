import useOnlineStatus from "../../hooks/useOnlineStatus";

interface AvatarProps {
  userId: string;
  url: string | undefined;
  size?: number;
  onClick?: () => void;
  ring?: boolean;
}

const Avatar = ({
  userId,
  url,
  size = 10,
  onClick,
  ring = false,
}: AvatarProps) => {
  const { onlineUsers } = useOnlineStatus();
  const isOnline = onlineUsers.includes(userId);

  return (
    <div className="relative">
      <img
        src={url || "/assets/avatar-default.svg"}
        alt="avatar"
        onClick={onClick}
        className={`size-${size} rounded-full object-cover cursor-pointer ${
          ring && "border-4 border-primary"
        }`}
      />
      {isOnline && (
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green border-2 border-white rounded-full"></span>
      )}
    </div>
  );
};

export default Avatar;

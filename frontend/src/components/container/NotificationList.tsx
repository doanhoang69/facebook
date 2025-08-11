import moment from "../../utils/moment-config";
import type { Notifications } from "../../types/notification";
import FriendRequestItem from "../elements/FriendRequestItem";

interface NotificationListProps {
  notifications: Notifications;
}

const NotificationList = ({ notifications }: NotificationListProps) => {
  return (
    <div className="w-[360px] fixed top-14 right-5 bg-white shadow-[0_-4px_8px_rgba(0,0,0,0.05),-4px_0_8px_rgba(0,0,0,0.05),4px_0_8px_rgba(0,0,0,0.05)] px-4 py-2 z-50 rounded-[10px]">
      <div className="flex justify-between items-center mb-4">
        <p className="font-bold text-xl">Notifications</p>
        <button className="size-8 cursor-pointer rounded-full text-gray-400 hover:bg-gray-100 focus:outline-none dark:text-gray-primary dark:hover:bg-neutral-700">
          <i className="fas fa-ellipsis-h"></i>
        </button>
      </div>
      {notifications.length > 0 ? (
        <>
          {notifications.map((noti) => (
            <div key={noti.id} className="mb-5">
              <div className="flex gap-2">
                <img
                  src={noti.sender.avatarUrl || "/assets/avatar-default.svg"}
                  alt="user_avatar"
                  className="w-14 rounded-full aspect-square self-start"
                />
                <div>
                  {noti.type === "friend_request_accepted" && (
                    <>
                      <p className="text-dark">
                        <span className="font-semibold">
                          {`${noti.sender.firstName} ${noti.sender.lastName}`}
                        </span>{" "}
                        accepted your friend request.
                      </p>
                      <p className="text-xs italic text-primary font-medium">
                        {moment(noti.createdAt).fromNow()}
                      </p>
                    </>
                  )}
                </div>
                <div>
                  {noti.type === "friend_request" && (
                    <FriendRequestItem
                      sender={noti.sender}
                      createdAt={noti.createdAt}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </>
      ) : (
        <h1 className="text-gray-primary">You have no notifications</h1>
      )}
    </div>
  );
};

export default NotificationList;

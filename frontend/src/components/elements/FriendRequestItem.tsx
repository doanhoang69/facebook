import { useState } from "react";
import {
  useAcceptRequest,
  useDeclineRequest,
} from "../../hooks/friend/useFriendRequest";
import type { IFriend } from "../../types/user";
import moment from "../../utils/moment-config";

interface FriendRequestItemProps {
  sender: IFriend;
  createdAt: Date;
}

const FriendRequestItem = ({ sender, createdAt }: FriendRequestItemProps) => {
  const [requestStatus, setRequestStatus] = useState<string | null>(null);

  const { mutate: accept, isPending: isAccepting } = useAcceptRequest();
  const { mutate: decline, isPending } = useDeclineRequest();

  return (
    <div className="flex flex-col gap-1">
      <p className="text-dark line-height-fit">
        <span className="font-semibold">
          {`${sender.firstName} ${sender.lastName}`}
        </span>{" "}
        sent you a friend request.
      </p>
      <div className="flex items-center justify-between gap-2">
        {requestStatus && (
          <p className="text-primary text-normal font-medium">
            {requestStatus}{" "}
            {requestStatus === "Accepted" && (
              <i className="fa-solid fa-user-check text-sm"></i>
            )}
          </p>
        )}

        <p className="text-xs italic text-primary font-medium">
          {moment(createdAt).fromNow()}
        </p>
      </div>

      {!requestStatus && (
        <div className="mt-4 flex gap-2 *:py-[7px] *:px-5 *:rounded-md *:text-normal *:font-medium *:cursor-pointer">
          <button
            className="bg-primary hover:bg-blue-600 text-white"
            onClick={() => {
              accept(sender.id);
              setRequestStatus("Accepted");
            }}
            disabled={isAccepting}
          >
            Accept
          </button>
          <button
            className="bg-gray-300 opacity-80 hover:opacity-100"
            onClick={() => {
              decline(sender.id);
              setRequestStatus("Declined");
            }}
            disabled={isPending}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default FriendRequestItem;

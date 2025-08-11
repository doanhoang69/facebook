import { Link, useNavigate } from "react-router-dom";
import type { IUserPreview } from "../../types/user";
import { getButtonText } from "../../utils/getButtonLabel";
import { useChatWindow } from "../../contexts/ChatWindowContext";
import { useUpdateRelationship } from "../../hooks/friend/useUpdateRelationship";

type Props = {
  user: IUserPreview;
};

export const UserCard = ({ user }: Props) => {
  const navigate = useNavigate();

  const { openChat } = useChatWindow();
  const { mutate: updateRelationship, isPending } = useUpdateRelationship();

  const handleClick = () => {
    if (user.relationship === "NONE") {
      updateRelationship({ userId: user.id, action: "send" });
    } else if (user.relationship === "ISPENDING") {
      updateRelationship({ userId: user.id, action: "cancel" });
    } else if (user.relationship === "ISRECEIVED") {
      updateRelationship({ userId: user.id, action: "accept" });
    }
  };

  return (
    <div
      key={user.id}
      className="w-[680px] p-4 flex items-center justify-between gap-3 bg-white rounded-xl outline outline-gray-200"
    >
      <div className="flex gap-2">
        <img
          src={user.avatarUrl || "/assets/avatar-default.svg"}
          alt="avatar"
          className="size-15 rounded-full cursor-pointer mt-1"
          onClick={() => navigate(`/profile?id=${user.id}`)}
        />
        <div>
          <Link
            to={`/profile?id=${user.id}`}
            className="font-medium hover:underline cursor-pointer text-[17px]"
          >
            {user.firstName} {user.lastName}
          </Link>
          <p className="text-[#65686c] max-w-[420px] text-normal">
            Bạn bè · Đại học Bách khoa Hà Nội - Hanoi University of Science and
            Technology · 42 người theo dõi
          </p>
          <div className="relative flex items-center gap-2 mt-2">
            <div className="relative w-[60px] h-6">
              <img
                src="https://scontent.fhan2-5.fna.fbcdn.net/v/t39.30808-1/465971225_565543709296575_7473249438101178096_n.jpg?stp=cp0_dst-jpg_s60x60_tt6&_nc_cat=104&ccb=1-7&_nc_sid=1d2534&_nc_eui2=AeHVeXG_mp8J2YINVPpvzGlK50MRZXR-8E7nQxFldH7wTu5CVdljyBdIAOaaFOs6u8disDrsNEkg0ZEt91Lq6LDO&_nc_ohc=yQoGNYPK77sQ7kNvwGU2jZ_&_nc_oc=AdnTUdYK1Kze5R-44nxVUQVYiwfXbz6ueV09bCrTEiFm_pb0H2SaDY6ZNEvpjN9Zyz4&_nc_zt=24&_nc_ht=scontent.fhan2-5.fna&_nc_gid=YKnFXjBB3JncTN1IS_1VRA&oh=00_AfM9ECCdLxShvDEcbtWZLv-oGOKMAwrckBGXMMQJEEnqKQ&oe=68538CF3"
                alt=""
                className="size-6 rounded-full absolute left-0 z-30 ring-2 ring-white"
              />
              <img
                src="https://scontent.fhan20-1.fna.fbcdn.net/v/t1.6435-1/68683653_454804218705203_1086647337436053504_n.jpg?stp=cp0_dst-jpg_s60x60_tt6&_nc_cat=102&ccb=1-7&_nc_sid=e99d92&_nc_eui2=AeFcr4GPck34JuhLAxrE_02cuSogRQsPJHe5KiBFCw8kdz0si-_AUc_I-R4jSxVqw2CuVHoFKrkYUEZvBle61L07&_nc_ohc=OCwmQ9Fo2RMQ7kNvwFW3R-6&_nc_oc=AdkBY49lT395L8S5MLA30WGCN0japmW1q4QyLUIIjvVcnuW9P3PccV7J-AvfeXHUsW0&_nc_zt=24&_nc_ht=scontent.fhan20-1.fna&_nc_gid=YKnFXjBB3JncTN1IS_1VRA&oh=00_AfOJOm0rpjruerk5160rApHZ3y05E1AJW_oXdnDsROaBdA&oe=68751627"
                alt=""
                className="size-6 rounded-full absolute left-5 z-20 ring-2 ring-white"
              />
              <img
                src="https://scontent.fhan2-3.fna.fbcdn.net/v/t1.6435-1/109301167_100699185070593_7517554945654761716_n.jpg?stp=cp0_dst-jpg_s60x60_tt6&_nc_cat=109&ccb=1-7&_nc_sid=e99d92&_nc_eui2=AeEI0B5jH13WY2Zy8Ex58AcyTB4oPrMS0RZMHig-sxLRFic8jg4Z1crtz2guwQnFU3cnjaCNK90AD5Ex5LJKEhtp&_nc_ohc=V9vIf0MYBTUQ7kNvwGrwFVW&_nc_oc=Admgd_D5JKINiVzXi0GMhgacEvKvgJkdDGge4i3fZSUKSUks-_TP1SHnZmANmN50Fvs&_nc_zt=24&_nc_ht=scontent.fhan2-3.fna&_nc_gid=V8c4YVZjERB4Bp8VWTp6dA&oh=00_AfMOtPwmR1ir9Ikulf6iZfEWYjXTr49m7CTUF2vhCxPExw&oe=68751262"
                alt=""
                className="size-6 rounded-full absolute left-10 z-10"
              />
            </div>
            <span className="text-[#65686c] text-normal">
              42 mutual friends
            </span>
          </div>
        </div>
      </div>

      {user.relationship !== "FRIEND" ? (
        <button
          onClick={handleClick}
          disabled={isPending}
          className="bg-[#ebf5ff] flex gap-2 items-center hover:bg-blue-100 text-normal text-[#0064d1] cursor-pointer px-3 py-2 h-fit font-medium rounded-lg disabled:opacity-70"
        >
          {getButtonText(user)}
        </button>
      ) : (
        <button
          className="bg-[#ebf5ff] flex gap-2 items-center hover:bg-blue-100 text-normal text-[#0064d1] cursor-pointer px-3 py-2 h-fit font-medium rounded-lg disabled:opacity-70"
          onClick={() => openChat(user)}
        >
          Message
        </button>
      )}
    </div>
  );
};

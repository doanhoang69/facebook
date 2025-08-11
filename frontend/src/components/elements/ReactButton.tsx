import { useState, type MouseEvent } from "react";
import { useReact } from "../../hooks/post/useReact";

interface ReactButtonProps {
  defaultType: "like" | "love" | "haha" | "wow" | "sad" | "angry" | null;
  postId: string;
  authorId: string;
}

type Reaction = {
  key: "like" | "love" | "haha" | "wow" | "sad" | "angry";
  label: string;
  src: string;
};

export const reactions: Reaction[] = [
  { key: "like", label: "Like", src: "/assets/like.svg" },
  { key: "love", label: "Love", src: "/assets/love.svg" },
  { key: "haha", label: "Haha", src: "/assets/haha.svg" },
  { key: "wow", label: "Wow", src: "/assets/wow.svg" },
  { key: "sad", label: "Sad", src: "/assets/sad.svg" },
  { key: "angry", label: "Angry", src: "/assets/angry.svg" },
];

const getTextColor = (key: Reaction["key"]) => {
  switch (key) {
    case "like":
      return "text-primary";
    case "love":
    case "angry":
      return "text-[#dd2334]";
    case "haha":
    case "sad":
    case "wow":
      return "text-yellow-500";
    default:
      return "text-gray-500";
  }
};

export const ReactButton = ({
  postId,
  authorId,
  defaultType,
}: ReactButtonProps) => {
  const { mutate: reactPost } = useReact();
  const defaultReaction = reactions.find((r) => r.key === defaultType) || null;
  const [selectedReaction, setSelectedReaction] = useState<Reaction | null>(
    defaultReaction
  );

  const handleReactPost = (e: MouseEvent, reaction: Reaction) => {
    e.stopPropagation();

    if (!selectedReaction) {
      setSelectedReaction(reaction);
    } else {
      setSelectedReaction(
        selectedReaction.key === reaction.key ? null : reaction
      );
    }
    reactPost({
      reactionType: reaction.key,
      postId,
      authorId,
    });
  };

  return (
    <div
      className="relative inline-block group"
      onClick={() => {
        const likeReaction = reactions.find((r) => r.key === "like")!;
        if (selectedReaction) {
          setSelectedReaction(null);
          reactPost({
            reactionType: selectedReaction.key,
            postId,
            authorId,
          });
        } else {
          setSelectedReaction(likeReaction);
          reactPost({
            reactionType: likeReaction.key,
            postId,
            authorId,
          });
        }
      }}
    >
      <div
        className={`flex items-center gap-1 cursor-pointer px-2 py-1 hover:bg-gray-100 rounded transition-all ${
          selectedReaction
            ? getTextColor(selectedReaction.key)
            : "text-gray-500"
        }`}
      >
        {selectedReaction ? (
          <>
            <img
              src={selectedReaction.src}
              className="size-5"
              alt={selectedReaction.label}
            />
            <span className="font-semibold text-normal">
              {selectedReaction.label}
            </span>
          </>
        ) : (
          <>
            <i className="fa-regular fa-thumbs-up text-xl"></i>
            <span className="font-semibold text-normal">Like</span>
          </>
        )}
      </div>

      {/* EMO LIST */}
      <div className="absolute bottom-full left-0 mb-2 w-max flex gap-2 items-center bg-white p-2 rounded-3xl shadow-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-10">
        {reactions.map((reaction) => (
          <img
            key={reaction.key}
            src={reaction.src}
            alt={reaction.label}
            title={reaction.label}
            className="size-8 hover:scale-125 transition-transform duration-150 cursor-pointer"
            onClick={(e) => handleReactPost(e, reaction)}
          />
        ))}
      </div>
    </div>
  );
};

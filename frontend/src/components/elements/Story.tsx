import { useState } from "react";
import type { IStory } from "../../types/user";
import ViewStoryModal from "./ViewStoryModal";

interface IProps {
  story: IStory;
}

const Story = ({ story }: IProps) => {
  const [openViewStory, setOpenViewStory] = useState<boolean>(false);

  return (
    <div
      className="relative bg-[rgba(0,0,0,.6)] h-full cursor-pointer rounded-xl flex items-center"
      onClick={() => setOpenViewStory(true)}
    >
      <img src={story.image} alt="story_image" className="object-contain" />
      <div className="absolute top-3 left-3 border-4 border-primary rounded-full overflow-hidden">
        <img
          src={story.author.avatarUrl}
          alt="user_avatar"
          className="size-8"
        />
      </div>
      <div className="absolute w-full px-3 bottom-2 font-semibold text-white text-[13px]">
        {story.author.firstName} {story.author.lastName}
      </div>

      {openViewStory && (
        <ViewStoryModal story={story} onClose={() => setOpenViewStory(false)} />
      )}
    </div>
  );
};

export default Story;

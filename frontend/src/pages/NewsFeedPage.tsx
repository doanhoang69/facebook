import { useState } from "react";
import CreatePostBox from "../components/elements/CreatePostBox";
import PostContainer from "../components/container/PostList";
import { useAuthContext } from "../contexts/AuthContext";
import StoryPreviewModal from "../components/elements/StoryPreviewModal";
import StoryList from "../components/container/StoryList";
import LeftSidebar from "../components/layouts/LeftSidebar";
import RightSidebar from "../components/layouts/RightSidebar";

const NewsFeedPage = () => {
  const { user } = useAuthContext();

  const [openStoryPreview, setOpenStoryPreview] = useState<boolean>(false);

  return (
    <div className="flex">
      <LeftSidebar />

      <div className="w-[600px] mx-auto py-5">
        <CreatePostBox />

        <div className="h-50 my-4 flex gap-2 overflow-hidden *:grow *:max-w-28">
          <div
            className="w-28 h-full flex flex-col rounded-xl overflow-hidden shadow-lg cursor-pointer hover:bg-gray-100"
            onClick={() => setOpenStoryPreview(true)}
          >
            <img
              src={user?.avatarUrl}
              alt="avatar"
              className="h-3/4 object-cover transition-transform duration-300 ease-in-out hover:scale-[103%]"
            />

            <div className="flex-1 relative rounded-b-lg bg-white p-2 pt-4 text-center dark:bg-neutral-800">
              <p className="mt-2 text-xs font-semibold text-dark dark:text-gray-200">
                Create Story
              </p>
              <button className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer size-10 flex justify-center items-center rounded-full border-4 border-white bg-primary focus:outline-none dark:border-neutral-800">
                <i className="fas fa-plus text-white"></i>
              </button>
            </div>
          </div>

          <StoryList />
        </div>

        {/* All posts */}
        <PostContainer />

        {openStoryPreview && (
          <StoryPreviewModal
            onClose={() => {
              setOpenStoryPreview(false);
            }}
            setOpenStoryPreview={setOpenStoryPreview}
          />
        )}
      </div>

      <RightSidebar />
    </div>
  );
};

export default NewsFeedPage;

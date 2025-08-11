import { useState } from "react";
import { useAuthContext } from "../../contexts/AuthContext";
import Avatar from "../atoms/Avatar";
import CreatePostModal from "./CreatePostModal";

const CreatePostBox = () => {
  const { user } = useAuthContext();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  return (
    <div className="flex flex-col rounded-lg bg-white p-3 px-4 shadow dark:bg-neutral-800">
      <div className="mb-2 flex items-center space-x-2 border-b border-gray-300 pb-3 dark:border-neutral-700">
        <Avatar url={user?.avatarUrl} userId={user?.id!} />
        <button
          className="h-10 flex-grow cursor-pointer rounded-full bg-gray-100 pl-5 text-left text-gray-500 hover:bg-gray-200 focus:bg-gray-300 focus:outline-none dark:bg-neutral-700 dark:text-gray-300 dark:hover:bg-neutral-600 dark:focus:bg-neutral-700"
          onClick={() => setIsModalOpen(true)}
        >
          What&apos;s on your mind, {user?.lastName}?
        </button>
      </div>

      <div className="flex gap-3 text-sm font-thin">
        <button className="flex py-2 cursor-pointer flex-1 items-center justify-center gap-2 rounded-md text-gray-600 hover:bg-gray-100 focus:bg-gray-200 focus:outline-none dark:text-gray-300 dark:hover:bg-neutral-700 dark:focus:bg-neutral-700">
          <i className="fa-solid fa-camera-movie text-red-500 text-lg"></i>
          <p className="font-semibold">Create Video</p>
        </button>
        <button className="flex py-2 cursor-pointer flex-1 items-center justify-center gap-2 rounded-md text-gray-600 hover:bg-gray-100 focus:bg-gray-200 focus:outline-none dark:text-gray-300 dark:hover:bg-neutral-700 dark:focus:bg-neutral-700">
          <i className="fas fa-images text-green-600 text-lg"></i>
          <p className="font-semibold">Photos/Video</p>
        </button>
        <button className="flex py-2 cursor-pointer flex-1 items-center justify-center gap-2 rounded-md text-gray-600 hover:bg-gray-100 focus:bg-gray-200 focus:outline-none dark:text-gray-300 dark:hover:bg-neutral-700 dark:focus:bg-neutral-700">
          <i className="far fa-smile text-yellow-600 text-lg"></i>
          <p className="font-semibold">Feeling/Activity</p>
        </button>
      </div>

      {isModalOpen && <CreatePostModal setIsModalOpen={setIsModalOpen} />}
    </div>
  );
};

export default CreatePostBox;

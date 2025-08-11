import { createPortal } from "react-dom";
import type { IStory } from "../../types/user";
import { useEffect } from "react";

interface ViewStoryModalProps {
  story: IStory;
  onClose: () => void;
}

const ViewStoryModal = ({ story, onClose }: ViewStoryModalProps) => {
  useEffect(() => {
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div
        className="relative bg-black w-[600px] h-[95%] rounded-lg flex justify-center items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute bg-white hover:bg-gray-300 duration-200 text-black right-4 top-4 size-9 flex justify-center items-center cursor-pointer rounded-full"
          onClick={onClose}
        >
          <i className="fa-regular fa-xmark text-2xl"></i>
        </button>

        <button className="absolute bg-white hover:bg-gray-300 duration-200 text-black -right-[80px] top-1/2 -translate-y-1/2 size-12 text-2xl flex justify-center items-center cursor-pointer rounded-full">
          <i className="fa-regular fa-angle-right"></i>
        </button>

        <div className="relative w-4/5">
          <img
            src={story.image}
            alt="story_image"
            className="block object-contain"
          />
        </div>
      </div>
    </div>,
    document.getElementById("modal-root")!
  );
};

export default ViewStoryModal;

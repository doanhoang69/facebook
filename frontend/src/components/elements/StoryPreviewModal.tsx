import { useRef, useState, type ChangeEvent } from "react";
import ConfirmModal from "./ConfirmModal";
import { useCreateStory } from "../../hooks/story/useCreateStory";

interface StoryPreviewModalProps {
  setOpenStoryPreview: (value: boolean) => void;
  onClose: () => void;
}

const StoryPreviewModal = ({
  onClose,
  setOpenStoryPreview,
}: StoryPreviewModalProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const { mutate: createPost, isPending } = useCreateStory();

  const handleUploadImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setPreviewUrl(imageUrl);
      setFile(file);
    }
  };

  const handleCreatePost = () => {
    if (!file) return;

    createPost(
      { file },
      {
        onSuccess: () => {
          setPreviewUrl(null);
          setFile(null);
          setOpenStoryPreview(false);
        },
        onError: (error) => {
          console.error("Failed to create story:", error);
        },
      }
    );
  };

  return (
    <div className="fixed z-20 inset-0 bg-white/70 flex justify-center items-center">
      <div
        className="relative w-[700px] bg-white shadow-[0_-8px_16px_rgba(0,0,0,0.08),-8px_0_16px_rgba(0,0,0,0.08),8px_0_16px_rgba(0,0,0,0.08)] rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute bg-gray-200 hover:bg-gray-300 duration-200 text-gray-500 right-3 top-3 size-9 flex justify-center items-center cursor-pointer rounded-full"
          onClick={() => {
            previewUrl ? setOpenConfirmModal(true) : onClose();
          }}
        >
          <i className="fa-regular fa-xmark text-2xl"></i>
        </button>
        <p className="text-xl font-bold py-4 text-center border-b border-[rgba(0,0,0,.1)]">
          Create your story
        </p>

        <div className="h-[500px] flex justify-center items-center py-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="story_preview"
              className="w-[280px] h-full object-contain bg-blue-100"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 ">
              <div className="p-5 text-5xl cursor-pointer hover:bg-gray-100 duration-200 rounded-lg">
                <i
                  className="fa-regular fa-folder-arrow-up"
                  onClick={() => inputRef.current?.click()}
                ></i>
              </div>
              <p>Upload image from your computer</p>
              <input
                type="file"
                className="hidden"
                ref={inputRef}
                onChange={handleUploadImage}
              />
            </div>
          )}
        </div>

        {/* BUTTON GROUP */}
        <div className="border-t border-[rgba(0,0,0,.1)] p-4 flex gap-2 justify-end items-center *:py-2 *:text-normal *:rounded-lg *:font-medium *:cursor-pointer">
          <button
            className="hover:bg-gray-100 text-primary px-3"
            onClick={() => setPreviewUrl(null)}
          >
            Cancel
          </button>
          <button
            className="px-10 bg-primary hover:bg-blue-600 text-white disabled:bg-gray-300"
            disabled={!previewUrl || isPending}
            onClick={handleCreatePost}
          >
            {isPending ? "Uploading..." : "Share to story"}
          </button>
        </div>
      </div>

      {openConfirmModal && (
        <ConfirmModal
          title="Remove story?"
          description="Are you sure you want to remove this story? The system will not save your story"
          onCancel={() => setOpenConfirmModal(false)}
          onConfirm={() => setOpenStoryPreview(false)}
        />
      )}
    </div>
  );
};

export default StoryPreviewModal;

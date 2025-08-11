import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import Avatar from "../atoms/Avatar";
import Spinner from "../atoms/Spinner";
import { useAuthContext } from "../../contexts/AuthContext";
import { useCreatePost } from "../../hooks/post/useCreatePost";
import ConfirmModal from "./ConfirmModal";
import { useUpdatePost } from "../../hooks/post/useUpdatePost";

interface Props {
  postInfo?: {
    id: string;
    caption: string;
    image: string | null;
  };
  setIsModalOpen: (value: boolean) => void;
  setPostCaption?: (value: string) => void;
  setPostImage?: (value: string) => void;
}

const CreatePostModal = ({
  setIsModalOpen,
  setPostCaption,
  setPostImage,
  postInfo,
}: Props) => {
  const { user } = useAuthContext();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [captionValue, setCaptionValue] = useState<string>(
    postInfo?.caption || ""
  );
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false);

  const { mutate: createPost, isPending: isPosting } = useCreatePost();
  const { mutate: updatePost, isPending: isUpdating } = useUpdatePost();

  const isDirty =
    captionValue.trim() !== postInfo?.caption.trim() ||
    preview !== postInfo?.image;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.selectionStart = inputRef.current.selectionEnd =
        inputRef.current.value.length;
    }
  }, []);

  useEffect(() => {
    if (postInfo?.image) {
      setPreview(postInfo.image);
    }
  }, []);

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      document.body.style.overflow = originalStyle;
      document.body.style.paddingRight = "";
    };
  }, []);

  const handleClickOverlay = (e: MouseEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target && !postInfo) {
      setIsModalOpen(false);
    }
  };

  const handleCreatePost = () => {
    if (!captionValue.trim() && !preview) return;

    createPost(
      { caption: captionValue, image: imageFile },
      {
        onSuccess: () => {
          setCaptionValue("");
          setIsModalOpen(false);
        },
        onError: (error) => {
          console.error("Failed to create post:", error);
        },
      }
    );
  };

  const handleUpdatePost = () => {
    if ((!captionValue.trim() && !preview) || !postInfo?.id || !isDirty) return;

    updatePost(
      {
        id: postInfo.id,
        caption: captionValue,
        image: imageFile,
      },
      {
        onSuccess: () => {
          setPostCaption?.(captionValue);
          setPostImage?.(preview!);
          setIsModalOpen(false);
        },
        onError: (error) => {
          console.error("Failed to update post:", error);
        },
      }
    );
  };

  const handleUploadImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setImageFile(file);
    inputRef.current?.focus();
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setPreview(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleAutoResize = () => {
    const textarea = inputRef.current;
    if (textarea) {
      textarea.style.height = "auto"; // reset
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    handleAutoResize();
  }, [captionValue, preview]);

  return (
    <div
      className="fixed z-50 inset-0 bg-white/70 flex justify-center items-center"
      onClick={handleClickOverlay}
    >
      <div
        className="relative w-[500px] flex flex-col gap-3 p-4 rounded-lg bg-white ring-gray-400 shadow-[0_0_15px_rgba(0,0,0,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-bold border-b border-gray-300 pb-4 text-center text-xl">
          <p>{postInfo ? "Edit post" : "Create new post"}</p>
          <button
            className="absolute text-gray-500 right-3 top-3 size-9 flex justify-center items-center cursor-pointer rounded-full bg-gray-200 hover:bg-gray-300"
            onClick={() => {
              if (postInfo || captionValue || preview) {
                setOpenConfirmModal(true);
              } else {
                setIsModalOpen(false);
              }
            }}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>

          {openConfirmModal && (
            <ConfirmModal
              title="Unsaved changes"
              description="Changes you made will not be saved."
              onCancel={() => setOpenConfirmModal(false)}
              onConfirm={() => {
                setOpenConfirmModal(false);
                setIsModalOpen(false);
              }}
            />
          )}
        </div>

        <div className="flex gap-3 items-center">
          <Avatar url={user?.avatarUrl!} userId={user?.id!} />
          <div>
            <p className="text-normal font-semibold">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-sm">Only me</p>
          </div>
        </div>

        <div className="max-h-[400px] overflow-auto">
          <textarea
            ref={inputRef}
            name="caption"
            rows={preview ? 1 : 3}
            value={captionValue}
            onChange={(e) => {
              setCaptionValue(e.target.value);
            }}
            onInput={handleAutoResize}
            className={`${
              !preview ? "text-2xl" : "text-normal placeholder:text-normal"
            } w-full resize-none border-none p-2 focus:outline-none placeholder:text-[#65686c] placeholder:text-2xl overflow-hidden`}
            placeholder="Hey, what are you thinking?"
          />

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full object-cover rounded-lg"
              />
              <button
                className="absolute text-gray-500 text-lg top-3 right-3 size-7 flex justify-center items-center cursor-pointer rounded-full bg-gray-200 hover:bg-gray-300"
                onClick={handleRemoveImage}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-between p-4 border border-gray-300 rounded-md">
          <span className="text-dark font-semibold text-normal">
            Added to your post
          </span>
          <div className="flex items-center gap-4 *:text-2xl *:cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={imageInputRef}
              onChange={handleUploadImage}
            />

            <i
              className="fa-solid fa-image text-green"
              onClick={() => imageInputRef.current?.click()}
            ></i>
            <i className="fa-solid fa-user-tag text-primary"></i>
            <i className="fa-solid fa-face-smile text-orange-400"></i>
            <i className="fa-solid fa-location-dot text-red-500"></i>
            <i className="fa-solid fa-gif text-[#2cbca8]"></i>
            <i className="fa-solid fa-ellipsis text-gray-400"></i>
          </div>
        </div>

        <button
          className="w-full py-2 rounded-lg cursor-pointer disabled:bg-[#e2e5e9] disabled:cursor-not-allowed disabled:text-[#c2c6ca] bg-primary hover:bg-blue-500 text-white text-normal font-semibold"
          onClick={() => {
            if (postInfo) {
              handleUpdatePost();
            } else {
              handleCreatePost();
            }
          }}
          disabled={isPosting || isUpdating || (!captionValue && !preview)}
        >
          {isPosting || isUpdating ? <Spinner /> : postInfo ? "Save" : "Post"}
        </button>
      </div>
    </div>
  );
};

export default CreatePostModal;

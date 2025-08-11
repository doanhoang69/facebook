import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import ConfirmModal from "./ConfirmModal";
import getCroppedImg from "../../utils/getCroppedImg";
import { useUploadAvatar } from "../../hooks/user/useUploadAvatar";

interface SelectAvatarModalProps {
  imageUrl: string | undefined;
  onClose: () => void;
  setOpenAvatarModal: (value: boolean) => void;
  setPreviewUrl: (value: string) => void;
}

const SelectAvatarModal = ({
  imageUrl,
  onClose,
  setOpenAvatarModal,
  setPreviewUrl,
}: SelectAvatarModalProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false);

  const { mutate: uploadAvatar, isPending } = useUploadAvatar();

  const onCropComplete = (_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleUploadAvatar = async () => {
    if (!imageUrl || !croppedAreaPixels) return;

    try {
      const croppedBlob = await getCroppedImg(imageUrl, croppedAreaPixels);

      const formData = new FormData();
      formData.append("image", croppedBlob, "avatar.jpg");

      uploadAvatar(formData, {
        onSuccess: () => {
          setPreviewUrl(imageUrl);
          setOpenAvatarModal(false);
        },
      });
    } catch (error) {
      console.error("Failed to crop and upload image", error);
    }
  };

  return (
    <div
      className="fixed z-50 inset-0 bg-white/70 flex justify-center items-center"
      onClick={() => setOpenConfirmModal(true)}
    >
      <div
        className="relative w-[700px] bg-white shadow-[0_-8px_16px_rgba(0,0,0,0.08),-8px_0_16px_rgba(0,0,0,0.08),8px_0_16px_rgba(0,0,0,0.08)] rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute bg-gray-200 hover:bg-gray-300 duration-200 text-gray-500 right-3 top-3 size-9 flex justify-center items-center cursor-pointer rounded-full"
          onClick={() => setOpenConfirmModal(true)}
        >
          <i className="fa-regular fa-xmark text-2xl"></i>
        </button>
        <p className="text-xl font-bold py-4 text-center border-b border-[rgba(0,0,0,.1)]">
          Choose profile picture
        </p>
        <div className="p-4 flex flex-col items-center">
          <div className="relative w-[80%] h-[400px] bg-gray-200">
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <div className="w-[40%] mt-4">
            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
          </div>
        </div>

        {/* BUTTON GROUP */}
        <div className="border-t border-[rgba(0,0,0,.1)] p-4 flex gap-2 justify-end items-center *:py-2 *:text-normal *:rounded-lg *:font-medium *:cursor-pointer *:duration-150">
          <button
            className="hover:bg-gray-100 text-primary px-3"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-10 bg-primary hover:bg-blue-600 text-white disabled:bg-gray-300"
            onClick={handleUploadAvatar}
            disabled={isPending}
          >
            {isPending ? "Saving..." : "Save"}
          </button>
        </div>

        {openConfirmModal && (
          <ConfirmModal
            title="Discard Changes"
            description="Are you sure you want to discard your changes?"
            onCancel={() => setOpenConfirmModal(false)}
            onConfirm={() => {
              setOpenConfirmModal(false);
              setOpenAvatarModal(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default SelectAvatarModal;

import type { MouseEvent } from "react";

interface Props {
  title?: string;
  description?: string;
  onCancel: () => void;
  onConfirm?: () => void;
}

const ConfirmModal = ({ onCancel, onConfirm, title, description }: Props) => {
  const handleClickOverlay = (e: MouseEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      onCancel();
    }
  };

  return (
    <div
      className="fixed z-50 inset-0 bg-white/70 flex justify-center items-center"
      onClick={handleClickOverlay}
    >
      <div
        className="relative w-[548px] flex flex-col p-4 rounded-lg bg-white ring-gray-400 shadow-[0_0_15px_rgba(0,0,0,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-bold text-xl text-center pb-4 border-b border-gray-200">
          {title ?? "Move to your trash?"}
          <button
            className="absolute text-gray-500 top-3 right-3 size-9 flex justify-center items-center cursor-pointer rounded-full bg-gray-200 hover:bg-gray-300"
            onClick={onCancel}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <p className="text-normal text-left font-normal text-dark py-2 mb-4">
          {description ??
            "Items in your trash will be automatically deleted after 30 days. You can delete them from your trash earlier by going to activity log in settings."}
        </p>

        <div className="text-right *:text-normal *:rounded-lg *:cursor-pointer *:py-2 *:font-medium">
          <button
            className="text-primary px-3 mr-2 hover:bg-gray-100"
            onClick={onCancel}
          >
            {title ? "Keep editing" : "Cancel"}
          </button>
          <button className="bg-primary px-10 text-white" onClick={onConfirm}>
            {title ? "Discard" : "Move"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

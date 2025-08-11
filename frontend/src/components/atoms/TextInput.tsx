import React, { type InputHTMLAttributes } from "react";
import { cn } from "../../utils";

type ITextInputSize = "small" | "medium" | "large";

type IProps = InputHTMLAttributes<HTMLInputElement> & {
  inputSize?: ITextInputSize;
  error?: string;
};

const TextInput = React.forwardRef<HTMLInputElement, IProps>(
  ({ inputSize = "medium", error, className, ...props }, ref) => {
    return (
      <div className="my-3">
        <input
          ref={ref}
          {...props}
          className={cn(
            "w-full rounded-md border px-2 outline-none",
            error
              ? "border-red-500 focus:border-red-500"
              : "border-gray-300 focus:border-primary",
            inputSize === "small"
              ? "h-7"
              : inputSize === "large"
              ? "h-12"
              : "h-8",
            className
          )}
        />
        {error && (
          <div className="mt-1 w-full text-sm text-red-500">
            <p>{error}</p>
          </div>
        )}
      </div>
    );
  }
);

TextInput.displayName = "TextInput";

export { TextInput };

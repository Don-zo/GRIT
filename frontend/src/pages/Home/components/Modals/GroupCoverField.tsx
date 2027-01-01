import { UsersRound } from "lucide-react";
import { FormInput } from "@/components/FormInput";
import { ImageUploader } from "@/components/ImageUploader";

type GroupCoverFieldProps = {
  name: string;
  initialImage?: string | null;
  disabled?: boolean;
  onNameChange: (name: string) => void;
  onImageChange: (file: File | null) => void;
  onSubmit: () => void;
};

export default function GroupCoverField({
  name,
  initialImage,
  disabled,
  onNameChange,
  onImageChange,
  onSubmit,
}: GroupCoverFieldProps) {
  return (
    <>
      <div className="flex flex-col items-center">
        <ImageUploader
          initialImage={initialImage}
          onImageChange={onImageChange}
          className="h-52 w-52 rounded-2xl shadow-[0_18px_44px_-14px_rgba(0,0,0,0.6)]"
          fallback={
            <span className="absolute inset-0 grid place-items-center bg-gradient-to-br from-green-semidark/70 to-green-darkest pb-11">
              <UsersRound
                aria-hidden
                className="h-14 w-14 text-green-light/25"
                strokeWidth={1.25}
              />
            </span>
          }
        >
          <span className="absolute inset-x-0 bottom-0 flex h-11 items-center bg-green-semidark px-4 text-[15px] font-medium text-white">
            <span className={`truncate ${name.trim() ? "" : "text-white/45"}`}>
              {name.trim() || "그룹 이름"}
            </span>
          </span>
        </ImageUploader>
        <p className="mt-3 text-[13px] text-white/45">
          카드를 누르면 사진을 고를 수 있어요
        </p>
      </div>
      <div className="mt-6">
        <FormInput
          label="그룹 이름"
          value={name}
          disabled={disabled}
          onChange={(event) => onNameChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              onSubmit();
            }
          }}
          placeholder="예) 새벽 공부방"
        />
      </div>
    </>
  );
}

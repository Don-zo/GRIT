import { Camera, Loader2, UserRound } from "lucide-react";
import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastContext } from "@/contexts/ToastContext";
import { userApi } from "@/apis/domains/user/api";
import { fileApi } from "@/apis/domains/file/api";
import ActionButton from "@/components/ActionButton";
import Modal from "@/components/Modal";
import { FormInput } from "@/components/FormInput";
import { ImageUploader } from "@/components/ImageUploader";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import WeeklyStudyGoalPicker from "@/pages/Home/components/Modals/WeeklyStudyGoalPicker";
import {
  getProfileImageName,
  stripProfileImagePrefix,
} from "@/utils/profileImage";
import { parseStudyGoal, serializeStudyGoal } from "@/utils/studyGoalTime";

type ProfileSettingsModalProps = {
  open: boolean;
  onClose: () => void;
  isInitialProfile: boolean;
};

const sectionTitleClass = "text-bodyLg font-semibold";
const sectionDescriptionClass =
  "mt-1 break-keep text-[13px] text-white/45";

export default function ProfileSettingsModal({
  open,
  onClose,
  isInitialProfile,
}: ProfileSettingsModalProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [nickname, setNickname] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [dDayDate, setDDayDate] = useState("");
  const [dDayTitle, setDDayTitle] = useState("");
  const [studyGoalHours, setStudyGoalHours] = useState(0);
  const [studyGoalMinutes, setStudyGoalMinutes] = useState(0);
  const [nicknameCheckResult, setNicknameCheckResult] = useState<{
    isAvailable: boolean;
    message: string;
  } | null>(null);

  const { notify } = useToastContext();

  const {
    data: member,
    isLoading: isMemberInfoLoading,
    isError,
  } = useQuery({
    queryKey: QUERY_KEYS.member.me,
    queryFn: userApi.get,
    enabled: open,
    staleTime: 0,
  });

  useEffect(() => {
    if (!open || !member) return;

    const rawGoal = member.weeklyStudyTimeGoal;
    const { hours, minutes } = parseStudyGoal(rawGoal);

    setNickname(member.nickname);
    setIntroduction(member.introduction);
    setDDayDate(member.dDayDate ?? "");
    setDDayTitle(member.dDayTitle ?? "");
    setStudyGoalHours(hours);
    setStudyGoalMinutes(minutes);
    setImageFile(null);
    setIsImageRemoved(false);
    setNicknameCheckResult(null);
  }, [open, member]);

  const queryClient = useQueryClient();

  const { mutateAsync: saveProfile, isPending } = useMutation({
    mutationFn: async () => {
      const trimmedNickname = nickname.trim();

      if (!trimmedNickname) throw new Error("닉네임을 입력해 주세요.");
      if (!introduction) throw new Error("한 줄 소개를 입력해 주세요.");

      const weeklyStudyTimeGoal = serializeStudyGoal(
        studyGoalHours,
        studyGoalMinutes,
      );

      let imageName = getProfileImageName(member?.imageUrl);

      if (isImageRemoved) {
        imageName = null;
      }

      if (imageFile) {
        const uploadedImageName = await fileApi.uploadFileWithPresignedInfo(
          imageFile,
          userApi.getPresignedInfo,
        );
        imageName = stripProfileImagePrefix(uploadedImageName);
      }

      const payload = {
        nickname: trimmedNickname,
        introduction,
        imageName,
        dDayDate: dDayDate || null,
        dDayTitle: dDayTitle || null,
        weeklyStudyTimeGoal,
      };

      if (isInitialProfile) {
        return userApi.createInitialInfo(payload);
      }

      return userApi.update(payload);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.member.me }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.studyTime.me }),
      ]);
      notify("프로필을 저장했어요.");
      onClose();
    },
    onError: (error) => {
      console.error("프로필 저장 에러", error);
      notify(
        error instanceof Error ? error.message : "저장하지 못했어요.",
        "error",
      );
    },
  });

  const { mutate: checkNicknameDuplicate, isPending: isNicknameCheckPending } =
    useMutation({
      mutationFn: (trimmedNickname: string) =>
        userApi.checkNicknameAvailability(trimmedNickname),
      onSuccess: (data) => {
        setNicknameCheckResult({
          isAvailable: data.isAvailable,
          message: data.isAvailable
            ? "사용할 수 있는 닉네임이에요."
            : "이미 사용 중인 닉네임이에요.",
        });
      },
      onError: (error) => {
        console.log("닉네임 사용 불가", error);
        setNicknameCheckResult({
          isAvailable: false,
          message: "확인하지 못했어요. 다시 시도해 주세요.",
        });
      },
    });

  const handleNicknameChange = (value: string) => {
    setNickname(value);
    setNicknameCheckResult(null);
  };

  const handleCheckNicknameDuplicate = () => {
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) return;
    checkNicknameDuplicate(trimmedNickname);
  };

  const handleSave = async () => {
    await saveProfile();
  };

  const isFormDisabled = isMemberInfoLoading || isPending;

  return (
    <Modal isOpen={open} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[480px]">
        <Modal.CloseButton />

        <Modal.Header>
          <Modal.Title
            description={
              isInitialProfile
                ? "친구들에게 보일 프로필을 만들어 주세요."
                : undefined
            }
          >
            {isInitialProfile ? "반가워요!" : "내 정보 수정"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="flex flex-col gap-9">
          {isError && (
            <p role="alert" className="text-bodyMd text-[#f0a09b]">
              내 정보를 불러오지 못했어요.
            </p>
          )}
          <section className="flex flex-col gap-5">
            <div className="relative mx-auto mb-1 w-28">
              <ImageUploader
                initialImage={member?.imageUrl}
                className="h-28 w-28 rounded-full"
                clearButtonClassName="right-0 top-0"
                fallback={
                  <span className="absolute inset-0 grid place-items-center bg-green-semidark text-green-light">
                    <UserRound aria-hidden size={52} strokeWidth={1.25} />
                  </span>
                }
                onImageChange={(file) => {
                  setImageFile(file);
                  setIsImageRemoved(file === null);
                }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-[#3b3f4a] text-white/85 ring-4 ring-[#2b2e37]"
              >
                <Camera size={15} strokeWidth={1.75} />
              </span>
            </div>
            <FormInput
              label="닉네임"
              type="text"
              value={nickname}
              maxLength={10}
              showCount
              onChange={(e) => handleNicknameChange(e.target.value)}
              disabled={isFormDisabled}
              hint={nicknameCheckResult?.message}
              hintTone={
                nicknameCheckResult
                  ? nicknameCheckResult.isAvailable
                    ? "success"
                    : "error"
                  : "default"
              }
              trailing={
                <button
                  type="button"
                  onClick={handleCheckNicknameDuplicate}
                  disabled={
                    isFormDisabled ||
                    isNicknameCheckPending ||
                    !nickname.trim()
                  }
                  className="mr-1.5 grid h-9 min-w-[76px] shrink-0 cursor-pointer place-items-center rounded-lg bg-white/[0.08] px-3 text-[13px] font-medium text-green-light outline-none transition hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-green-normal disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isNicknameCheckPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    "중복 확인"
                  )}
                </button>
              }
            />
            <FormInput
              label="한 줄 소개"
              type="text"
              value={introduction}
              maxLength={40}
              showCount
              placeholder="예) 매일 조금씩 꾸준히"
              onChange={(e) => setIntroduction(e.target.value)}
            />
          </section>

          <section>
            <h3 className={sectionTitleClass}>D-day</h3>
            <p className={sectionDescriptionClass}>
              다가오는 시험이나 목표일을 적어 두면 홈과 방에 보여요.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="이름"
                type="text"
                value={dDayTitle}
                placeholder="예) 자격증 필기"
                onChange={(e) => setDDayTitle(e.target.value)}
              />
              <FormInput
                label="날짜"
                type="date"
                value={dDayDate}
                onChange={(e) => setDDayDate(e.target.value)}
              />
            </div>
          </section>

          {isInitialProfile && (
            <section>
              <h3 className={sectionTitleClass}>이번 주 목표 공부 시간</h3>
              <div className="mt-4">
                <WeeklyStudyGoalPicker
                  hours={studyGoalHours}
                  minutes={studyGoalMinutes}
                  disabled={isFormDisabled}
                  onChange={(hours, minutes) => {
                    setStudyGoalHours(hours);
                    setStudyGoalMinutes(minutes);
                  }}
                />
              </div>
            </section>
          )}
        </Modal.Body>

        <Modal.Footer className="border-t border-white/[0.06] pt-5">
          <ActionButton onClick={handleSave} isPending={isPending}>
            저장하기
          </ActionButton>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

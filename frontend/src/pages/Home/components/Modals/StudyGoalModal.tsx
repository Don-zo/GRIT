import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToastContext } from "@/contexts/ToastContext";
import { useMember } from "@/hooks/useMember";
import { userApi } from "@/apis/domains/user/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import ActionButton from "@/components/ActionButton";
import Modal from "@/components/Modal";
import WeeklyStudyGoalPicker from "@/pages/Home/components/Modals/WeeklyStudyGoalPicker";
import { getProfileImageName } from "@/utils/profileImage";
import { parseStudyGoal, serializeStudyGoal } from "@/utils/studyGoalTime";

type StudyGoalModalProps = {
  open: boolean;
  onClose: () => void;
};

function StudyGoalForm({ onClose }: { onClose: () => void }) {
  const hoursInputRef = useRef<HTMLInputElement>(null);
  const { data: member } = useMember();
  const [goal, setGoal] = useState(() =>
    parseStudyGoal(member?.weeklyStudyTimeGoal),
  );
  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  useEffect(() => {
    hoursInputRef.current?.focus({ preventScroll: true });
  }, []);

  const { mutate: saveGoal, isPending } = useMutation({
    mutationFn: async () => {
      const latest = await userApi.get();
      return userApi.update({
        nickname: latest.nickname,
        introduction: latest.introduction,
        imageName: getProfileImageName(latest.imageUrl),
        dDayDate: latest.dDayDate,
        dDayTitle: latest.dDayTitle,
        weeklyStudyTimeGoal: serializeStudyGoal(goal.hours, goal.minutes),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.member.me }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.studyTime.me }),
      ]);
      notify("목표 공부 시간을 저장했어요.");
      onClose();
    },
    onError: (error) => {
      console.error("목표 공부 시간 저장 실패", error);
      notify("목표를 저장하지 못했어요. 다시 시도해 주세요.", "error");
    },
  });

  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isPending) saveGoal();
      }}
    >
      <Modal.Body>
        <WeeklyStudyGoalPicker
          hours={goal.hours}
          minutes={goal.minutes}
          disabled={isPending}
          hoursInputRef={hoursInputRef}
          onChange={(hours, minutes) => setGoal({ hours, minutes })}
        />
      </Modal.Body>
      <Modal.Footer>
        <ActionButton type="submit" isPending={isPending}>
          저장하기
        </ActionButton>
      </Modal.Footer>
    </form>
  );
}

export default function StudyGoalModal({ open, onClose }: StudyGoalModalProps) {
  return (
    <Modal isOpen={open} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        <Modal.Header>
          <Modal.Title description="이번 주에 얼마나 공부할지 정해 보세요.">
            목표 공부 시간
          </Modal.Title>
        </Modal.Header>
        <StudyGoalForm onClose={onClose} />
      </Modal.Content>
    </Modal>
  );
}

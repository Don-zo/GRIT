import { hasValidPomodoroTimes } from "@/utils/timerSync";
import apiClient from "@/apis/client/apiClient";
import { ENDPOINTS } from "@/apis/constants/endpoints";
import type {
  PomodoroStatusResponse,
  StartPomodoroRequest,
} from "@/apis/domains/pomodoro/type";

function checkedStatus(data: PomodoroStatusResponse) {
  if (!hasValidPomodoroTimes(data)) {
    throw new Error("뽀모도로 응답의 시간 정보가 올바르지 않습니다.");
  }
  return data;
}

export const pomodoroApi = {
  getStatus: async (groupCode: string): Promise<PomodoroStatusResponse> => {
    const response = await apiClient.get<PomodoroStatusResponse>(
      ENDPOINTS.POMODORO.STATUS(groupCode),
    );
    return checkedStatus(response.data);
  },

  start: async (
    groupCode: string,
    body: StartPomodoroRequest,
  ): Promise<PomodoroStatusResponse> => {
    const response = await apiClient.post<PomodoroStatusResponse>(
      ENDPOINTS.POMODORO.START(groupCode),
      body,
    );
    return checkedStatus(response.data);
  },

  pause: async (groupCode: string): Promise<PomodoroStatusResponse> => {
    const response = await apiClient.post<PomodoroStatusResponse>(
      ENDPOINTS.POMODORO.PAUSE(groupCode),
    );
    return checkedStatus(response.data);
  },

  resume: async (groupCode: string): Promise<PomodoroStatusResponse> => {
    const response = await apiClient.post<PomodoroStatusResponse>(
      ENDPOINTS.POMODORO.RESUME(groupCode),
    );
    return checkedStatus(response.data);
  },

  stop: async (groupCode: string): Promise<PomodoroStatusResponse> => {
    const response = await apiClient.post<PomodoroStatusResponse>(
      ENDPOINTS.POMODORO.STOP(groupCode),
    );
    return checkedStatus(response.data);
  },
} as const;

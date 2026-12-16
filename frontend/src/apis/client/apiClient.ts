import axios from "axios";
import { API_BASE_URL } from "@/apis/constants/endpoints";
import { PATHS } from "@/routes/path";
import { ENDPOINTS } from "@/apis/constants/endpoints";
import {
  getAccessToken,
  setAccessToken,
  removeAccessToken,
} from "@/utils/tokenStorage";

export const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

let pendingRefresh: Promise<void> | undefined;

async function refreshSession(token: string | null) {
  try {
    const { data } = await refreshClient.post(ENDPOINTS.AUTH.REFRESH);
    if (!data?.accessToken) throw new Error("refresh 응답에 accessToken이 없습니다.");
    if (getAccessToken() !== token) throw new Error("인증 세션이 변경되었습니다.");
    setAccessToken(data.accessToken);
  } catch (error) {
    // 일시적인 통신 장애에는 로그인 상태와 진행 중인 스터디룸을 유지한다.
    if (axios.isAxiosError(error) && error.response?.status === 401 && getAccessToken() === token) {
      removeAccessToken();
      window.location.href = PATHS.SIGNUP;
    }
    throw error;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== ENDPOINTS.AUTH.REFRESH
    ) {
      const token = getAccessToken();
      if (originalRequest.headers.Authorization !== (token ? `Bearer ${token}` : undefined)) {
        throw error;
      }
      originalRequest._retry = true;
      // 동시 요청에 재발급 성공과 실패를 모두 전달한다.
      pendingRefresh ??= refreshSession(token).finally(() => {
        pendingRefresh = undefined;
      });
      await pendingRefresh;
      return apiClient(originalRequest);
    }

    console.error("API 에러:", error.response?.status, error.response?.data);
    return Promise.reject(error);
  },
);

export default apiClient;

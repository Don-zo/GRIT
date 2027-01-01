import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { PATHS } from "@/routes/path";
import { loginGoogle } from "@/apis/domains/auth/api";

const GoogleOAuthRedirectPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasCalledApi = useRef(false);

  useEffect(() => {
    if (hasCalledApi.current) {
      return;
    }
    hasCalledApi.current = true;

    const handleCallback = async () => {
      const minLoadingTime = new Promise((resolve) =>
        setTimeout(resolve, 1000),
      );

      const code = searchParams.get("code");
      const error = searchParams.get("error");

      if (error) {
        await minLoadingTime;
        console.error("구글 로그인 에러", error);
        navigate(PATHS.SIGNUP);
        return;
      }

      if (!code) {
        await minLoadingTime;
        console.error("인증 코드 없음");
        navigate(PATHS.SIGNUP);
        return;
      }

      try {
        //console.log("인증 코드", code);
        const { member, firstTimeUser } = await loginGoogle(code);

        await minLoadingTime;

        console.log("로그인 성공", member.nickname);

        if (firstTimeUser) {
          navigate(PATHS.HOME, {
            state: { openProfileSetupModal: true, firstTimeUser: true },
          });
        } else {
          navigate(PATHS.HOME);
        }
      } catch (error) {
        await minLoadingTime;
        console.error("로그인 도중 오류", error);
        toast.error("로그인하지 못했어요. 다시 시도해 주세요.");
        navigate(PATHS.SIGNUP);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f5f5f5] bg-[linear-gradient(180deg,rgba(34,34,34,0)_0%,rgba(62,115,88,0.2)_100%)] px-6">
      <div role="status" className="flex flex-col items-center text-center">
        <p className="font-logo text-5xl font-extrabold tracking-wide text-green-semidark">
          GRIT
        </p>
        <div
          aria-hidden
          className="relative mt-8 h-1 w-40 overflow-hidden rounded-full bg-green-semidark/15"
        >
          <motion.span
            className="absolute inset-y-0 w-1/2 rounded-full bg-green-semidark"
            initial={{ left: "-50%" }}
            animate={{ left: "100%" }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <p className="mt-6 text-bodyLg font-medium text-[#4a4a4a]">
          로그인하고 있어요
        </p>
      </div>
    </div>
  );
};

export default GoogleOAuthRedirectPage;

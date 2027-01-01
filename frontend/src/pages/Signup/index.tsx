import { useState } from "react";
import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";
import SocialLoginButton from "@/components/auth/SocialLoginButton";
import { PATHS } from "@/routes/path";
import { Header } from "@/components/Header";
import PrivacyPolicyModal from "@/components/Footer/PrivacyPolicyModal";
import { redirectToGoogleAuth } from "@/utils/oauth";
import { getAccessToken } from "@/utils/tokenStorage";

const SignupPage = () => {
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const handleGoogleLogin = () => {
    redirectToGoogleAuth();
  };

  if (getAccessToken()) {
    return <Navigate to={PATHS.HOME} replace />;
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#f5f5f5]">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,34,34,0)_0%,rgba(62,115,88,0.12)_100%)]" />

      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] translate-x-72 lg:block xl:translate-x-40 min-[1440px]:translate-x-0">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[52%]">
          <motion.div
            initial={{ y: "100vh", rotate: 120 }}
            animate={{ y: 0, rotate: 18 }}
            transition={{ duration: 1.0, ease: "easeOut", delay: 0 }}
            className="absolute -right-35 -top-48 h-[600px] w-[900px] rounded-[24px] bg-[var(--color-green-dark)] opacity-90"
          />

          <motion.div
            initial={{ y: "100vh", rotate: -120 }}
            animate={{ y: 0, rotate: -18 }}
            transition={{ duration: 1.0, ease: "easeOut", delay: 0.2 }}
            className="absolute -right-28 top-42 h-[600px] w-[900px] rounded-[24px] bg-[var(--color-green-normal)] opacity-70"
          />

          <motion.div
            initial={{ y: "100vh", rotate: 250 }}
            animate={{ y: 0, rotate: 320 }}
            transition={{ duration: 1.3, ease: "easeOut", delay: 0.5 }}
            className="absolute -right-38 top-120 h-[600px] w-[900px] rounded-[24px] bg-[var(--color-green-semidark)] opacity-85"
          />
        </div>
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          variant="transparent"
          alwaysVisible
          showActions={false}
          logoTo={PATHS.LANDING}
          logoLabel="랜딩 페이지"
        />
        <div className="h-18 shrink-0" aria-hidden="true" />

        <main className="flex flex-1 items-center px-6 pb-20 lg:px-0 lg:pb-0 lg:pl-20 xl:pl-64">
          <div className="flex w-full justify-center lg:justify-start">
            <div className="w-full max-w-[360px] text-left">
              <h2 className="break-keep text-[34px] font-bold leading-[1.35] tracking-tight text-gray-darkest">
                오늘도 같이
                <br />
                <span className="text-green-semidark">공부해 볼까요?</span>
              </h2>
              <p className="mt-4 text-[15px] text-[#6c736f]">
                구글 계정으로 바로 시작할 수 있어요.
              </p>

              <div className="mt-10 flex w-full flex-col space-y-3">
                <SocialLoginButton
                  provider="google"
                  onClick={handleGoogleLogin}
                />
              </div>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="mt-6 cursor-pointer text-[13px] text-[#7a817d] underline decoration-black/15 underline-offset-4 transition-colors hover:text-gray-darkest"
              >
                개인정보 처리방침
              </button>
            </div>
          </div>
        </main>
      </div>
      <PrivacyPolicyModal
        open={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
};

export default SignupPage;

import GoogleIcon from "@/assets/icons/google-icon.svg";
import NaverIcon from "@/assets/icons/naver-icon.svg";
import KakaoIcon from "@/assets/icons/kakao-icon.svg";

type Provider = "google" | "naver" | "kakao";

type SocialLoginButtonProps = {
  provider: Provider;
  onClick?: () => void;
};

const providerConfig = {
  google: {
    icon: GoogleIcon,
    text: "Google로 시작하기",
    bgColor: "bg-[#ffffff] shadow-[0_1px_2px_rgba(28,30,39,0.08),0_12px_32px_-12px_rgba(28,30,39,0.2)]",
    textColor: "text-gray-darkest",
    hoverEffect: "hover:-translate-y-0.5",
    border: "border border-none",
  },
  naver: {
    icon: NaverIcon,
    text: "네이버로 시작하기",
    bgColor: "bg-[#03A94D]",
    textColor: "text-white",
    hoverEffect: "hover:brightness-95",
    border: "",
  },
  kakao: {
    icon: KakaoIcon,
    text: "카카오로 시작하기",
    bgColor: "bg-[#FEE500]",
    textColor: "text-[#191600]",
    hoverEffect: "hover:brightness-95",
    border: "",
  },
};

export default function SocialLoginButton({
  provider,
  onClick,
}: SocialLoginButtonProps) {
  const config = providerConfig[provider];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full h-13 rounded-xl flex items-center justify-center text-[15px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-green-normal ${config.bgColor} ${config.textColor} ${config.hoverEffect} ${config.border} relative cursor-pointer`}
    >
      <img
        src={config.icon}
        alt=""
        className="w-5 h-5 absolute left-5"
      />
      <span className="absolute left-0 right-0 text-center">{config.text}</span>
    </button>
  );
}

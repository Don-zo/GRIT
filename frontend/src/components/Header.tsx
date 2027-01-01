import { ChevronDown, LogOut, UserRoundX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { PATHS } from "@/routes/path";
import { logout, signout } from "@/apis/domains/auth/api";
import { userApi } from "@/apis/domains/user/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { getAccessToken } from "@/utils/tokenStorage";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import Avatar from "@/components/Avatar";
import SignoutConfirmModal from "@/components/SignoutConfirmModal";

const NAV_ITEMS = [
  { to: PATHS.HOME, label: "홈" },
  { to: PATHS.TODO, label: "투두" },
];

type HeaderProps = {
  variant: "light" | "dark" | "transparent";
  alwaysVisible?: boolean;
  showActions?: boolean;
  logoTo?: string;
  logoLabel?: string;
};

export function Header({
  variant,
  alwaysVisible = false,
  showActions = true,
  logoTo = PATHS.HOME,
  logoLabel = "홈",
}: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [isHeaderVisible, setIsHeaderVisible] = useState(alwaysVisible);
  const [isDropDownOpen, SetIsDropDownOpen] = useState(false);
  const [isSignoutOpen, setIsSignoutOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const accessToken = getAccessToken();

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const blockWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    el.addEventListener("wheel", blockWheel, { passive: false });
    return () => el.removeEventListener("wheel", blockWheel);
  }, []);

  const { data: user, isLoading } = useQuery({
    queryKey: QUERY_KEYS.member.me,
    queryFn: userApi.get,
    enabled: showActions && Boolean(accessToken),
  });
  const currentUser = accessToken
    ? user || (isLoading ? { nickname: "불러오는 중…", email: "", imageUrl: null } : undefined)
    : undefined;

  useEffect(() => {
    if (alwaysVisible) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const heroHeight = window.innerHeight;
      setIsHeaderVisible(scrollY > heroHeight * 0.8);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [alwaysVisible]);

  const styles = {
    light: {
      bg: "bg-[#eef0ee]/75 backdrop-blur-md",
      text: "text-green-semidark/80",
      userInfo: "text-gray-700",
      button: "bg-green-semidark/80 hover:bg-green-semidark",
    },
    dark: {
      bg: "bg-[#2B2F36]",
      text: "text-green-normal",
      userInfo: "text-gray-300",
      button: "bg-[#3E7358] hover:bg-emerald-800",
    },
    transparent: {
      bg: "bg-transparent",
      text: "text-green-semidark/80",
      userInfo: "text-gray-700",
      button: "bg-green-semidark/80 hover:bg-green-semidark",
    },
  };

  const currentStyle = styles[variant];

  const toggleDropdown = () => {
    SetIsDropDownOpen((prev) => !prev);
  };

  const closeDropdown = useCallback(() => SetIsDropDownOpen(false), []);
  useOutsideClick(dropdownRef, closeDropdown, isDropDownOpen);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(PATHS.SIGNUP);
    } catch (error) {
      console.error("로그아웃 실패", error);
      toast.error("로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  const handleSignout = async () => {
    setIsSigningOut(true);
    try {
      await signout();
      navigate(PATHS.SIGNUP);
    } catch (error) {
      console.error("회원탈퇴 실패", error);
      toast.error("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header
      ref={headerRef}
      className={`w-full ${currentStyle.bg} px-6 py-4 md:px-12 fixed top-0 left-0 right-0 z-[var(--z-header)] transition-all duration-500 ${
        isHeaderVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-full pointer-events-none"
      }`}
    >
      <div className="mx-auto flex w-full items-center justify-between gap-4">
        <div className="flex shrink-0 items-center gap-4 md:gap-8">
          <h1 className="font-logo text-4xl font-extrabold tracking-wide">
            <Link
              to={logoTo}
              className={`${currentStyle.text} cursor-pointer`}
              aria-label={logoLabel}
            >
              GRIT
            </Link>
          </h1>
          {variant === "dark" && showActions && (
            <nav
              aria-label="주요 메뉴"
              className="flex items-center gap-5 md:gap-7"
            >
              {NAV_ITEMS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative py-1.5 text-[15px] transition-colors after:absolute after:-bottom-0.5 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-green-normal after:transition-opacity ${
                      isActive
                        ? "font-semibold text-white after:opacity-100"
                        : "font-medium text-white/45 after:opacity-0 hover:text-white/80"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {showActions && (
          <div className="flex min-w-0 items-center gap-2 md:gap-3">
            {currentUser ? (
              <div
                ref={dropdownRef}
                className="relative shrink-0"
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeDropdown();
                }}
              >
                <button
                  type="button"
                  onClick={toggleDropdown}
                  aria-label="계정 메뉴"
                  aria-expanded={isDropDownOpen}
                  className={`-mr-2 flex cursor-pointer items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-green-normal ${currentStyle.userInfo} ${
                    isDropDownOpen ? "bg-current/10" : "hover:bg-current/10"
                  }`}
                >
                  <Avatar src={currentUser.imageUrl} size={30} />
                  <span className="max-w-24 truncate sm:max-w-48">
                    {currentUser.nickname || currentUser.email}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 opacity-60 transition-transform ${isDropDownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isDropDownOpen && (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-44 rounded-2xl bg-[#31353f] p-1.5 text-sm text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/[0.08]">
                    <button
                      type="button"
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/10"
                      onClick={handleLogout}
                    >
                      <LogOut size={17} strokeWidth={1.75} className="opacity-60" />
                      로그아웃
                    </button>
                    <button
                      type="button"
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-white/55 transition hover:bg-white/10 hover:text-[#f0a09b]"
                      onClick={() => {
                        closeDropdown();
                        setIsSignoutOpen(true);
                      }}
                    >
                      <UserRoundX size={17} strokeWidth={1.75} className="opacity-80" />
                      탈퇴하기
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate(PATHS.SIGNUP)}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-green-semidark px-5 font-medium text-sm text-white transition hover:brightness-115 cursor-pointer"
              >
                시작하기
              </button>
            )}
          </div>
        )}
      </div>
      <SignoutConfirmModal
        open={isSignoutOpen}
        isPending={isSigningOut}
        onCancel={() => setIsSignoutOpen(false)}
        onConfirm={handleSignout}
      />
    </header>
  );
}

import { Link, useNavigate } from "react-router-dom";
import { PATHS } from "@/routes/path";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gray-darkest px-6 text-center text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(62,115,88,0.35),transparent_65%)]"
      />
      <p
        aria-hidden
        className="relative bg-gradient-to-b from-green-light to-green-semidark bg-clip-text font-logo text-[120px] font-extrabold leading-none tracking-wide text-transparent sm:text-[168px]"
      >
        404
      </p>
      <h1 className="relative mt-6 break-keep text-2xl font-semibold tracking-tight">
        길을 잘못 들었어요
      </h1>
      <p className="relative mt-3 break-keep text-[15px] text-white/55">
        주소가 바뀌었거나 없는 페이지예요.
      </p>
      <div className="relative mt-9 flex gap-2.5 text-[15px] font-semibold">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-12 cursor-pointer rounded-xl bg-white/[0.07] px-6 transition hover:bg-white/[0.12]"
        >
          뒤로 가기
        </button>
        <Link
          to={PATHS.HOME}
          className="grid h-12 place-items-center rounded-xl bg-green-semidark px-6 transition hover:brightness-115"
        >
          홈으로 가기
        </Link>
      </div>
    </main>
  );
}

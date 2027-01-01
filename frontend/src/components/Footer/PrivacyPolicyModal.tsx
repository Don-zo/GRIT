import { useRef, useState, type ReactNode } from "react";
import { ChevronRight, Cookie, Mail, MonitorSmartphone } from "lucide-react";
import Modal from "@/components/Modal";

type PrivacyPolicyModalProps = {
  open: boolean;
  onClose: () => void;
};

const SUMMARY = [
  { icon: Mail, label: "필수 항목", value: "이메일 주소" },
  {
    icon: MonitorSmartphone,
    label: "자동 수집 항목",
    value: "IP 주소, 쿠키, 서비스 이용기록, 기기정보",
  },
  { icon: Cookie, label: "쿠키 사용 목적", value: "로그인 세션 유지" },
];

const PURPOSES = [
  "회원 가입 및 관리",
  "서비스 제공",
  "콘텐츠 제공",
  "안전 및 보안",
  "부정이용 방지",
  "통계 분석",
  "연구 및 개발",
  "고객 상담",
];

const COOKIE_OPT_OUTS = [
  {
    group: "웹 브라우저",
    items: [
      {
        name: "Chrome",
        steps: [
          "설정",
          "개인정보 보호 및 보안",
          "서드파티 쿠키",
          "서드파티 쿠키 차단",
        ],
      },
      {
        name: "Edge",
        steps: [
          "설정",
          "쿠키 및 사이트 권한",
          "쿠키 및 사이트 데이터 관리 및 삭제",
        ],
      },
      { name: "Safari", steps: ["설정", "Safari", "고급", "모든 쿠키 차단"] },
    ],
  },
  {
    group: "모바일",
    items: [
      {
        name: "Android",
        steps: ["설정", "보안 및 개인정보 보호", "광고", "광고ID 삭제"],
      },
      {
        name: "iPhone",
        steps: [
          "설정",
          "개인정보 보호 및 보안",
          "추적",
          "앱 추적 허용 해제",
        ],
      },
    ],
  },
];

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-6">
      <dt className="w-32 shrink-0 text-[#7a817d]">{label}</dt>
      <dd className="min-w-0 flex-1 text-gray-darkest">{children}</dd>
    </div>
  );
}

const detailListClass = "divide-y divide-black/[0.06]";

const SECTIONS: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "purpose",
    title: "개인정보의 처리 목적",
    content: (
      <>
        <p>GRIT은(는) 다음의 목적을 위하여 개인정보를 처리합니다.</p>
        <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {PURPOSES.map((purpose) => (
            <li
              key={purpose}
              className="flex items-center gap-3 text-gray-darkest"
            >
              <span
                aria-hidden
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-normal"
              />
              {purpose}
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "items",
    title: "수집하는 개인정보 항목",
    content: (
      <dl className={detailListClass}>
        <Detail label="필수 항목">이메일 주소</Detail>
        <Detail label="자동 수집 항목">
          IP 주소, 쿠키, 서비스 이용기록, 기기정보
        </Detail>
      </dl>
    ),
  },
  {
    id: "method",
    title: "수집 방법",
    content: <p>홈페이지 회원가입, 쿠키(Cookie), IP 주소, 기기정보 수집</p>,
  },
  {
    id: "security",
    title: "개인정보의 안전성 확보조치",
    content: (
      <dl className={detailListClass}>
        <Detail label="기술적 조치">개인정보 암호화</Detail>
      </dl>
    ),
  },
  {
    id: "cookie",
    title: "쿠키 및 행태정보 수집",
    content: (
      <>
        <dl className={detailListClass}>
          <Detail label="쿠키 사용 목적">로그인 세션 유지</Detail>
        </dl>
        <h4 className="mt-5 font-semibold text-gray-darkest">거부 방법</h4>
        {COOKIE_OPT_OUTS.map(({ group, items }) => (
          <div key={group} className="mt-4">
            <p className="text-[13px] text-[#7a817d]">{group}</p>
            <dl className={detailListClass}>
              {items.map(({ name, steps }) => (
                <div
                  key={name}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-6"
                >
                  <dt className="w-20 shrink-0 font-medium text-gray-darkest">
                    {name}
                  </dt>
                  <dd className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
                    {steps.map((step, index) => (
                      <span
                        key={step}
                        className="inline-flex items-center gap-1.5"
                      >
                        {index > 0 && (
                          <ChevronRight
                            aria-hidden
                            size={13}
                            className="shrink-0 text-black/25"
                          />
                        )}
                        <span
                          className={
                            index === steps.length - 1
                              ? "font-medium text-green-semidark"
                              : undefined
                          }
                        >
                          {step}
                        </span>
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </>
    ),
  },
  {
    id: "rights",
    title: "정보주체의 권리·의무 및 행사방법",
    content: (
      <dl className={detailListClass}>
        <Detail label="권리 행사 방법">website</Detail>
      </dl>
    ),
  },
  {
    id: "changes",
    title: "개인정보 처리방침의 변경",
    content: (
      <>
        <p>이 개인정보 처리방침은 2026-06-28부터 적용됩니다.</p>
        <dl className={`mt-2 ${detailListClass}`}>
          <Detail label="변경 고지 방법">홈페이지 공지사항 게시</Detail>
        </dl>
      </>
    ),
  },
];

const SECTION_SCROLL_OFFSET = 40;

function PrivacyPolicyContent() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const [activeId, setActiveId] = useState(SECTIONS[0].id);

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;

    const isAtBottom =
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - 4;
    const passedSections = SECTIONS.filter(({ id }) => {
      const section = sectionRefs.current.get(id);
      return (
        section &&
        section.offsetTop <= container.scrollTop + SECTION_SCROLL_OFFSET * 2
      );
    });
    const current = isAtBottom ? SECTIONS.at(-1) : passedSections.at(-1);
    setActiveId(current?.id ?? SECTIONS[0].id);
  };

  const scrollToSection = (id: string) => {
    const section = sectionRefs.current.get(id);
    if (!section) return;
    scrollRef.current?.scrollTo({
      top: section.offsetTop - SECTION_SCROLL_OFFSET,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <div className="scroll-on-light flex min-h-0 flex-1">
      <nav
        aria-label="개인정보 처리방침 목차"
        className="hidden w-64 shrink-0 flex-col overflow-y-auto bg-green-semidark/[0.07] px-5 py-9 md:flex"
      >
        <p className="px-3 font-logo text-2xl font-extrabold tracking-wide text-green-semidark">
          GRIT
        </p>
        <ol className="mt-8 space-y-0.5">
          {SECTIONS.map(({ id, title }, index) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => scrollToSection(id)}
                aria-current={activeId === id ? "true" : undefined}
                className={`flex w-full cursor-pointer gap-3 rounded-lg px-3 py-2 text-left text-[13px] leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-green-normal ${
                  activeId === id
                    ? "bg-green-semidark/10 font-semibold text-green-semidark"
                    : "text-[#6c736f] hover:text-gray-darkest"
                }`}
              >
                <span aria-hidden className="tabular-nums opacity-60">
                  {index + 1}
                </span>
                <span className="break-keep">{title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div
        ref={scrollRef}
        tabIndex={0}
        onScroll={handleScroll}
        className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-14 pt-10 text-[15px] leading-[1.75] text-[#565d59] outline-none sm:px-12 sm:pt-12"
      >
        <div className="pr-8 text-gray-darkest [&_h2]:text-[28px] [&_h2]:font-bold sm:[&_h2]:text-[34px]">
          <Modal.Title>개인정보 처리방침</Modal.Title>
        </div>
        <p className="mt-3 text-[13px] text-[#7a817d]">
          시행일 2026-06-28
          <span aria-hidden className="mx-2 text-black/20">
            ·
          </span>
          버전 1.0
        </p>

        <dl className="mt-8 grid gap-2 sm:grid-cols-3 sm:gap-3">
          {SUMMARY.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="grid grid-cols-[auto_1fr] items-center gap-x-4 rounded-2xl bg-[#fdfefd] px-4 py-3.5 sm:block sm:p-4 shadow-[0_1px_2px_rgba(28,30,39,0.05),0_8px_24px_-12px_rgba(28,30,39,0.12)]"
            >
              <Icon
                aria-hidden
                size={20}
                strokeWidth={1.6}
                className="row-span-2 text-green-semidark"
              />
              <dt className="sm:mt-3 text-[12px] text-[#7a817d]">{label}</dt>
              <dd className="mt-0.5 break-keep text-bodyMd font-medium leading-snug text-gray-darkest">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-9 space-y-4 break-keep">
          <p>
            <strong className="font-semibold text-gray-darkest">GRIT</strong>(
            <a
              href="https://grit-sigma.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-green-semidark underline decoration-green-semidark/30 underline-offset-4 transition-colors hover:decoration-green-semidark"
            >
              https://grit-sigma.vercel.app/
            </a>
            )은(는) 정보주체의 자유와 권리 보호를 위해 「개인정보 보호법」 및
            관계 법령이 정한 바를 준수하여, 적법하게 개인정보를 처리하고
            안전하게 관리하고 있습니다.
          </p>
          <p>
            이에 「개인정보 보호법」 제30조에 따라 정보주체에게 개인정보의
            처리와 보호에 관한 절차 및 기준을 안내하고, 이와 관련한 고충을
            신속하고 원활하게 처리할 수 있도록 하기 위하여 다음과 같이 개인정보
            처리방침을 수립·공개합니다.
          </p>
        </div>

        {SECTIONS.map(({ id, title, content }, index) => (
          <section
            key={id}
            ref={(element) => {
              if (element) sectionRefs.current.set(id, element);
              else sectionRefs.current.delete(id);
            }}
            className="mt-12 break-keep"
          >
            <h3 className="mb-3 flex items-baseline gap-3 text-[19px] font-semibold leading-snug tracking-tight text-gray-darkest">
              <span className="tabular-nums text-green-semidark/60">
                {index + 1}
              </span>
              {title}
            </h3>
            {content}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function PrivacyPolicyModal({
  open,
  onClose,
}: PrivacyPolicyModalProps) {
  return (
    <Modal isOpen={open} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content tone="light" className="h-[820px] w-[940px]">
        <Modal.CloseButton />
        <PrivacyPolicyContent />
      </Modal.Content>
    </Modal>
  );
}

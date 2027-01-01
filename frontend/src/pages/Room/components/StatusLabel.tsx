import { useEffect, useState } from "react";
import { getStatus, parseStatus } from "@/utils/roomStatus";

type StatusLabelProps = {
  message: string;
  offsetX?: string;
};

export default function StatusLabel({
  message,
  offsetX = "0px",
}: StatusLabelProps) {
  const { code, returnAt, startedAt } = parseStatus(message);
  const status = getStatus(code);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!startedAt) return;
    const start = startedAt;
    let timer: number;
    function tick() {
      const current = Date.now();
      setNow(current);
      timer = window.setTimeout(tick, 60000 - ((current - start) % 60000));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [startedAt]);

  if (!status) return null;
  const Icon = status.icon;
  const minutes = startedAt ? Math.max(0, Math.floor((now - startedAt) / 60000)) : 0;

  return (
    <div
      tabIndex={0}
      style={{
        left: `calc(1rem + ${offsetX})`,
        maxWidth: `calc(100% - 2rem - ${offsetX})`,
      }}
      className="group absolute top-4 grid grid-cols-[2rem_0fr] items-center overflow-hidden rounded-full bg-gray-darkest/60 text-white backdrop-blur-md transition-[grid-template-columns] duration-300 ease-out hover:grid-cols-[2rem_1fr] focus-visible:grid-cols-[2rem_1fr] motion-reduce:transition-none"
    >
      <span className="grid size-8 place-items-center">
        <Icon aria-hidden className="size-4.5" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 overflow-hidden">
        <div className="w-max whitespace-nowrap pr-3 text-xs opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
          {status.label}
          {startedAt && ` · ${minutes}분째`}
          {returnAt && (
            <span className="text-green-normal">
              {" · "}{new Date(returnAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 복귀 예정
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

const LiveBadge = () => {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-gray-darkest/60 px-2.5 py-1 backdrop-blur-md">
      <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#ff6b66] motion-reduce:animate-none" />
      <span className="text-[11px] font-medium tracking-wider text-white">
        LIVE
      </span>
    </div>
  );
};

export default LiveBadge;

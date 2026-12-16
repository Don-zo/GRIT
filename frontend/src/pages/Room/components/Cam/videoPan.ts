export function getHorizontalOverflow(video: HTMLVideoElement) {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth || !videoHeight) return 0;
  const { width, height } = video.getBoundingClientRect();
  return Math.max(0, (height * videoWidth) / videoHeight - width);
}

export function panPosition(current: number, deltaX: number, overflow: number) {
  if (overflow <= 0) return current;
  return Math.min(100, Math.max(0, current + (deltaX / overflow) * 100));
}
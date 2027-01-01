const PROFILE_IMAGE_PREFIX = "profile-images/";

export const stripProfileImagePrefix = (
  imageName?: string | null,
): string | null => {
  if (!imageName) return null;
  return imageName.startsWith(PROFILE_IMAGE_PREFIX)
    ? imageName.slice(PROFILE_IMAGE_PREFIX.length)
    : imageName;
};

export const getProfileImageName = (
  imageUrl?: string | null,
): string | null => {
  if (!imageUrl) return null;

  try {
    const { pathname } = new URL(imageUrl);
    return stripProfileImagePrefix(
      decodeURIComponent(
        pathname.startsWith("/") ? pathname.slice(1) : pathname,
      ),
    );
  } catch {
    return null;
  }
};

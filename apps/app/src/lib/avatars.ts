export const BOY_AVATARS = [
  "/avatars/boy-1.png",
  "/avatars/boy-2.png",
  "/avatars/boy-3.png",
  "/avatars/boy-4.png",
];

export const GIRL_AVATARS = [
  "/avatars/girl-1.png",
  "/avatars/girl-2.png",
  "/avatars/girl-3.png",
];

export const ALL_AVATARS = [...GIRL_AVATARS, ...BOY_AVATARS];

export function randomAvatar(): string {
  return ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];
}

export function defaultAvatarFor(isStudent: boolean): string {
  return isStudent ? BOY_AVATARS[0] : BOY_AVATARS[1];
}

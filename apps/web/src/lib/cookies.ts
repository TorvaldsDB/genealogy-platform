export function persistAuthCookie(token: string | null) {
  if (typeof document === "undefined") {
    return;
  }

  if (!token) {
    document.cookie = "kinweave_token=; path=/; max-age=0; SameSite=Lax";
    return;
  }

  document.cookie = `kinweave_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}


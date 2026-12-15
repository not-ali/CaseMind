export function isHttpsRequest(headerStore) {
  return headerStore?.get("x-forwarded-proto") === "https";
}

export function applyIframeCookieOptions(options, isHttps) {
  if (!isHttps) {
    return options;
  }

  return {
    ...options,
    sameSite: "none",
    secure: true,
    partitioned: true,
  };
}

export const generateURI = (baseUrl: string = "https://accounts.google.com/o/oauth2/v2/auth") => {
  const params: Record<string, string> = {
    client_id: process.env.CLIENT_ID || "",
    response_type: "code",
    redirect_uri: process.env.GOOGLE_REDIRECT_URI || process.env.REDIRECT_URI || "http://localhost:3000/auth/google",
    scope: [
      "openid",
      "email",
      "profile"
    ].join(" ")
  };

  const searchParams = new URLSearchParams(params);
  return `${baseUrl}?${searchParams.toString()}`;
};


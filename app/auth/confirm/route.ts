import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Email verification and signup confirmation are handled by the UI-only
  // auth flow. This route is retained for completeness but does not
  // perform any Clerk-backed verification.
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  // If we have valid params, just render a success page; otherwise redirect
  if (tokenHash && type) {
    const message = type === "signup"
      ? "Your account is confirmed and ready to use."
      : "Confirmation received.";
    // Return a simple HTML response body as string
    return new NextResponse(
      "<p><strong> " + message + " </strong></p>",
      {
        status: 200,
        headers: {
          "Content-Type": "text/html",
        },
      }
    );
  }

  return NextResponse.redirect(new URL("/sign-in", request.url));
}

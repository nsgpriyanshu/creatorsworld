import { NextResponse, type NextRequest } from "next/server";
import { createDashboardSupabaseServer } from "../../../features/auth/server/supabase";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      new URL("/sign-in?error=auth-callback", request.url),
    );
  }

  const supabase = await createDashboardSupabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/sign-in?error=auth-callback", request.url),
    );
  }

  return NextResponse.redirect(new URL("/dashboard", request.url));
}

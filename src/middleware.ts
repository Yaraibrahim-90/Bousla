import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  // DEV_OPEN lets the design screens be screenshotted in dev without a session; it can never open in production.
  const devOpen = process.env.NODE_ENV !== "production" && process.env.DEV_OPEN === "1";
  const needsAuth =
    path.startsWith("/app") ||
    path.startsWith("/admin") ||
    (path.startsWith("/onboarding") && !devOpen);

  if (needsAuth && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (user && (path === "/login" || path === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // First-party page views: anonymous visitor id + session id in cookies, one row per page load.
  // Written from the server, never from the browser; no personal data beyond an optional user id.
  if (request.method === "GET" && !path.startsWith("/api") && !path.startsWith("/_next")) {
    const visitorId = request.cookies.get("bsl_v")?.value ?? crypto.randomUUID();
    const sessionId = request.cookies.get("bsl_s")?.value ?? crypto.randomUUID();
    if (!request.cookies.get("bsl_v")) {
      response.cookies.set("bsl_v", visitorId, { maxAge: 60 * 60 * 24 * 365, sameSite: "lax", path: "/" });
    }
    if (!request.cookies.get("bsl_s")) {
      response.cookies.set("bsl_s", sessionId, { sameSite: "lax", path: "/" });
    }
    /* the row is written after the response goes out: tracking must never make a page wait */
    event.waitUntil(
      Promise.resolve(
        supabase.from("page_views").insert({
          visitor_id: visitorId,
          session_id: sessionId,
          user_id: user?.id ?? null,
          path,
          referrer: request.headers.get("referer"),
        }),
      ).then(
        () => undefined,
        () => undefined,
      ),
    );
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/youtube|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

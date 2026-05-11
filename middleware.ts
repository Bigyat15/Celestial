import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get("session")?.value;

  // Define public routes that don't need authentication checks
  const isPublicRoute =
    pathname.startsWith("/api/account") ||
    pathname.startsWith("/api/register") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/uploads") ||
    pathname.startsWith("/assets") ||
    pathname.includes("headerlogo.jpg");

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // If there's no session token, protect the admin routes and possibly others
  if (!sessionToken) {
    const isAllowedAdminRoute =
      pathname === "/admin/login" ||
      pathname === "/admin/recover" ||
      pathname.startsWith("/admin/reset-password");

    if (pathname.startsWith("/admin") && !isAllowedAdminRoute) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  
  
  try {
    const response = await fetch(`${request.nextUrl.origin}/api/auth/session`, {
      headers: {
        Cookie: `session=${sessionToken}`,
      },
    });

    if (!response.ok) {
      // Session invalid
      if (pathname.startsWith("/admin")) {
        return NextResponse.redirect(new URL("/account/login", request.url));
      }
      return NextResponse.next();
    }

    const { user } = await response.json();
    const role = user?.role;

    // Strict Admin Isolation
    if (role === "Admin") {
      
      if (pathname === "/account/signout") {
        return NextResponse.next();
      }

      if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/")) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    } else {
      
      const isAllowedAdminRoute =
        pathname === "/admin/login" ||
        pathname === "/admin/recover" ||
        pathname.startsWith("/admin/reset-password");

      if (
        (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) &&
        !isAllowedAdminRoute &&
        !pathname.startsWith("/api/admin/recover")
      ) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
  } catch (error) {
    console.error("Middleware session check failed:", error);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes) -> handled separately in middleware or within routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|uploads|assets|headerlogo.jpg).*)",
  ],
};

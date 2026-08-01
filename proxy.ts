import { auth } from "@/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtected = ["/applications"].some((p) =>
    req.nextUrl.pathname.startsWith(p),
  );

  if (isProtected && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }

  if (isLoggedIn && req.nextUrl.pathname === "/login") {
    return Response.redirect(new URL("/applications", req.nextUrl));
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

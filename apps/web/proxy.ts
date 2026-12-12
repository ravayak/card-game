import { updateSession } from '@/lib/supabase/proxy';
import { needsNoAccount } from '@/lib/no-account';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  // **The simulation and the card index go through without a session**
  // (4.1.1, 4.1.5): they are local development tools on the files of the disk,
  // they have no user. The why is written in `lib/no-account.ts`.
  if (needsNoAccount(request.nextUrl.pathname)) return NextResponse.next({ request });

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

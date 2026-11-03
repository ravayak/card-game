import { updateSession } from '@/lib/supabase/proxy';
import { needsNoAccount } from '@/lib/no-account';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  // **La simulation et l'index des cartes passent sans session** (4.1.1, 4.1.5) :
  // ce sont des outils de développement local sur les fichiers du disque, ils
  // n'ont pas d'utilisateur. Le pourquoi est écrit dans `lib/no-account.ts`.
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

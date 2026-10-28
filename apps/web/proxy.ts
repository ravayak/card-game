import { updateSession } from '@/lib/supabase/proxy';
import { isTheSimulation } from '@/lib/simulation-path';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  // **La simulation passe sans session** (story 4.1.1) : c'est un outil de
  // développement local sur les fichiers du disque, il n'a pas d'utilisateur.
  // Pourquoi elle ne passerait pas sans ça est écrit dans `lib/simulation-path.ts`.
  if (isTheSimulation(request.nextUrl.pathname)) return NextResponse.next({ request });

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

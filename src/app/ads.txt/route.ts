import { buildAdsTxtContent } from '@/lib/adsense';

export const dynamic = 'force-dynamic';

export async function GET() {
  const body = buildAdsTxtContent(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}

// Image d'aperçu par défaut (accueil, liste des articles, à propos) : /og/site.png
import type { APIRoute } from 'astro';
import { SITE_TITLE } from '../../consts';
import { renderOgImage } from '../../lib/og';

export const GET: APIRoute = async () => {
	const png = await renderOgImage({
		title: SITE_TITLE,
		subtitle: 'Ingénieur en IA générative, ancien CTO et entrepreneur dans la tech.',
		meta: 'Blog',
		showName: false,
	});
	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

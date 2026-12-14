// Image d'aperçu de chaque article : /og/<slug>.png
import type { APIRoute, GetStaticPaths } from 'astro';
import { type CollectionEntry, getCollection } from 'astro:content';
import { renderOgImage } from '../../lib/og';
import { readingTime } from '../../lib/reading-time';

export const getStaticPaths = (async () => {
	const posts = await getCollection('blog');
	return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
	const { post } = props as { post: CollectionEntry<'blog'> };
	const date = post.data.pubDate.toLocaleDateString('fr-FR', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	});
	const png = await renderOgImage({
		title: post.data.title,
		subtitle: post.data.description,
		meta: `${date} · ${readingTime(post.body)} min de lecture`,
	});
	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

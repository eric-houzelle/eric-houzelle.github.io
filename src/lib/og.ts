// Génère les images d'aperçu (Open Graph, 1200 × 630) affichées quand une page
// est partagée sur Bluesky, X, LinkedIn… Rendu au build avec satori, converti en PNG par sharp.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { SITE_AUTHOR, SITE_DOMAIN } from '../consts';

const COLORS = {
	bg: '#faf9f6',
	text: '#1f1e1c',
	muted: '#6f6b64',
	border: '#e5e1d8',
	accent: '#c2410c',
};

const fontDir = join(process.cwd(), 'node_modules', '@fontsource');
const loadFont = (pkg: string, file: string) => readFile(join(fontDir, pkg, 'files', file));

let fontsPromise: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;
function getFonts() {
	fontsPromise ??= Promise.all([
		loadFont('newsreader', 'newsreader-latin-600-normal.woff'),
		loadFont('inter', 'inter-latin-400-normal.woff'),
		loadFont('inter', 'inter-latin-500-normal.woff'),
	]).then(([serif600, sans400, sans500]) => [
		{ name: 'Newsreader', data: serif600, weight: 600 as const, style: 'normal' as const },
		{ name: 'Inter', data: sans400, weight: 400 as const, style: 'normal' as const },
		{ name: 'Inter', data: sans500, weight: 500 as const, style: 'normal' as const },
	]);
	return fontsPromise;
}

// Petit utilitaire pour décrire les éléments sans JSX
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
	type,
	props: { style, children },
});

interface OgOptions {
	title: string;
	subtitle?: string;
	/** Texte en bas à droite : date, temps de lecture… */
	meta?: string;
	/** Affiche le nom à côté du monogramme (par défaut : oui) */
	showName?: boolean;
}

// Dimensions fixes : satori ajoute les marges à la taille au lieu de les inclure,
// on calcule donc la zone de contenu à la main.
const W = 1200;
const H = 630;
const BAR = 14;
const PAD = { top: 60, right: 80, bottom: 52, left: 80 };
const CONTENT_W = W - PAD.left - PAD.right;
const CONTENT_H = H - BAR - PAD.top - PAD.bottom;

export async function renderOgImage({
	title,
	subtitle,
	meta,
	showName = true,
}: OgOptions): Promise<Buffer> {
	const titleSize = title.length > 80 ? 52 : title.length > 50 ? 62 : 74;

	const tree = h(
		'div',
		{
			width: `${W}px`,
			height: `${H}px`,
			display: 'flex',
			flexDirection: 'column',
			backgroundColor: COLORS.bg,
			fontFamily: 'Inter',
		},
		[
			// Bandeau de couleur en haut
			h('div', { width: `${W}px`, height: `${BAR}px`, backgroundColor: COLORS.accent }),
			// Zone de contenu
			h(
				'div',
				{
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'space-between',
					width: `${CONTENT_W}px`,
					height: `${CONTENT_H}px`,
					marginTop: `${PAD.top}px`,
					marginLeft: `${PAD.left}px`,
				},
				[
					// En-tête : monogramme + nom
					h('div', { display: 'flex', alignItems: 'center', gap: '18px' }, [
						h(
							'div',
							{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								width: '56px',
								height: '56px',
								borderRadius: '12px',
								backgroundColor: COLORS.accent,
								color: COLORS.bg,
								fontFamily: 'Newsreader',
								fontWeight: 600,
								fontSize: '26px',
							},
							'EH',
						),
						...(showName
							? [h('div', { fontSize: '28px', fontWeight: 500, color: COLORS.text }, SITE_AUTHOR)]
							: []),
					]),
					// Titre et sous-titre
					h(
						'div',
						{ display: 'flex', flexDirection: 'column', gap: '20px', width: `${CONTENT_W}px` },
						[
							h(
								'div',
								{
									width: `${CONTENT_W}px`,
									fontFamily: 'Newsreader',
									fontWeight: 600,
									fontSize: `${titleSize}px`,
									lineHeight: 1.08,
									letterSpacing: '-1.5px',
									color: COLORS.text,
								},
								title,
							),
							...(subtitle
								? [
										h(
											'div',
											{
												width: `${CONTENT_W}px`,
												fontSize: '28px',
												lineHeight: 1.4,
												color: COLORS.muted,
											},
											subtitle,
										),
									]
								: []),
						],
					),
					// Pied : domaine + méta
					h(
						'div',
						{
							display: 'flex',
							justifyContent: 'space-between',
							width: `${CONTENT_W}px`,
							paddingTop: '22px',
							borderTop: `1px solid ${COLORS.border}`,
							fontSize: '24px',
							color: COLORS.muted,
						},
						[h('div', {}, SITE_DOMAIN), h('div', {}, meta ?? '')],
					),
				],
			),
		],
	);

	const svg = await satori(tree as Parameters<typeof satori>[0], {
		width: W,
		height: H,
		fonts: await getFonts(),
	});
	return sharp(Buffer.from(svg)).png().toBuffer();
}

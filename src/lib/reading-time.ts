// Temps de lecture estimé, en minutes (220 mots par minute, 1 minute au minimum).
export function readingTime(body: string | undefined): number {
	const words = body?.split(/\s+/).filter(Boolean).length ?? 0;
	return Math.max(1, Math.round(words / 220));
}

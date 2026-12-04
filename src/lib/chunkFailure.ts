/**
 * A part of the app that could not be fetched (Summit S1.7): a screen loaded
 * on first use, asked for with no signal, or replaced on the server by a newer
 * version. Not a fault in the app, so it gets its own screen, not the crash
 * screen's "Something in the app broke".
 *
 * Each browser words it its own way: Chrome "Failed to fetch dynamically
 * imported module", Safari "Importing a module script failed", Firefox "error
 * loading dynamically imported module", and a bundler's own "Loading chunk".
 */
export function isChunkFailure(error: unknown): boolean {
  const e = error as { name?: unknown; message?: unknown } | null
  const said = `${String(e?.name ?? '')} ${String(e?.message ?? '')}`
  return /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading (CSS )?chunk/i.test(said)
}

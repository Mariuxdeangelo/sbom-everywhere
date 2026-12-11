/*
Logo lookup shared by all views. Logos live in public/logos/<Name>.png; when a logo is missing,
a generic letter icon (public/logos/<letter>-solid.svg) is shown instead.
 */

export function logoUrl(name: string): string {
    return `logos/${name}.png`
}

export function fallbackLogoUrl(name: string): string {
    return `logos/${name.charAt(0).toLowerCase()}-solid.svg`
}

/** `@error` handler for <img> logos: switch to the letter icon once (never loops). */
export function onLogoError(event: Event, name: string): void {
    const img = event.target as HTMLImageElement
    const fallback = fallbackLogoUrl(name)
    if (!img.src.endsWith(fallback)) {
        img.src = fallback
    }
}

const resolvedLogos = new Map<string, Promise<string>>()

/** Resolves to the URL of the logo for `name`, or the fallback icon. Each name is probed only once. */
export function resolveLogoUrl(name: string): Promise<string> {
    let resolved = resolvedLogos.get(name)
    if (!resolved) {
        resolved = new Promise(resolve => {
            const probe = new Image()
            probe.onload = () => resolve(logoUrl(name))
            probe.onerror = () => resolve(fallbackLogoUrl(name))
            probe.src = logoUrl(name)
        })
        resolvedLogos.set(name, resolved)
    }
    return resolved
}

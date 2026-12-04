import { Capacitor } from '@capacitor/core'

export const isNative = Capacitor.isNativePlatform()

/**
 * The phone app is for studying only: notes, decks and imports are managed on
 * the web, and only device settings (server, theme, voice) are offered here.
 */
export const reviewOnly = isNative

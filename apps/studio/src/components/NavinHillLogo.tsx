import { cn } from "cn"

export const NAVINHILL_MEDIA_BASE = "https://media.navinhill.com/brand"

export const NAVINHILL_BRAND_ASSETS = {
  logoSvg: `${NAVINHILL_MEDIA_BASE}/logo.svg`,
  markSvg: `${NAVINHILL_MEDIA_BASE}/mark.svg`,
  iconSvg: `${NAVINHILL_MEDIA_BASE}/icon.svg`,
  faviconSvg: `${NAVINHILL_MEDIA_BASE}/favicon.svg`,
  faviconIco: `${NAVINHILL_MEDIA_BASE}/favicon.ico`,
  faviconDarkIco: `${NAVINHILL_MEDIA_BASE}/favicon-dark.ico`,
  favicon16: `${NAVINHILL_MEDIA_BASE}/favicon-16x16.png`,
  favicon32: `${NAVINHILL_MEDIA_BASE}/favicon-32x32.png`,
  favicon48: `${NAVINHILL_MEDIA_BASE}/favicon-48x48.png`,
  faviconDark16: `${NAVINHILL_MEDIA_BASE}/favicon-dark-16x16.png`,
  faviconDark32: `${NAVINHILL_MEDIA_BASE}/favicon-dark-32x32.png`,
  faviconDark48: `${NAVINHILL_MEDIA_BASE}/favicon-dark-48x48.png`,
  appleTouchIcon: `${NAVINHILL_MEDIA_BASE}/apple-touch-icon.png`,
  appleTouchIconDark: `${NAVINHILL_MEDIA_BASE}/apple-touch-icon-dark.png`,
  manifest: `${NAVINHILL_MEDIA_BASE}/site.webmanifest`,
  manifestDark: `${NAVINHILL_MEDIA_BASE}/site-dark.webmanifest`,
  logoLightPng: `${NAVINHILL_MEDIA_BASE}/logo-light-transparent.png`,
  logoDarkPng: `${NAVINHILL_MEDIA_BASE}/logo-dark-transparent.png`,
  logoBlackPng: `${NAVINHILL_MEDIA_BASE}/logo-black-transparent.png`,
  logoWhitePng: `${NAVINHILL_MEDIA_BASE}/logo-white-transparent.png`,
  iconLightPng: `${NAVINHILL_MEDIA_BASE}/icon-light-transparent.png`,
  iconDarkPng: `${NAVINHILL_MEDIA_BASE}/icon-dark-transparent.png`,
  iconBlackPng: `${NAVINHILL_MEDIA_BASE}/icon-black-transparent.png`,
  iconWhitePng: `${NAVINHILL_MEDIA_BASE}/icon-white-transparent.png`,
  ogImage: `${NAVINHILL_MEDIA_BASE}/og-image.png`,
  ogImageDark: `${NAVINHILL_MEDIA_BASE}/og-image-dark.png`,
} as const

interface NavinHillLogoProps {
  className?: string
  /** Show compact square icon mark instead of wide n_h wordmark. */
  variant?: "logo" | "icon"
  /** Accessible label for the mark. */
  label?: string
}

/**
 * Renders the live Cloudflare-hosted Navin Hill (`n_h`) brand vector directly from
 * `https://media.navinhill.com/brand/` using CSS masking so it automatically adopts
 * `currentColor` across every light/dark theme and ThemeParams ink override.
 */
export function NavinHillLogo({
  className,
  variant = "logo",
  label = "n_h",
}: NavinHillLogoProps) {
  const src = variant === "icon" ? NAVINHILL_BRAND_ASSETS.iconSvg : NAVINHILL_BRAND_ASSETS.logoSvg
  const aspectClass = variant === "icon" ? "h-5 w-5" : "h-5 w-[34px]"

  return (
    <span
      role="img"
      aria-label={label}
      data-nh-brand={variant}
      className={cn("inline-block shrink-0 bg-current align-middle", aspectClass, className)}
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  )
}

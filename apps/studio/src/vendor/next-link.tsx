import type { AnchorHTMLAttributes, MouseEvent } from "react"

export interface NextLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string | { pathname?: string }
  prefetch?: boolean
  replace?: boolean
  scroll?: boolean
  shallow?: boolean
  passHref?: boolean
  legacyBehavior?: boolean
}

export default function NextLink({
  href,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  shallow: _shallow,
  passHref: _passHref,
  legacyBehavior: _legacyBehavior,
  onClick,
  ...rest
}: NextLinkProps) {
  const resolvedHref = typeof href === "string" ? href : (href.pathname ?? "#")
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (!event.defaultPrevented && !resolvedHref.startsWith("http") && !resolvedHref.startsWith("#/")) {
      event.preventDefault()
    }
  }
  return <a href={resolvedHref} onClick={handleClick} {...rest} />
}

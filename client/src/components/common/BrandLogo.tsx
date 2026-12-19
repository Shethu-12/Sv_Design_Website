import { Link } from 'react-router-dom';

export type BrandLogoVariant = 'navbar' | 'footer' | 'sidebar' | 'modal';

type BrandLogoProps = {
  variant?: BrandLogoVariant;
  showTagline?: boolean;
  className?: string;
  to?: string;
};

const variantClasses: Record<BrandLogoVariant, string> = {
  navbar: 'brand-logo-navbar',
  footer: 'brand-logo-footer',
  sidebar: 'brand-logo-sidebar',
  modal: 'brand-logo-modal',
};

export function BrandLogo({
  variant = 'navbar',
  showTagline = false,
  className = '',
  to,
}: BrandLogoProps) {
  const lockup = (
    <span className={`brand-logo-lockup brand-logo-${variant} ${className}`.trim()}>
      <span className="brand-logo-mark" aria-hidden="true">
        <img src="/svlogo.jpg" alt="" draggable={false} />
      </span>
      <span className="brand-logo-copy">
        <span className="brand-logo-name">SV DESIGN</span>
        <span className="brand-logo-subtitle">&amp; PROFILE SOLUTIONS</span>
      </span>
    </span>
  );

  return (
    to ? <Link className="brand-logo-link" to={to} aria-label="SV Design home">{lockup}</Link> : lockup
  );
}

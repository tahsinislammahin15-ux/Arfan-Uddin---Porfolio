import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About', end: false },
  { to: '/services', label: 'Services', end: false },
  { to: '/portfolio', label: 'Portfolio', end: false },
  { to: '/certificates', label: 'Certificates', end: false },
  { to: '/contact', label: 'Contact', end: false },
] as const;

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleCloseDrawer = () => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-surface-border bg-surface-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-navy-900 transition-colors hover:text-navy-800 sm:text-xl"
          >
            Arfan Digital <span className="text-gold-text">Zone</span>
          </Link>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'border-b-2 border-gold-500 font-semibold text-navy-900'
                      : 'text-text-muted hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Mobile Drawer Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/contact"
              onClick={() => trackEvent('cta_hire_me_click', { location: 'header_desktop' })}
              className="hidden min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-5 py-2 text-sm font-semibold text-navy-950 transition-colors duration-150 hover:bg-gold-600 lg:inline-flex"
            >
              Hire Me
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-navy-900 transition-colors duration-150 hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      <div
        aria-hidden={!mobileOpen}
        onClick={handleCloseDrawer}
        className={`fixed inset-0 z-50 bg-navy-950/60 transition-opacity duration-200 lg:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Mobile Drawer Panel */}
      <aside
        ref={drawerRef}
        id="mobile-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-[300px] flex-col bg-surface-card shadow-xl transition-transform duration-200 ease-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            tabIndex={mobileOpen ? 0 : -1}
            className="whitespace-nowrap text-base font-bold tracking-tight text-navy-900"
          >
            Arfan Digital <span className="text-gold-text">Zone</span>
          </Link>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleCloseDrawer}
            tabIndex={mobileOpen ? 0 : -1}
            aria-label="Close navigation menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-navy-900 transition-colors duration-150 hover:bg-surface-muted"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Mobile primary navigation"
          className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-gold-soft font-semibold text-navy-950'
                    : 'text-text-primary hover:bg-surface-muted'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-surface-border p-4">
          <Link
            to="/contact"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => {
              setMobileOpen(false);
              trackEvent('cta_hire_me_click', { location: 'header_mobile_drawer' });
            }}
            className="flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors duration-150 hover:bg-gold-600"
          >
            Hire Me
          </Link>
        </div>
      </aside>
    </>
  );
}

import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <SeoHead
        title="Page Not Found | Arfan Digital Zone"
        description="The requested page could not be found."
        noindex={true}
      />
      <p className="text-sm font-semibold tabular-nums text-gold-text">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-text-muted sm:text-base">
        The page you are looking for does not exist or may have moved. Use the link below to return to the homepage.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-gold-500 px-6 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}

import Link from 'next/link';

type AuthErrorPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

function readParam(input: string | string[] | undefined): string {
  if (!input) return '';
  return Array.isArray(input) ? input[0] ?? '' : input;
}

export default function AuthErrorPage({ searchParams }: AuthErrorPageProps) {
  const message = readParam(searchParams?.message) || 'Authentication failed.';
  const locale = readParam(searchParams?.locale) || 'en';

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
      <h1 className="text-3xl font-semibold text-rose-700 dark:text-rose-300">Authentication Error</h1>
      <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-base text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
        {message}
      </p>
      <Link
        href={`/${locale}/login`}
        className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gray-900 px-5 py-4 text-lg font-medium text-white dark:bg-white dark:text-gray-900"
      >
        Back to sign in
      </Link>
    </div>
  );
}

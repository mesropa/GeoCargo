import AuthCallbackClient from './AuthCallbackClient';

type SearchParams = Record<string, string | string[] | undefined>;

function readString(value: string | string[] | undefined): string | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

export default function AuthCallbackPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  return (
    <AuthCallbackClient
      params={{
        code: readString(searchParams?.code),
        token_hash: readString(searchParams?.token_hash),
        type: readString(searchParams?.type),
        next: readString(searchParams?.next),
        error: readString(searchParams?.error),
        error_description: readString(searchParams?.error_description),
      }}
    />
  );
}

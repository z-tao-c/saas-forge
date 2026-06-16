import { UnauthorizedContent } from './unauthorized-content';

type UnauthorizedPageProps = {
  searchParams?: Promise<{
    message?: string;
    code?: string;
    key?: string;
    status?: string;
    redirectTo?: string;
  }>;
};

export default async function UnauthorizedPage({
  searchParams,
}: UnauthorizedPageProps) {
  const params = await searchParams;
  const message = params?.message;
  const code = params?.code;
  const key = params?.key;
  const status = params?.status;
  const redirectTo = params?.redirectTo ?? '/dashboard';

  return (
    <UnauthorizedContent
      code={code}
      errorKey={key}
      message={message}
      redirectTo={redirectTo}
      status={status}
    />
  );
}

import { redirect } from 'next/navigation';

type Params = {
  params: { locale?: string };
};

export default function LoadsRedirect({ params }: Params) {
  const locale = params?.locale || 'en';
  redirect(`/${locale}/dashboard?tab=loads`);
}

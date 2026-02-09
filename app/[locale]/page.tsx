import { redirect } from 'next/navigation';

export default function LocaleRootRedirect() {
  // Relative redirect keeps the current locale segment (e.g., /en -> /en/dashboard)
  redirect('dashboard?tab=loads');
}

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../../src/lib/supabaseClient';

type ProfileState = {
  name: string;
  phone: string;
  city: string;
};

const supabase = createSupabaseBrowserClient();

export default function ProfilePage() {
  const params = useParams();
  const locale = String((params as { locale?: string })?.locale || 'en');
  const [profile, setProfile] = useState<ProfileState>({ name: '', phone: '', city: '' });
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        setError('Please sign in first.');
        setLoading(false);
        return;
      }
      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('name,phone,city,verified')
        .eq('id', userId)
        .maybeSingle();
      if (profileError) setError(profileError.message);
      setProfile({
        name: data?.name || '',
        phone: data?.phone || '',
        city: data?.city || '',
      });
      setVerified(Boolean(data?.verified));
      setLoading(false);
    }
    load();
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMsg('');
    setBusy(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) {
      setBusy(false);
      setError('Please sign in first.');
      return;
    }
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        name: profile.name.trim() || null,
        phone: profile.phone.trim() || null,
        city: profile.city.trim() || null,
      })
      .eq('id', userId);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setMsg('Profile saved.');
  }

  if (loading) return <div className="mx-auto max-w-3xl p-4 text-lg text-gray-700 dark:text-gray-300">Loading profile...</div>;

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Your Profile</h1>
        <p className="mt-1 text-lg text-gray-700 dark:text-gray-300">
          Locale: {locale.toUpperCase()}
        </p>
        <div className="mt-3 inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200">
          {verified ? 'Verified account' : 'Verification pending'}
        </div>

        <form onSubmit={save} className="mt-4 grid gap-3">
          <input
            value={profile.name}
            onChange={(event) => setProfile({ ...profile, name: event.target.value })}
            placeholder="Name"
            className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <input
            value={profile.phone}
            onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
            placeholder="Phone"
            className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <input
            value={profile.city}
            onChange={(event) => setProfile({ ...profile, city: event.target.value })}
            placeholder="City"
            className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <button
            type="submit"
            disabled={busy}
            className="h-12 rounded-2xl bg-gray-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900"
          >
            {busy ? 'Saving...' : 'Save profile'}
          </button>
        </form>

        {error ? <p className="mt-3 text-base text-rose-600 dark:text-rose-300">{error}</p> : null}
        {msg ? <p className="mt-3 text-base text-emerald-600 dark:text-emerald-300">{msg}</p> : null}
      </div>
    </div>
  );
}

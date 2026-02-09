'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../lib/supabaseClient';
import { featureFlags } from '../../lib/featureFlags';
import FiltersDrawer, { InlineFilters } from './FiltersDrawer';
import ListingCard from './ListingCard';
import type { BoardTab, DriverRating, DriverRow, FeedFilters, LoadRow, ProfileRow, ReviewRow } from './types';
import { TRAILER_TYPES } from './types';

type LoadFormState = {
  from_city: string;
  to_city: string;
  pickup_date: string;
  weight: string;
  phone: string;
  trailer_type: string;
  comment: string;
  telegram_username: string;
};

type DriverFormState = {
  base_city: string;
  availability_date: string;
  capacity_tons: string;
  phone: string;
  trailer_type: string;
  comment: string;
  telegram_username: string;
};

const supabase = createSupabaseBrowserClient();
const DEFAULT_FILTERS: FeedFilters = {
  from: '',
  to: '',
  date: '',
  trailerType: '',
  weightOrCapacity: '',
  sort: 'boosted_newest',
};
const EMPTY_LOAD: LoadFormState = { from_city: '', to_city: '', pickup_date: '', weight: '', phone: '', trailer_type: '', comment: '', telegram_username: '' };
const EMPTY_DRIVER: DriverFormState = { base_city: '', availability_date: '', capacity_tons: '', phone: '', trailer_type: '', comment: '', telegram_username: '' };

const asNum = (v: string | null) => Number.parseFloat((v || '').replace(',', '.')) || 0;
const nowMs = () => new Date().getTime();
const isBoosted = (v: string | null) => Boolean(v && new Date(v).getTime() > nowMs());
const readTab = (v: string | null): BoardTab => (v === 'drivers' ? 'drivers' : 'loads');
const futureIso = (hours: number) => new Date(nowMs() + hours * 3600 * 1000).toISOString();

function rateLimit(action: string, minMs = 12000): string {
  if (typeof window === 'undefined') return '';
  const key = `geocargo:rate:${action}`;
  const now = nowMs();
  const prev = Number.parseInt(window.localStorage.getItem(key) || '0', 10);
  if (prev && now - prev < minMs) return `Please wait ${Math.ceil((minMs - (now - prev)) / 1000)}s and retry.`;
  window.localStorage.setItem(key, String(now));
  return '';
}

export default function MarketplaceDashboard() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = String((params as { locale?: string })?.locale || 'en');
  const variant = featureFlags.uiVariant;

  const tab = readTab(searchParams.get('tab'));
  const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FILTERS);
  const [loads, setLoads] = useState<LoadRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileRow>>({});
  const [userId, setUserId] = useState('');
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [loadForm, setLoadForm] = useState<LoadFormState>(EMPTY_LOAD);
  const [driverForm, setDriverForm] = useState<DriverFormState>(EMPTY_DRIVER);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [boostingId, setBoostingId] = useState('');
  const [reviewingId, setReviewingId] = useState('');

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data: authData } = await supabase.auth.getUser();
    const uid = authData.user?.id || '';
    setUserId(uid);
    const [loadsRes, driversRes, reviewsRes, publicProfilesRes, ownProfileRes] = await Promise.all([
      supabase.from('loads').select('id,user_id,from_city,to_city,pickup_date,weight,price,phone,comment,trailer_type,telegram_username,whatsapp_phone,boosted_until,created_at').order('created_at', { ascending: false }).limit(120),
      supabase.from('drivers').select('id,user_id,base_city,availability_date,capacity_tons,phone,comment,trailer_type,telegram_username,whatsapp_phone,boosted_until,created_at').order('created_at', { ascending: false }).limit(120),
      supabase.from('reviews').select('id,driver_id,reviewer_id,rating,comment,created_at').order('created_at', { ascending: false }).limit(250),
      supabase.from('public_profiles').select('id,name,phone,city,verified,is_premium').limit(500),
      uid ? supabase.from('profiles').select('id,is_premium').eq('id', uid).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    if (loadsRes.error || driversRes.error || reviewsRes.error) {
      setError(loadsRes.error?.message || driversRes.error?.message || reviewsRes.error?.message || 'Failed to load');
    }
    setLoads((loadsRes.data || []) as LoadRow[]);
    setDrivers((driversRes.data || []) as DriverRow[]);
    setReviews((reviewsRes.data || []) as ReviewRow[]);
    const map: Record<string, ProfileRow> = {};
    (publicProfilesRes.data || []).forEach((p) => {
      map[p.id] = p as ProfileRow;
    });
    setProfiles(map);
    setIsPremiumUser(Boolean((ownProfileRes as { data?: { is_premium?: boolean } | null })?.data?.is_premium));
    setLoading(false);
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      void refreshAll();
    }, 0);
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void refreshAll();
      router.refresh();
    });
    return () => {
      clearTimeout(initial);
      sub.subscription.unsubscribe();
    };
  }, [refreshAll, router]);

  const ratingsByDriver = useMemo<Record<string, DriverRating>>(() => {
    const tmp: Record<string, { sum: number; count: number }> = {};
    reviews.forEach((r) => {
      if (!tmp[r.driver_id]) tmp[r.driver_id] = { sum: 0, count: 0 };
      tmp[r.driver_id].sum += r.rating;
      tmp[r.driver_id].count += 1;
    });
    return Object.fromEntries(Object.entries(tmp).map(([driverId, v]) => [driverId, { average: v.sum / v.count, count: v.count }]));
  }, [reviews]);

  const filteredLoads = useMemo(() => loads.filter((x) => (!filters.from || x.from_city.toLowerCase().includes(filters.from.toLowerCase())) && (!filters.to || x.to_city.toLowerCase().includes(filters.to.toLowerCase())) && (!filters.date || x.pickup_date === filters.date) && (!filters.trailerType || (x.trailer_type || '').toLowerCase() === filters.trailerType.toLowerCase()) && (!filters.weightOrCapacity || asNum(x.weight) >= asNum(filters.weightOrCapacity))).sort((a, b) => filters.sort === 'soonest' ? new Date(a.pickup_date).getTime() - new Date(b.pickup_date).getTime() : filters.sort === 'newest' ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime() : Number(isBoosted(b.boosted_until)) - Number(isBoosted(a.boosted_until)) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()), [filters, loads]);
  const filteredDrivers = useMemo(() => drivers.filter((x) => (!filters.from || x.base_city.toLowerCase().includes(filters.from.toLowerCase())) && (!filters.date || x.availability_date === filters.date) && (!filters.trailerType || (x.trailer_type || '').toLowerCase() === filters.trailerType.toLowerCase()) && (!filters.weightOrCapacity || asNum(x.capacity_tons) >= asNum(filters.weightOrCapacity))).sort((a, b) => filters.sort === 'soonest' ? new Date(a.availability_date).getTime() - new Date(b.availability_date).getTime() : filters.sort === 'newest' ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime() : Number(isBoosted(b.boosted_until)) - Number(isBoosted(a.boosted_until)) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()), [drivers, filters]);

  const phoneVisible = (ownerId: string) => !featureFlags.enablePhoneGating || !featureFlags.enablePremium || ownerId === userId || isPremiumUser;
  const setTabInUrl = (next: BoardTab) => {
    const paramsState = new URLSearchParams(searchParams.toString());
    paramsState.set('tab', next);
    router.replace(`/${locale}/dashboard?${paramsState.toString()}`);
  };

  async function mustAuth(): Promise<boolean> {
    if (userId) return true;
    setError('Please sign in first.');
    router.push(`/${locale}/login`);
    return false;
  }

  async function createLoad(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!(await mustAuth())) return;
    if (!loadForm.from_city.trim() || !loadForm.to_city.trim() || !loadForm.pickup_date || !loadForm.phone.trim()) {
      setError('From, To, pickup date and phone are required.');
      return;
    }
    const limited = rateLimit('create-load');
    if (limited) return setError(limited);
    setBusy(true);
    const { error: insertError } = await supabase.from('loads').insert({
      user_id: userId,
      from_city: loadForm.from_city.trim(),
      to_city: loadForm.to_city.trim(),
      pickup_date: loadForm.pickup_date,
      weight: loadForm.weight.trim() || null,
      phone: loadForm.phone.trim(),
      trailer_type: loadForm.trailer_type || null,
      comment: loadForm.comment.trim() || null,
      telegram_username: loadForm.telegram_username.trim() || null,
      whatsapp_phone: loadForm.phone.trim(),
    });
    setBusy(false);
    if (insertError) return setError(insertError.message);
    setLoadForm(EMPTY_LOAD);
    setMessage('Load posted.');
    refreshAll();
  }

  async function createDriver(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!(await mustAuth())) return;
    if (!driverForm.base_city.trim() || !driverForm.availability_date || !driverForm.phone.trim()) {
      setError('Base city, available date and phone are required.');
      return;
    }
    const limited = rateLimit('create-driver');
    if (limited) return setError(limited);
    setBusy(true);
    const { error: insertError } = await supabase.from('drivers').insert({
      user_id: userId,
      base_city: driverForm.base_city.trim(),
      availability_date: driverForm.availability_date,
      capacity_tons: driverForm.capacity_tons.trim() || null,
      phone: driverForm.phone.trim(),
      trailer_type: driverForm.trailer_type || null,
      comment: driverForm.comment.trim() || null,
      telegram_username: driverForm.telegram_username.trim() || null,
      whatsapp_phone: driverForm.phone.trim(),
    });
    setBusy(false);
    if (insertError) return setError(insertError.message);
    setDriverForm(EMPTY_DRIVER);
    setMessage('Driver posted.');
    refreshAll();
  }

  async function submitReview(driverId: string, rating: number, comment: string) {
    if (!(await mustAuth())) return;
    const limited = rateLimit('review');
    if (limited) return setError(limited);
    setReviewingId(driverId);
    const { error: reviewError } = await supabase.from('reviews').upsert(
      { driver_id: driverId, reviewer_id: userId, rating, comment: comment.trim() || null },
      { onConflict: 'reviewer_id,driver_id' },
    );
    setReviewingId('');
    if (reviewError) return setError(reviewError.message);
    setMessage('Review saved.');
    refreshAll();
  }

  async function boost(kind: 'load' | 'driver', listingId: string, hours: 24 | 72) {
    if (!(await mustAuth())) return;
    const limited = rateLimit('boost', 5000);
    if (limited) return setError(limited);
    setBoostingId(listingId);
    const expiresAt = futureIso(hours);
    const { error: boostError } = await supabase.from('boosts').insert({
      user_id: userId,
      listing_type: kind,
      listing_id: listingId,
      duration_hours: hours,
      status: 'active',
      expires_at: expiresAt,
    });
    if (!boostError) {
      await supabase.from(kind === 'load' ? 'loads' : 'drivers').update({ boosted_until: expiresAt }).eq('id', listingId);
      setMessage('Boost activated.');
    } else {
      setError(boostError.message);
    }
    setBoostingId('');
    refreshAll();
  }

  async function togglePremium() {
    if (!(await mustAuth())) return;
    setBusy(true);
    if (isPremiumUser) {
      await supabase.from('subscriptions').update({ status: 'canceled', canceled_at: new Date().toISOString() }).eq('user_id', userId).eq('status', 'active');
      await supabase.from('profiles').update({ is_premium: false }).eq('id', userId);
      setMessage('Premium canceled.');
    } else {
      await supabase.from('subscriptions').insert({
        user_id: userId,
        plan: 'premium',
        status: 'active',
        expires_at: futureIso(30 * 24),
      });
      await supabase.from('profiles').update({ is_premium: true }).eq('id', userId);
      setMessage('Premium activated (mock).');
    }
    setBusy(false);
    refreshAll();
  }

  const isDriversTab = tab === 'drivers';
  const cards = isDriversTab
    ? filteredDrivers.map((driver) => (
        <ListingCard
          key={driver.id}
          kind="driver"
          item={driver}
          isOwner={driver.user_id === userId}
          isPremiumOwner={Boolean(profiles[driver.user_id]?.is_premium)}
          isBoosted={isBoosted(driver.boosted_until)}
          showPhone={phoneVisible(driver.user_id)}
          rating={ratingsByDriver[driver.id] || { average: 0, count: 0 }}
          canReview={Boolean(userId && driver.user_id !== userId)}
          onSubmitReview={(rating, comment) => submitReview(driver.id, rating, comment)}
          onBoost={(hours) => boost('driver', driver.id, hours)}
          isBoosting={boostingId === driver.id}
          isReviewing={reviewingId === driver.id}
          showMapPreview={variant === 'C'}
        />
      ))
    : filteredLoads.map((load) => (
        <ListingCard
          key={load.id}
          kind="load"
          item={load}
          isOwner={load.user_id === userId}
          isPremiumOwner={Boolean(profiles[load.user_id]?.is_premium)}
          isBoosted={isBoosted(load.boosted_until)}
          showPhone={phoneVisible(load.user_id)}
          onBoost={(hours) => boost('load', load.id, hours)}
          isBoosting={boostingId === load.id}
          showMapPreview={variant === 'C'}
        />
      ));

  if (loading) return <div className="mx-auto max-w-5xl p-4 text-lg text-gray-700 dark:text-gray-300">Loading...</div>;

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-3 sm:p-4">
      <section className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">GeoCargo Marketplace</h1>
            <p className="text-lg text-gray-700 dark:text-gray-300">Mobile-first board for loads and drivers.</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/${locale}/profile`} className="inline-flex h-12 items-center rounded-2xl border border-gray-300 px-4 text-base font-medium text-gray-800 dark:border-gray-700 dark:text-gray-100">Profile</Link>
            <button type="button" onClick={togglePremium} disabled={!userId || busy || !featureFlags.enablePremium} className="h-12 rounded-2xl bg-sky-600 px-4 text-base font-semibold text-white disabled:opacity-60">{isPremiumUser ? 'Cancel Premium' : 'Premium (mock)'}</button>
          </div>
        </div>
        {variant === 'C' ? <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-3 text-base text-sky-900 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-100">Variant C: stronger post CTA with map placeholders.</div> : null}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setTabInUrl('loads')} className={`h-14 rounded-2xl text-lg font-semibold ${tab === 'loads' ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'}`}>Find Load</button>
          <button type="button" onClick={() => setTabInUrl('drivers')} className={`h-14 rounded-2xl text-lg font-semibold ${tab === 'drivers' ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'}`}>Find Driver</button>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} placeholder={isDriversTab ? 'Base city' : 'From city'} className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
          {!isDriversTab ? <input value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} placeholder="To city" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" /> : <select value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as FeedFilters['sort'] }))} className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"><option value="boosted_newest">Boosted first</option><option value="newest">Newest</option><option value="soonest">Soonest date</option></select>}
        </div>
        {variant === 'B' ? <button type="button" onClick={() => setDrawerOpen(true)} className="mt-3 h-12 w-full rounded-2xl border border-gray-300 text-lg font-medium text-gray-800 sm:hidden dark:border-gray-700 dark:text-gray-100">Open Filters</button> : null}
        <div className="mt-3"><InlineFilters filters={filters} onChange={setFilters} isDriversTab={isDriversTab} /></div>
      </section>
      <section className="space-y-4">{cards.length ? cards : <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-lg text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">No listings found.</div>}</section>
      <section className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{tab === 'loads' ? 'Create Load' : 'Create Driver'}</h2>
        <p className="mt-1 text-base text-gray-700 dark:text-gray-300">Required fields are marked with *.</p>
        {tab === 'loads' ? <LoadForm form={loadForm} setForm={setLoadForm} onSubmit={createLoad} busy={busy} /> : <DriverForm form={driverForm} setForm={setDriverForm} onSubmit={createDriver} busy={busy} />}
        {error ? <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-base text-rose-700 dark:border-rose-900 dark:bg-rose-950/20 dark:text-rose-300">{error}</p> : null}
        {message ? <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-base text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300">{message}</p> : null}
      </section>
      <FiltersDrawer open={drawerOpen} filters={filters} onChange={setFilters} isDriversTab={isDriversTab} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}

function LoadForm({
  form,
  setForm,
  onSubmit,
  busy,
}: {
  form: LoadFormState;
  setForm: (next: LoadFormState) => void;
  onSubmit: (event: React.FormEvent) => void;
  busy: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-2">
      <input value={form.from_city} onChange={(e) => setForm({ ...form, from_city: e.target.value })} placeholder="From city *" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input value={form.to_city} onChange={(e) => setForm({ ...form, to_city: e.target.value })} placeholder="To city *" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input type="date" value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} className="gc-date h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone *" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="Weight (optional)" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <select value={form.trailer_type} onChange={(e) => setForm({ ...form, trailer_type: e.target.value })} className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100">
        <option value="">Trailer type (optional)</option>
        {TRAILER_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
      </select>
      <input value={form.telegram_username} onChange={(e) => setForm({ ...form, telegram_username: e.target.value })} placeholder="Telegram username (optional)" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={3} placeholder="Comment (optional)" className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <button type="submit" disabled={busy} className="h-12 rounded-2xl bg-gray-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900">{busy ? 'Publishing...' : 'Post Load'}</button>
    </form>
  );
}

function DriverForm({
  form,
  setForm,
  onSubmit,
  busy,
}: {
  form: DriverFormState;
  setForm: (next: DriverFormState) => void;
  onSubmit: (event: React.FormEvent) => void;
  busy: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-2">
      <input value={form.base_city} onChange={(e) => setForm({ ...form, base_city: e.target.value })} placeholder="Base city *" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input type="date" value={form.availability_date} onChange={(e) => setForm({ ...form, availability_date: e.target.value })} className="gc-date h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone *" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <input value={form.capacity_tons} onChange={(e) => setForm({ ...form, capacity_tons: e.target.value })} placeholder="Capacity tons (optional)" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <select value={form.trailer_type} onChange={(e) => setForm({ ...form, trailer_type: e.target.value })} className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100">
        <option value="">Trailer type (optional)</option>
        {TRAILER_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
      </select>
      <input value={form.telegram_username} onChange={(e) => setForm({ ...form, telegram_username: e.target.value })} placeholder="Telegram username (optional)" className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={3} placeholder="Comment (optional)" className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
      <button type="submit" disabled={busy} className="h-12 rounded-2xl bg-gray-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900">{busy ? 'Publishing...' : 'Post Driver'}</button>
    </form>
  );
}

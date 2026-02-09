'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../../src/lib/supabaseClient';

type Locale = 'en' | 'ru' | 'ka' | 'tr' | 'kz';
type PostCopy = {
  title: string;
  subtitle: string;
  back: string;
  from: string;
  to: string;
  trailer: string;
  weight: string;
  date: string;
  phone: string;
  price: string;
  comment: string;
  publish: string;
  publishing: string;
  ok: string;
  needLogin: string;
};

type TrailerType =
  | 'Curtainsider'
  | 'Reefer'
  | 'Flatbed'
  | 'Lowbed'
  | 'Tanker'
  | 'Container'
  | 'Car carrier'
  | 'Other';

const TRAILERS: TrailerType[] = [
  'Curtainsider',
  'Reefer',
  'Flatbed',
  'Lowbed',
  'Tanker',
  'Container',
  'Car carrier',
  'Other',
];

const copy: Record<Locale, PostCopy> = {
  en: {
    title: 'Post a Load',
    subtitle: 'Create a clean listing that people understand fast.',
    back: 'Back',
    from: 'From (city)',
    to: 'To (city/country)',
    trailer: 'Trailer type',
    weight: 'Weight (e.g., 18t)',
    date: 'Pickup date',
    phone: 'Phone / WhatsApp (+995…)',
    price: 'Price (optional)',
    comment: 'Comment (optional)',
    publish: 'Publish',
    publishing: 'Publishing…',
    ok: 'Posted successfully!',
    needLogin: 'Please sign in first.',
  },
  ru: {
    title: 'Разместить груз',
    subtitle: 'Сделаем объявление понятным даже для людей в возрасте.',
    back: 'Назад',
    from: 'Откуда (город)',
    to: 'Куда (город/страна)',
    trailer: 'Тип трейлера',
    weight: 'Вес (например 18т)',
    date: 'Дата загрузки',
    phone: 'Телефон / WhatsApp (+995...)',
    price: 'Цена (необязательно)',
    comment: 'Комментарий (необязательно)',
    publish: 'Опубликовать',
    publishing: 'Публикация...',
    ok: 'Готово! Объявление опубликовано.',
    needLogin: 'Сначала войдите в аккаунт.',
  },
  ka: {
    title: 'ტვირთის დამატება',
    subtitle: 'მოკლე, გასაგები და სუფთა განცხადება.',
    back: 'უკან',
    from: 'საიდან (ქალაქი)',
    to: 'სად (ქალაქი/ქვეყანა)',
    trailer: 'ტრაილერის ტიპი',
    weight: 'წონა (მაგ: 18ტ)',
    date: 'ჩატვირთვის თარიღი',
    phone: 'ტელეფონი / WhatsApp (+995...)',
    price: 'ფასი (არასავალდებულო)',
    comment: 'კომენტარი (არასავალდებულო)',
    publish: 'გამოქვეყნება',
    publishing: 'გამოქვეყნდება…',
    ok: 'გადაგზავნილია! განცხადება გამოქვეყნდა.',
    needLogin: 'ჯერ შეხვდით სისტემაში.',
  },
  tr: {
    title: 'Yük Ekle',
    subtitle: 'Herkesin hızlı anlayacağı temiz bir ilan.',
    back: 'Geri',
    from: 'Nereden (şehir)',
    to: 'Nereye (şehir/ülke)',
    trailer: 'Dorse tipi',
    weight: 'Ağırlık (örn: 18t)',
    date: 'Yükleme tarihi',
    phone: 'Telefon / WhatsApp (+995...)',
    price: 'Fiyat (opsiyonel)',
    comment: 'Not (opsiyonel)',
    publish: 'Yayınla',
    publishing: 'Yayınlanıyor...',
    ok: 'Başarılı! İlan yayınlandı.',
    needLogin: 'Önce giriş yap.',
  },
  kz: {
    title: 'Жүк қосу',
    subtitle: 'Әркім тез түсінетін таза хабарлама.',
    back: 'Артқа',
    from: 'Қайдан (қала)',
    to: 'Қайда (қала/ел)',
    trailer: 'Трейлер түрі',
    weight: 'Салмақ (мысалы 18т)',
    date: 'Жүкеу күні',
    phone: 'Телефон / WhatsApp (+995...)',
    price: 'Баға (қалаулы емес)',
    comment: 'Комментарий (қалаулы емес)',
    publish: 'Жариялау',
    publishing: 'Жариялануда...',
    ok: 'Дайын! Жарияланды.',
    needLogin: 'Алдымен кіріңіз.',
  },
};

type Draft = {
  from_city: string;
  to_city: string;
  trailer_type: TrailerType;
  weight: string;
  pickup_date: string; // YYYY-MM-DD
  phone: string;
  price: string;
  comment: string;
};

const DRAFT_KEY = 'geocargo:postload:draft:v1';

function safeLoadDraft(): Draft {
  if (typeof window === 'undefined') {
    return {
      from_city: '',
      to_city: '',
      trailer_type: 'Curtainsider',
      weight: '',
      pickup_date: '',
      phone: '',
      price: '',
      comment: '',
    };
  }

  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) throw new Error('no draft');
    const parsed = JSON.parse(raw);
    return {
      from_city: String(parsed.from_city || ''),
      to_city: String(parsed.to_city || ''),
      trailer_type: (TRAILERS.includes(parsed.trailer_type) ? parsed.trailer_type : 'Curtainsider') as TrailerType,
      weight: String(parsed.weight || ''),
      pickup_date: String(parsed.pickup_date || ''),
      phone: String(parsed.phone || ''),
      price: String(parsed.price || ''),
      comment: String(parsed.comment || ''),
    };
  } catch {
    return {
      from_city: '',
      to_city: '',
      trailer_type: 'Curtainsider',
      weight: '',
      pickup_date: '',
      phone: '',
      price: '',
      comment: '',
    };
  }
}

function safeSaveDraft(d: Draft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {}
}

function safeClearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

export default function PostLoadPage() {
  const params = useParams();
  const locale = (params as { locale?: Locale })?.locale || 'en';
  const t = copy[locale] ?? copy.en;

  const router = useRouter();
  const backPath = useMemo(() => `/${locale}/dashboard?tab=loads`, [locale]);

  const [draft, setDraft] = useState<Draft>(() => safeLoadDraft());
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string>('');
  const [err, setErr] = useState<string>('');

  useEffect(() => {
    safeSaveDraft(draft);
  }, [draft]);

  async function submit() {
    setErr('');
    setMsg('');

    if (!draft.from_city.trim() || !draft.to_city.trim() || !draft.phone.trim() || !draft.pickup_date.trim()) {
      setErr('Please fill required fields.');
      return;
    }

    setLoading(true);

    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes?.user;
    if (!user) {
      setLoading(false);
      setErr(t.needLogin);
      router.replace(`/${locale}/login`);
      return;
    }

    const payload = {
      user_id: user.id,
      from_city: draft.from_city.trim(),
      to_city: draft.to_city.trim(),
      trailer_type: draft.trailer_type,
      weight: draft.weight.trim() || null,
      pickup_date: draft.pickup_date.trim() || null,
      phone: draft.phone.trim(),
      price: draft.price.trim() || null,
      comment: draft.comment.trim() || null,
    };

    const { error } = await supabase.from('loads').insert(payload);

    setLoading(false);

    if (error) {
      setErr(error.message);
      return;
    }

    setMsg(t.ok);
    safeClearDraft();

    setTimeout(() => {
      router.replace(backPath);
      router.refresh();
    }, 400);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)] backdrop-blur dark:border-white/10 dark:bg-white/5 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{t.title}</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-white/70">{t.subtitle}</p>
          </div>

          <Link
            href={backPath}
            className="w-fit rounded-2xl border border-black/10 bg-black/5 px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-black/10 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
          >
            ← {t.back}
          </Link>
        </div>

        <div className="mt-6 grid gap-3">
          <Field
            label={`${t.from} *`}
            value={draft.from_city}
            onChange={(v) => setDraft((d) => ({ ...d, from_city: v }))}
            placeholder={t.from}
          />
          <Field
            label={`${t.to} *`}
            value={draft.to_city}
            onChange={(v) => setDraft((d) => ({ ...d, to_city: v }))}
            placeholder={t.to}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t.trailer} *</label>
              <select
                value={draft.trailer_type}
                onChange={(e) => setDraft((d) => ({ ...d, trailer_type: e.target.value as TrailerType }))}
                className="mt-1 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white"
              >
                {TRAILERS.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </div>

            <Field
              label={`${t.weight}`}
              value={draft.weight}
              onChange={(v) => setDraft((d) => ({ ...d, weight: v }))}
              placeholder={t.weight}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t.date} *</label>
              <input
                type="date"
                value={draft.pickup_date}
                onChange={(e) => setDraft((d) => ({ ...d, pickup_date: e.target.value }))}
                className="mt-1 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white"
              />
            </div>

            <Field
              label={`${t.phone} *`}
              value={draft.phone}
              onChange={(v) => setDraft((d) => ({ ...d, phone: v }))}
              placeholder={t.phone}
            />
          </div>

          <Field
            label={t.price}
            value={draft.price}
            onChange={(v) => setDraft((d) => ({ ...d, price: v }))}
            placeholder={t.price}
          />

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t.comment}</label>
            <textarea
              value={draft.comment}
              onChange={(e) => setDraft((d) => ({ ...d, comment: e.target.value }))}
              placeholder={t.comment}
              rows={4}
              className="mt-1 block w-full resize-none rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/40"
            />
          </div>

          {err ? <p className="text-sm text-red-500">{err}</p> : null}
          {msg ? <p className="text-sm text-emerald-500">{msg}</p> : null}

          <button
            type="button"
            disabled={loading}
            onClick={submit}
            className="mt-2 w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-60"
          >
            {loading ? t.publishing : t.publish}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 dark:text-white/70">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/40"
      />
    </div>
  );
}




/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useRef, useState, useTransition, Dispatch, SetStateAction, type KeyboardEventHandler } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '../../../src/lib/supabaseClient';

type Locale = 'en' | 'ru' | 'ka' | 'tr' | 'kz';

type LoadRow = {
  id: string | number;
  from_city: string | null;
  to_city: string | null;
  trailer_type: string | null;
  pickup_date: string | null;
  weight: string | null;
  phone: string | null;
  comment: string | null;
  user_id?: string | null;
  created_at: string | null;
};

type DriverRow = {
  id: string | number;
  name: string | null;
  phone: string | null;
  user_id?: string | null;
  base_city: string | null;
  to_city?: string | null;
  destination_city?: string | null;
  trailer_type: string | null;
  capacity_tons: string | null;
  availability_date: string | null;
  telegram_username?: string | null;
  telegram?: string | null;
  comment: string | null;
  created_at: string | null;
};

const LOCALES: Locale[] = ['en', 'ru', 'ka', 'tr', 'kz'];

const I18N: Record<Locale, any> = {
  en: {
    brand: 'GeoCargo',
    tabs: { loads: 'Loads', drivers: 'Drivers', vip: 'VIP' },
    page: {
      titleLoads: 'Loads Board',
      subtitleLoads: 'Clean listings. No WhatsApp chaos.',
      titleDrivers: 'Drivers Board',
      subtitleDrivers: 'Driver cards. Easy to scan. No chat chaos.',
      titleVip: 'VIP',
      subtitleVip: 'Premium updates and pinned listings.',
      addLoad: 'Add Load',
      addDriver: 'Add Driver',
      reset: 'Reset',
      emptyLoads: 'No loads found.',
      foundLoads: (n: number) => `${n} loads found`,
      emptyDrivers: 'No drivers found.',
      loading: 'Loading...',
      loadMore: 'Load more',
      endResults: 'End of results',
      phoneInvalid: 'Phone must have at least 9 digits.',
      yoursLabel: 'Yours',
      postedLabel: 'Posted',
      newLabel: 'NEW',
      saving: 'Saving...',
      saved: 'Published!',
      errorPrefix: 'Error:',
      loginToPost: 'Log in to publish. Guests can browse.',
      refresh: 'Refresh',
      clear: 'Clear',
      fillRequired: 'Please fill required fields.',
    },
    formLoad: {
      title: 'Create load',
      from: 'From (city)',
      to: 'To (city/country)',
      trailer: 'Trailer type',
      pickup: 'Pickup date',
      weight: 'Weight (optional)',
      phone: 'Phone (optional)',
      comment: 'Comment (optional)',
      cancel: 'Cancel',
      publish: 'Publish',
    },
    formDriver: {
      title: 'Create driver card',
      name: 'Name (optional)',
      phone: 'Phone',
      base: 'Base city',
      to: 'To (optional)',
      trailer: 'Trailer type',
      availability: 'Available from (optional)',
      capacity: 'Capacity tons (optional)',
      comment: 'Comment (optional)',
      cancel: 'Cancel',
      publish: 'Publish',
    },
  },
  ru: {
    brand: 'GeoCargo',
    tabs: { loads: 'Грузы', drivers: 'Водители', vip: 'VIP' },
    page: {
      titleLoads: 'Доска грузов',
      subtitleLoads: 'Чистые объявления. Без хаоса в WhatsApp.',
      titleDrivers: 'Доска водителей',
      subtitleDrivers: 'Карточки водителей. Быстро видно главное.',
      titleVip: 'VIP',
      subtitleVip: 'Премиальные обновления и закрепы.',
      addLoad: 'Добавить груз',
      addDriver: 'Добавить водителя',
      reset: 'Сбросить',
      emptyLoads: 'Объявлений нет.',
      foundLoads: (n: number) => `${n} объявл.`,
      emptyDrivers: 'Водителей нет.',
      loading: 'Загрузка...',
      loadMore: 'Показать ещё',
      endResults: 'Результаты закончились',
      phoneInvalid: 'Телефон должен содержать минимум 9 цифр.',
      yoursLabel: 'Моё',
      postedLabel: 'Опубликовано',
      newLabel: 'НОВОЕ',
      saving: 'Сохранение...',
      saved: 'Опубликовано!',
      errorPrefix: 'Ошибка:',
      loginToPost: 'Чтобы публиковать — войдите. Гостям доступен просмотр.',
      refresh: 'Обновить',
      clear: 'Сбросить',
      fillRequired: 'Заполни обязательные поля.',
    },
    formLoad: {
      title: 'Создать груз',
      from: 'Откуда (город)',
      to: 'Куда (город/страна)',
      trailer: 'Тип прицепа',
      pickup: 'Дата загрузки',
      weight: 'Вес (необязательно)',
      phone: 'Телефон (необязательно)',
      comment: 'Комментарий (необязательно)',
      cancel: 'Отмена',
      publish: 'Опубликовать',
    },
    formDriver: {
      title: 'Создать карточку водителя',
      name: 'Имя (необязательно)',
      phone: 'Телефон',
      base: 'База (город)',
      to: 'Куда (необязательно)',
      trailer: 'Тип прицепа',
      availability: 'Доступен с (необязательно)',
      capacity: 'Тоннаж (необязательно)',
      comment: 'Комментарий (необязательно)',
      cancel: 'Отмена',
      publish: 'Опубликовать',
    },
  },
  ka: {
    brand: 'GeoCargo',
    tabs: { loads: 'ტვირთები', drivers: 'მძღოლები', vip: 'VIP' },
    page: {
      titleLoads: 'ტვირთების დაფა',
      subtitleLoads: 'სუფთა განცხადებები. WhatsApp ქაოსის გარეშე.',
      titleDrivers: 'მძღოლების დაფა',
      subtitleDrivers: 'მძღოლის ბარათები. სწრაფად ჩანს მთავარი.',
      titleVip: 'VIP',
      subtitleVip: 'პრემიუმ განახლებები და ფიქსირებული პოსტები.',
      addLoad: 'ტვირთის დამატება',
      addDriver: 'მძღოლის დამატება',
      reset: 'გასუფთავება',
      emptyLoads: 'განცხადებები ვერ მოიძებნა.',
      foundLoads: (n: number) => `${n} ტვირთი`,
      emptyDrivers: 'მძღოლები ვერ მოიძებნა.',
      loading: 'იტვირთება...',
      loadMore: 'მეტის ნახვა',
      endResults: 'სია დასრულდა',
      phoneInvalid: 'ტელეფონში მინიმუმ 9 ციფრი უნდა იყოს.',
      yoursLabel: 'ჩემი',
      postedLabel: 'გამოქვეყნდა',
      newLabel: 'ახალი',
      saving: 'ინახება...',
      saved: 'გამოქვეყნდა!',
      errorPrefix: 'შეცდომა:',
      loginToPost: 'გამოქვეყნებისთვის შედით. სტუმრებს ნახვა შეუძლიათ.',
      refresh: 'განახლება',
      clear: 'გასუფთავება',
      fillRequired: 'შეავსე აუცილებელი ველები.',
    },
    formLoad: {
      title: 'ტვირთის შექმნა',
      from: 'საიდან (ქალაქი)',
      to: 'სად (ქალაქი/ქვეყანა)',
      trailer: 'ტრაილერის ტიპი',
      pickup: 'ჩატვირთვის თარიღი',
      weight: 'წონა (არასავალდებულო)',
      phone: 'ტელეფონი (არასავალდებულო)',
      comment: 'კომენტარი (არასავალდებულო)',
      cancel: 'გაუქმება',
      publish: 'გამოქვეყნება',
    },
    formDriver: {
      title: 'მძღოლის ბარათის შექმნა',
      name: 'სახელი (არასავალდებულო)',
      phone: 'ტელეფონი',
      base: 'ბაზა (ქალაქი)',
      to: 'სად (არასავალდებულო)',
      trailer: 'ტრაილერის ტიპი',
      availability: 'ხელმისაწვდომია (არასავალდებულო)',
      capacity: 'ტონაჟი (არასავალდებულო)',
      comment: 'კომენტარი (არასავალდებულო)',
      cancel: 'გაუქმება',
      publish: 'გამოქვეყნება',
    },
  },
  tr: {
    brand: 'GeoCargo',
    tabs: { loads: 'Yükler', drivers: 'Sürücüler', vip: 'VIP' },
    page: {
      titleLoads: 'Yük Panosu',
      subtitleLoads: 'Düzenli ilanlar. WhatsApp kaosu yok.',
      titleDrivers: 'Sürücüler Panosu',
      subtitleDrivers: 'Sürücü kartları. Hızlı ve net.',
      titleVip: 'VIP',
      subtitleVip: 'Premium güncellemeler ve sabit ilanlar.',
      addLoad: 'Yük Ekle',
      addDriver: 'Sürücü Ekle',
      reset: 'Sıfırla',
      emptyLoads: 'İlan bulunamadı.',
      foundLoads: (n: number) => `${n} ilan`,
      emptyDrivers: 'Sürücü bulunamadı.',
      loading: 'Yükleniyor...',
      loadMore: 'Daha fazla',
      endResults: 'Sonuçların sonu',
      phoneInvalid: 'Telefon en az 9 rakam içermelidir.',
      yoursLabel: 'Benim',
      postedLabel: 'Yayınlandı',
      newLabel: 'YENİ',
      saving: 'Kaydediliyor...',
      saved: 'Yayınlandı!',
      errorPrefix: 'Hata:',
      loginToPost: 'Yayınlamak için giriş yap. Misafirler görüntüleyebilir.',
      refresh: 'Yenile',
      clear: 'Temizle',
      fillRequired: 'Zorunlu alanları doldur.',
    },
    formLoad: {
      title: 'Yük oluştur',
      from: 'Nereden (şehir)',
      to: 'Nereye (şehir/ülke)',
      trailer: 'Dorse tipi',
      pickup: 'Yükleme tarihi',
      weight: 'Ağırlık (opsiyonel)',
      phone: 'Telefon (opsiyonel)',
      comment: 'Not (opsiyonel)',
      cancel: 'İptal',
      publish: 'Yayınla',
    },
    formDriver: {
      title: 'Sürücü kartı oluştur',
      name: 'İsim (opsiyonel)',
      phone: 'Telefon',
      base: 'Merkez şehir',
      to: 'Nereye (opsiyonel)',
      trailer: 'Dorse tipi',
      availability: 'Uygunluk tarihi (opsiyonel)',
      capacity: 'Tonaj (opsiyonel)',
      comment: 'Not (opsiyonel)',
      cancel: 'İptal',
      publish: 'Yayınla',
    },
  },
  kz: {
    brand: 'GeoCargo',
    tabs: { loads: 'Жүктер', drivers: 'Жүргізушілер', vip: 'VIP' },
    page: {
      titleLoads: 'Жүктер тақтасы',
      subtitleLoads: 'Түсінікті хабарламалар. WhatsApp хаосы жоқ.',
      titleDrivers: 'Жүргізушілер тақтасы',
      subtitleDrivers: 'Жүргізуші карталары. Оқу жеңіл.',
      titleVip: 'VIP',
      subtitleVip: 'Премиум жаңартулар мен бекітілген жазбалар.',
      addLoad: 'Жүк қосу',
      addDriver: 'Жүргізуші қосу',
      reset: 'Тазалау',
      emptyLoads: 'Жүк табылмады.',
      foundLoads: (n: number) => `${n} жүк`,
      emptyDrivers: 'Жүргізушілер табылмады.',
      loading: 'Жүктелуде...',
      loadMore: 'Тағы жүктеу',
      endResults: 'Нәтиже аяқталды',
      phoneInvalid: 'Телефонда кемінде 9 цифр болуы керек.',
      yoursLabel: 'Менікі',
      postedLabel: 'Жарияланды',
      newLabel: 'ЖАҢА',
      saving: 'Сақталуда...',
      saved: 'Жарияланды!',
      errorPrefix: 'Қате:',
      loginToPost: 'Жариялау үшін кіріңіз. Қонақтар қарай алады.',
      refresh: 'Жаңарту',
      clear: 'Тазалау',
      fillRequired: 'Міндетті өрістерді толтырыңыз.',
    },
    formLoad: {
      title: 'Жүк жасау',
      from: 'Қайдан (қала)',
      to: 'Қайда (қала/ел)',
      trailer: 'Трейлер түрі',
      pickup: 'Жүкеу күні',
      weight: 'Салмақ (қалаулы емес)',
      phone: 'Телефон (қалаулы емес)',
      comment: 'Комментарий (қалаулы емес)',
      cancel: 'Бас тарту',
      publish: 'Жариялау',
    },
    formDriver: {
      title: 'Жүргізуші картасын жасау',
      name: 'Аты (қалаулы емес)',
      phone: 'Телефон',
      base: 'Базалық қала',
      to: 'Қайда (міндетті емес)',
      trailer: 'Трейлер түрі',
      availability: 'Қол жетімді күні (қалаулы емес)',
      capacity: 'Тоннаж (қалаулы емес)',
      comment: 'Комментарий (қалаулы емес)',
      cancel: 'Бас тарту',
      publish: 'Жариялау',
    },
  },
};

const TRAILERS = [
  'Any',
  'Curtainsider',
  'Reefer',
  'Flatbed',
  'Lowbed',
  'Tanker',
  'Container',
  'Car carrier',
] as const;

function normalizeLocale(x: any): Locale {
  return LOCALES.includes(x) ? x : 'en';
}

function cx(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(' ');
}

function normalizeTrailerFilter(value: string) {
  return TRAILERS.includes(value as any) ? value : 'Any';
}

function setIfChanged<T>(setter: Dispatch<SetStateAction<T>>, value: T) {
  setter((prev) => (prev === value ? prev : value));
}

function isDbMissingColumnOrTable(msg: string) {
  const m = msg.toLowerCase();
  return m.includes('does not exist') || m.includes('relation') || m.includes('column');
}

function isNewRecord(value: string | null) {
  if (!value) return false;
  const ts = new Date(value).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts < 24 * 60 * 60 * 1000;
}

function sanitizePhoneInput(value: string) {
  return value.replace(/[^\d+\-\s]/g, '');
}

function normalizePhone(value: string) {
  return value.replace(/[\s-]/g, '');
}

function countDigits(value: string) {
  const digits = value.match(/\d/g);
  return digits ? digits.length : 0;
}

function cleanDigits(value: string) {
  return value.replace(/[^0-9]/g, '');
}

function appendToComment(comment: string, toCity: string) {
  const cleanComment = comment.trim();
  const cleanTo = toCity.trim();
  if (!cleanTo) return cleanComment;
  const toLine = `To: ${cleanTo}`;
  if (!cleanComment) return toLine;
  if (cleanComment.includes(toLine)) return cleanComment;
  return `${cleanComment}\n${toLine}`;
}

function extractToFromComment(comment: string) {
  const lines = comment.split('\n');
  const idx = lines.findIndex((line) => line.trim().toLowerCase().startsWith('to:'));
  if (idx === -1) return { to: '', comment: comment.trim() };
  const to = lines[idx].trim().slice(3).trim();
  const remaining = lines.filter((_, i) => i !== idx).join('\n').trim();
  return { to, comment: remaining };
}

function getDriverAvatarMeta(name: string | null | undefined) {
  const raw = (name || '').trim();
  const initial = raw ? raw[0]!.toUpperCase() : 'D';
  const code = initial.charCodeAt(0);
  const isLetter = code >= 65 && code <= 90;

  let avatarClass = 'from-slate-500/30 to-zinc-500/30';
  if (isLetter && initial >= 'A' && initial <= 'D') avatarClass = 'from-sky-500/30 to-indigo-500/30';
  else if (isLetter && initial >= 'E' && initial <= 'H') avatarClass = 'from-emerald-500/30 to-teal-500/30';
  else if (isLetter && initial >= 'I' && initial <= 'L') avatarClass = 'from-violet-500/30 to-fuchsia-500/30';
  else if (isLetter && initial >= 'M' && initial <= 'P') avatarClass = 'from-amber-500/30 to-orange-500/30';
  else if (isLetter && initial >= 'Q' && initial <= 'T') avatarClass = 'from-rose-500/30 to-pink-500/30';

  return { initial, avatarClass };
}

const LAST_CITY_KEY = 'geocargo:lastCity';
const LAST_TRAILER_KEY = 'geocargo:lastTrailerType';
const LAST_PHONE_KEY = 'geocargo:lastPhone';

function readLastFormDefaults() {
  if (typeof window === 'undefined') return null;
  try {
    return {
      city: window.localStorage.getItem(LAST_CITY_KEY) || '',
      trailer: window.localStorage.getItem(LAST_TRAILER_KEY) || '',
      phone: window.localStorage.getItem(LAST_PHONE_KEY) || '',
    };
  } catch {
    return null;
  }
}

function storeLastFormDefaults(city: string, trailer: string, phone: string) {
  if (typeof window === 'undefined') return;
  try {
    if (city) window.localStorage.setItem(LAST_CITY_KEY, city);
    if (trailer) window.localStorage.setItem(LAST_TRAILER_KEY, trailer);
    if (phone) window.localStorage.setItem(LAST_PHONE_KEY, phone);
  } catch {}
}

function formatRelativeDate(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.floor((startOfToday - startOfTarget) / (24 * 60 * 60 * 1000));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  const weeks = Math.floor(diffDays / 7);
  if (weeks < 4) return `${weeks} weeks ago`;

  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

type CalendarTheme = 'light' | 'dark';

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  className?: string;
  calendarTheme: CalendarTheme;
};

function parseISODate(value: string) {
  if (!value) return null;
  const parts = value.split('-').map((x) => Number(x));
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function toISODateValue(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function DatePicker({
  value,
  onChange,
  placeholder,
  required,
  onKeyDown,
  className,
  calendarTheme,
}: DatePickerProps) {
  const parsed = parseISODate(value);
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => parsed || new Date());
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (parsed) setViewDate(parsed);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: startOffset + daysInMonth }, (_, i) => (i < startOffset ? null : i - startOffset + 1));
  const selected = parsed ? toISODateValue(parsed) : '';

  const calendarBase =
    calendarTheme === 'light'
      ? 'bg-white text-gray-900 ring-gray-200'
      : 'bg-gray-950 text-white ring-white/10';
  const buttonBase =
    calendarTheme === 'light'
      ? 'text-gray-700 hover:bg-gray-100'
      : 'text-gray-200 hover:bg-white/10';
  const selectedBase =
    calendarTheme === 'light'
      ? 'bg-gray-900 text-white'
      : 'bg-white text-gray-900';

  return (
    <div ref={wrapRef} className="relative">
      <input
        type="text"
        value={value}
        readOnly
        required={required}
        placeholder={placeholder}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKeyDown}
        className={className}
      />
      {open && (
        <div
          className={cx(
            'absolute left-0 z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl p-3 shadow-xl ring-1',
            calendarBase
          )}
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className={cx('rounded-md px-2 py-1 text-xs font-semibold', buttonBase)}
            >
              {'<'}
            </button>
            <div className="text-sm font-semibold">{`${year}-${String(month + 1).padStart(2, '0')}`}</div>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className={cx('rounded-md px-2 py-1 text-xs font-semibold', buttonBase)}
            >
              {'>'}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-8" />;
              const iso = toISODateValue(new Date(year, month, day));
              const isSelected = iso === selected;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={cx(
                    'h-8 rounded-md font-semibold transition duration-150',
                    isSelected ? selectedBase : buttonBase
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function useIsDarkMode() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const update = () => setIsDark(root.classList.contains('dark'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const isDark = useIsDarkMode();
  const calendarTheme: CalendarTheme = isDark ? 'light' : 'dark';

  const locale = normalizeLocale((params as any)?.locale);
  const t = I18N[locale];

  const activeTab = (searchParams?.get('tab') || 'loads').toLowerCase();
  const tab: 'loads' | 'drivers' | 'vip' =
    activeTab === 'drivers' ? 'drivers' : activeTab === 'vip' ? 'vip' : 'loads';

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // LOADS
  const [loads, setLoads] = useState<LoadRow[]>([]);
  const [loadingLoads, setLoadingLoads] = useState(true);
  const [loadsError, setLoadsError] = useState<string>('');
  const [copiedLoadId, setCopiedLoadId] = useState<string | number | null>(null);
  const [deletingLoadId, setDeletingLoadId] = useState<string | number | null>(null);

  // DRIVERS
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [driversError, setDriversError] = useState<string>('');
  const [copiedDriverId, setCopiedDriverId] = useState<string | number | null>(null);
  const [deletingDriverId, setDeletingDriverId] = useState<string | number | null>(null);

  // Filters (loads)
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');
  const [trailerFilter, setTrailerFilter] = useState<string>('Any');
  const [pickupFilter, setPickupFilter] = useState('');
  const [weightMinFilter, setWeightMinFilter] = useState('');
  const [visibleLoadCount, setVisibleLoadCount] = useState(20);
  const [loadingMoreLoads, setLoadingMoreLoads] = useState(false);
  const [showLoadFilters, setShowLoadFilters] = useState(false);

  // Filters (drivers)
  const [baseFilter, setBaseFilter] = useState('');
  const [driverTrailerFilter, setDriverTrailerFilter] = useState<string>('Any');

  const searchString = searchParams?.toString() || '';

  // Hydrate filters from URL on load / navigation
  useEffect(() => {
    const sp = new URLSearchParams(searchString);
    setIfChanged(setFromFilter, sp.get('from') || '');
    setIfChanged(setToFilter, sp.get('to') || '');
    setIfChanged(setPickupFilter, sp.get('pickup') || '');
    setIfChanged(setWeightMinFilter, sp.get('minWeight') || '');
    setIfChanged(setTrailerFilter, normalizeTrailerFilter(sp.get('trailer') || 'Any'));

    setIfChanged(setBaseFilter, sp.get('base') || '');
    setIfChanged(setDriverTrailerFilter, normalizeTrailerFilter(sp.get('driverTrailer') || 'Any'));
  }, [searchString]);

  // Modals
  const [openLoad, setOpenLoad] = useState(false);
  const [openDriver, setOpenDriver] = useState(false);

  // Load form
  const [savingLoad, setSavingLoad] = useState(false);
  const [loadFormError, setLoadFormError] = useState('');
  const [loadFormSuccess, setLoadFormSuccess] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [trailerType, setTrailerType] = useState<string>('Curtainsider');
  const [pickupDate, setPickupDate] = useState('');
  const [weight, setWeight] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');

  // Driver form
  const [savingDriver, setSavingDriver] = useState(false);
  const [driverFormError, setDriverFormError] = useState('');
  const [driverFormSuccess, setDriverFormSuccess] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [driverBase, setDriverBase] = useState('');
  const [driverTo, setDriverTo] = useState('');
  const [driverTrailer, setDriverTrailer] = useState<string>('Curtainsider');
  const [driverAvailability, setDriverAvailability] = useState('');
  const [driverCapacity, setDriverCapacity] = useState('');
  const [driverComment, setDriverComment] = useState('');
  const [driversToColumn, setDriversToColumn] = useState<'to_city' | 'destination_city' | 'comment' | null>(null);

  // Session
  useEffect(() => {
    let alive = true;

    async function run() {
      const { data } = await supabase.auth.getSession();
      const email = data?.session?.user?.email ?? null;
      const uid = data?.session?.user?.id ?? null;
      if (!alive) return;
      setSessionEmail(email);
      setUserId(uid);
    }

    run();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user?.email ?? null);
      setUserId(session?.user?.id ?? null);
    });

    return () => {
      alive = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  async function fetchLoads() {
    setLoadingLoads(true);
    setLoadsError('');
    const { data, error } = await supabase
      .from('loads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      setLoadsError(`${t.page.errorPrefix} ${error.message}`);
      setLoads([]);
    } else {
      setLoads((data || []) as LoadRow[]);
    }
    setLoadingLoads(false);
  }

  async function fetchDrivers() {
    setLoadingDrivers(true);
    setDriversError('');

    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      setDriversError(`${t.page.errorPrefix} ${error.message}`);
      setDrivers([]);
    } else {
      setDrivers((data || []) as DriverRow[]);
    }

    setLoadingDrivers(false);
  }

function markCopiedGeneric(
  setter: Dispatch<SetStateAction<string | number | null>>,
  id: string | number
) {
  setter(id);
  setTimeout(() => {
    setter((current) => (current === id ? null : current));
  }, 1200);
}

async function copyPhone(
  phone: string | null,
  id: string | number,
  setter: Dispatch<SetStateAction<string | number | null>>
) {
  if (!phone) return;
  const value = phone.trim();

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      markCopiedGeneric(setter, id);
      return;
    }
  } catch {
    // fallback below
  }

    try {
      const el = document.createElement('textarea');
      el.value = value;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    markCopiedGeneric(setter, id);
  } catch {
    // ignore
  }
}

  useEffect(() => {
    fetchLoads();
    fetchDrivers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredLoads = useMemo(() => {
    const fFrom = fromFilter.trim().toLowerCase();
    const fTo = toFilter.trim().toLowerCase();
    const fPick = pickupFilter.trim().toLowerCase();
    const fTrailer = trailerFilter;
    const fWeight = parseFloat(weightMinFilter);

    const sorted = [...loads].sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });

    return sorted.filter((r) => {
      const from = (r.from_city || '').toLowerCase();
      const to = (r.to_city || '').toLowerCase();
      const pick = (r.pickup_date || '').toLowerCase();
      const tr = r.trailer_type || '';
      const weightVal = parseFloat(r.weight || '');

      if (fFrom && !from.includes(fFrom)) return false;
      if (fTo && !to.includes(fTo)) return false;
      if (fPick && !pick.includes(fPick)) return false;
      if (fTrailer && fTrailer !== 'Any' && tr !== fTrailer) return false;
      if (!Number.isNaN(fWeight) && (Number.isNaN(weightVal) || weightVal < fWeight)) return false;
      return true;
    });
  }, [loads, fromFilter, toFilter, pickupFilter, trailerFilter, weightMinFilter]);

  const hasMoreLoads = !loadingLoads && filteredLoads.length > visibleLoadCount;
  const showEndOfLoads = !hasMoreLoads && filteredLoads.length > 0;

  useEffect(() => {
    if (tab === 'loads') {
      setVisibleLoadCount(20);
    }
  }, [tab]);

  const filteredDrivers = useMemo(() => {
    const fBase = baseFilter.trim().toLowerCase();
    const fTrailer = driverTrailerFilter;

    const sorted = [...drivers].sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });

    return sorted.filter((d) => {
      const base = (d.base_city || '').toLowerCase();
      const tr = d.trailer_type || '';
      if (fBase && !base.includes(fBase)) return false;
      if (fTrailer && fTrailer !== 'Any' && tr !== fTrailer) return false;
      return true;
    });
  }, [drivers, baseFilter, driverTrailerFilter]);

  function setTab(nextTab: 'loads' | 'drivers' | 'vip') {
    const p = new URLSearchParams(searchParams?.toString() || '');
    p.set('tab', nextTab);
    startTransition(() => {
      router.push(`?${p.toString()}`);
    });
  }

  // Sync filters -> URL (keeps tab, removes empty keys)
  useEffect(() => {
    const sp = new URLSearchParams(searchParams?.toString() || '');

    if (tab === 'loads') sp.delete('tab');
    else sp.set('tab', tab);

    const setOrDelete = (key: string, value: string, omitAny = false) => {
      const v = value.trim();
      if (!v || (omitAny && (v === 'Any' || v === ''))) sp.delete(key);
      else sp.set(key, v);
    };

    setOrDelete('from', fromFilter);
    setOrDelete('to', toFilter);
    setOrDelete('pickup', pickupFilter);
    setOrDelete('trailer', trailerFilter, true);
    setOrDelete('minWeight', weightMinFilter);

    setOrDelete('base', baseFilter);
    setOrDelete('driverTrailer', driverTrailerFilter, true);

    const next = sp.toString();
    const current =
      typeof window !== 'undefined' ? window.location.search.replace(/^\?/, '') : searchParams?.toString() || '';
    if (next !== current) {
      const basePath = typeof window !== 'undefined' ? window.location.pathname : '.';
      router.replace(next ? `${basePath}?${next}` : basePath, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, fromFilter, toFilter, pickupFilter, trailerFilter, weightMinFilter, baseFilter, driverTrailerFilter]);

  function openCreateLoad() {
    setOpenDriver(false);
    setLoadFormError('');
    setLoadFormSuccess('');
    setFromCity('');
    setToCity('');
    setTrailerType('Curtainsider');
    setPickupDate('');
    setWeight('');
    setPhone('');
    setComment('');
    setOpenLoad(true);
  }

  function openCreateDriver() {
    setOpenLoad(false);
    setDriverFormError('');
    setDriverFormSuccess('');
    setDriverName('');
    setDriverPhone('');
    setDriverBase('');
    setDriverTo('');
    setDriverTrailer('Curtainsider');
    setDriverAvailability('');
    setDriverCapacity('');
    setDriverComment('');
    setOpenDriver(true);
  }

  async function submitCreateLoad(e: React.FormEvent) {
    e.preventDefault();
    setLoadFormError('');
    setLoadFormSuccess('');

    if (!sessionEmail) {
      setLoadFormError(`${t.page.errorPrefix} ${t.page.loginToPost}`);
      return;
    }

    if (!fromCity.trim() || !toCity.trim() || !pickupDate.trim()) {
      setLoadFormError(`${t.page.errorPrefix} ${t.page.fillRequired}`);
      return;
    }

    const normalizedPhone = normalizePhone(phone.trim());
    if (phone.trim() && countDigits(normalizedPhone) < 9) {
      setLoadFormError(`${t.page.errorPrefix} ${t.page.phoneInvalid}`);
      return;
    }

    setSavingLoad(true);

    const payload = {
      from_city: fromCity.trim(),
      to_city: toCity.trim(),
      trailer_type: trailerType,
      pickup_date: pickupDate.trim(),
      weight: weight.trim() || null,
      phone: normalizedPhone || null,
      comment: comment.trim() || null,
    };

    const { error } = await supabase.from('loads').insert(payload);

    if (error) {
      setLoadFormError(`${t.page.errorPrefix} ${error.message}`);
      setSavingLoad(false);
      return;
    }

    storeLastFormDefaults(fromCity.trim(), trailerType, normalizedPhone);
    setLoadFormSuccess(t.page.saved);
    setSavingLoad(false);
    await fetchLoads();

    setTimeout(() => setOpenLoad(false), 450);
  }

  async function submitCreateDriver(e: React.FormEvent) {
    e.preventDefault();
    setDriverFormError('');
    setDriverFormSuccess('');

    if (!sessionEmail) {
      setDriverFormError(`${t.page.errorPrefix} ${t.page.loginToPost}`);
      return;
    }

    if (!driverPhone.trim() || !driverBase.trim()) {
      setDriverFormError(`${t.page.errorPrefix} ${t.page.fillRequired}`);
      return;
    }

    const normalizedPhone = normalizePhone(driverPhone.trim());
    if (countDigits(normalizedPhone) < 9) {
      setDriverFormError(`${t.page.errorPrefix} ${t.page.phoneInvalid}`);
      return;
    }

    setSavingDriver(true);

    const toValue = driverTo.trim();
    const basePayload = {
      name: driverName.trim() || null,
      phone: normalizedPhone,
      user_id: userId || null,
      base_city: driverBase.trim(),
      trailer_type: driverTrailer,
      availability_date: driverAvailability.trim() || null,
      capacity_tons: driverCapacity.trim() || null,
    };

    const baseComment = driverComment.trim();
    const buildPayload = (mode: 'to_city' | 'destination_city' | 'comment') => {
      const payload: Record<string, any> = { ...basePayload };
      let nextComment = baseComment;
      if (toValue) {
        if (mode === 'to_city' || mode === 'destination_city') {
          payload[mode] = toValue;
        } else {
          nextComment = appendToComment(nextComment, toValue);
        }
      }
      payload.comment = nextComment || null;
      return payload;
    };

    const order: Array<'to_city' | 'destination_city' | 'comment'> = toValue
      ? driversToColumn
        ? [driversToColumn]
        : ['to_city', 'destination_city', 'comment']
      : ['comment'];

    let insertError: { message: string } | null = null;
    for (const mode of order) {
      const { error } = await supabase.from('drivers').insert(buildPayload(mode));
      if (!error) {
        setDriversToColumn(mode);
        insertError = null;
        break;
      }
      if (mode !== 'comment' && isDbMissingColumnOrTable(error.message)) {
        insertError = null;
        continue;
      }
      insertError = error;
      break;
    }

    if (insertError) {
      setDriverFormError(`${t.page.errorPrefix} ${insertError.message}`);
      setSavingDriver(false);
      return;
    }

    storeLastFormDefaults(driverBase.trim(), driverTrailer, normalizedPhone);
    setDriverFormSuccess(t.page.saved);
    setSavingDriver(false);
    await fetchDrivers();

    setTimeout(() => setOpenDriver(false), 450);
  }

  function resetLoadsFilters() {
    setFromFilter('');
    setToFilter('');
    setTrailerFilter('Any');
    setPickupFilter('');
    setWeightMinFilter('');
    fetchLoads();
    setVisibleLoadCount(20);
  }

  function resetDriversFilters() {
    setBaseFilter('');
    setDriverTrailerFilter('Any');
  }

  useEffect(() => {
    setVisibleLoadCount(20);
  }, [fromFilter, toFilter, pickupFilter, trailerFilter, weightMinFilter]);

  useEffect(() => {
    if (tab === 'loads') setShowLoadFilters(false);
  }, [tab]);

  useEffect(() => {
    if (!openLoad) return;
    const saved = readLastFormDefaults();
    if (!saved) return;
    if (saved.city) setFromCity(saved.city);
    if (saved.trailer && TRAILERS.includes(saved.trailer as any)) setTrailerType(saved.trailer);
    if (saved.phone) setPhone(saved.phone);
  }, [openLoad]);

  useEffect(() => {
    if (!openDriver) return;
    const saved = readLastFormDefaults();
    if (!saved) return;
    if (saved.city) setDriverBase(saved.city);
    if (saved.trailer && TRAILERS.includes(saved.trailer as any)) setDriverTrailer(saved.trailer);
    if (saved.phone) setDriverPhone(saved.phone);
  }, [openDriver]);

  function handleLoadFilterKey(e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      fetchLoads();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      resetLoadsFilters();
    }
  }

  async function deleteDriver(id: string | number) {
    if (!userId) {
      setDriversError(`${t.page.errorPrefix} ${t.page.loginToPost}`);
      return;
    }
    const ok = typeof window !== 'undefined' ? window.confirm('Delete this post?') : false;
    if (!ok) return;

    setDriversError('');
    setDeletingDriverId(id);

    const { error } = await supabase
      .from('drivers')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    setDeletingDriverId(null);

    if (error) {
      setDriversError(`${t.page.errorPrefix} ${error.message}`);
      return;
    }

    setDrivers((prev) => prev.filter((d) => String(d.id) !== String(id)));
  }

  async function deleteLoad(id: string | number) {
    if (!userId) {
      setLoadsError(`${t.page.errorPrefix} ${t.page.loginToPost}`);
      return;
    }
    const ok = typeof window !== 'undefined' ? window.confirm('Delete this post?') : false;
    if (!ok) return;

    setLoadsError('');
    setDeletingLoadId(id);

    const { error } = await supabase
      .from('loads')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    setDeletingLoadId(null);

    if (error) {
      setLoadsError(`${t.page.errorPrefix} ${error.message}`);
      return;
    }

    setLoads((prev) => prev.filter((d) => String(d.id) !== String(id)));
  }

  const headerTitle =
    tab === 'loads' ? t.page.titleLoads : tab === 'drivers' ? t.page.titleDrivers : t.page.titleVip;

  const headerSubtitle =
    tab === 'loads'
      ? t.page.subtitleLoads
      : tab === 'drivers'
      ? t.page.subtitleDrivers
      : t.page.subtitleVip;

  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(99,102,241,0.18),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(168,85,247,0.14),transparent_50%),radial-gradient(circle_at_50%_90%,rgba(14,165,233,0.10),transparent_55%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-gray-950 to-gray-900" />
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        {/* Header + Tabs */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl truncate">
                {headerTitle}
              </h1>
              {tab === 'drivers' && (
                <button
                  type="button"
                  onClick={openCreateDriver}
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 px-4 text-sm font-semibold text-white shadow-lg
                             ring-1 ring-white/15 transition duration-150 active:scale-95 hover:opacity-95"
                >
                  + {t.page.addDriver}
                </button>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-300">{headerSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex max-w-full items-center gap-1 rounded-xl bg-white/5 p-1 ring-1 ring-white/10 backdrop-blur overflow-x-auto">
              <button
                type="button"
                onClick={() => setTab('loads')}
                className={cx(
                  'px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition duration-150 active:scale-95 hover:bg-zinc-700',
                  tab === 'loads' ? 'bg-white/10 text-white' : 'text-gray-300 hover:text-white'
                )}
              >
                {t.tabs.loads}
              </button>
              <button
                type="button"
                onClick={() => setTab('drivers')}
                className={cx(
                  'px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition duration-150 active:scale-95 hover:bg-zinc-700',
                  tab === 'drivers' ? 'bg-white/10 text-white' : 'text-gray-300 hover:text-white'
                )}
              >
                {t.tabs.drivers}
              </button>
              <button
                type="button"
                onClick={() => setTab('vip')}
                className={cx(
                  'px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition duration-150 active:scale-95 hover:bg-zinc-700',
                  tab === 'vip' ? 'bg-white/10 text-white' : 'text-gray-300 hover:text-white'
                )}
              >
                {t.tabs.vip}
              </button>
            </div>

            {tab === 'loads' && (
              <button
                type="button"
                onClick={openCreateLoad}
                className="hidden sm:inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-lg
                           bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 hover:opacity-95
                           ring-1 ring-white/15 backdrop-blur transition duration-150 active:scale-95"
              >
                + {t.page.addLoad}
              </button>
            )}

          </div>
        </div>

        {/* Guest CTA */}
        {!sessionEmail && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="text-sm text-gray-200">
              <span className="font-semibold text-white">{t.brand}:</span> {t.page.loginToPost}
            </div>
          </div>
        )}

        {/* LOADS TAB */}
        {tab === 'loads' && (
          <>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <div className="sm:sticky sm:top-20 z-10 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur">
                <div className="flex items-center justify-between sm:hidden">
                  <button
                    type="button"
                    onClick={() => setShowLoadFilters((v) => !v)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
                  >
                    Filters
                  </button>
                </div>

                <div className={cx('mt-3 sm:mt-0', showLoadFilters ? 'block' : 'hidden sm:block')}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <input
                      value={fromFilter}
                      onChange={(e) => setFromFilter(e.target.value)}
                      onKeyDown={handleLoadFilterKey}
                      placeholder={t.formLoad.from}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <input
                  value={toFilter}
                  onChange={(e) => setToFilter(e.target.value)}
                  onKeyDown={handleLoadFilterKey}
                  placeholder={t.formLoad.to}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <select
                  value={trailerFilter}
                  onChange={(e) => setTrailerFilter(e.target.value)}
                  onKeyDown={handleLoadFilterKey}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {TRAILERS.map((x) => (
                    <option key={x} value={x} className="bg-gray-900">
                      {x}
                    </option>
                  ))}
                </select>

                <DatePicker
                  value={pickupFilter}
                  onChange={setPickupFilter}
                  onKeyDown={handleLoadFilterKey}
                  placeholder={t.formLoad.pickup}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  calendarTheme={calendarTheme}
                />
                <input
                  type="number"
                  min="0"
                  value={weightMinFilter}
                  onChange={(e) => setWeightMinFilter(e.target.value)}
                  onKeyDown={handleLoadFilterKey}
                  placeholder={t.formLoad.weight}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetLoadsFilters}
                    className="h-9 flex-1 rounded-lg bg-white/5 text-sm font-medium text-zinc-300
                               ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                  >
                    {t.page.clear || t.page.reset}
                  </button>
                  <button
                    type="button"
                    onClick={() => fetchLoads()}
                    className="h-9 flex-1 rounded-lg bg-white/5 text-sm font-medium text-zinc-300
                               ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                  >
                    {t.page.refresh}
                  </button>
                </div>
                  </div>
                </div>
              </div>

              {loadsError && <p className="mt-3 text-sm text-rose-300">{loadsError}</p>}

              {!loadingLoads && filteredLoads.length >= 0 && (
                <p className="mt-3 text-sm font-medium text-gray-200">
                  {t.page.foundLoads ? t.page.foundLoads(filteredLoads.length) : `${filteredLoads.length}`}
                </p>
              )}
            </div>

            <div className="mt-6">
              {loadingLoads ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-4 backdrop-blur shadow-[0_10px_40px_rgba(0,0,0,0.18)]"
                    >
                      <div className="flex gap-2">
                        <div className="h-5 w-32 rounded bg-white/10 animate-pulse" />
                        <div className="h-5 w-5 rounded-full bg-white/10 animate-pulse" />
                        <div className="h-5 w-24 rounded bg-white/10 animate-pulse" />
                      </div>
                      <div className="mt-4 h-4 w-28 rounded bg-white/10 animate-pulse" />
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="h-16 rounded-xl bg-white/10 animate-pulse" />
                        <div className="h-16 rounded-xl bg-white/10 animate-pulse" />
                      </div>
                      <div className="mt-4 h-10 rounded-lg bg-white/10 animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : filteredLoads.length === 0 ? (
                <div className="flex justify-center">
                  <div className="max-w-md w-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur shadow-[0_10px_40px_rgba(0,0,0,0.18)]">
                    <h3 className="text-lg font-semibold text-white">No loads yet</h3>
                    <p className="mt-2 text-sm text-white/70">
                      Be the first to post an announcement.
                      <br />
                      It takes less than 30 seconds.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateLoad}
                      className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 px-4 text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 hover:opacity-95 transition duration-150 active:scale-95"
                    >
                      + {t.page.addLoad}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredLoads.slice(0, visibleLoadCount).map((r) => (
                    <div
                      key={String(r.id)}
                      className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-md transition duration-150 hover:border-zinc-700 hover:shadow-lg"
                    >
                        {(() => {
                          const phone = (r.phone || '').trim();
                          const telHref = phone ? `tel:${phone.replace(/\s+/g, '')}` : '';
                          const waDigits = phone ? cleanDigits(phone) : '';
                          const waHref = waDigits ? `https://wa.me/${waDigits}` : '';
                        const canDelete = Boolean(userId && r.user_id && r.user_id === userId);
                        const isMine = Boolean(userId && r.user_id && r.user_id === userId);
                        const isNew = isNewRecord(r.created_at);

                          return (
                            <>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div className="flex flex-col gap-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                    <div className="max-w-full break-words text-lg font-semibold leading-tight text-white sm:truncate">
                                      {r.from_city || '—'}
                                    </div>
                                    <span className="text-lg text-gray-300">→</span>
                                    <div className="max-w-full break-words text-lg font-semibold text-white sm:truncate">
                                      {r.to_city || '—'}
                                    </div>
                                    <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-zinc-300 ring-1 ring-white/15 whitespace-nowrap">
                                      {r.trailer_type || '-'}
                                    </span>
                                  </div>
                                {r.weight && (
                                  <div className="text-sm text-white/70 leading-relaxed truncate">
                                    {t.formLoad.weight}: {r.weight}
                                  </div>
                                )}
                              </div>

                                <div className="flex items-center gap-2 self-start">
                                  {isNew && (
                                    <span className="inline-flex items-center rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/40 whitespace-nowrap">
                                      {t.page.newLabel || 'NEW'}
                                    </span>
                                  )}
                                  {isMine && (
                                    <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 ring-1 ring-white/15 whitespace-nowrap">
                                      {t.page.yoursLabel}
                                    </span>
                                  )}
                                  {r.pickup_date && (
                                    <span className="inline-flex items-center rounded-xl bg-black/15 px-3 py-1 text-xs font-semibold text-gray-100 ring-1 ring-white/10 whitespace-nowrap">
                                      {formatRelativeDate(r.pickup_date)}
                                    </span>
                                  )}
                                </div>
                              </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-200 sm:grid-cols-2">
                              {phone && (
                                <div className="rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/10 min-h-[90px] flex flex-col justify-between">
                                  <div className="text-xs text-white/70">{t.formLoad.phone}</div>
                                  <div className="mt-1 text-base font-semibold text-white leading-snug break-words">{phone}</div>
                                </div>
                              )}
                              {r.weight && (
                                <div className="rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/10 min-h-[90px] flex flex-col justify-between">
                                  <div className="text-xs text-white/70">{t.formLoad.weight}</div>
                                  <div className="mt-1 text-base font-semibold text-white leading-snug">{r.weight}</div>
                                </div>
                              )}
                            </div>

                            {r.comment && (
                              <div className="mt-3 rounded-xl bg-black/20 px-4 py-3 text-sm text-white/70 ring-1 ring-white/10 leading-relaxed break-words max-h-24 overflow-hidden line-clamp-3">
                                {r.comment}
                              </div>
                            )}

                            {(phone || canDelete) && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {phone && (
                                  <>
                                    <a
                                      href={telHref}
                                      className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-zinc-700 transition duration-150 active:scale-95"
                                    >
                                      Call
                                    </a>
                                    {waHref && (
                                      <a
                                        href={waHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-400 px-3 py-2 whitespace-nowrap text-sm font-semibold text-black hover:bg-emerald-300 transition duration-150 active:scale-95"
                                      >
                                        WhatsApp
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => copyPhone(phone, r.id, setCopiedLoadId)}
                                      className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-zinc-700 transition duration-150 active:scale-95"
                                    >
                                      Copy
                                    </button>
                                  </>
                                )}
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => deleteLoad(r.id)}
                                    disabled={deletingLoadId === r.id}
                                    className="inline-flex h-11 items-center justify-center rounded-lg bg-red-500/70 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white hover:bg-red-500 transition duration-150 active:scale-95 disabled:opacity-60"
                                  >
                                    {deletingLoadId === r.id ? 'Deleting...' : 'Delete'}
                                  </button>
                                )}
                              </div>
                              )}

                              {copiedLoadId === r.id && (
                                <div className="mt-2 text-xs font-semibold text-emerald-300">Copied</div>
                              )}

                              <div className="mt-4 flex justify-end">
                              <span className="text-xs text-white/70 px-2 py-1 rounded-lg bg-white/5 ring-1 ring-white/5">
                                {t.page.postedLabel}: {formatRelativeDate(r.created_at)}
                              </span>
                            </div>
                            </>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-center">
                    {hasMoreLoads && (
                      <button
                        type="button"
                        onClick={() => {
                          if (loadingMoreLoads) return;
                          setLoadingMoreLoads(true);
                          setTimeout(() => {
                            setVisibleLoadCount((c) => c + 20);
                            setLoadingMoreLoads(false);
                          }, 120);
                        }}
                        disabled={loadingMoreLoads}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-zinc-700 transition duration-150 active:scale-95 disabled:opacity-60"
                      >
                        {loadingMoreLoads ? '...' : t.page.loadMore}
                      </button>
                    )}
                    {!hasMoreLoads && showEndOfLoads && (
                      <span className="text-xs font-medium text-gray-400">{t.page.endResults}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {tab === 'loads' && (
          <button
            type="button"
            onClick={openCreateLoad}
            className="sm:hidden fixed bottom-6 right-5 z-30 inline-flex h-12 items-center justify-center rounded-full
                       bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 px-5 text-sm font-semibold text-white
                       shadow-xl ring-1 ring-white/10 hover:opacity-95 transition duration-150 active:scale-95"
          >
            + {t.page.addLoad}
          </button>
        )}

        {/* DRIVERS TAB */}
        {tab === 'drivers' && (
          <>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  value={baseFilter}
                  onChange={(e) => setBaseFilter(e.target.value)}
                  placeholder={t.formDriver.base}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <select
                  value={driverTrailerFilter}
                  onChange={(e) => setDriverTrailerFilter(e.target.value)}
                  className="h-11 w-full rounded-xl bg-black/20 px-4 text-sm text-white
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {TRAILERS.map((x) => (
                    <option key={x} value={x} className="bg-gray-900">
                      {x}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={resetDriversFilters}
                  className="h-11 rounded-xl bg-white/10 text-sm font-medium text-white
                             ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  {t.page.clear || t.page.reset}
                </button>

                <button
                  type="button"
                  onClick={() => fetchDrivers()}
                  className="h-11 rounded-xl bg-white/10 text-sm font-medium text-white
                             ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  {t.page.refresh}
                </button>
              </div>

              {driversError && (
                <p className="mt-3 text-sm text-rose-300">
                  {driversError}
                  {isDbMissingColumnOrTable(driversError) ? (
                    <span className="block mt-1 text-gray-300">
                      Tip: Create the <b>drivers</b> table + columns in Supabase (your UI is ready).
                    </span>
                  ) : null}
                </p>
              )}
            </div>

            <div className="mt-6">
              {loadingDrivers ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-gray-200 backdrop-blur">
                  {t.page.loading}
                </div>
              ) : filteredDrivers.length === 0 ? (
                <div className="flex justify-center">
                  <div className="max-w-md w-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur shadow-[0_10px_40px_rgba(0,0,0,0.18)]">
                    <h3 className="text-lg font-semibold text-white">No drivers yet</h3>
                    <p className="mt-2 text-sm text-white/70">
                      Be the first to post an announcement.
                      <br />
                      It takes less than 30 seconds.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateDriver}
                      className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 px-4 text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 hover:opacity-95 transition duration-150 active:scale-95"
                    >
                      + {t.page.addDriver}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDrivers.map((d) => (
                    <div
                      key={String(d.id)}
                      className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-md transition duration-150 hover:border-zinc-700 hover:shadow-lg"
                    >
                      {(() => {
                        const phone = (d.phone || '').trim();
                        const telHref = phone ? `tel:${phone.replace(/\s+/g, '')}` : '';
                        const waDigits = phone ? cleanDigits(phone) : '';
                        const waHref = waDigits ? `https://wa.me/${waDigits}` : '';
                        const tgRaw = String(d.telegram_username || d.telegram || '').trim();
                        const telegramHandle = tgRaw.startsWith('@') ? tgRaw.slice(1) : tgRaw;
                        const hasTelegram = Boolean(telegramHandle);
                        const canDelete = Boolean(userId && d.user_id && d.user_id === userId);
                        const isMine = Boolean(userId && d.user_id && d.user_id === userId);
                        const avatar = getDriverAvatarMeta(d.name);
                        const hasPhone = Boolean(phone);
                        const copiedNow = copiedDriverId === d.id;
                        const commentMeta = extractToFromComment(d.comment || '');
                        const toCity = (d.to_city || d.destination_city || commentMeta.to || '').trim();
                        const baseCity = (d.base_city || '').trim();
                        const routeLabel =
                          baseCity && toCity ? `${baseCity} → ${toCity}` : baseCity || toCity || '—';
                        const commentText = commentMeta.comment;
                        const isNew = isNewRecord(d.created_at);

                        return (
                          <>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div className="flex items-start gap-3 min-w-0">
                                <button
                                  type="button"
                                  aria-label="Copy phone"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (hasPhone) copyPhone(phone, d.id, setCopiedDriverId);
                                  }}
                                  className={cx('relative group', hasPhone ? 'cursor-pointer' : 'cursor-default')}
                                >
                                  <div
                                    className={cx(
                                      `shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${avatar.avatarClass} border border-white/10`,
                                      'flex items-center justify-center text-xs sm:text-sm font-semibold text-white/90',
                                      'shadow-[0_0_0_1px_rgba(255,255,255,0.04)]',
                                      copiedNow ? 'ring-2 ring-emerald-400/60' : ''
                                    )}
                                  >
                                    {avatar.initial}
                                  </div>
                                </button>
                                <div className="min-w-0">
                                  <div className="text-lg font-semibold leading-tight text-white truncate sm:text-xl">
                                    {d.name?.trim() ? d.name : 'Driver'}
                                  </div>
                                  <div className="mt-2 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300 ring-1 ring-white/15 whitespace-nowrap">
                                    {d.trailer_type || '-'}
                                  </div>
                                  <div className="mt-2 text-sm text-white/70 leading-relaxed truncate">
                                    {routeLabel}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap justify-end items-center gap-2 max-w-[55%]">
                                {isNew && (
                                  <span className="inline-flex items-center rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/40 whitespace-nowrap">
                                    {t.page.newLabel || 'NEW'}
                                  </span>
                                )}
                                {isMine && (
                                  <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 ring-1 ring-white/15 whitespace-nowrap">
                                    {t.page.yoursLabel}
                                  </span>
                                )}
                                {d.availability_date && (
                                  <span className="inline-flex items-center rounded-xl bg-black/15 px-3 py-1 text-xs font-semibold text-gray-100 ring-1 ring-white/10 whitespace-nowrap">
                                    {d.availability_date}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-200 sm:grid-cols-2">
                              {phone && (
                                <div className="rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/10 min-h-[90px] flex flex-col justify-between">
                                  <div className="text-xs text-white/70">{t.formDriver.phone}</div>
                                  <div className="mt-1 text-base font-semibold text-white leading-snug break-words">{phone}</div>
                                </div>
                              )}
                              {d.capacity_tons && (
                                <div className="rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/10 min-h-[90px] flex flex-col justify-between">
                                  <div className="text-xs text-white/70">{t.formDriver.capacity}</div>
                                  <div className="mt-1 text-base font-semibold text-white leading-snug">{d.capacity_tons}</div>
                                </div>
                              )}
                            </div>

                            {commentText && (
                              <div className="mt-3 rounded-xl bg-black/20 px-4 py-3 text-sm text-white/70 ring-1 ring-white/10 leading-relaxed break-words line-clamp-3">
                                {commentText}
                              </div>
                            )}

                            {(phone || canDelete) && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {phone && (
                                  <>
                                    <a
                                      href={telHref}
                                      className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-zinc-700 transition duration-150 active:scale-95"
                                    >
                                      Call
                                    </a>
                                    {waHref && (
                                      <a
                                        href={waHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-400 px-3 py-2 whitespace-nowrap text-sm font-semibold text-black hover:bg-emerald-300 transition duration-150 active:scale-95"
                                      >
                                        WhatsApp
                                      </a>
                                    )}
                                    {hasTelegram && (
                                      <a
                                        href={`https://t.me/${telegramHandle}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex h-11 items-center justify-center rounded-lg bg-[#2AABEE]/90 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white hover:bg-[#2AABEE] transition duration-150 active:scale-95"
                                      >
                                        Telegram
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => copyPhone(phone, d.id, setCopiedDriverId)}
                                      className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-zinc-700 transition duration-150 active:scale-95"
                                    >
                                      Copy
                                    </button>
                                  </>
                                )}
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => deleteDriver(d.id)}
                                    disabled={deletingDriverId === d.id}
                                    className="inline-flex h-11 items-center justify-center rounded-lg bg-red-500/70 px-3 py-2 whitespace-nowrap text-sm font-semibold text-white hover:bg-red-500 transition duration-150 active:scale-95 disabled:opacity-60"
                                  >
                                    {deletingDriverId === d.id ? 'Deleting...' : 'Delete'}
                                  </button>
                                )}
                              </div>
                            )}

                            {copiedDriverId === d.id && (
                              <div className="mt-2 text-xs font-semibold text-emerald-300">Copied</div>
                            )}

                            <div className="mt-4 flex justify-end">
                              <span className="text-xs text-white/70 px-2 py-1 rounded-lg bg-white/5 ring-1 ring-white/5">
                                {t.page.postedLabel}: {formatRelativeDate(d.created_at)}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* VIP TAB */}
        {tab === 'vip' && (
          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-md transition duration-150 hover:border-zinc-700 hover:shadow-lg">
            <p className="text-white/90 font-semibold">VIP area (later)</p>
            <p className="mt-2 text-sm text-white/70">Pinned listings, priority cards, top posts.</p>
          </div>
        )}
      </div>

      {/* Create Load modal */}
      {openLoad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !savingLoad && setOpenLoad(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-gray-950/90 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-white">{t.formLoad.title}</div>
                <div className="mt-1 text-sm text-gray-300">
                  {sessionEmail ? `Logged as ${sessionEmail}` : 'Not logged in'}
                </div>
              </div>
              <button
                type="button"
                disabled={savingLoad}
                onClick={() => setOpenLoad(false)}
                className="rounded-xl bg-white/5 px-3 py-2 text-sm text-gray-200 ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitCreateLoad} className="mt-5 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder={t.formLoad.from}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  required
                />
                <input
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder={t.formLoad.to}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={trailerType}
                  onChange={(e) => setTrailerType(e.target.value)}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {TRAILERS.filter((x) => x !== 'Any').map((x) => (
                    <option key={x} value={x} className="bg-gray-900">
                      {x}
                    </option>
                  ))}
                </select>

                <DatePicker
                  value={pickupDate}
                  onChange={setPickupDate}
                  placeholder={t.formLoad.pickup}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  required
                  calendarTheme={calendarTheme}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder={t.formLoad.weight}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
                  placeholder={t.formLoad.phone}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.formLoad.comment}
                className="min-h-[90px] w-full rounded-xl bg-black/30 px-4 py-3 text-sm text-white placeholder:text-gray-400
                           ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
              />

              {loadFormError && <p className="text-sm text-rose-300">{loadFormError}</p>}
              {loadFormSuccess && <p className="text-sm text-emerald-300">{loadFormSuccess}</p>}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={savingLoad}
                  onClick={() => setOpenLoad(false)}
                  className="h-11 rounded-xl bg-white/5 px-4 text-sm font-medium text-gray-200 ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  {t.formLoad.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingLoad || isPending}
                  className="h-11 rounded-xl px-5 text-sm font-semibold text-white shadow-lg
                             bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 hover:opacity-95
                             ring-1 ring-white/15 transition duration-150 active:scale-95"
                >
                  {savingLoad ? t.page.saving : t.formLoad.publish}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Driver modal */}
      {openDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !savingDriver && setOpenDriver(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-gray-950/90 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-white">{t.formDriver.title}</div>
                <div className="mt-1 text-sm text-gray-300">
                  {sessionEmail ? `Logged as ${sessionEmail}` : 'Not logged in'}
                </div>
              </div>
              <button
                type="button"
                disabled={savingDriver}
                onClick={() => setOpenDriver(false)}
                className="rounded-xl bg-white/5 px-3 py-2 text-sm text-gray-200 ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitCreateDriver} className="mt-5 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder={t.formDriver.name}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <input
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(sanitizePhoneInput(e.target.value))}
                  placeholder={t.formDriver.phone}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={driverBase}
                  onChange={(e) => setDriverBase(e.target.value)}
                  placeholder={t.formDriver.base}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  required
                />

                <input
                  value={driverTo}
                  onChange={(e) => setDriverTo(e.target.value)}
                  placeholder={t.formDriver.to}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={driverTrailer}
                  onChange={(e) => setDriverTrailer(e.target.value)}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {TRAILERS.filter((x) => x !== 'Any').map((x) => (
                    <option key={x} value={x} className="bg-gray-900">
                      {x}
                    </option>
                  ))}
                </select>
                <DatePicker
                  value={driverAvailability}
                  onChange={setDriverAvailability}
                  placeholder={t.formDriver.availability}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  calendarTheme={calendarTheme}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={driverCapacity}
                  onChange={(e) => setDriverCapacity(e.target.value)}
                  placeholder={t.formDriver.capacity}
                  className="h-11 w-full rounded-xl bg-black/30 px-4 text-sm text-white placeholder:text-gray-400
                             ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <div className="hidden sm:block" />
              </div>

              <textarea
                value={driverComment}
                onChange={(e) => setDriverComment(e.target.value)}
                placeholder={t.formDriver.comment}
                className="min-h-[90px] w-full rounded-xl bg-black/30 px-4 py-3 text-sm text-white placeholder:text-gray-400
                           ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
              />

              {driverFormError && <p className="text-sm text-rose-300">{driverFormError}</p>}
              {driverFormSuccess && <p className="text-sm text-emerald-300">{driverFormSuccess}</p>}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={savingDriver}
                  onClick={() => setOpenDriver(false)}
                  className="h-11 rounded-xl bg-white/5 px-4 text-sm font-medium text-gray-200 ring-1 ring-white/10 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  {t.formDriver.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingDriver || isPending}
                  className="h-11 rounded-xl px-5 text-sm font-semibold text-white shadow-lg
                             bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 hover:opacity-95
                             ring-1 ring-white/15 transition duration-150 active:scale-95"
                >
                  {savingDriver ? t.page.saving : t.formDriver.publish}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}











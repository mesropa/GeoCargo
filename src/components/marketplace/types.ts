export type BoardTab = 'loads' | 'drivers';

export type TrailerType =
  | 'Curtainsider'
  | 'Reefer'
  | 'Flatbed'
  | 'Lowbed'
  | 'Tanker'
  | 'Container'
  | 'Car carrier'
  | 'Other';

export const TRAILER_TYPES: TrailerType[] = [
  'Curtainsider',
  'Reefer',
  'Flatbed',
  'Lowbed',
  'Tanker',
  'Container',
  'Car carrier',
  'Other',
];

export type LoadRow = {
  id: string;
  user_id: string;
  from_city: string;
  to_city: string;
  pickup_date: string;
  weight: string | null;
  price: string | null;
  phone: string;
  comment: string | null;
  trailer_type: string | null;
  telegram_username: string | null;
  whatsapp_phone: string | null;
  boosted_until: string | null;
  created_at: string;
};

export type DriverRow = {
  id: string;
  user_id: string;
  base_city: string;
  availability_date: string;
  capacity_tons: string | null;
  phone: string;
  comment: string | null;
  trailer_type: string | null;
  telegram_username: string | null;
  whatsapp_phone: string | null;
  boosted_until: string | null;
  created_at: string;
};

export type ProfileRow = {
  id: string;
  name: string | null;
  phone: string | null;
  city: string | null;
  verified: boolean;
  is_premium: boolean;
};

export type ReviewRow = {
  id: string;
  driver_id: string;
  reviewer_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type DriverRating = {
  average: number;
  count: number;
};

export type FeedFilters = {
  from: string;
  to: string;
  date: string;
  trailerType: string;
  weightOrCapacity: string;
  sort: 'boosted_newest' | 'newest' | 'soonest';
};

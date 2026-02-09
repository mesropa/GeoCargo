-- Replace USER_UUID_1 and USER_UUID_2 with real auth.users ids first.

insert into public.profiles (id, name, phone, city, verified, is_premium)
values
  ('USER_UUID_1', 'Alex Carrier', '+15550001111', 'Tbilisi', true, false),
  ('USER_UUID_2', 'Nika Driver', '+15550002222', 'Batumi', false, true)
on conflict (id) do nothing;

insert into public.loads (user_id, from_city, to_city, pickup_date, weight, phone, trailer_type, comment, whatsapp_phone)
values
  ('USER_UUID_1', 'Tbilisi', 'Istanbul', current_date + 1, '20', '+15550001111', 'Curtainsider', 'Ready today', '15550001111'),
  ('USER_UUID_1', 'Kutaisi', 'Baku', current_date + 2, '12', '+15550001111', 'Reefer', 'Food cargo', '15550001111');

insert into public.drivers (user_id, base_city, availability_date, capacity_tons, phone, trailer_type, comment, whatsapp_phone)
values
  ('USER_UUID_2', 'Batumi', current_date + 1, '22', '+15550002222', 'Curtainsider', 'Free from morning', '15550002222'),
  ('USER_UUID_2', 'Tbilisi', current_date + 3, '18', '+15550002222', 'Flatbed', 'Can drive cross-border', '15550002222');

insert into public.reviews (reviewer_id, driver_id, rating, comment)
select 'USER_UUID_1', d.id, 5, 'Reliable and on time'
from public.drivers d
where d.user_id = 'USER_UUID_2'
limit 1
on conflict (reviewer_id, driver_id) do update
set rating = excluded.rating, comment = excluded.comment, updated_at = now();

-- ============================================================
-- Other Form Coffee Roastery — Supabase Schema & Seed Data
-- Run this entire script in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Beans Catalogue Table (Managed by CMS, displayed on Storefront & POS)
create table if not exists public.beans (
  id text primary key,
  lot_code text not null,
  name text not null,
  origin text not null,
  region text not null,
  altitude text not null default '',
  varietal text not null default '',
  process text not null default '',
  roast_level text not null check (roast_level in ('Light', 'Light-Medium', 'Medium', 'Medium-Dark')),
  tier text not null check (tier in ('premium', 'regular')),
  series text not null check (series in ('single-origin', 'infused')),
  infusion_note text,
  tasting_notes jsonb not null default '[]'::jsonb,
  story text not null default '',
  recommended_for text not null default '',
  image text not null default '/images/roast-craft.jpg',
  prices jsonb not null default '{"100": 0, "200": 0, "500": 0}'::jsonb,
  available_weights jsonb not null default '[200, 500]'::jsonb,
  sensory jsonb not null default '{"acidity": 3, "sweetness": 4, "body": 4, "aroma": 4}'::jsonb,
  availability text not null default 'House Staple' check (availability in ('Limited Micro-Lot', 'Seasonal Harvest', 'House Staple')),
  stock_grams integer not null default 5000,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. POS Orders Table (Recorded by Roastery POS)
create table if not exists public.pos_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null default 'Walk-in Guest',
  payment_method text not null check (payment_method in ('Cash', 'QRIS', 'Transfer', 'Card')),
  subtotal integer not null,
  discount integer not null default 0,
  total integer not null,
  amount_paid integer not null,
  change_amount integer not null default 0,
  notes text default '',
  items jsonb not null default '[]'::jsonb,
  created_by text not null default 'irpan',
  created_at timestamptz not null default now()
);

-- 2b. Site Settings Table (Brand logo, display preferences)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Auto-update updated_at function & triggers
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_beans_updated_at on public.beans;
create trigger set_beans_updated_at
  before update on public.beans
  for each row
  execute function public.handle_updated_at();

drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row
  execute function public.handle_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

insert into public.site_settings (key, value)
values (
  'brand',
  '{"logoUrl":"/images/otherform-mark.png","logoAlt":"Other Form Coffee Roastery","logoHeight":40,"showWordmarkWithLogo":true}'::jsonb
)
on conflict (key) do nothing;

-- 4. Row Level Security (RLS)
alter table public.beans enable row level security;
alter table public.pos_orders enable row level security;

-- Public storefront can read active beans via anon key
drop policy if exists "Public can read active beans" on public.beans;
create policy "Public can read active beans"
  on public.beans for select
  using (is_active = true);

-- Note: Server-side API routes in Next.js use SUPABASE_SERVICE_ROLE_KEY
-- which bypasses RLS safely after verifying the signed admin session cookie.

-- 5. Seed Initial Other Form Catalogue (idempotent)
insert into public.beans (
  id, lot_code, name, origin, region, altitude, varietal, process,
  roast_level, tier, series, infusion_note, tasting_notes, story,
  recommended_for, image, prices, available_weights, sensory, availability, stock_grams
) values
(
  'panama-boquete-geisha', 'RSV-01', 'Boquete Estate Geisha', 'Panama', 'Alto Quiel, Boquete',
  '1,750 - 1,900 masl', 'Green-Tip Geisha', 'Washed, Raised-Bed Dried',
  'Light', 'premium', 'single-origin', null,
  '["White Jasmine","Bergamot Tea","White Peach","Wildflower Honey"]'::jsonb,
  'Grown on volcanic mist-covered slopes in Alto Quiel and roasted with a gentle, extended Maillard phase to preserve its crystalline floral perfume and silky tea-like structure.',
  'V60, Kalita Wave, Origami Dripper', '/images/premium-reserve.jpg',
  '{"100":285000,"200":540000,"500":1290000}'::jsonb, '[100,200]'::jsonb,
  '{"acidity":5,"sweetness":5,"body":3,"aroma":5}'::jsonb, 'Limited Micro-Lot', 2400
),
(
  'colombia-huila-peach-jasmine', 'RSV-02', 'Huila Pink Bourbon Infused', 'Colombia', 'Acevedo, Huila',
  '1,800 masl', 'Pink Bourbon', '72h Co-Ferment Infused (Peach & Jasmine)',
  'Light-Medium', 'premium', 'infused', 'Co-fermented with ripe yellow peach and white jasmine petals',
  '["Ripe Nectarine","Jasmine Blossom","Candied Citrus","Silky Cane Sugar"]'::jsonb,
  'An expressive co-fermented Pink Bourbon lot where natural stone-fruit aromatics weave seamlessly into the bean rather than masking its terroir. Vibrant, aromatic, and remarkably clean on the finish.',
  'Pour Over, Japanese Iced Filter', '/images/infused-botanical.jpg',
  '{"100":215000,"200":410000,"500":980000}'::jsonb, '[100,200]'::jsonb,
  '{"acidity":4,"sweetness":5,"body":3,"aroma":5}'::jsonb, 'Limited Micro-Lot', 3000
),
(
  'ethiopia-guji-hambela', 'RSV-03', 'Guji Hambela Wamena', 'Ethiopia', 'Hambela, Oromia',
  '2,100 masl', 'Heirloom', 'Anaerobic Natural',
  'Light', 'premium', 'single-origin', null,
  '["Blackberry Compote","Rosewater","Cacao Nib","Dark Plum"]'::jsonb,
  'Harvested above two thousand meters and sealed in anaerobic tanks before slow sun-drying on African raised beds. Delivers a velvet, wine-like sweetness balanced by refined florals.',
  'Pour Over, Aeropress, Modern Espresso', '/images/premium-reserve.jpg',
  '{"100":195000,"200":375000,"500":890000}'::jsonb, '[100,200]'::jsonb,
  '{"acidity":4,"sweetness":5,"body":4,"aroma":5}'::jsonb, 'Limited Micro-Lot', 2800
),
(
  'gayo-pantang-musara-reserve', 'RSV-04', 'Gayo Pantan Musara Wine Reserve', 'Indonesia', 'Takengon, Aceh',
  '1,700 masl', 'Abyssinia & Ateng', 'Extended Carbonic Maceration',
  'Light-Medium', 'premium', 'single-origin', null,
  '["Spiced Fig","Red Grape","Toasted Oak","Dark Chocolate"]'::jsonb,
  'Our flagship Indonesian Reserve lot. Slow carbonic fermentation unlocks a warm, cellar-aged depth reminiscent of toasted oak and spiced dark fruit without losing clarity.',
  'Pour Over, Espresso, Syphon', '/images/roast-craft.jpg',
  '{"100":185000,"200":350000,"500":835000}'::jsonb, '[100,200]'::jsonb,
  '{"acidity":4,"sweetness":5,"body":4,"aroma":5}'::jsonb, 'Limited Micro-Lot', 3500
),
(
  'java-preanger-honey', 'REG-01', 'Java Preanger Honey', 'Indonesia', 'Pangalengan, West Java',
  '1,500 masl', 'Sigarar Utang & Kartika', 'Yellow Honey',
  'Medium', 'regular', 'single-origin', null,
  '["Caramelized Apple","Roasted Almond","Brown Sugar","Clean Finish"]'::jsonb,
  'A comforting, balanced everyday cup from the volcanic highlands of Pangalengan. Sweet, structured, and effortlessly versatile across filter and milk-based espresso.',
  'Daily Filter, Espresso, Latte', '/images/roast-craft.jpg',
  '{"100":78000,"200":145000,"500":340000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":3,"sweetness":4,"body":4,"aroma":4}'::jsonb, 'House Staple', 12000
),
(
  'bali-kintamani-lychee-infused', 'REG-02', 'Kintamani Lychee Infused', 'Indonesia', 'Kintamani, Bali',
  '1,400 masl', 'Kopyol', 'Botanical Infused Natural',
  'Light-Medium', 'regular', 'infused', 'Infused with fresh lychee & sweet citrus peel',
  '["Sweet Lychee","Mandarin Peel","Honeydew","Crisp Acidity"]'::jsonb,
  'Bright Balinese coffee paired with a delicate lychee infusion. Designed for refreshing iced pour-overs and afternoon filter brews.',
  'Japanese Iced Coffee, V60, Cold Brew', '/images/infused-botanical.jpg',
  '{"100":92000,"200":172000,"500":405000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":4,"sweetness":5,"body":3,"aroma":5}'::jsonb, 'Seasonal Harvest', 8000
),
(
  'flores-bajawa-washed', 'REG-03', 'Flores Bajawa Washed', 'Indonesia', 'Ngada, Flores',
  '1,450 masl', 'Kartika & S795', 'Full Washed',
  'Medium', 'regular', 'single-origin', null,
  '["Dark Cocoa","Sweet Cedar","Hazelnut","Warm Spice"]'::jsonb,
  'Classic woody warmth in a cup. Grown in nutrient-rich volcanic ash beneath shade trees, yielding a round body with cocoa and gentle cedarwood aromatics.',
  'Espresso, French Press, Tubruk', '/images/roast-craft.jpg',
  '{"100":75000,"200":138000,"500":325000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":2,"sweetness":4,"body":5,"aroma":4}'::jsonb, 'House Staple', 10000
),
(
  'sumatra-kerinci-cinnamon-infused', 'REG-04', 'Kerinci Cinnamon Infused', 'Indonesia', 'Mount Kerinci, Jambi',
  '1,600 masl', 'Andungsari', 'Spiced Infused Honey',
  'Medium', 'regular', 'infused', 'Infused with wild Kerinci cassia cinnamon & palm sugar',
  '["Warm Cinnamon","Spiced Pear","Molasses","Velvety Body"]'::jsonb,
  'Pairing Kerinci coffee with its neighboring native cinnamon harvest. Aromatic, cozy, and deeply nostalgic, whether brewed black or with steamed oat milk.',
  'Pour Over, Flat White, Cold Brew', '/images/infused-botanical.jpg',
  '{"100":88000,"200":165000,"500":390000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":3,"sweetness":5,"body":4,"aroma":5}'::jsonb, 'Seasonal Harvest', 7500
),
(
  'brazil-mogiana-natural', 'REG-05', 'Brazil Mogiana Natural', 'Brazil', 'Alta Mogiana, Sao Paulo',
  '1,150 masl', 'Yellow Bourbon', 'Natural Patio Dried',
  'Medium-Dark', 'regular', 'single-origin', null,
  '["Milk Chocolate","Toasted Pecan","Caramel","Low Acidity"]'::jsonb,
  'Our dependable espresso anchor. Low acidity, syrupy crema, and rich nutty sweetness that cuts cleanly through milk or shines as a classic morning espresso.',
  'Espresso, Moka Pot, Milk Drinks', '/images/roast-craft.jpg',
  '{"100":82000,"200":152000,"500":355000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":2,"sweetness":4,"body":5,"aroma":3}'::jsonb, 'House Staple', 15000
),
(
  'toraja-sapan-semi-washed', 'REG-06', 'Toraja Sapan Valley', 'Indonesia', 'North Toraja, Sulawesi',
  '1,650 masl', 'S795', 'Semi-Washed',
  'Medium', 'regular', 'single-origin', null,
  '["Herbal Tea","Dark Chocolate","Sweet Tobacco","Mandarin"]'::jsonb,
  'Earthy elegance from the high valleys of Sapan. Full-bodied with structured sweetness and a lingering dark chocolate finish.',
  'French Press, Pour Over, Espresso', '/images/roast-craft.jpg',
  '{"100":80000,"200":148000,"500":348000}'::jsonb, '[200,500]'::jsonb,
  '{"acidity":3,"sweetness":3,"body":5,"aroma":4}'::jsonb, 'House Staple', 9000
)
on conflict (id) do nothing;

-- 006_landmark_building_photo.sql
-- Patokan (landmark) + foto imarah (building photo) untuk pelanggan.
-- Alamat di Kairo biasanya berupa foto imarah, jadi pelanggan bisa
-- menulis patokan ("depan Masjid X, lantai 3") ATAU mengunggah foto
-- imarahnya. Foto disimpan di Storage bucket `building-photos`
-- (public read, anon upload), URL-nya di kolom building_photo_url.
--
-- Hanya di customers — seperti address/latitude/longitude/maps_url,
-- alamat pengiriman dibaca dari baris customer saat ini (track-order
-- dan admin Customers join ke customers). transactions sengaja tidak
-- punya kolom alamat; jangan tambah di sana.
alter table public.customers
  add column if not exists landmark text not null default '',
  add column if not exists building_photo_url text not null default '';

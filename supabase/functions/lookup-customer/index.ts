// POST /functions/v1/lookup-customer
// Public (anon key) — customer lookup for the online order form, replacing
// lookupCustomerByPhone() in Kode.js. Match key: phone (primary, trailing
// 10 digits, like phonesMatch()) or email (secondary, when no phone is
// given). Returns ONLY {id, name, phone, address, landmark,
// building_photo_url}: no points, no purchase history. No record is
// created here.
// Deploy: supabase functions deploy lookup-customer
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { corsHeaders, handleOptions, json, readJson } from "../_shared/cors.ts";
import { serviceClient } from "../_shared/supabase.ts";
import { phoneLookupKey, phonesMatch } from "../_shared/phone.ts";

serve(async (req) => {
  const opt = handleOptions(req);
  if (opt) return opt;
  if (req.method !== "POST") return json({ ok: false, message: "POST only." }, 405);
  try {
    const body = await readJson(req);
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const key = phoneLookupKey(phone);
    const sb = serviceClient();
    let match = null;
    if (key.length >= 7) {
      const { data, error } = await sb
        .from("customers")
        .select("id, name, phone, phone_digits, address, landmark, building_photo_url")
        .ilike("phone_digits", `%${key}`)
        .limit(10);
      if (error) return json({ ok: false, message: error.message }, 500);
      match = (data ?? []).find((c) => phonesMatch(c.phone_digits, phone)) ?? null;
    }
    if (!match && email) {
      const { data, error } = await sb
        .from("customers")
        .select("id, name, phone, phone_digits, address, landmark, building_photo_url")
        .ilike("email", email)
        .limit(5);
      if (error) return json({ ok: false, message: error.message }, 500);
      match = (data ?? [])[0] ?? null;
    }
    if (!match) return json({ ok: true, data: null });
    return json({
      ok: true,
      data: {
        id: match.id,
        name: match.name ?? "",
        phone: String(match.phone ?? "").replace(/^'/, ""),
        address: match.address ?? "",
        landmark: match.landmark ?? "",
        building_photo_url: match.building_photo_url ?? "",
      },
    });
  } catch (e) {
    return json({ ok: false, message: String(e) }, 500);
  }
});

-- Carrosserie CDV — schéma pour un projet Supabase propre.
-- Équivalent des migrations drizzle/migrations/0000 à 0004 du dépôt, plus les espaces de stockage
-- créés par Lovable hors dépôt. Rejouable : n'efface ni ne remplace aucune donnée.

BEGIN;

-- 0000 + 0001 + 0003 + 0004 : table des demandes de devis
CREATE TABLE IF NOT EXISTS public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  service text NOT NULL,
  description text NOT NULL,
  vehicle text,
  registration text,
  flagged_spam boolean NOT NULL DEFAULT false,
  email_sent boolean NOT NULL DEFAULT false
);
ALTER TABLE public.quote_requests ADD COLUMN IF NOT EXISTS photo_paths text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.quote_requests ADD COLUMN IF NOT EXISTS video_paths text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.quote_requests ADD COLUMN IF NOT EXISTS damage_description text;

-- Accès serveur uniquement : RLS activée, aucune politique pour anon/authenticated.
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quote_requests FROM anon, authenticated;
GRANT ALL ON public.quote_requests TO service_role;
CREATE INDEX IF NOT EXISTS quote_requests_created_at_idx ON public.quote_requests (created_at DESC);

-- Espaces de stockage privés (limites alignées sur src/lib/devis.ts)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('devis-photos', 'devis-photos', false, 5242880,  ARRAY['image/jpeg','image/png','image/webp']),
  ('devis-videos', 'devis-videos', false, 20971520, ARRAY['video/mp4','video/quicktime'])
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 0002 + 0003 : interdiction restrictive d'accès aux fichiers pour anon/authenticated
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
                 AND policyname = 'Keep quote photos server-only') THEN
    CREATE POLICY "Keep quote photos server-only" ON storage.objects AS RESTRICTIVE FOR ALL
      TO anon, authenticated USING (bucket_id <> 'devis-photos') WITH CHECK (bucket_id <> 'devis-photos');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
                 AND policyname = 'Keep quote videos private') THEN
    CREATE POLICY "Keep quote videos private" ON storage.objects AS RESTRICTIVE FOR ALL
      TO anon, authenticated USING (bucket_id <> 'devis-videos') WITH CHECK (bucket_id <> 'devis-videos');
  END IF;
END $$;

COMMIT;

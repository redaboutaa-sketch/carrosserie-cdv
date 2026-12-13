CREATE TABLE public.quote_requests (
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
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX quote_requests_created_at_idx ON public.quote_requests (created_at DESC);
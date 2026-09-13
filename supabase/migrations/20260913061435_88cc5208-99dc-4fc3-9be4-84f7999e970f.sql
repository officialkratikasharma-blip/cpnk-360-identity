CREATE TABLE public.perks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  offer_title text NOT NULL,
  discount_percent numeric,
  discount_amount numeric,
  min_purchase numeric,
  address text,
  contact_number text,
  valid_from date,
  valid_to date,
  description text,
  logo_url text,
  is_demo boolean NOT NULL DEFAULT false,
  status content_status NOT NULL DEFAULT 'active',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.perks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.perks TO authenticated;
GRANT ALL ON public.perks TO service_role;

ALTER TABLE public.perks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public reads active real perks" ON public.perks
  FOR SELECT TO anon, authenticated
  USING (status = 'active' AND is_demo = false);

CREATE POLICY "staff manage perks" ON public.perks
  FOR ALL TO authenticated
  USING (private.is_staff(auth.uid()))
  WITH CHECK (private.is_staff(auth.uid()));

CREATE TRIGGER perks_touch BEFORE UPDATE ON public.perks
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS teacher_note_by text,
  ADD COLUMN IF NOT EXISTS teacher_note_updated_at timestamptz;

DROP TABLE IF EXISTS public.question_bank_resources;
DROP TABLE IF EXISTS public.memories;
DROP TABLE IF EXISTS public.benefits;

-- ENUMS
CREATE TYPE public.app_role AS ENUM ('super_admin','admin','teacher');
CREATE TYPE public.student_status AS ENUM ('active','inactive','archived');
CREATE TYPE public.content_status AS ENUM ('active','inactive','pending','rejected');

-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ROLES
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin','super_admin'))
$$;

CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- NEW USER TRIGGER (first user becomes super admin)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'super_admin');
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- UPDATED AT
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- STUDENTS
CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL UNIQUE,
  full_name text NOT NULL,
  photo_url text,
  class_name text NOT NULL,
  batch text NOT NULL,
  session text NOT NULL DEFAULT '2026–27',
  status public.student_status NOT NULL DEFAULT 'active',
  is_demo boolean NOT NULL DEFAULT false,
  attendance numeric(5,2) NOT NULL DEFAULT 0,
  improvement numeric(5,2) NOT NULL DEFAULT 0,
  average_override numeric(5,2),
  highest_override numeric(5,2),
  teacher_note text,
  enrollment_date date,
  subjects text[],
  house text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX students_student_id_idx ON public.students (upper(student_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER students_touch BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- GUARDIAN / STUDENT ACCESS LINKS
CREATE TABLE public.student_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uuid uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_email text,
  relationship text NOT NULL DEFAULT 'guardian',
  status public.content_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_uuid, invited_email)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_access TO authenticated;
GRANT ALL ON public.student_access TO service_role;
ALTER TABLE public.student_access ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_view_student(_user_id uuid, _student uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_staff(_user_id) OR EXISTS (
    SELECT 1 FROM public.student_access sa
    JOIN auth.users u ON u.id = _user_id
    WHERE sa.student_uuid = _student
      AND sa.status = 'active'
      AND (sa.user_id = _user_id OR lower(sa.invited_email) = lower(u.email))
  )
$$;

CREATE POLICY "staff manage students" ON public.students FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "linked viewers read student" ON public.students FOR SELECT TO authenticated
  USING (public.can_view_student(auth.uid(), id));

CREATE POLICY "staff manage access links" ON public.student_access FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "viewers read own links" ON public.student_access FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- TESTS
CREATE TABLE public.tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uuid uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  name text NOT NULL,
  subject text NOT NULL,
  test_date date NOT NULL DEFAULT current_date,
  marks_obtained numeric(6,2) NOT NULL,
  max_marks numeric(6,2) NOT NULL CHECK (max_marks > 0),
  percentage numeric(5,2) GENERATED ALWAYS AS (round((marks_obtained / max_marks) * 100, 2)) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tests TO authenticated;
GRANT ALL ON public.tests TO service_role;
ALTER TABLE public.tests ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tests_touch BEFORE UPDATE ON public.tests FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE POLICY "staff manage tests" ON public.tests FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "viewers read tests" ON public.tests FOR SELECT TO authenticated
  USING (public.can_view_student(auth.uid(), student_uuid));

-- ACHIEVEMENTS
CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uuid uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  achieved_on text,
  achievement_type text DEFAULT 'Recognition',
  status public.content_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER achievements_touch BEFORE UPDATE ON public.achievements FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE POLICY "staff manage achievements" ON public.achievements FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "viewers read achievements" ON public.achievements FOR SELECT TO authenticated
  USING (public.can_view_student(auth.uid(), student_uuid));

-- ATTENDANCE
CREATE TABLE public.attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uuid uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  period_label text NOT NULL DEFAULT 'Session',
  total_classes integer,
  classes_attended integer,
  percentage numeric(5,2),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_records TO authenticated;
GRANT ALL ON public.attendance_records TO service_role;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff manage attendance" ON public.attendance_records FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "viewers read attendance" ON public.attendance_records FOR SELECT TO authenticated
  USING (public.can_view_student(auth.uid(), student_uuid));

-- MEMORIES
CREATE TABLE public.memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_uuid uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL,
  caption text,
  category text NOT NULL DEFAULT 'CPNK Memories',
  memory_date text,
  image_url text,
  status public.content_status NOT NULL DEFAULT 'pending',
  submitted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memories TO authenticated;
GRANT ALL ON public.memories TO service_role;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER memories_touch BEFORE UPDATE ON public.memories FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE POLICY "staff manage memories" ON public.memories FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "viewers read approved memories" ON public.memories FOR SELECT TO authenticated
  USING (public.can_view_student(auth.uid(), student_uuid) AND (status = 'active' OR submitted_by = auth.uid()));
CREATE POLICY "viewers submit memories" ON public.memories FOR INSERT TO authenticated
  WITH CHECK (public.can_view_student(auth.uid(), student_uuid) AND status = 'pending' AND submitted_by = auth.uid());

-- BENEFITS
CREATE TABLE public.benefits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner text NOT NULL,
  category text NOT NULL,
  offer text NOT NULL,
  description text,
  coupon_code text,
  validity text,
  logo_url text,
  is_demo boolean NOT NULL DEFAULT false,
  status public.content_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.benefits TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.benefits TO authenticated;
GRANT ALL ON public.benefits TO service_role;
ALTER TABLE public.benefits ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER benefits_touch BEFORE UPDATE ON public.benefits FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE POLICY "active benefits readable" ON public.benefits FOR SELECT USING (status = 'active');
CREATE POLICY "staff manage benefits" ON public.benefits FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- QUESTION BANK
CREATE TABLE public.question_bank_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_name text NOT NULL,
  subject text NOT NULL,
  chapter text NOT NULL,
  title text,
  description text,
  resource_type text NOT NULL DEFAULT 'Practice Set',
  resource_url text,
  question_count integer,
  level text DEFAULT 'Standard',
  is_demo boolean NOT NULL DEFAULT false,
  status public.content_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.question_bank_resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_bank_resources TO authenticated;
GRANT ALL ON public.question_bank_resources TO service_role;
ALTER TABLE public.question_bank_resources ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER qb_touch BEFORE UPDATE ON public.question_bank_resources FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE POLICY "active resources readable" ON public.question_bank_resources FOR SELECT USING (status = 'active');
CREATE POLICY "staff manage resources" ON public.question_bank_resources FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- AUDIT LOG
CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  user_email text,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read audit" ON public.audit_log FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "staff write audit" ON public.audit_log FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()) AND user_id = auth.uid());

-- PUBLIC IDENTITY LOOKUP (no academic data)
CREATE OR REPLACE FUNCTION public.public_student_identity(_student_id text)
RETURNS TABLE (student_id text, full_name text, class_name text, batch text, session text, status public.student_status, is_demo boolean, photo_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.student_id, s.full_name, s.class_name, s.batch, s.session, s.status, s.is_demo, s.photo_url
  FROM public.students s
  WHERE upper(s.student_id) = upper(trim(_student_id)) AND s.status <> 'archived'
  LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.public_student_identity(text) TO anon, authenticated;

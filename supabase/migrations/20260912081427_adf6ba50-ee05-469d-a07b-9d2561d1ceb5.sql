
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION private.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;
CREATE OR REPLACE FUNCTION private.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin','super_admin'))
$$;
CREATE OR REPLACE FUNCTION private.can_view_student(_user_id uuid, _student uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT private.is_staff(_user_id) OR EXISTS (
    SELECT 1 FROM public.student_access sa
    JOIN auth.users u ON u.id = _user_id
    WHERE sa.student_uuid = _student
      AND sa.status = 'active'
      AND (sa.user_id = _user_id OR lower(sa.invited_email) = lower(u.email))
  )
$$;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role), private.is_staff(uuid), private.is_admin(uuid), private.can_view_student(uuid, uuid) TO authenticated;

DROP POLICY "read own roles" ON public.user_roles;
DROP POLICY "admins manage roles" ON public.user_roles;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR private.is_admin(auth.uid()));
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY "staff manage students" ON public.students;
DROP POLICY "linked viewers read student" ON public.students;
CREATE POLICY "staff manage students" ON public.students FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "linked viewers read student" ON public.students FOR SELECT TO authenticated USING (private.can_view_student(auth.uid(), id));

DROP POLICY "staff manage access links" ON public.student_access;
CREATE POLICY "staff manage access links" ON public.student_access FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));

DROP POLICY "staff manage tests" ON public.tests;
DROP POLICY "viewers read tests" ON public.tests;
CREATE POLICY "staff manage tests" ON public.tests FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "viewers read tests" ON public.tests FOR SELECT TO authenticated USING (private.can_view_student(auth.uid(), student_uuid));

DROP POLICY "staff manage achievements" ON public.achievements;
DROP POLICY "viewers read achievements" ON public.achievements;
CREATE POLICY "staff manage achievements" ON public.achievements FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "viewers read achievements" ON public.achievements FOR SELECT TO authenticated USING (private.can_view_student(auth.uid(), student_uuid));

DROP POLICY "staff manage attendance" ON public.attendance_records;
DROP POLICY "viewers read attendance" ON public.attendance_records;
CREATE POLICY "staff manage attendance" ON public.attendance_records FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "viewers read attendance" ON public.attendance_records FOR SELECT TO authenticated USING (private.can_view_student(auth.uid(), student_uuid));

DROP POLICY "staff manage memories" ON public.memories;
DROP POLICY "viewers read approved memories" ON public.memories;
DROP POLICY "viewers submit memories" ON public.memories;
CREATE POLICY "staff manage memories" ON public.memories FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));
CREATE POLICY "viewers read approved memories" ON public.memories FOR SELECT TO authenticated USING (private.can_view_student(auth.uid(), student_uuid) AND (status = 'active' OR submitted_by = auth.uid()));
CREATE POLICY "viewers submit memories" ON public.memories FOR INSERT TO authenticated WITH CHECK (private.can_view_student(auth.uid(), student_uuid) AND status = 'pending' AND submitted_by = auth.uid());

DROP POLICY "staff manage benefits" ON public.benefits;
CREATE POLICY "staff manage benefits" ON public.benefits FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));

DROP POLICY "staff manage resources" ON public.question_bank_resources;
CREATE POLICY "staff manage resources" ON public.question_bank_resources FOR ALL TO authenticated USING (private.is_staff(auth.uid())) WITH CHECK (private.is_staff(auth.uid()));

DROP POLICY "staff read audit" ON public.audit_log;
DROP POLICY "staff write audit" ON public.audit_log;
CREATE POLICY "staff read audit" ON public.audit_log FOR SELECT TO authenticated USING (private.is_staff(auth.uid()));
CREATE POLICY "staff write audit" ON public.audit_log FOR INSERT TO authenticated WITH CHECK (private.is_staff(auth.uid()) AND user_id = auth.uid());

DROP FUNCTION public.can_view_student(uuid, uuid);
DROP FUNCTION public.is_admin(uuid);
DROP FUNCTION public.is_staff(uuid);
DROP FUNCTION public.has_role(uuid, public.app_role);

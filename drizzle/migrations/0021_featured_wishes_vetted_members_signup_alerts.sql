ALTER TABLE public.wishes ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;
CREATE INDEX wishes_explore_priority_idx ON public.wishes (is_featured DESC, urgency, created_at DESC) WHERE status IN ('active','partially_funded');

CREATE OR REPLACE FUNCTION public.protect_wish_featured() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF (TG_OP = 'INSERT' AND NEW.is_featured) OR (TG_OP = 'UPDATE' AND NEW.is_featured IS DISTINCT FROM OLD.is_featured) THEN
   IF coalesce(auth.role(), '') <> 'service_role' AND NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Only admins can feature wishes'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER wishr_protect_featured BEFORE INSERT OR UPDATE ON public.wishes FOR EACH ROW EXECUTE FUNCTION public.protect_wish_featured();

CREATE OR REPLACE FUNCTION public.admin_set_wish_featured(_wish_id uuid, _featured boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
 UPDATE public.wishes SET is_featured = _featured WHERE id = _wish_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Wish not found'; END IF;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_wish_featured(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_wish_featured(uuid,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.protect_member_verification() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF (TG_OP = 'INSERT' AND NEW.is_verified) OR (TG_OP = 'UPDATE' AND NEW.is_verified IS DISTINCT FROM OLD.is_verified) THEN
   IF coalesce(auth.role(), '') <> 'service_role' AND NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Only admins can verify members'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER wishr_protect_member_verification BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_member_verification();

CREATE OR REPLACE FUNCTION public.admin_set_member_verified(_user_id uuid, _verified boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
 IF _verified AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'The member must confirm their email before verification'; END IF;
 UPDATE public.profiles SET is_verified = _verified WHERE id = _user_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Member not found'; END IF;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_member_verified(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_member_verified(uuid,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_verified_members(_ids uuid[]) RETURNS TABLE(user_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT p.id FROM public.profiles p WHERE auth.uid() IS NOT NULL AND p.is_verified AND p.id IN (SELECT unnest(_ids) LIMIT 100);
$$;
REVOKE ALL ON FUNCTION public.get_verified_members(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_verified_members(uuid[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_review_members(_limit integer DEFAULT 100) RETURNS TABLE(id uuid, email text, display_name text, username text, location text, is_verified boolean, email_confirmed boolean, created_at timestamptz, last_sign_in_at timestamptz) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Not allowed'; END IF;
 RETURN QUERY SELECT u.id,u.email::text,p.display_name,p.username,p.location,p.is_verified,u.email_confirmed_at IS NOT NULL,u.created_at,u.last_sign_in_at FROM auth.users u JOIN public.profiles p ON p.id=u.id ORDER BY u.created_at DESC LIMIT greatest(1,least(_limit,200));
END $$;
REVOKE ALL ON FUNCTION public.admin_review_members(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_members(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.notify_admin_member_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.notifications(user_id,title,body,link) SELECT r.user_id,'New member joined',coalesce(nullif(NEW.display_name,''),'A new member') || ' joined Wishr. Review their account in Members.','/admin' FROM public.user_roles r WHERE r.role='admin';
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.notify_admin_member_signup() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER wishr_notify_admin_signup AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.notify_admin_member_signup();
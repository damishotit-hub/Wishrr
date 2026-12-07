CREATE OR REPLACE FUNCTION public.admin_export_users()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN RAISE EXCEPTION 'Not allowed' USING ERRCODE = '42501'; END IF;
 RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object(
 'id', u.id, 'display_name', p.display_name, 'username', p.username, 'email', u.email,
 'location', p.location, 'created_at', u.created_at,
 'is_giver', EXISTS (SELECT 1 FROM public.giveaways g WHERE g.giver_id=u.id AND g.status IN ('active','closed','recipient_selected','fulfilled')),
 'is_receiver', EXISTS (SELECT 1 FROM public.wishes w WHERE w.user_id=u.id AND w.is_anonymous=false AND w.status IN ('active','partially_funded','fulfilled'))
 ) ORDER BY u.created_at DESC, u.id), '[]'::jsonb) FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id);
END $$;
REVOKE ALL ON FUNCTION public.admin_export_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_export_users() TO authenticated;
COMMENT ON FUNCTION public.admin_export_users() IS 'Admin-only complete member export; emails stay private and badges mirror public profile activity, not financial records.';
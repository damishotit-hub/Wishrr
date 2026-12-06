DROP POLICY IF EXISTS "Wish updates are public" ON public.wish_updates;
CREATE POLICY "Members read updates of visible wishes" ON public.wish_updates FOR SELECT TO authenticated
USING ((select auth.uid()) IS NOT NULL AND EXISTS (SELECT 1 FROM public.wishes w WHERE w.id = wish_updates.wish_id));
REVOKE SELECT ON public.wish_updates FROM anon;
GRANT SELECT ON public.wish_updates TO authenticated;

CREATE OR REPLACE FUNCTION public.can_view_current_avatar(_viewer uuid, _path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT _viewer IS NOT NULL AND _viewer = (select auth.uid()) AND EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.username IS NOT NULL
   AND p.avatar_url = _path AND p.id::text = split_part(_path, '/', 1)
 );
$$;
REVOKE ALL ON FUNCTION public.can_view_current_avatar(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_view_current_avatar(uuid,text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.wish_image_object_path(_reference text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public
AS $$ SELECT CASE WHEN _reference LIKE 'https://%/storage/v1/object/%/wish-images/%'
 THEN split_part(split_part(_reference, '/wish-images/', 2), '?', 1)
 WHEN _reference NOT LIKE '%://%' THEN _reference ELSE NULL END; $$;
REVOKE ALL ON FUNCTION public.wish_image_object_path(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.wish_image_object_path(text) TO anon,authenticated,service_role;

DROP POLICY IF EXISTS "Members can view profile avatars" ON storage.objects;
CREATE POLICY "Members view current or own avatars" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-avatars' AND (select auth.uid()) IS NOT NULL AND (
 (storage.foldername(name))[1] = (select auth.uid())::text
 OR public.can_view_current_avatar((select auth.uid()),name)
));

DROP POLICY IF EXISTS "Members hear visible wish audio" ON storage.objects;
CREATE POLICY "Owners read retired wish audio" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'wish-audio' AND (storage.foldername(name))[1] = (select auth.uid())::text);

DROP POLICY IF EXISTS "Members watch visible wish video" ON storage.objects;
CREATE POLICY "Members watch attached visible wish video" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'wish-video' AND (select auth.uid()) IS NOT NULL AND (
 (storage.foldername(name))[1] = (select auth.uid())::text
 OR EXISTS (SELECT 1 FROM public.wishes w WHERE w.video_path = objects.name
  AND w.user_id::text = (storage.foldername(objects.name))[1]
  AND w.status IN ('active','partially_funded','fulfilled') AND w.verification_status <> 'rejected')
));

DROP POLICY IF EXISTS "Wish images readable" ON storage.objects;
CREATE POLICY "View images attached to visible content or owned" ON storage.objects FOR SELECT TO anon,authenticated
USING (bucket_id = 'wish-images' AND (
 (storage.foldername(name))[1] = (select auth.uid())::text
 OR EXISTS (SELECT 1 FROM public.wishes w WHERE (select auth.uid()) IS NOT NULL
  AND public.wish_image_object_path(w.image_url) = objects.name
  AND w.user_id::text = (storage.foldername(objects.name))[1])
 OR EXISTS (SELECT 1 FROM public.wish_appreciations a JOIN public.wishes w ON w.id = a.wish_id
  WHERE (select auth.uid()) IS NOT NULL AND public.wish_image_object_path(a.image_url) = objects.name
   AND a.author_id::text = (storage.foldername(objects.name))[1] AND w.status = 'fulfilled')
 OR EXISTS (SELECT 1 FROM public.giveaways g WHERE g.giver_id::text = (storage.foldername(objects.name))[1]
  AND (public.wish_image_object_path(g.image_url) = objects.name OR EXISTS (
   SELECT 1 FROM unnest(g.extra_images) AS image(reference) WHERE public.wish_image_object_path(image.reference) = objects.name))
  AND (g.giver_id = (select auth.uid()) OR g.status IN ('active','closed','recipient_selected','fulfilled')))
));
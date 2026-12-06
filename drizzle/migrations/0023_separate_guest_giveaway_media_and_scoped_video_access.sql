ALTER POLICY "View images attached to visible content or owned" ON storage.objects TO authenticated;
CREATE POLICY "Guests view published giveaway images" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'wish-images' AND EXISTS (
 SELECT 1 FROM public.giveaways g WHERE g.giver_id::text = (storage.foldername(objects.name))[1]
 AND g.status IN ('active','closed','recipient_selected','fulfilled')
 AND (public.wish_image_object_path(g.image_url) = objects.name OR EXISTS (
  SELECT 1 FROM unnest(g.extra_images) AS image(reference)
   WHERE public.wish_image_object_path(image.reference) = objects.name))
));
CREATE OR REPLACE FUNCTION public.can_view_attached_wish_video(_viewer uuid, _path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$
 SELECT _viewer IS NOT NULL AND _viewer = (select auth.uid()) AND EXISTS (
  SELECT 1 FROM public.wishes w WHERE w.video_path = _path
  AND w.user_id::text = split_part(_path,'/',1)
  AND w.status IN ('active','partially_funded','fulfilled') AND w.verification_status <> 'rejected'
 );
$$;
REVOKE ALL ON FUNCTION public.can_view_attached_wish_video(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_view_attached_wish_video(uuid,text) TO authenticated,service_role;
ALTER POLICY "Members watch attached visible wish video" ON storage.objects
USING (bucket_id = 'wish-video' AND (select auth.uid()) IS NOT NULL AND (
 (storage.foldername(name))[1] = (select auth.uid())::text
 OR public.can_view_attached_wish_video((select auth.uid()),name)
));
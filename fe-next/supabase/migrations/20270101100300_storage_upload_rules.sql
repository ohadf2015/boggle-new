-- Board covers are uploaded by the server under <user id>/<board code>. Keep direct
-- uploads inside the uploader's own folder, as the delete policy already does.
SET LOCAL lock_timeout = '2s';

DROP POLICY IF EXISTS "Authenticated users can upload board covers" ON storage.objects;
CREATE POLICY "Authenticated users can upload board covers"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'board-covers'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

UPDATE storage.buckets
   SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
 WHERE id = 'profile_pictures';

-- The types scripts/upload-static-cdn.mjs sends; its largest file is under 20 MB.
UPDATE storage.buckets
   SET file_size_limit = 52428800,
       allowed_mime_types = ARRAY[
         'audio/mpeg', 'audio/webm', 'audio/ogg', 'video/mp4',
         'image/webp', 'image/jpeg', 'image/png', 'application/octet-stream'
       ]
 WHERE id = 'static-assets';

-- Nothing uploads here from a browser, and the service role needs no policy.
DROP POLICY IF EXISTS "Service role insert for daily-challenges" ON storage.objects;

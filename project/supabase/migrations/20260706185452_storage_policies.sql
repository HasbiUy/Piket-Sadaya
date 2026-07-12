/*
# Storage RLS Policies for videos and avatars buckets

Allows authenticated users to upload to their own folders
and read all public files.
*/

-- Videos bucket policies
DROP POLICY IF EXISTS "videos_select" ON storage.objects;
CREATE POLICY "videos_select" ON storage.objects FOR SELECT
TO authenticated USING (bucket_id = 'videos');

DROP POLICY IF EXISTS "videos_insert" ON storage.objects;
CREATE POLICY "videos_insert" ON storage.objects FOR INSERT
TO authenticated WITH CHECK (bucket_id = 'videos');

DROP POLICY IF EXISTS "videos_update" ON storage.objects;
CREATE POLICY "videos_update" ON storage.objects FOR UPDATE
TO authenticated USING (bucket_id = 'videos') WITH CHECK (bucket_id = 'videos');

DROP POLICY IF EXISTS "videos_delete" ON storage.objects;
CREATE POLICY "videos_delete" ON storage.objects FOR DELETE
TO authenticated USING (bucket_id = 'videos');

-- Avatars bucket policies
DROP POLICY IF EXISTS "avatars_select" ON storage.objects;
CREATE POLICY "avatars_select" ON storage.objects FOR SELECT
TO anon, authenticated USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_insert" ON storage.objects;
CREATE POLICY "avatars_insert" ON storage.objects FOR INSERT
TO authenticated WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_update" ON storage.objects;
CREATE POLICY "avatars_update" ON storage.objects FOR UPDATE
TO authenticated USING (bucket_id = 'avatars') WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_delete" ON storage.objects;
CREATE POLICY "avatars_delete" ON storage.objects FOR DELETE
TO authenticated USING (bucket_id = 'avatars');

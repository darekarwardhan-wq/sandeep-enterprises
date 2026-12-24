-- =====================================================
-- SANDEEP ENTERPRISES
-- STORAGE SECURITY POLICIES
-- =====================================================

-- 1. PUBLIC IMAGE VIEWING

CREATE POLICY "Public can view project images"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (
    bucket_id = 'project-images'
);

CREATE POLICY "Public can view gallery images"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (
    bucket_id = 'gallery-images'
);


-- 2. ADMIN PROJECT IMAGE UPLOAD

CREATE POLICY "Admin can upload project images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'project-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);


-- 3. ADMIN PROJECT IMAGE UPDATE

CREATE POLICY "Admin can update project images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'project-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
)
WITH CHECK (
    bucket_id = 'project-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);


-- 4. ADMIN PROJECT IMAGE DELETE

CREATE POLICY "Admin can delete project images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'project-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);


-- 5. ADMIN GALLERY IMAGE UPLOAD

CREATE POLICY "Admin can upload gallery images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'gallery-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);


-- 6. ADMIN GALLERY IMAGE UPDATE

CREATE POLICY "Admin can update gallery images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'gallery-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
)
WITH CHECK (
    bucket_id = 'gallery-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);


-- 7. ADMIN GALLERY IMAGE DELETE

CREATE POLICY "Admin can delete gallery images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'gallery-images'
    AND (SELECT auth.jwt() ->> 'email')
        = 'darekarwardhan@gmail.com'
);
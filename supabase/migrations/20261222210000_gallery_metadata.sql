-- =====================================================
-- GALLERY METADATA
-- Add title and description to gallery images
-- =====================================================

ALTER TABLE public.gallery_images
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS description TEXT;


-- =====================================================
-- ADMIN UPDATE POLICY
-- Only authorized admin can update gallery details
-- =====================================================

DROP POLICY IF EXISTS
"Admin can update gallery images"
ON public.gallery_images;

CREATE POLICY "Admin can update gallery images"
ON public.gallery_images
FOR UPDATE
TO authenticated
USING (
    (auth.jwt() ->> 'email') = 'darekarwardhan@gmail.com'
)
WITH CHECK (
    (auth.jwt() ->> 'email') = 'darekarwardhan@gmail.com'
);


-- =====================================================
-- END OF MIGRATION
-- =====================================================
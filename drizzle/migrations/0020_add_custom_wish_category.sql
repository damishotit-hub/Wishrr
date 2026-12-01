ALTER TABLE public.wishes
  ADD COLUMN custom_category TEXT;

ALTER TABLE public.wishes
  ADD CONSTRAINT wishes_custom_category_check
  CHECK (
    custom_category IS NULL
    OR (
      category = 'other'
      AND btrim(custom_category) <> ''
      AND char_length(custom_category) <= 50
    )
  );

COMMENT ON COLUMN public.wishes.custom_category IS 'Optional wisher-entered category label; only used when category is other.';
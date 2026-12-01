ALTER TABLE public.wishes
  ADD COLUMN urgency TEXT NOT NULL DEFAULT 'flexible';

ALTER TABLE public.wishes
  ADD CONSTRAINT wishes_urgency_check
  CHECK (urgency IN ('urgent', 'soon', 'flexible'));

COMMENT ON COLUMN public.wishes.urgency IS 'Wisher-selected urgency: urgent, soon, or flexible.';
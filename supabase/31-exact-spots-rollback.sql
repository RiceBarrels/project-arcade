-- project-arcade: undo 31-exact-spots.sql. By hand in the Supabase SQL editor (project-arcade, NOT huarencars). NOT executed.
-- ORDER: run this BEFORE 23-item-locations-rollback.sql or 26-conversations-rollback.sql (item_spots uses their tables and _blocked).
-- Nothing is lost (no table changes). The app keeps working without it: signed-in members then see the public areas again,
-- as signed-out visitors do (lib/data/spots.ts treats the missing function as "no exact spots").
begin;

do $pre$
begin
  if to_regprocedure('public.item_spots(uuid[])') is null then
    raise exception 'item_spots(uuid[]) is not there: nothing to undo';
  end if;
end $pre$;

drop function public.item_spots(uuid[]);

commit;

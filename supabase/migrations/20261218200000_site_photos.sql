-- Photos du site public (flashs, tatouages, studio, portraits).
-- À appliquer dans Supabase > SQL Editor (ou `supabase db push` une fois le projet lié).
--
-- Règles :
--   Bucket public en lecture : ces photos sont faites pour être vues par tout le monde.
--   Fichiers rangés par studio : <studio_id>/<uuid>.jpg, JPEG de 1 Mo maximum.
--   Ajout et suppression : owner et admin du studio seulement. Pas de remplacement.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-photos', 'site-photos', true, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Vrai si l'utilisateur connecté peut gérer le dossier p_folder (l'id de son studio).
-- Un nom de dossier qui n'est pas un uuid est refusé sans erreur.
create or replace function public.inky_can_edit_site_folder(p_folder text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_folder is null
     or p_folder !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return public.inky_has_studio_role(p_folder::uuid, array['owner', 'admin']);
end;
$$;

revoke all on function public.inky_can_edit_site_folder(text) from public, anon;
grant execute on function public.inky_can_edit_site_folder(text) to authenticated;

drop policy if exists site_photos_select on storage.objects;
create policy site_photos_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'site-photos'
    and public.inky_can_edit_site_folder((storage.foldername(name))[1])
  );

drop policy if exists site_photos_insert on storage.objects;
create policy site_photos_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-photos'
    and public.inky_can_edit_site_folder((storage.foldername(name))[1])
  );

drop policy if exists site_photos_delete on storage.objects;
create policy site_photos_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'site-photos'
    and public.inky_can_edit_site_folder((storage.foldername(name))[1])
  );

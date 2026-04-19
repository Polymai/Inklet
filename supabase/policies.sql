alter table app628_inklet.notes enable row level security;

drop policy if exists notes_select_own on app628_inklet.notes;
create policy notes_select_own
on app628_inklet.notes
for select
to authenticated
using (created_by = auth.uid());

drop policy if exists notes_insert_own on app628_inklet.notes;
create policy notes_insert_own
on app628_inklet.notes
for insert
to authenticated
with check (created_by = auth.uid());

drop policy if exists notes_update_own on app628_inklet.notes;
create policy notes_update_own
on app628_inklet.notes
for update
to authenticated
using (created_by = auth.uid())
with check (created_by = auth.uid());

drop policy if exists notes_delete_own on app628_inklet.notes;
create policy notes_delete_own
on app628_inklet.notes
for delete
to authenticated
using (created_by = auth.uid());
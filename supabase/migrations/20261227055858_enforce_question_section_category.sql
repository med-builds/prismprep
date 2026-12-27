alter table public.sections add constraint sections_id_category_unique unique (id, category_id);
alter table public.questions add constraint questions_section_category_fkey foreign key (section_id, category_id) references public.sections(id, category_id) on delete cascade on update cascade;
alter table public.questions drop constraint questions_section_id_fkey;

-- project-arcade behaviour test for the schema after 01-09 (plus 10-28 when applied: each of those parts is skipped with
-- one INFO line while its file is not applied). NOT run yet.
-- Everything runs in ONE transaction and ends with a deliberate exception, so nothing is ever committed (no test
-- data can remain). The exception message is the PASS/FAIL report: look for lines starting with FAIL.
-- Test users are *@test.invalid. Order inside one transaction is ambiguous (now() is constant), so the test
-- back-dates rows by briefly disabling a trigger; those DDL statements roll back with everything else.
do $test$
declare
  L uuid := gen_random_uuid(); B uuid := gen_random_uuid(); C uuid := gen_random_uuid();
  D uuid := gen_random_uuid(); E uuid := gen_random_uuid(); F uuid := gen_random_uuid();
  item uuid; item2 uuid; loanB uuid; loanC uuid; loanE uuid; qC uuid; qD uuid; qC2 uuid; msg uuid;
  res text := ''; v text; r text; n int; cnt int := 0; ts timestamptz; t2 timestamptz;
  has11 boolean; has12 boolean; has13 boolean; has14 boolean; has15 boolean; has16 boolean; has17 boolean; has18 boolean; has19 boolean; has20 boolean; has23 boolean; has26 boolean; has27 boolean; has28 boolean; has29 boolean;
  pd_u6 uuid := gen_random_uuid(); pd_z6 uuid := gen_random_uuid(); pd_r1 uuid := gen_random_uuid(); pd_r2 uuid := gen_random_uuid();
  pd_s1 uuid := gen_random_uuid(); pd_s2 uuid := gen_random_uuid(); pd_t1 uuid := gen_random_uuid();
  pd_qa uuid; pd_qb uuid; pd_qc uuid; pd_lqa uuid; pd_lqb uuid;
  pd_sig1 text; pd_sig2 text; pd_exp text := 'declined,cancelled,cancelled,cancelled';
  pd_u1 uuid := gen_random_uuid(); pd_u2 uuid := gen_random_uuid(); pd_u3 uuid := gen_random_uuid(); pd_u4 uuid := gen_random_uuid(); pd_u5 uuid := gen_random_uuid(); pd_z1 uuid := gen_random_uuid(); pd_z2 uuid := gen_random_uuid(); pd_w1 uuid := gen_random_uuid(); pd_w2 uuid := gen_random_uuid(); pd_x uuid := gen_random_uuid(); pd_y uuid := gen_random_uuid(); pd_n uuid := gen_random_uuid();
  pd_ia1 uuid; pd_ib1 uuid; pd_ic1 uuid; pd_id1 uuid; pd_ie1 uuid; pd_if1 uuid; pd_la1 uuid; pd_lb1 uuid; pd_lc1 uuid; pd_ld1 uuid; pd_ia2 uuid; pd_ib2 uuid; pd_ic2 uuid; pd_id2 uuid; pd_ie2 uuid; pd_if2 uuid; pd_la2 uuid; pd_lb2 uuid; pd_lc2 uuid; pd_ld2 uuid; pd_ia3 uuid; pd_ib3 uuid; pd_la3 uuid; pd_lb3 uuid; pd_ig4 uuid; pd_ih4 uuid; pd_ie4 uuid; pd_lg4 uuid; pd_lh4 uuid; pd_ig5 uuid; pd_ie5 uuid; pd_lg5 uuid; pd_iy uuid; pd_ly uuid;
  ru_p uuid := gen_random_uuid(); ru_q uuid := gen_random_uuid(); ru_r uuid := gen_random_uuid();
  ri1 uuid; ri2 uuid; ri3 uuid; ri4 uuid; ri5 uuid; ri6 uuid; ri7 uuid; arr uuid[];
  u_p uuid := gen_random_uuid(); u_q uuid := gen_random_uuid(); u_r uuid := gen_random_uuid(); u_s uuid := gen_random_uuid();
  item3 uuid; item4 uuid; loan_q uuid; loan_s uuid; ks text[]; k1 int; k2 int;
  lc_p uuid := gen_random_uuid(); lc_q uuid := gen_random_uuid(); lc_r uuid := gen_random_uuid(); lc_s uuid := gen_random_uuid(); lc_d uuid := gen_random_uuid(); lc_e uuid := gen_random_uuid();
  lc_i1 uuid; lc_i2 uuid; lc_i3 uuid; lc_i4 uuid; lc_i5 uuid; lc_i6 uuid; lc_i7 uuid; lc_pid uuid; lc_id_d uuid; lc_id_e uuid;
  lc_l1 uuid; lc_l2 uuid; lc_l3 uuid; lc_l4 uuid; lc_l5 uuid; lc_ld uuid; lc_le uuid;
  lc_cell record; lc_cell2 record; lc_ap record; lc_cell3 record; lc_cell4 record; lc_ek numeric; lc_ta numeric; lc_tb numeric;
  lc_ulat numeric; lc_ulng numeric; lc_ulat2 numeric; lc_ulng2 numeric; lc_xlat numeric; lc_xlng numeric;
  lc_minlat numeric; lc_maxlat numeric; lc_minlng numeric; lc_maxlng numeric;
  lc_lats numeric[]; lc_lngs numeric[]; lc_ids uuid[]; lc_ids2 uuid[]; lc_exp uuid[];
  lc_j int; lc_k int; lc_bad int; lc_t text;
  lc_def text; lc_cap_rev int; lc_qv int; lc_gl_search int; lc_gl_rev int; lc_gl_label int; lc_exp_s int; lc_exp_r int; lc_exp_l int;
begin
  has11 := exists (select 1 from pg_trigger where tgname = 'items_guard' and not tgisinternal);
  has12 := exists (select 1 from pg_policies where schemaname = 'storage' and policyname = 'item_photos_select_own');
  has13 := exists (select 1 from pg_trigger where tgname = 'messages_rate_limit' and not tgisinternal);
  has14 := to_regprocedure('public.skip_offer(uuid)') is not null;
  has15 := exists (select 1 from pg_trigger where tgname = 'items_place_city' and not tgisinternal);
  has16 := exists (select 1 from pg_trigger where tgname = 'loans_due_at' and not tgisinternal);
  has17 := exists (select 1 from pg_trigger where tgname = 'loans_ack_damage' and not tgisinternal);
  has18 := exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'loans' and column_name = 'due_proposal_at');
  has19 := to_regprocedure('public.ready_item_ids(integer, text, boolean)') is not null;
  has20 := to_regprocedure('public.prepare_account_deletion()') is not null;
  has23 := to_regclass('public.item_locations') is not null;
  has26 := to_regclass('public.conversations') is not null;
  has27 := to_regclass('public.loan_cards') is not null;
  has28 := to_regprocedure('public.start_conversation(uuid, text, uuid)') is not null;
  has29 := exists (select 1 from pg_trigger where tgname = 'loan_cards_realtime' and not tgisinternal);
  if has16 and not has18 then
    res := res || 'INFO 16 is applied but 18-return-time-stands is not: the loan flows below approve with the old one-column time, and the return time checks (which describe the model after 18) are skipped' || E'\n';
  end if;
  res := res || format('INFO applied files: 11=%s 12=%s 13=%s 14=%s 15=%s 16=%s 17=%s 18=%s 19=%s 20=%s 23=%s 26=%s 27=%s 28=%s 29=%s%s', has11, has12, has13, has14, has15, has16, has17, has18, has19, has20, has23, has26, has27, has28, has29, E'\n');
  -- ===================================================== 07: sign-up metadata -> profile
  insert into auth.users (id, email, raw_user_meta_data) values
    (L, 'l@test.invalid', jsonb_build_object('display_name','Lena','city','Toronto','over_18_confirmed',true)),   -- JSON boolean
    (B, 'b@test.invalid', jsonb_build_object('display_name','Bo','over_18_confirmed','true')),                    -- string
    (C, 'c@test.invalid', jsonb_build_object('over_18_confirmed',true)),
    (D, 'd@test.invalid', jsonb_build_object('over_18_confirmed',true)),
    (E, 'e@test.invalid', jsonb_build_object('over_18_confirmed',true,'display_name',repeat('x',100))),
    (F, 'f@test.invalid', jsonb_build_object('over_18_confirmed','yes'));                                         -- not true -> false
  select count(*) into n from public.profiles where id in (L,B,C,D,E,F);
  res := res || format('%s signup trigger created %s profiles (want 6)%s', case when n=6 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.profiles where id = L and display_name='Lena' and city='Toronto' and over_18_confirmed and over_18_confirmed_at is not null;
  res := res || format('%s L: display_name, city, JSON-boolean 18+ and timestamp copied%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.profiles where id = B and over_18_confirmed and over_18_confirmed_at is not null;
  res := res || format('%s B: string "true" counts as 18+%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.profiles where id = F and display_name = 'Member' and not over_18_confirmed and over_18_confirmed_at is null;
  res := res || format('%s F: no name -> Member, "yes" is not 18+%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select char_length(display_name) into n from public.profiles where id = E;
  res := res || format('%s E: 100-char name capped to 60 (%s)%s', case when n=60 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.profiles where id in (L,B,C,D,E,F) and (display_name ilike '%test.invalid%' or display_name in ('l','b','c','d','e','f'));
  res := res || format('%s no e-mail text in any display_name (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- ===================================================== privileges (as superuser)
  res := res || format('%s trigger/internal functions not executable by users%s',
    case when not exists (select 1 from unnest(array['public.handle_new_user()','public.loans_after_change()','public.loans_before_insert()',
           'public.loans_before_update()','public.queue_no_self()','public.offer_next(uuid)','public.queue_guard()','public.queue_after_change()',
           'public.items_after_status()','public.expire_stale_offers()']) as fn(sig)
           where has_function_privilege('authenticated', fn.sig, 'execute') or has_function_privilege('anon', fn.sig, 'execute')) then 'ok  ' else 'FAIL' end, E'\n');
  res := res || format('%s queue_position/delete_my_account: authenticated yes, anon no%s',
    case when has_function_privilege('authenticated','public.queue_position(uuid)','execute') and not has_function_privilege('anon','public.queue_position(uuid)','execute')
          and has_function_privilege('authenticated','public.delete_my_account()','execute') and not has_function_privilege('anon','public.delete_my_account()','execute')
         then 'ok  ' else 'FAIL' end, E'\n');

  -- ===================================================== items (as L)
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'x','Power Tools',true,10,'Z',array[L::text||'/seed/a.jpg']);
        res := res || 'FAIL power-tools category accepted' || E'\n';
  exception when others then res := res || 'ok   power-tools category rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'x','camping',false,10,'Z',array[L::text||'/seed/a.jpg']);
        res := res || 'FAIL safety_ack=false accepted' || E'\n';
  exception when others then res := res || 'ok   safety_ack=false rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,city,photos) values (L,'x','camping',true,'Z',array[L::text||'/seed/a.jpg']);
        res := res || 'FAIL missing damage_price accepted' || E'\n';
  exception when others then res := res || 'ok   missing damage_price rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,damage_waived,city,photos) values (L,'x','camping',true,10,true,'Z',array[L::text||'/seed/a.jpg']);
        res := res || 'FAIL waived with price>0 accepted' || E'\n';
  exception when others then res := res || 'ok   waived with price>0 rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city) values (B,'x','camping',true,10,'Z');
        res := res || 'FAIL inserted item for another owner' || E'\n';
  exception when others then res := res || 'ok   item for another owner rejected (' || sqlstate || ')' || E'\n'; end;
  insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'Tent','camping',true,25,'Toronto',array[L::text||'/seed/a.jpg']) returning id into item;
  insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'Stove','camping',true,15,'Toronto',array[L::text||'/seed/a.jpg']) returning id into item2;
  begin insert into public.queue_entries (user_id,item_id) values (L,item);
        res := res || 'FAIL lender queued for own item' || E'\n';
  exception when others then res := res || 'ok   lender cannot queue own item (' || sqlstate || ')' || E'\n'; end;

  -- ===================================================== loans: 18+, ack, immutability
  perform set_config('request.jwt.claims', json_build_object('sub', F, 'role', 'authenticated')::text, true);
  begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item,F,true,25,false);
        res := res || 'FAIL loan without 18+ accepted' || E'\n';
  exception when others then res := res || 'ok   loan without 18+ rejected (' || sqlstate || ')' || E'\n'; end;
  begin update public.profiles set over_18_confirmed = false where id = F;  -- already false: allowed no-op
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
  begin update public.profiles set over_18_confirmed = false where id = B;
        res := res || 'FAIL 18+ withdrawn' || E'\n';
  exception when others then res := res || 'ok   18+ cannot be withdrawn (' || sqlstate || ')' || E'\n'; end;
  update public.profiles set display_name = display_name where id = L;
  get diagnostics n = row_count;
  res := res || format('%s cannot edit another profile (%s rows, want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item,B,false,25,false);
        res := res || 'FAIL loan without damage-price ack accepted' || E'\n';
  exception when others then res := res || 'ok   loan without damage-price ack rejected (' || sqlstate || ')' || E'\n'; end;
  insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item,B,true,25,false) returning id into loanB;   -- no queue yet
  select count(*) into n from public.loans where id = loanB and lender_id = L and damage_price = 25 and item_title = 'Tent' and status = 'requested' and borrower_ack_at is not null;
  res := res || format('%s loan created with lender, price snapshot, title snapshot, ack time%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  begin update public.loans set status = 'approved' where id = loanB;
        res := res || 'FAIL borrower approved own loan' || E'\n';
  exception when others then res := res || 'ok   borrower cannot approve (' || sqlstate || ')' || E'\n'; end;
  begin update public.loans set damage_price = 0 where id = loanB;
        res := res || 'FAIL damage_price edited' || E'\n';
  exception when others then res := res || 'ok   damage_price immutable (' || sqlstate || ')' || E'\n'; end;
  begin update public.loans set borrower_id = null where id = loanB;
        res := res || 'FAIL borrower_id nulled while the profile exists' || E'\n';
  exception when others then res := res || 'ok   party link cannot be nulled by hand (' || sqlstate || ')' || E'\n'; end;
  if has13 then
    begin update public.loans set message = 'edited later' where id = loanB;
          res := res || 'FAIL request note edited after sending' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_message_fixed%' then 'ok   ' else 'FAIL ' end || '(13) request note cannot be edited by the borrower (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin update public.loans set closed_at = now() - interval '1 day', approved_at = now() where id = loanB;
    exception when others then null; end;
    select count(*) into n from public.loans where id = loanB and closed_at is null and approved_at is null;
    res := res || format('%s (13) closed_at / approved_at are not client-writable%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;

  -- ===================================================== 17: the damage price in a request must be the one the borrower saw (item2 costs 15, not waived)
  if not has17 then
    res := res || 'INFO 17-damage-ack-guard not applied yet: damage price acknowledgement tests skipped' || E'\n';
  else
    v := (select string_agg(tgname::text, ',' order by tgname) from pg_trigger
          where tgrelid = 'public.loans'::regclass and not tgisinternal and (tgtype & 2) <> 0 and (tgtype & 4) <> 0);
    res := res || format('%s (17) BEFORE INSERT order on loans: %s%s', case when v = case when has26 then 'loans_ack_damage,loans_before_insert,loans_conversation,loans_due_at' when has16 then 'loans_ack_damage,loans_before_insert,loans_due_at' else 'loans_ack_damage,loans_before_insert' end then 'ok  ' else 'FAIL' end, v, E'\n');
    res := res || format('%s (17) loans_ack_damage() is security definer with a fixed search_path and executable by nobody%s',
      case when (select prosecdef and proconfig::text like '%search_path%' from pg_proc where oid = 'public.loans_ack_damage()'::regprocedure)
                and not has_function_privilege('anon', 'public.loans_ack_damage()', 'execute')
                and not has_function_privilege('authenticated', 'public.loans_ack_damage()', 'execute') then 'ok  ' else 'FAIL' end, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
    -- the browser did not send what it saw, or sent something else: refused; every probe is rolled back
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price) values (item2,C,true);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a request without the price it saw is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price) values (item2,C,true,15);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a request with a price but no waiver flag is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_waived) values (item2,C,true,false);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a request with a waiver flag but no price is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,14,false);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a lower price than the item has is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,16,false);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a higher price than the item has is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,15,true);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) a waiver the item does not have is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,15,false);
          select count(*) into n from public.loans where item_id = item2 and borrower_id = C and status = 'requested' and damage_price = 15 and not damage_waived and borrower_ack_damage_price;
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm = 'probe_accepted' and n = 1 then 'ok   ' else 'FAIL ' end || '(17) the price and waiver the item has are accepted and stored (' || left(sqlerrm, 24) || ', rows ' || n || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,15.00,false);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm = 'probe_accepted' then 'ok   ' else 'FAIL ' end || '(17) 15.00 equals 15 (compared as numbers) (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- the owner raises the price after the borrower looked at the page: the old price is refused, the new one accepted
    begin
      perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
      update public.items set damage_price = 20 where id = item2;
      get diagnostics n = row_count;
      if n <> 1 then res := res || 'FAIL (17) the owner could not change the price of item2 for the probe' || E'\n'; end if;
      perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
      begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,15,false);
            raise exception 'probe_accepted';
      exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) after the owner changed the price, the old price is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
      begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,20,false);
            select count(*) into n from public.loans where item_id = item2 and borrower_id = C and damage_price = 20;
            raise exception 'probe_accepted';
      exception when others then res := res || case when sqlerrm = 'probe_accepted' and n = 1 then 'ok   ' else 'FAIL ' end || '(17) the new price is accepted and the loan stores it (' || left(sqlerrm, 24) || ', rows ' || n || ')' || E'\n'; end;
      raise exception 'probe_done';
    exception when others then if sqlerrm <> 'probe_done' then res := res || 'FAIL (17) price-change probe broke: ' || left(sqlerrm, 60) || E'\n'; end if; end;
    -- the owner waives the damage price after the borrower looked
    begin
      perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
      update public.items set damage_price = 0, damage_waived = true where id = item2;
      get diagnostics n = row_count;
      if n <> 1 then res := res || 'FAIL (17) the owner could not waive the price of item2 for the probe' || E'\n'; end if;
      perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
      begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,15,false);
            raise exception 'probe_accepted';
      exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) after the owner waived the price, the old price is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
      begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,0,false);
            raise exception 'probe_accepted';
      exception when others then res := res || case when sqlerrm like 'damage_price_changed%' then 'ok   ' else 'FAIL ' end || '(17) price 0 without the waiver flag is refused when the item is waived (' || left(sqlerrm, 24) || ')' || E'\n'; end;
      begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item2,C,true,0,true);
            select count(*) into n from public.loans where item_id = item2 and borrower_id = C and damage_price = 0 and damage_waived;
            raise exception 'probe_accepted';
      exception when others then res := res || case when sqlerrm = 'probe_accepted' and n = 1 then 'ok   ' else 'FAIL ' end || '(17) price 0 with the waiver flag is accepted when the item is waived (' || left(sqlerrm, 24) || ', rows ' || n || ')' || E'\n'; end;
      raise exception 'probe_done';
    exception when others then if sqlerrm <> 'probe_done' then res := res || 'FAIL (17) waiver probe broke: ' || left(sqlerrm, 60) || E'\n'; end if; end;
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
    select count(*) into n from public.items where id = item2 and damage_price = 15 and not damage_waived;
    res := res || format('%s (17) the price probes left item2 as it was%s', case when n = 1 then 'ok  ' else 'FAIL' end, E'\n');
    -- an unknown item is not accepted either (the other loan rules answer, not this one)
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (gen_random_uuid(),C,true,15,false);
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm like 'item not found%' then 'ok   ' else 'FAIL ' end || '(17) an unknown item id is refused by loans_before_insert (' || left(sqlerrm, 30) || ')' || E'\n'; end;
    -- the SQL editor / service role (no signed-in user) may still create a loan without the values, for repairs
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price) values (item2,C,true);
          select count(*) into n from public.loans where item_id = item2 and borrower_id = C and damage_price = 15 and not damage_waived;
          raise exception 'probe_accepted';
    exception when others then res := res || case when sqlerrm = 'probe_accepted' and n = 1 then 'ok   ' else 'FAIL ' end || '(17) the console is exempt and loans_before_insert fills the values in (' || left(sqlerrm, 30) || ', rows ' || n || ')' || E'\n'; end;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  end if;

  -- ===================================================== 16: a request carries no return time; nobody sets one before the approval (loanB is still requested)
  if not has18 then
    res := res || 'INFO 18-return-time-stands not applied yet: return time tests skipped' || E'\n';
  else
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);     -- B owns loanB; after group 17 the claims are still C's, and C sees no loans
    select count(*) into n from public.loans where id = loanB and due_at is null and due_proposal_at is null and due_proposed_by is null and due_agreed_at is null;
    res := res || format('%s (18) a new request carries no return time, proposer or agreement%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    -- C asks for item2 (free, no queue): each probe is rolled back by a deliberate exception or refused
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived,due_at) values (item2,C,true,15,false,now() + interval '7 days');
          res := res || 'FAIL a request with a return time was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_allowed_on_request%' then 'ok   ' else 'FAIL ' end || '(18) the borrower cannot send a return time with the request (' || left(sqlerrm, 32) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived,due_proposed_by) values (item2,C,true,15,false,C);
          res := res || 'FAIL a request with a proposer was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_allowed_on_request%' then 'ok   ' else 'FAIL ' end || '(18) a request cannot name a proposer (' || left(sqlerrm, 32) || ')' || E'\n'; end;
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived,due_agreed_at) values (item2,C,true,15,false,now());
          res := res || 'FAIL a request with an agreement was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_allowed_on_request%' then 'ok   ' else 'FAIL ' end || '(18) a request cannot carry an agreement (' || left(sqlerrm, 32) || ')' || E'\n'; end;
    -- while the loan is only requested, nobody can set the time or an agreement
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    begin update public.loans set due_at = now() + interval '10 days' where id = loanB;
          res := res || 'FAIL the borrower set a return time on a request' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the borrower cannot set a time before the approval (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
    update public.loans set due_at = now() + interval '10 days' where id = loanB;
    get diagnostics n = row_count;
    res := res || format('%s (18) a stranger changes 0 loans (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin update public.loans set due_at = now() + interval '10 days' where id = loanB;
          res := res || 'FAIL the lender set a time without approving' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the time is set together with the approval, not before (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin update public.loans set due_agreed_at = now() where id = loanB;
          res := res || 'FAIL an agreement was set on a request' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) nothing can be agreed on a request (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin update public.loans set due_proposal_at = now() + interval '10 days' where id = loanB;
          res := res || 'FAIL the lender proposed a time without approving' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) a proposal is made with the approval, not before it (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    begin update public.loans set due_proposal_at = now() + interval '10 days' where id = loanB;
          res := res || 'FAIL the borrower proposed a time on a request' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the borrower cannot propose a time on a request (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
    begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived,due_proposal_at) values (item2,C,true,15,false,now() + interval '7 days');
          res := res || 'FAIL a request with a proposal was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_allowed_on_request%' then 'ok   ' else 'FAIL ' end || '(18) a request cannot carry a proposal (' || left(sqlerrm, 32) || ')' || E'\n'; end;
  end if;

  -- ===================================================== 06: queue (C then D queue behind B's open request)
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  insert into public.queue_entries (user_id,item_id) values (C,item) returning id into qC;
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  insert into public.queue_entries (user_id,item_id,created_at) values (D,item, now() - interval '5 days') returning id into qD;
  select count(*) into n from public.queue_entries where id = qD and created_at = now() and status = 'waiting';
  res := res || format('%s client cannot choose its queue time; item with an open request does not offer yet%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  reset role;
  alter table public.queue_entries disable trigger queue_guard;                     -- rolled back with the transaction
  update public.queue_entries set created_at = now() - interval '1 hour' where id = qC;   -- C is ahead of D
  alter table public.queue_entries enable trigger queue_guard;
  set local role authenticated;
  select public.queue_position(item) into n;  res := res || format('%s D position = %s (want 2)%s', case when n=2 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item,D,true,25,false);
        res := res || 'FAIL queue jumped by requesting directly' || E'\n';
  exception when others then res := res || 'ok   cannot jump the queue (' || sqlstate || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  select public.queue_position(item) into n;  res := res || format('%s C position = %s (want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.queue_entries;  res := res || format('%s C sees %s queue rows (want 1, own)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
  select public.item_queue_length(item) into n;      res := res || format('%s public queue length = %s (want 2)%s', case when n=2 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.loans;          res := res || format('%s stranger sees %s loans (want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin update public.queue_entries set created_at = created_at - interval '1 day' where id = qC;
        res := res || 'FAIL queue rank edited' || E'\n';
  exception when others then res := res || 'ok   queue rank immutable (' || sqlstate || ')' || E'\n'; end;
  select public.queue_position(item2) into n;  res := res || format('%s position is NULL for an item I am not queued for (%s)%s', case when n is null then 'ok  ' else 'FAIL' end, coalesce(n::text,'null'), E'\n');

  -- ===================================================== lender walks B's loan: approved -> handed_off -> damaged
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  if has18 then
    begin update public.loans set status = 'approved' where id = loanB;
          res := res || 'FAIL approval without a return time accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_required%' then 'ok   ' else 'FAIL ' end || '(18) the approval needs a return time proposal (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- cnt = minutes from now(): accepted only when later than now() and at most 30 days + 5 minutes (43205)
    foreach cnt in array array[-60, -1, 0, 1, 60, 10080, 43199, 43200, 43205, 43206, 44640] loop
      begin
        update public.loans set status = 'approved', due_proposal_at = now() + cnt * interval '1 minute' where id = loanB;
        raise exception 'probe_accepted';
      exception when others then
        res := res || case when cnt > 0 and cnt <= 43205 then case when sqlerrm = 'probe_accepted' then 'ok   ' else 'FAIL ' end
                           else case when sqlerrm like 'due_at_too_%' then 'ok   ' else 'FAIL ' end end
                   || format('(18) approval with a proposal now%s%s min: %s (window is later than now .. now+30d+5min)%s', case when cnt >= 0 then '+' else '' end, cnt, left(sqlerrm, 20), E'\n');
      end;
    end loop;
    cnt := 0;
    begin update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days', due_proposed_by = B where id = loanB;
          res := res || 'FAIL the lender set the proposer by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) a client-sent proposer is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days', due_agreed_at = now() where id = loanB;
          res := res || 'FAIL the lender set the agreement by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) a client-sent agreement together with a proposal is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days', due_at = now() + interval '7 days' where id = loanB;
          res := res || 'FAIL the lender wrote the agreed time by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) the agreed time cannot be written by hand at the approval (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set status = 'approved', due_at = now() + interval '7 days' where id = loanB;
          res := res || 'FAIL the lender approved with a hand-written agreed time' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) approving with only an agreed time (no proposal) is refused too (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    begin update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = loanB;
          res := res || 'FAIL the borrower approved with a time' || E'\n';
    exception when others then res := res || 'ok   (18) the borrower cannot approve, not even with a proposal (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = loanB;
    select count(*) into n from public.loans where id = loanB and status = 'approved' and due_proposal_at = now() + interval '7 days' and due_proposed_by = L and due_at is null and due_agreed_at is null;
    res := res || format('%s (18) approval with a proposal: it is pending with the lender as proposer, nothing is agreed yet%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  else
    if has16 then update public.loans set status = 'approved', due_at = now() + interval '7 days' where id = loanB;
    else update public.loans set status = 'approved' where id = loanB; end if;
  end if;
  select status::text into v from public.items where id = item;
  res := res || format('%s item on_loan after approve (%s)%s', case when v='on_loan' then 'ok  ' else 'FAIL' end, v, E'\n');
  begin update public.loans set status = 'returned' where id = loanB;
        res := res || 'FAIL approved->returned skipped handed_off' || E'\n';
  exception when others then res := res || 'ok   cannot skip handed_off (' || sqlstate || ')' || E'\n'; end;
  if has18 then
    select due_proposal_at into ts from public.loans where id = loanB;     -- the lender's proposal (now + 7 days)
    -- visitors: item_return_time returns only the time and the agreed flag, for the one open loan of one item
    select count(*) into n from pg_proc where oid = 'public.item_return_time(uuid)'::regprocedure and proargnames = array['p_item', 'due_at', 'agreed'];
    res := res || format('%s (18) item_return_time returns exactly (due_at, agreed)%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    select count(*) into n from public.item_return_time(item) as t where t.due_at = ts and t.agreed = false;
    select count(*) into cnt from public.item_return_time(item);
    res := res || format('%s (18) a visitor sees one row for the reserved item: the proposed time, agreed = false (%s match, %s rows)%s', case when n=1 and cnt=1 then 'ok  ' else 'FAIL' end, n, cnt, E'\n');
    select (select count(*) from public.item_return_time(item2)) + (select count(*) from public.item_return_time(gen_random_uuid()))
         + (select count(*) from public.item_return_time(null)) into n;
    res := res || format('%s (18) a visitor gets nothing for an item with no open loan, an unknown id or NULL (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    cnt := 0;
    reset role;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    -- the proposer cannot accept their own proposal, and nothing is handed off without an agreement
    begin update public.loans set due_agreed_at = now() where id = loanB;
          res := res || 'FAIL the proposer accepted their own proposal' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_own_proposal%' then 'ok   ' else 'FAIL ' end || '(18) the proposer cannot accept their own proposal (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.accept_return_time(loanB, ts);
          res := res || 'FAIL the proposer accepted through the function' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_own_proposal%' then 'ok   ' else 'FAIL ' end || '(18) accept_return_time refuses the proposer (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin update public.loans set status = 'handed_off' where id = loanB;
          res := res || 'FAIL hand-off without an agreed time accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_agreed%' then 'ok   ' else 'FAIL ' end || '(18) hand-off needs an agreed time (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    -- a stranger: the function refuses, a direct update touches nothing
    perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
    begin perform public.accept_return_time(loanB, ts);
          res := res || 'FAIL a stranger accepted the return time' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_party%' then 'ok   ' else 'FAIL ' end || '(18) a stranger cannot accept (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform public.accept_return_time(gen_random_uuid(), ts);
          res := res || 'FAIL an unknown loan id was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_party%' then 'ok   ' else 'FAIL ' end || '(18) an unknown loan id looks the same as a stranger (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    update public.loans set due_agreed_at = now() where id = loanB;
    get diagnostics n = row_count;
    res := res || format('%s (18) a stranger changes 0 loans by update (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.loans where due_at is not null or due_proposal_at is not null;
    res := res || format('%s (18) a stranger sees 0 loans with a return time (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- B counter-proposes
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    begin update public.loans set due_proposed_by = B where id = loanB;
          res := res || 'FAIL the proposer was set by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) the proposer cannot be set by hand (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_proposal_at = now() + interval '3 days', due_proposed_by = B where id = loanB;
          res := res || 'FAIL a proposal with a client-sent proposer accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) a proposal cannot carry its own proposer (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_at = now() + interval '3 days' where id = loanB;
          res := res || 'FAIL the agreed time was written by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) the agreed time is server-only: a client cannot write due_at (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    foreach cnt in array array[-60, -1, 0, 1, 43205, 43206, 44640] loop
      begin
        update public.loans set due_proposal_at = now() + cnt * interval '1 minute' where id = loanB;
        raise exception 'probe_accepted';
      exception when others then
        res := res || case when cnt > 0 and cnt <= 43205 then case when sqlerrm = 'probe_accepted' then 'ok   ' else 'FAIL ' end
                           else case when sqlerrm like 'due_at_too_%' then 'ok   ' else 'FAIL ' end end
                   || format('(18) the borrower proposes now%s%s min: %s (window is later than now .. now+30d+5min)%s', case when cnt >= 0 then '+' else '' end, cnt, left(sqlerrm, 20), E'\n');
      end;
    end loop;
    cnt := 0;
    begin update public.loans set due_proposal_at = null where id = loanB;
          res := res || 'FAIL the proposal was cleared' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_required%' then 'ok   ' else 'FAIL ' end || '(18) a proposal cannot be cleared (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    update public.loans set due_proposal_at = now() + interval '3 days' where id = loanB;
    select count(*) into n from public.loans where id = loanB and due_proposal_at = now() + interval '3 days' and due_proposed_by = B and due_at is null and due_agreed_at is null;
    res := res || format('%s (18) the borrower proposed an earlier time: it replaces the pending proposal, B is the proposer, nothing agreed%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.accept_return_time(loanB, now() + interval '3 days');
          res := res || 'FAIL the borrower accepted their own counter-proposal' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_own_proposal%' then 'ok   ' else 'FAIL ' end || '(18) the counter-proposer cannot accept it either (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- the race: L still looks at the old proposal (ts) while B replaced it
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin perform public.accept_return_time(loanB, ts);
          res := res || 'FAIL a stale accept was applied' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_changed%' then 'ok   ' else 'FAIL ' end || '(18) accepting a proposal that was replaced in the meantime is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    select count(*) into n from public.loans where id = loanB and due_agreed_at is null and due_at is null;
    res := res || format('%s (18) the stale accept left nothing agreed%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.accept_return_time(loanB, null);
          res := res || 'FAIL accept with a NULL time skipped the race check' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_changed%' then 'ok   ' else 'FAIL ' end || '(18) accept_return_time with a NULL time is refused, the race check cannot be skipped (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    t2 := public.accept_return_time(loanB, now() + interval '3 days');
    select count(*) into n from public.loans where id = loanB and due_at = now() + interval '3 days' and due_agreed_at = now() and due_proposal_at is null and due_proposed_by is null;
    res := res || format('%s (18) L accepted B''s proposal: it is now the agreed time, the proposal slot is empty, the function returned the agreed time%s', case when n=1 and t2 = now() + interval '3 days' then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.accept_return_time(loanB, now() + interval '3 days');
          res := res || 'ok   (18) accepting the already agreed time again is harmless' || E'\n';
    exception when others then res := res || 'FAIL accepting twice raised ' || left(sqlerrm, 40) || E'\n'; end;
    begin perform public.accept_return_time(loanB, now() + interval '9 days');
          res := res || 'FAIL a wrong time was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_changed%' then 'ok   ' else 'FAIL ' end || '(18) accepting a time that is neither agreed nor pending is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_agreed_at = null where id = loanB;
          res := res || 'FAIL the agreement was withdrawn by hand' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) an agreement cannot be withdrawn by hand (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_agreed_at = now() - interval '1 day' where id = loanB;
          res := res || 'FAIL the agreement time was rewritten' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_required%' then 'ok   ' else 'FAIL ' end || '(18) with nothing pending, the agreement time cannot be rewritten (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_at = now() + interval '1 day' where id = loanB;
          res := res || 'FAIL the agreed time was edited' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_fields_locked%' then 'ok   ' else 'FAIL ' end || '(18) the agreed time cannot be edited by hand (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- THE POINT OF 18: a new proposal leaves the agreed time and its agreement standing
    update public.loans set due_proposal_at = now() + interval '4 days' where id = loanB;
    select count(*) into n from public.loans where id = loanB and due_at = now() + interval '3 days' and due_agreed_at = now() and due_proposal_at = now() + interval '4 days' and due_proposed_by = L;
    res := res || format('%s (18) a new proposal leaves the agreed time and agreement in force; the proposal is pending with L as proposer%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    -- the SQL editor (no signed-in user) may repair rows; a proposal without a proposer can be accepted by the remaining person
    begin
      reset role;
      perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
      update public.loans set due_proposal_at = now() + interval '8 days' where id = loanB;
      select count(*) into n from public.loans where id = loanB and due_proposal_at = now() + interval '8 days' and due_proposed_by is null and due_at = now() + interval '3 days' and due_agreed_at is not null;
      res := res || format('%s (18) console repair: a changed proposal without a proposer resets the proposer to NULL and leaves the agreement%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
      set local role authenticated;
      perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
      update public.loans set due_agreed_at = now() + interval '1 minute' where id = loanB;
      select count(*) into n from public.loans where id = loanB and due_at = now() + interval '8 days' and due_proposal_at is null and due_proposed_by is null and due_agreed_at = now();
      res := res || format('%s (18) a proposal whose proposer is gone can be accepted by the remaining person%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
      reset role;
      perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
      update public.loans set due_at = null where id = loanB;
      select count(*) into n from public.loans where id = loanB and due_at is null and due_agreed_at is null;
      res := res || format('%s (18) console repair: clearing the agreed time clears the agreement with it%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
      raise exception 'probe_done';
    exception when others then if sqlerrm <> 'probe_done' then res := res || 'FAIL (18) console repair probe broke: ' || left(sqlerrm, 60) || E'\n'; end if; end;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    select count(*) into n from public.item_return_time(item) as t where t.due_at = now() + interval '3 days' and t.agreed = true;
    select count(*) into cnt from public.item_return_time(item);
    res := res || format('%s (18) a visitor still sees the agreed time (agreed = true), not the pending proposal%s', case when n=1 and cnt=1 then 'ok  ' else 'FAIL' end, E'\n');
    cnt := 0;
    reset role;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    update public.loans set due_agreed_at = now() - interval '5 days' where id = loanB;     -- B accepts by a plain update; the client value is replaced
    select count(*) into n from public.loans where id = loanB and due_at = now() + interval '4 days' and due_agreed_at = now() and due_proposal_at is null and due_proposed_by is null;
    res := res || format('%s (18) B accepted L''s proposal by a plain update: the database wrote the time, the proposal moved into the agreed time%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    -- an agreed time that passed before the hand-off (written with the guard switched off; rolled back with everything else)
    reset role;
    alter table public.loans disable trigger loans_due_at;
    update public.loans set due_at = now() - interval '1 day' where id = loanB;
    alter table public.loans enable trigger loans_due_at;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin update public.loans set status = 'handed_off' where id = loanB;
          res := res || 'FAIL hand-off with an agreed time in the past accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_too_early%' then 'ok   ' else 'FAIL ' end || '(18) hand-off with an agreed time that has passed is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- a pending proposal whose time has passed cannot be accepted
    reset role;
    alter table public.loans disable trigger loans_due_at;
    update public.loans set due_proposal_at = now() - interval '1 hour', due_proposed_by = B where id = loanB;
    alter table public.loans enable trigger loans_due_at;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin update public.loans set due_agreed_at = now() + interval '1 minute' where id = loanB;     -- differs from the stored agreement time, so it is an accept
          res := res || 'FAIL a time in the past was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_too_early%' then 'ok   ' else 'FAIL ' end || '(18) accepting a proposal whose time has passed is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- an old approved loan without any time: negotiated like any other
    reset role;
    alter table public.loans disable trigger loans_due_at;
    update public.loans set due_at = null, due_agreed_at = null, due_proposal_at = null, due_proposed_by = null where id = loanB;
    alter table public.loans enable trigger loans_due_at;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin update public.loans set status = 'handed_off' where id = loanB;
          res := res || 'FAIL hand-off of an old loan without a time accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_not_agreed%' then 'ok   ' else 'FAIL ' end || '(18) an old approved loan without a time cannot be handed off yet (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set due_agreed_at = now() where id = loanB;
          res := res || 'FAIL a missing time was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_required%' then 'ok   ' else 'FAIL ' end || '(18) nothing to accept when nobody proposed a time (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    update public.loans set due_proposal_at = now() + interval '5 days' where id = loanB;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    perform public.accept_return_time(loanB, now() + interval '5 days');
    begin update public.loans set status = 'handed_off', due_proposal_at = now() + interval '6 days' where id = loanB;
          res := res || 'FAIL the hand-off carried a new time' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) a new proposal cannot ride along with the hand-off (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    -- a newer proposal is pending when the lender hands the item off: the agreed time is enough, the proposal stays pending
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    update public.loans set due_proposal_at = now() + interval '9 days' where id = loanB;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    update public.loans set status = 'handed_off' where id = loanB;
    select count(*) into n from public.loans where id = loanB and status = 'handed_off' and due_at = now() + interval '5 days' and due_agreed_at = now() and due_proposal_at = now() + interval '9 days' and due_proposed_by = B;
    res := res || format('%s (18) hand-off works on the agreed time while a newer proposal is pending, and the proposal stays pending%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    -- an extension while the item is out is a pending proposal again; the agreed time stands
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    update public.loans set due_proposal_at = now() + interval '20 days' where id = loanB;
    select count(*) into n from public.loans where id = loanB and status = 'handed_off' and due_at = now() + interval '5 days' and due_agreed_at is not null and due_proposal_at = now() + interval '20 days' and due_proposed_by = B;
    res := res || format('%s (18) an extension while the item is out is a pending proposal that needs L''s acceptance; the agreed time stands%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  else
    if has16 then
      -- 16 without 18: the hand-off needs an agreed time, so B accepts the lender's proposal (the same steps as for loanE below)
      perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
      perform public.accept_return_time(loanB, now() + interval '7 days');
      perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    end if;
    update public.loans set status = 'handed_off' where id = loanB;
  end if;
  if has13 then
    begin update public.loans set status = 'damaged', damage_note = 'short' where id = loanB;
          res := res || 'FAIL damaged with a 5-character note accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'damage_note_required%' then 'ok   ' else 'FAIL ' end || '(13) damaged needs a note of 10+ characters (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin update public.loans set status = 'damaged', damage_note = 'cracked pole' where id = loanB;
          res := res || 'FAIL damaged one minute after hand-off accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'damage_too_soon%' then 'ok   ' else 'FAIL ' end || '(13) damaged needs one hour since hand-off (' || left(sqlerrm, 22) || ')' || E'\n'; end;
  end if;
  -- back-date the hand-off by two hours (superuser, trigger switched off; rolled back with everything else)
  reset role;
  alter table public.loans disable trigger loans_before_update;
  update public.loans set handed_off_at = now() - interval '2 hours' where id = loanB;
  alter table public.loans enable trigger loans_before_update;
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  if has28 then
    -- (28) the lender handed it off alone (the loan was walked by the lender): a damage report waits 24 hours
    begin update public.loans set status = 'damaged', damage_note = 'cracked pole' where id = loanB;
          res := res || 'FAIL (28) damaged 2 hours after a lender-only hand-off accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'damage_unconfirmed%' then 'ok   ' else 'FAIL ' end || '(28) a damage report on a lender-only hand-off needs 24 hours (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    reset role;
    alter table public.loans disable trigger loans_before_update;
    update public.loans set handed_off_at = now() - interval '25 hours' where id = loanB;
    alter table public.loans enable trigger loans_before_update;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  end if;
  update public.loans set status = 'damaged', damage_note = 'cracked pole' where id = loanB;
  if has18 then
    select count(*) into n from public.loans where id = loanB and status = 'damaged' and due_proposed_by = B and due_proposal_at is not null and due_at is not null and due_agreed_at is not null;
    res := res || format('%s (18) an unaccepted extension did not block the damage report, and the agreed time was kept%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;
  if has13 then
    begin update public.loans set damage_note = 'rewritten later on' where id = loanB;
          res := res || 'FAIL damage_note edited after the loan closed' || E'\n';
    exception when others then res := res || case when sqlerrm like 'damage_note_locked%' then 'ok   ' else 'FAIL ' end || '(13) damage_note is locked once the loan is closed (' || left(sqlerrm, 20) || ')' || E'\n'; end;
  end if;
  if has18 then
    begin update public.loans set due_proposal_at = now() + interval '3 days' where id = loanB;
          res := res || 'FAIL the return time of a closed loan was changed' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the return time is locked once the loan is closed (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin update public.loans set due_agreed_at = now() + interval '1 minute' where id = loanB;      -- B's extension is still pending; L may not accept it any more
          res := res || 'FAIL a pending proposal was accepted on a closed loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) nothing can be accepted on a closed loan (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform public.accept_return_time(loanB, now() + interval '20 days');
          res := res || 'FAIL accept_return_time worked on a closed loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) accept_return_time refuses a closed loan (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
    begin update public.loans set due_proposal_at = now() + interval '3 days' where id = loanB;
          res := res || 'FAIL the borrower changed the time of a closed loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the borrower cannot propose on a closed loan either (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  end if;
  select status::text into v from public.items where id = item;
  res := res || format('%s (b) damaged item is hidden, not relisted (%s)%s', case when v='hidden' then 'ok  ' else 'FAIL' end, v, E'\n');
  select status::text into v from public.queue_entries where id = qC;
  res := res || format('%s (b) nobody offered while item hidden (C is %s)%s', case when v='waiting' then 'ok  ' else 'FAIL' end, v, E'\n');
  begin update public.loans set status = 'returned' where id = loanB;
        res := res || 'FAIL closed loan reopened' || E'\n';
  exception when others then res := res || 'ok   closed loan is final (' || sqlstate || ')' || E'\n'; end;
  select borrowed_damaged into n from public.profile_stats(B);
  res := res || format('%s (h) profile_stats(B).borrowed_damaged = %s (want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- owner relists -> first in line is offered
  update public.items set status = 'available' where id = item;
  select status::text, offered_at into v, ts from public.queue_entries where id = qC;
  res := res || format('%s (a) relisting offers to C (%s, offered_at set=%s)%s', case when v='offered' and ts is not null then 'ok  ' else 'FAIL' end, v, ts is not null, E'\n');
  select status::text into v from public.queue_entries where id = qD;
  res := res || format('%s D still waiting (%s)%s', case when v='waiting' then 'ok  ' else 'FAIL' end, v, E'\n');

  -- (e) the offered person cannot go back to waiting and keep rank; terminal rows cannot be revived
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  begin update public.queue_entries set status = 'waiting' where id = qC;
        res := res || 'FAIL offered->waiting accepted' || E'\n';
  exception when others then res := res || 'ok   (e) offered cannot go back to waiting (' || sqlstate || ')' || E'\n'; end;

  -- (c) C claims the offer by requesting; an old offer must not expire while claimed
  insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item,C,true,25,false) returning id into loanC;
  reset role;
  alter table public.queue_entries disable trigger queue_offered_at;
  update public.queue_entries set offered_at = now() - interval '49 hours' where id = qC;
  alter table public.queue_entries enable trigger queue_offered_at;
  select public.expire_stale_offers() into n;
  select status::text into v from public.queue_entries where id = qC;
  res := res || format('%s (c) claimed offer not expired (expired=%s, C is %s)%s', case when n=0 and v='offered' then 'ok  ' else 'FAIL' end, n, v, E'\n');

  -- lender declines C's request -> C's row is consumed and D is offered
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  update public.loans set status = 'declined' where id = loanC;
  select status::text into v from public.queue_entries where id = qC;
  res := res || format('%s declined request consumes C row (%s)%s', case when v='cancelled' then 'ok  ' else 'FAIL' end, v, E'\n');
  select status::text into v from public.queue_entries where id = qD;
  res := res || format('%s (a) D offered after C declined (%s)%s', case when v='offered' then 'ok  ' else 'FAIL' end, v, E'\n');
  -- D passes: nobody left, nothing breaks
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  update public.queue_entries set status = 'cancelled' where id = qD;
  select count(*) into n from public.queue_entries where item_id = item and status in ('waiting','offered');
  res := res || format('%s D passed, queue empty (%s live rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  -- re-join is a new row; an old terminal row cannot be revived
  update public.queue_entries set status = 'waiting' where id = qD;
  get diagnostics n = row_count;
  res := res || format('%s (e) cancelled row cannot be set back to waiting (%s rows, want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- expiry for an unclaimed offer: C re-queues, is offered at once, 49h pass
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  insert into public.queue_entries (user_id,item_id) values (C,item) returning id into qC2;
  select status::text into v from public.queue_entries where id = qC2;
  res := res || format('%s joining a free item with an empty queue is offered at once (%s)%s', case when v='offered' then 'ok  ' else 'FAIL' end, v, E'\n');
  if has14 then
    perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
    begin perform public.skip_offer(qC2);
          res := res || 'FAIL a stranger skipped someone elses offer' || E'\n';
    exception when others then res := res || case when sqlerrm like 'offer_not_found%' then 'ok   ' else 'FAIL ' end || '(14) only the owner can skip an offer (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    perform public.skip_offer(qC2);
    select status::text into v from public.queue_entries where id = qC2;
    res := res || format('%s (14) owner skipped the offer, row is %s (want expired)%s', case when v='expired' then 'ok  ' else 'FAIL' end, v, E'\n');
    begin perform public.skip_offer(qC2);
          res := res || 'FAIL skipped an offer twice' || E'\n';
    exception when others then res := res || case when sqlerrm like 'offer_not_found%' then 'ok   ' else 'FAIL ' end || '(14) a row that is not offered cannot be skipped (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
    insert into public.queue_entries (user_id,item_id) values (C,item) returning id into qC2;       -- back in line, offered at once again
    select status::text into v from public.queue_entries where id = qC2;
    res := res || format('%s (14) skipped person can join again and is offered at once (%s)%s', case when v='offered' then 'ok  ' else 'FAIL' end, v, E'\n');
  else
    res := res || 'INFO 14-queue-controls not applied yet: skip_offer tests skipped' || E'\n';
  end if;
  reset role;
  alter table public.queue_entries disable trigger queue_offered_at;
  update public.queue_entries set offered_at = now() - interval '49 hours' where id = qC2;
  alter table public.queue_entries enable trigger queue_offered_at;
  select public.expire_stale_offers() into n;
  select status::text into v from public.queue_entries where id = qC2;
  res := res || format('%s expire_stale_offers expired %s unclaimed offer, status=%s (want 1, expired)%s', case when n=1 and v='expired' then 'ok  ' else 'FAIL' end, n, v, E'\n');
  set local role authenticated;
  begin perform public.expire_stale_offers();
        res := res || 'FAIL expire_stale_offers callable by authenticated' || E'\n';
  exception when others then res := res || 'ok   expire_stale_offers not callable by users (' || sqlstate || ')' || E'\n'; end;

  -- ===================================================== 05: messages (on B's damaged loan; statuses approved..damaged allowed)
  perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
  insert into public.messages (loan_id,sender_id,body) values (loanB,B,'sorry about the pole') returning id into msg;
  begin insert into public.messages (loan_id,sender_id,body) values (loanB,L,'spoofed');
        res := res || 'FAIL message sent as someone else' || E'\n';
  exception when others then res := res || 'ok   cannot send as someone else (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.messages (loan_id,sender_id,body) values (loanB,B,'   ');
        res := res || 'FAIL blank message accepted' || E'\n';
  exception when others then res := res || 'ok   blank message rejected (' || sqlstate || ')' || E'\n'; end;
  -- (26) the table grant for update / delete is gone: the attempt is refused (42501); before 26 it touches 0 rows (no policy)
  begin update public.messages set body = 'edited' where id = msg;   get diagnostics n = row_count;
  exception when insufficient_privilege then n := 0; end;
  res := res || format('%s messages cannot be edited (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin delete from public.messages where id = msg;                   get diagnostics n = row_count;
  exception when insufficient_privilege then n := 0; end;
  res := res || format('%s messages cannot be deleted (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  insert into public.messages (loan_id,sender_id,body) values (loanB,L,'thanks, will fix');
  select count(*) into n from public.messages where loan_id = loanB;
  res := res || format('%s lender reads the thread (%s msgs, want 2)%s', case when n=2 then 'ok  ' else 'FAIL' end, n, E'\n');
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  select count(*) into n from public.messages;
  res := res || format('%s stranger sees %s messages (want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin insert into public.messages (loan_id,sender_id,body) values (loanB,D,'hi');
        res := res || 'FAIL stranger posted a message' || E'\n';
  exception when others then res := res || 'ok   stranger cannot post (' || sqlstate || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  begin insert into public.messages (loan_id,sender_id,body) values (loanC,C,'hello?');
        res := res || case when has28 then 'ok   ' else 'FAIL ' end || '(28) a member can message in any loan state, also on a declined loan: ' || case when has28 then 'accepted' else 'accepted before 28' end || E'\n';
  exception when others then res := res || case when has28 then 'FAIL (28) message on a declined loan refused (' || sqlstate || ')' else 'ok   no messages on a declined loan (' || sqlstate || ')' end || E'\n'; end;

  -- ===================================================== reports
  insert into public.reports (reporter_id,reported_item_id,reason_code,details) values (C,item,'unsafe_item','frayed strap');
  if has13 then
    begin insert into public.reports (reporter_id,reported_item_id,reason_code) values (C,item,'spam');
          res := res || 'FAIL second open report on the same item accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23505' then 'ok   ' else 'FAIL ' end || '(13) one open report per reporter and item (' || sqlstate || ')' || E'\n'; end;
  end if;
  begin insert into public.reports (reporter_id,reported_user_id,reason_code) values (C,C,'spam');
        res := res || 'FAIL self-report accepted' || E'\n';
  exception when others then res := res || 'ok   self-report rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.reports (reporter_id,reported_item_id,reason_code) values (B,item,'spam');
        res := res || 'FAIL report as someone else' || E'\n';
  exception when others then res := res || 'ok   report as someone else rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.reports (reporter_id,reported_item_id,reason_code) values (C,item,'nonsense');
        res := res || 'FAIL unknown reason_code accepted' || E'\n';
  exception when others then res := res || 'ok   unknown reason_code rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.reports (reporter_id,reported_item_id,reason_code) values (C,item,'other');
        res := res || 'FAIL reason_code other without text accepted' || E'\n';
  exception when others then res := res || 'ok   "other" needs text (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.reports (reporter_id,reason_code,details) values (C,'spam','no target');
        res := res || 'FAIL report without target accepted' || E'\n';
  exception when others then res := res || 'ok   report needs exactly one target (' || sqlstate || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  select count(*) into n from public.reports;
  res := res || format('%s reporter privacy: another user sees %s reports (want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- ===================================================== 08: feedback (as C: 5 per hour, insert-only, no reading)
  perform set_config('request.jwt.claims', json_build_object('sub', C, 'role', 'authenticated')::text, true);
  for n in 1..5 loop
    insert into public.feedback (user_id,kind,message,page_path,user_agent) values (C,'bug','m'||n,'/en/items','test-agent');
  end loop;
  res := res || 'ok   5 feedback rows accepted' || E'\n';
  begin insert into public.feedback (user_id,kind,message) values (C,'idea','sixth');
        res := res || 'FAIL 6th feedback within the hour accepted' || E'\n';
  exception when others then res := res || case when sqlerrm like 'feedback_rate_limited%' then 'ok   ' else 'FAIL ' end || '6th feedback rate-limited (' || left(sqlerrm, 30) || ')' || E'\n'; end;
  begin insert into public.feedback (user_id,kind,message) values (D,'bug','as someone else');
        res := res || 'FAIL feedback as someone else accepted' || E'\n';
  exception when others then res := res || 'ok   feedback as someone else rejected (' || sqlstate || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  begin insert into public.feedback (user_id,kind,message,status) values (D,'bug','pre-closed','done');
        res := res || 'FAIL feedback with status done accepted' || E'\n';
  exception when others then res := res || 'ok   feedback must start as new (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.feedback (user_id,kind,message) values (D,'rant','x');
        res := res || 'FAIL unknown kind accepted' || E'\n';
  exception when others then res := res || 'ok   unknown kind rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.feedback (user_id,kind,message) values (D,'bug','   ');
        res := res || 'FAIL blank message accepted' || E'\n';
  exception when others then res := res || 'ok   blank feedback rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.feedback (user_id,kind,message,page_path) values (D,'bug','x',repeat('p',301));
        res := res || 'FAIL 301-char page_path accepted' || E'\n';
  exception when others then res := res || 'ok   page_path capped at 300 (' || sqlstate || ')' || E'\n'; end;
  begin perform count(*) from public.feedback;
        res := res || 'FAIL user could read feedback' || E'\n';
  exception when others then res := res || 'ok   users cannot read feedback (' || sqlstate || ')' || E'\n'; end;
  begin update public.feedback set message = 'tamper' where user_id = D;
        res := res || 'FAIL user could update feedback' || E'\n';
  exception when others then res := res || 'ok   users cannot update feedback (' || sqlstate || ')' || E'\n'; end;
  begin delete from public.feedback where user_id = D;
        res := res || 'FAIL user could delete feedback' || E'\n';
  exception when others then res := res || 'ok   users cannot delete feedback (' || sqlstate || ')' || E'\n'; end;

  -- ===================================================== anonymous visitor
  reset role;
  set local role anon;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin insert into public.feedback (user_id,kind,message) values (null,'bug','anon');
        res := res || 'FAIL anon inserted feedback' || E'\n';
  exception when others then res := res || 'ok   anon cannot insert feedback (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city) values (D,'x','camping',true,1,'Z');
        res := res || 'FAIL anon inserted an item' || E'\n';
  exception when others then res := res || 'ok   anon cannot insert items (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.reports (reporter_id,reported_item_id,reason_code,details) values (null,item,'spam','x');
        res := res || 'FAIL anon inserted a report' || E'\n';
  exception when others then res := res || 'ok   anon cannot insert reports (' || sqlstate || ')' || E'\n'; end;
  select count(*) into n from public.items where id in (item, item2);   -- only the test items, so real listings cannot skew the count
  res := res || format('%s anon browses the catalogue (%s test items visible, want 2)%s', case when n=2 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.profiles;
  res := res || format('%s anon reads the profile directory (%s)%s', case when n>=6 then 'ok  ' else 'FAIL' end, n, E'\n');
  begin select count(*) into n from public.loans;   -- before 09: 0 rows by RLS; after 09: permission denied
        res := res || format('%s anon sees %s loans (want 0 or denied)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  exception when others then res := res || 'ok   anon cannot read loans (denied)' || E'\n'; end;
  begin select count(*) into n from public.messages;
        res := res || format('%s anon sees %s messages (want 0 or denied)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  exception when others then res := res || 'ok   anon cannot read messages (denied)' || E'\n'; end;
  select public.item_queue_length(item) into n;
  res := res || 'ok   anon can call item_queue_length (' || n || ')' || E'\n';
  select count(*) into n from public.profile_stats(C);
  res := res || 'ok   anon can call profile_stats' || E'\n';
  begin perform public.queue_position(item);
        res := res || 'FAIL anon called queue_position' || E'\n';
  exception when others then res := res || 'ok   anon cannot call queue_position (' || sqlstate || ')' || E'\n'; end;
  begin perform public.delete_my_account();
        res := res || 'FAIL anon called delete_my_account' || E'\n';
  exception when others then res := res || 'ok   anon cannot call delete_my_account (' || sqlstate || ')' || E'\n'; end;
  reset role;

  -- 09 table privileges: only asserted when 09 has been applied (anon has no loans privilege then)
  if has_table_privilege('anon', 'public.loans', 'select') then
    res := res || 'INFO 09-table-grants not applied yet: anon/authenticated still hold default table privileges' || E'\n';
  else
    res := res || format('%s 09: anon SELECT-only on profiles/items, nothing elsewhere%s',
      case when has_table_privilege('anon','public.profiles','select') and has_table_privilege('anon','public.items','select')
            and not has_table_privilege('anon','public.profiles','insert,update,delete,truncate,references,trigger,maintain')
            and not has_table_privilege('anon','public.items','insert,update,delete,truncate,references,trigger,maintain')
            and not has_table_privilege('anon','public.queue_entries','select') and not has_table_privilege('anon','public.messages','select')
            and not has_table_privilege('anon','public.reports','select,maintain') and not has_table_privilege('anon','public.feedback','select,insert,update,delete,truncate,references,trigger,maintain') then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s 09: authenticated has no TRUNCATE/TRIGGER/REFERENCES/MAINTAIN on app tables%s',
      case when not exists (select 1 from unnest(array['profiles','items','queue_entries','loans','messages','reports']) as tb(tbl)
                            where has_table_privilege('authenticated','public.'||tb.tbl,'truncate,references,trigger,maintain')) then 'ok  ' else 'FAIL' end, E'\n');
  end if;

  if has18 then
    res := res || format('%s (18) loans return-time columns: anon has no access, signed-in users select / update%s',
      case when not has_column_privilege('anon','public.loans','due_at','select,insert,update')
            and not has_column_privilege('anon','public.loans','due_proposed_by','select,insert,update')
            and not has_column_privilege('anon','public.loans','due_agreed_at','select,insert,update')
            and not has_column_privilege('anon','public.loans','due_proposal_at','select,insert,update')
            and has_column_privilege('authenticated','public.loans','due_proposal_at','select,insert,update')
            and has_column_privilege('authenticated','public.loans','due_at','select,insert,update')
            and has_column_privilege('authenticated','public.loans','due_proposed_by','select')
            and has_column_privilege('authenticated','public.loans','due_agreed_at','select') then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (18) function privileges: accept_return_time authenticated only, item_return_time anon and authenticated, trigger function none%s',
      case when has_function_privilege('authenticated','public.accept_return_time(uuid,timestamptz)','execute')
            and not has_function_privilege('anon','public.accept_return_time(uuid,timestamptz)','execute')
            and has_function_privilege('authenticated','public.item_return_time(uuid)','execute')
            and has_function_privilege('anon','public.item_return_time(uuid)','execute')
            and not has_function_privilege('anon','public.loans_due_at()','execute')
            and not has_function_privilege('authenticated','public.loans_due_at()','execute') then 'ok  ' else 'FAIL' end, E'\n');
  end if;

  -- ===================================================== 10: places (public reference data; only the owner role writes)
  -- Runs only when 10-places.sql is applied. The test place uses id 2000000000, a range the importer refuses to use.
  if to_regclass('public.places') is null then
    res := res || 'INFO 10-places not applied, or retired by 23-item-locations: places tests skipped' || E'\n';
  else
    insert into public.places (id,name,ascii_name,admin1_code,admin1_name,country_code,lat,lng,population,timezone)
      values (2000000000,'Testville','Testville','ON','Ontario','CA',43.70,-79.42,12345,'America/Toronto');
    begin insert into public.places (id,name,ascii_name,country_code,lat,lng) values (2000000001,'Precise','Precise','CA',43.7001,-79.42);
          res := res || 'FAIL places accepted a 4-decimal latitude' || E'\n';
    exception when others then res := res || case when sqlstate='23514' then 'ok   ' else 'FAIL ' end || 'places refuses a latitude finer than 2 decimals (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.places (id,name,ascii_name,country_code,lat,lng) values (2000000001,'Precise','Precise','CA',43.70,-79.4201);
          res := res || 'FAIL places accepted a 4-decimal longitude' || E'\n';
    exception when others then res := res || case when sqlstate='23514' then 'ok   ' else 'FAIL ' end || 'places refuses a longitude finer than 2 decimals (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.places (id,name,ascii_name,country_code,lat,lng) values (2000000001,'Nowhere','Nowhere','CA',91.00,0.00);
          res := res || 'FAIL places accepted latitude 91' || E'\n';
    exception when others then res := res || case when sqlstate='23514' then 'ok   ' else 'FAIL ' end || 'places refuses latitude out of range (' || sqlstate || ')' || E'\n'; end;
    select count(*) into n from pg_policies where schemaname = 'public' and tablename = 'places' and cmd = 'SELECT';
    res := res || format('%s places has one SELECT policy (%s)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from pg_policies where schemaname = 'public' and tablename = 'places' and cmd <> 'SELECT';
    res := res || format('%s places has no write policy (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    foreach r in array array['anon', 'authenticated'] loop
      execute format('set local role %I', r);
      perform set_config('request.jwt.claims',
        case when r = 'anon' then '{"role":"anon"}' else json_build_object('sub', D, 'role', 'authenticated')::text end, true);
      select count(*) into n from public.places where id = 2000000000;
      res := res || format('%s %s can read places (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, r, n, E'\n');
      foreach v in array array[
        $q$insert into public.places (id,name,ascii_name,country_code,lat,lng) values (2000000002,'X','X','CA',1.00,1.00)$q$,
        $q$update public.places set population = 1 where id = 2000000000$q$,
        $q$delete from public.places where id = 2000000000$q$,
        $q$truncate public.places$q$ ] loop
        begin execute v;
              res := res || format('FAIL %s could run "%s"%s', r, left(v, 30), E'\n');
        exception when others then
          res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || format('%s cannot write places: %s (%s)%s', r, left(v, 22), sqlstate, E'\n');
        end;
      end loop;
      reset role;
    end loop;
    select population into n from public.places where id = 2000000000;
    res := res || format('%s test place unchanged after the write attempts (population %s)%s', case when n=12345 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- listing -> place link (as L, the owner of the items)
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    update public.items set place_id = 2000000000 where id = item;
    get diagnostics n = row_count;
    res := res || format('%s owner can link own listing to a place (%s rows)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin update public.items set place_id = 1999999999 where id = item;
          res := res || 'FAIL listing linked to a place that does not exist' || E'\n';
    exception when others then res := res || case when sqlstate='23503' then 'ok   ' else 'FAIL ' end || 'listing cannot link to an unknown place (' || sqlstate || ')' || E'\n'; end;
    select count(*) into n from public.items where id = item and place_id = 2000000000
      and city = case when has15 then 'Testville, Ontario' else 'Toronto' end;
    res := res || format('%s city text kept next to place_id (15 applied: %s)%s', case when n=1 then 'ok  ' else 'FAIL' end, has15, E'\n');
    if has15 then
      update public.items set city = 'Paris' where id = item;
      select count(*) into n from public.items where id = item and city = 'Testville, Ontario';
      res := res || format('%s (15) city is derived from the place whatever the client sends%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    -- the two picker/map functions, as an anonymous visitor
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    select count(*) into n from public.search_places('testv');
    res := res || format('%s anon search_places(''testv'') finds the test place (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.search_places('TESTV');
    res := res || format('%s search is case-insensitive (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.search_places('%%');
    res := res || format('%s LIKE wildcards in the query are escaped (%s, want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.search_places('t');
    res := res || format('%s one-character query returns nothing (%s, want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select coalesce(sum(item_count), 0) into n from public.place_item_counts() where place_id = 2000000000;
    res := res || format('%s anon place_item_counts() counts the available listing (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    select coalesce(sum(item_count), 0) into n from public.place_item_counts('camping') where place_id = 2000000000;
    res := res || format('%s place_item_counts(category) matches the category (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    select coalesce(sum(item_count), 0) into n from public.place_item_counts('boats') where place_id = 2000000000;
    res := res || format('%s place_item_counts(other category) excludes it (%s, want 0)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    reset role;
    delete from public.places where id = 2000000000;                      -- the owner role may
    select count(*) into n from public.items where id = item and place_id is null
      and city = case when has15 then 'Testville, Ontario' else 'Toronto' end;
    res := res || format('%s deleting a place keeps the listing and clears place_id%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;

  -- ===================================================== 11: listing guards (as L, owner of item and item2)
  if not has11 then
    res := res || 'INFO 11-listing-guards not applied yet: listing / profile guard tests skipped' || E'\n';
  else
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    update public.items set created_at = now() + interval '30 days' where id = item2;
    select count(*) into n from public.items where id = item2 and created_at <= now();
    res := res || format('%s (11) a client-chosen created_at is ignored%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    begin update public.items set id = gen_random_uuid() where id = item2;
          res := res || 'FAIL item id changed' || E'\n';
    exception when others then res := res || 'ok   (11) items.id is immutable (' || sqlstate || ')' || E'\n'; end;
    begin update public.items set status = 'on_loan' where id = item2;
          res := res || 'FAIL owner set on_loan with no loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_status_not_allowed%' then 'ok   ' else 'FAIL ' end || '(11) owner cannot set on_loan (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,status) values (L,'x','camping',true,5,'Z','on_loan');
          res := res || 'FAIL a listing was created as on_loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_status_not_allowed%' then 'ok   ' else 'FAIL ' end || '(11) a new listing cannot start as on_loan (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    update public.items set status = 'hidden' where id = item2;
    update public.items set status = 'available' where id = item2;
    select status::text into v from public.items where id = item2;
    res := res || format('%s (11) owner can hide and relist (%s)%s', case when v='available' then 'ok  ' else 'FAIL' end, v, E'\n');
    update public.items set photos = array[L::text||'/'||item2::text||'/a.jpg'] where id = item2;
    get diagnostics n = row_count;
    res := res || format('%s (11) a photo path in the owners folder is accepted (%s row)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    foreach v in array array['../x.jpg', B::text||'/x/a.jpg', L::text||'/../'||B::text||'/a.jpg', L::text||'/'||repeat('a', 250)||'.jpg', L::text||'/a b.jpg', 'https://evil.example/x.png'] loop
      begin update public.items set photos = array[v] where id = item2;
            res := res || format('FAIL photo path accepted: %s%s', left(v, 30), E'\n');
      exception when others then res := res || case when sqlerrm like 'invalid_photo_path%' then 'ok   ' else 'FAIL ' end || format('(11) photo path rejected: %s%s', left(v, 30), E'\n'); end;
    end loop;
    update public.items set photos = array[L::text||'/seed/a.jpg'] where id = item2;
    -- a visible listing needs at least one photo; a hidden draft may have none
    begin update public.items set photos = '{}' where id = item2;
          res := res || 'FAIL an available listing lost its last photo' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' and sqlerrm like '%items_available_needs_photo%' then 'ok   ' else 'FAIL ' end || '(11) an available listing cannot have no photo (' || sqlstate || ')' || E'\n'; end;
    update public.items set status = 'hidden' where id = item2;
    update public.items set photos = '{}' where id = item2;
    select cardinality(photos) into n from public.items where id = item2;
    res := res || format('%s (11) a hidden draft may have no photos (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin update public.items set status = 'available' where id = item2;
          res := res || 'FAIL a draft without photos was made available' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' and sqlerrm like '%items_available_needs_photo%' then 'ok   ' else 'FAIL ' end || '(11) relisting needs a photo (' || sqlstate || ')' || E'\n'; end;
    update public.items set photos = array[L::text||'/seed/a.jpg'], status = 'available' where id = item2;
    select status::text into v from public.items where id = item2;
    res := res || format('%s (11) photos and status can be set in one update (%s)%s', case when v='available' then 'ok  ' else 'FAIL' end, v, E'\n');
    -- price, fee and category rules
    begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'x','camping',true,0,'Z',array[L::text||'/seed/a.jpg']);
          res := res || 'FAIL damage price 0 without waiving was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(11) damage price 0 needs the waiver (' || sqlstate || ')' || E'\n'; end;
    update public.items set damage_waived = true, damage_price = 0 where id = item2;
    get diagnostics n = row_count;
    res := res || format('%s (11) waiving the damage price with price 0 is accepted (%s row)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin update public.items set damage_waived = false where id = item2;
          res := res || 'FAIL un-waiving without a price was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(11) un-waiving needs a price above 0 (' || sqlstate || ')' || E'\n'; end;
    update public.items set damage_waived = false, damage_price = 15 where id = item2;
    begin insert into public.items (owner_id,title,category,safety_ack,damage_price,is_free,fee_amount,fee_period,city,photos) values (L,'x','camping',true,10,false,0,'day','Z',array[L::text||'/seed/a.jpg']);
          res := res || 'FAIL a paid listing with fee 0 was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(11) a paid listing needs a fee above 0 (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'x','boats',true,10,'Z',array[L::text||'/seed/a.jpg']);
          res := res || 'FAIL category outside the allowed list was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23503' then 'ok   ' else 'FAIL ' end || '(11) category must be an allowed slug (' || sqlstate || ')' || E'\n'; end;
    update public.items set category = 'hand-tools' where id = item2;
    get diagnostics n = row_count;
    res := res || format('%s (11) switching to another allowed category works (%s row)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin update public.items set category = 'boats' where id = item2;
          res := res || 'FAIL update to an unknown category was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23503' then 'ok   ' else 'FAIL ' end || '(11) update to an unknown category refused (' || sqlstate || ')' || E'\n'; end;
    update public.items set category = 'camping' where id = item2;
    select count(*) into n from public.categories;
    res := res || format('%s (11) users can read the category list (%s rows, want at least 8)%s', case when n>=8 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin insert into public.categories (slug) values ('vehicles');
          res := res || 'FAIL a user added a category' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(11) users cannot add categories (' || sqlstate || ')' || E'\n'; end;
    -- 10 new listings per hour: item and item2 already count, so 8 more are fine and the 11th is refused
    for n in 1..8 loop
      insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'extra '||n,'camping',true,5,'Toronto',array[L::text||'/seed/a.jpg']);
    end loop;
    begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (L,'one too many','camping',true,5,'Toronto',array[L::text||'/seed/a.jpg']);
          res := res || 'FAIL an 11th listing within the hour was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_rate_limited%' then 'ok   ' else 'FAIL ' end || '(11) 10 new listings per hour (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    -- profile fields
    update public.profiles set created_at = '2000-01-01' where id = L;
    select count(*) into n from public.profiles where id = L and created_at > '2001-01-01';
    res := res || format('%s (11) profiles.created_at cannot be changed%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    begin update public.profiles set avatar_url = 'http://evil.example/x.png' where id = L;
          res := res || 'FAIL an external avatar URL was accepted' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(11) avatar_url must be a project storage URL (' || sqlstate || ')' || E'\n'; end;
    update public.profiles set avatar_url = 'https://abcdefghijklm.supabase.co/storage/v1/object/public/avatars/x.png' where id = L;
    update public.profiles set avatar_url = null where id = L;
    reset role;
  end if;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);

  -- ===================================================== storage path policy (as D)
  begin insert into storage.objects (bucket_id,name,owner_id) values ('item-photos', D::text||'/'||item::text||'/a.png', D::text);
        res := res || 'ok   upload into own folder allowed' || E'\n';
  exception when others then res := res || 'FAIL upload into own folder: ' || sqlerrm || E'\n'; end;
  begin insert into storage.objects (bucket_id,name,owner_id) values ('item-photos', B::text||'/x/a.png', D::text);
        res := res || 'FAIL upload into another user folder allowed' || E'\n';
  exception when others then res := res || 'ok   upload into another folder rejected (' || sqlstate || ')' || E'\n'; end;
  if has12 then
    select count(*) into n from storage.objects where bucket_id = 'item-photos';
    res := res || format('%s (12) a user can list exactly their own objects (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin insert into storage.objects (bucket_id,name,owner_id) values ('item-photos', D::text||'/a/b/c/d/e.png', D::text);
          res := res || 'FAIL a path with 4 folders was accepted' || E'\n';
    exception when others then res := res || 'ok   (12) paths deeper than 3 folders rejected (' || sqlstate || ')' || E'\n'; end;
    begin insert into storage.objects (bucket_id,name,owner_id) values ('item-photos', D::text||'/'||repeat('x', 220)||'.png', D::text);
          res := res || 'FAIL a 200+ character path was accepted' || E'\n';
    exception when others then res := res || 'ok   (12) paths longer than 200 characters rejected (' || sqlstate || ')' || E'\n'; end;
    cnt := 0; v := 'no error';
    begin
      for n in 1..200 loop
        insert into storage.objects (bucket_id,name,owner_id) values ('item-photos', D::text||'/'||item::text||'/p'||n||'.png', D::text);
        cnt := cnt + 1;
      end loop;
    exception when others then v := sqlstate; end;
    res := res || format('%s (12) object cap: %s accepted before the cap (want 149 on top of the existing 1), then %s%s',
      case when cnt = 149 and v = '42501' then 'ok  ' else 'FAIL' end, cnt, v, E'\n');
    reset role;
    res := res || format('%s (12) bucket limit is 2 MB%s', case when (select file_size_limit from storage.buckets where id = 'item-photos') = 2097152 then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  else
    res := res || 'INFO 12-storage-limits not applied yet: storage list / cap tests skipped' || E'\n';
  end if;

  -- ===================================================== 05: account deletion
  -- E borrows item2 from L; while the item is physically out, neither side can delete.
  perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
  insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived,damage_note,closed_at,approved_at)
    values (item2,E,true,15,false,'planted note',now(),now()) returning id into loanE;
  if has13 then
    select count(*) into n from public.loans where id = loanE and damage_note is null and closed_at is null and approved_at is null;
    res := res || format('%s (13) damage_note / closed_at / approved_at cannot be pre-filled on insert%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;
  begin insert into public.messages (loan_id,sender_id,body) values (loanE,E,'too early');
        res := res || case when has28 then 'ok   ' else 'FAIL ' end || '(28) a member can message before approval: ' || case when has28 then 'accepted' else 'accepted before 28' end || E'\n';
  exception when others then res := res || case when has28 then 'FAIL (28) message on a requested loan refused (' || sqlstate || ')' else 'ok   no messages before approval (' || sqlstate || ')' end || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  if has18 then
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = loanE;
    perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
    perform public.accept_return_time(loanE, now() + interval '7 days');
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  elsif has16 then
    update public.loans set status = 'approved', due_at = now() + interval '7 days' where id = loanE;
    perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
    perform public.accept_return_time(loanE, now() + interval '7 days');
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  else
    update public.loans set status = 'approved' where id = loanE;
  end if;
  update public.loans set status = 'handed_off' where id = loanE;
  if has11 then
    begin update public.items set status = 'available' where id = item2;
          res := res || 'FAIL owner made an item available while it is out' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_has_open_loan%' then 'ok   ' else 'FAIL ' end || '(11) cannot set available while the item is out (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin update public.items set status = 'hidden' where id = item2;
          res := res || 'FAIL owner hid an item while it is out' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_has_open_loan%' then 'ok   ' else 'FAIL ' end || '(11) cannot hide an item that is out (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin delete from public.items where id = item2;
          res := res || 'FAIL owner deleted an item while it is out' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_has_open_loan%' then 'ok   ' else 'FAIL ' end || '(11) cannot delete a listing with an open loan (' || left(sqlerrm, 20) || ')' || E'\n'; end;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
  insert into public.messages (loan_id,sender_id,body) values (loanE,E,'got it');
  if has13 then
    begin update public.loans set message = 'changed my mind' where id = loanE;
          res := res || 'FAIL borrower edited the request note' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_message_fixed%' then 'ok   ' else 'FAIL ' end || '(13) loan note fixed (' || left(sqlerrm, 18) || ')' || E'\n'; end;
    cnt := 0; v := 'no error';
    begin
      for n in 1..40 loop
        insert into public.messages (loan_id,sender_id,body) values (loanE,E,'spam ' || n);
        cnt := cnt + 1;
      end loop;
    exception when others then v := sqlerrm; end;
    -- (26) 30 per minute per sender: E has sent 'got it' (and, from 28 on, 'too early') already in this transaction
    res := res || format('%s (13/26) message rate limit: %s accepted then "%s" (want %s then message_rate_limited)%s',
      case when cnt = (case when has28 then 28 else 29 end) and v like 'message_rate_limited%' then 'ok  ' else 'FAIL' end, cnt, left(v, 22), case when has28 then 28 else 29 end, E'\n');
  end if;
  begin perform public.delete_my_account();
        res := res || 'FAIL borrower deleted account while holding an item' || E'\n';
  exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || 'delete blocked for borrower with item out (' || left(sqlerrm, 40) || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  begin perform public.delete_my_account();
        res := res || 'FAIL lender deleted account while an item is out' || E'\n';
  exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || 'delete blocked for lender with item out (' || left(sqlerrm, 40) || ')' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', D, 'role', 'authenticated')::text, true);
  begin perform public.delete_my_account();
        res := res || 'FAIL deleted account with photos still in storage' || E'\n';
  exception when others then res := res || case when sqlerrm like 'delete_photos_first%' then 'ok   ' else 'FAIL ' end || 'delete blocked while photos remain (' || left(sqlerrm, 40) || ')' || E'\n'; end;
  if has13 then
    -- a hand-off older than 30 days no longer blocks the BORROWER (the lender stays blocked)
    reset role;
    alter table public.loans disable trigger loans_before_update;
    update public.loans set handed_off_at = now() - interval '31 days' where id = loanE;
    alter table public.loans enable trigger loans_before_update;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
    begin perform public.delete_my_account();
          res := res || 'FAIL lender deleted account while an item is out (31 days)' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || '(13) lender stays blocked after 31 days (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
    perform public.delete_my_account();
    reset role;
    select count(*) into n from auth.users where id = E;
    res := res || format('%s (13) borrower with a 31-day-old hand-off can delete the account%s', case when n=0 then 'ok  ' else 'FAIL' end, E'\n');
    select count(*) into n from public.loans where id = loanE and borrower_id is null and status = 'handed_off' and message is null;
    res := res || format('%s (13) the loan stays, anonymous, still handed_off, note cleared%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    if has18 then
      select count(*) into n from public.loans where id = loanE and borrower_id is null and due_at = now() + interval '7 days' and due_agreed_at is not null and due_proposal_at is null and due_proposed_by is null;
      res := res || format('%s (18) the agreed time stays on the anonymised loan (time and agreement kept, nothing pending)%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    select count(*) into n from public.messages where loan_id = loanE and sender_id is null and body = '[message removed]';
    res := res || format('%s (13) the borrower messages in that thread are redacted (%s, want %s)%s', case when n = (case when has28 then 2 else 1 end) then 'ok  ' else 'FAIL' end, n, case when has28 then 2 else 1 end, E'\n');
    set local role authenticated;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  if has18 then
    begin update public.loans set status = 'returned', due_proposal_at = now() + interval '1 day' where id = loanE;
          res := res || 'FAIL the time was changed in the update that closes the loan' || E'\n';
    exception when others then res := res || case when sqlerrm like 'due_at_locked%' then 'ok   ' else 'FAIL ' end || '(18) the time cannot change in the update that closes the loan (' || left(sqlerrm, 20) || ')' || E'\n'; end;
  end if;
  if has18 then
    update public.loans set due_proposal_at = now() + interval '12 days' where id = loanE;     -- an extension proposal nobody will accept
  end if;
  update public.loans set status = 'returned' where id = loanE;
  if has18 then
    select count(*) into n from public.loans where id = loanE and status = 'returned' and due_at = now() + interval '7 days' and due_agreed_at is not null and due_proposal_at = now() + interval '12 days' and due_proposed_by = L;
    res := res || format('%s (18) a pending extension did not block returning the item, and the agreed time was kept%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;

  -- B (borrower of the damaged loan) deletes: loan history and L's side of the thread must survive anonymously
  perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
  insert into public.feedback (user_id,kind,message,reply_contact) values (B,'idea','bye','b@example.invalid');
  perform public.delete_my_account();
  reset role;
  select count(*) into n from public.profiles where id = B;     res := res || format('%s B profile deleted%s', case when n=0 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from auth.users where id = B;          res := res || format('%s B auth user deleted%s', case when n=0 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.loans where id = loanB and borrower_id is null and lender_id = L and item_title = 'Tent' and status = 'damaged' and damage_note = 'cracked pole';
  res := res || format('%s loan kept, borrower anonymised, title and damage record intact%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  if has18 then
    select count(*) into n from public.loans where id = loanB and borrower_id is null and due_at = now() + interval '5 days' and due_agreed_at is not null and due_proposal_at = now() + interval '20 days' and due_proposed_by is null;
    res := res || format('%s (18) the agreed time and the pending proposal stay on the anonymised loan; the deleted proposer became NULL%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  end if;
  select count(*) into n from public.messages where loan_id = loanB and sender_id is null and body = '[message removed]';
  res := res || format('%s B message redacted and unlinked%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.messages where loan_id = loanB and sender_id = L;
  res := res || format('%s L message untouched%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.feedback where message = 'bye' and user_id is null and reply_contact is null;
  res := res || format('%s deleted sender: feedback kept, user_id NULL, reply_contact wiped%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.feedback where user_id = C;
  res := res || format('%s other senders feedback untouched (%s rows, want 5)%s', case when n=5 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- L deletes (items, queue rows, reports): history survives with both sides anonymised
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', L, 'role', 'authenticated')::text, true);
  perform public.delete_my_account();
  reset role;
  select count(*) into n from public.items where owner_id = L;  res := res || format('%s L items deleted%s', case when n=0 then 'ok  ' else 'FAIL' end, E'\n');
  select count(*) into n from public.loans where id in (loanB, loanC, loanE) and lender_id is null and item_id is null;
  res := res || format('%s %s loans kept with lender and item unlinked (want 3)%s', case when n=3 then 'ok  ' else 'FAIL' end, n, E'\n');
  select count(*) into n from public.messages where loan_id in (loanB, loanE);
  res := res || format('%s message threads kept (%s msgs, want %s)%s', case when n = (case when has28 then 4 else 3 end) then 'ok  ' else 'FAIL' end, n, case when has28 then 4 else 3 end, E'\n');
  select count(*) into n from public.reports where reporter_id = C and reported_item_id is null and reason_code = 'unsafe_item';
  res := res || format('%s report about the deleted item kept as evidence (%s)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');

  -- ===================================================== 19: ready items for the browse page (own scenario: owner, one queued person, one who left the queue)
  if not has19 then
    res := res || 'INFO 19-ready-items not applied yet: ready item tests skipped' || E'\n';
  else
  begin
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into auth.users (id, email, raw_user_meta_data) values
      (ru_p, 'ready-p@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (ru_q, 'ready-q@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (ru_r, 'ready-r@test.invalid', jsonb_build_object('over_18_confirmed', true));
    -- ri1 ready, free; ri2 queued (live entry); ri3 ready but paid; ri4 ready, another category; ri5 hidden; ri6 out on loan; ri7 ready, its only queue entry was cancelled
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ru_p,'Ready one','camping',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ru_p,'Queued','camping',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,is_free,fee_amount,fee_period,city,photos) values (ru_p,'Paid','camping',true,10,false,5,'day','Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ru_p,'Camera','cameras',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri4;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos,status) values (ru_p,'Hidden','camping',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg'],'hidden') returning id into ri5;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ru_p,'Out on loan','camping',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri6;
    alter table public.items disable trigger items_guard;     -- 11 refuses on_loan without a loan, even for the console, and keeps created_at; rolled back with the transaction
    update public.items set status = 'on_loan' where id = ri6;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ru_p,'Left queue','camping',true,10,'Toronto',array[ru_p::text||'/seed/a.jpg']) returning id into ri7;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', ru_q, 'role', 'authenticated')::text, true);
    insert into public.queue_entries (item_id,user_id,status) values (ri2,ru_q,'waiting');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', ru_r, 'role', 'authenticated')::text, true);
    insert into public.queue_entries (item_id,user_id,status) values (ri7,ru_r,'waiting');
    update public.queue_entries set status = 'cancelled' where item_id = ri7 and user_id = ru_r;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.items set created_at = now() - interval '10 minutes' where id = ri7;
    update public.items set created_at = now() - interval '20 minutes' where id = ri1;
    update public.items set created_at = now() - interval '30 minutes' where id = ri3;
    update public.items set created_at = now() - interval '40 minutes' where id = ri4;
    update public.items set created_at = now() - interval '50 minutes' where id = ri2;
    update public.items set created_at = now() - interval '60 minutes' where id = ri5;
    update public.items set created_at = now() - interval '5 minutes' where id = ri6;     -- newer than every ready item, so a missing status filter would show
    alter table public.items enable trigger items_guard;
    select count(*) into n from public.queue_entries where item_id = ri2 and status in ('waiting','offered');
    select count(*) into k1 from public.queue_entries where item_id = ri7 and status in ('waiting','offered');
    res := res || format('%s (19) setup: the queued item has a live queue entry, the other item has none; ri6 is on_loan (%s)%s', case when n = 1 and k1 = 0 then 'ok  ' else 'FAIL' end, n || '/' || k1, E'\n');
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    arr := array(select rx.id from public.ready_item_ids(120) with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) a visitor gets the ready items newest first; the queued item, the hidden item and the item that is out on loan are left out (a cancelled queue entry does not count)%s', case when arr = array[ri7, ri1, ri3, ri4] then 'ok  ' else 'FAIL' end, E'\n');
    arr := array(select rx.id from public.ready_item_ids(120, 'cameras') with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) the category filter keeps only that category%s', case when arr = array[ri4] then 'ok  ' else 'FAIL' end, E'\n');
    arr := array(select rx.id from public.ready_item_ids(120, null, true) with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) the free filter drops the paid item%s', case when arr = array[ri7, ri1, ri4] then 'ok  ' else 'FAIL' end, E'\n');
    arr := array(select rx.id from public.ready_item_ids(120, 'cameras', true) with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) category and free filters combine%s', case when arr = array[ri4] then 'ok  ' else 'FAIL' end, E'\n');
    arr := array(select rx.id from public.ready_item_ids(120, 'no-such-category') with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) an unknown category gives no rows%s', case when coalesce(cardinality(arr), 0) = 0 then 'ok  ' else 'FAIL' end, E'\n');
    select count(*) into n from public.ready_item_ids(1);
    select count(*) into k1 from public.ready_item_ids(0);
    select count(*) into k2 from public.ready_item_ids(-5);
    res := res || format('%s (19) the limit is at least 1 (limits 1, 0 and -5 each return one row) (%s)%s', case when n = 1 and k1 = 1 and k2 = 1 then 'ok  ' else 'FAIL' end, n || '/' || k1 || '/' || k2, E'\n');
    select count(*) into n from public.ready_item_ids(1000);
    select count(*) into k1 from public.ready_item_ids(null);
    select count(*) into k2 from public.ready_item_ids();
    res := res || format('%s (19) the limit is at most 120, and NULL or no argument means 60 (%s)%s', case when n between 4 and 120 and k1 between 4 and 60 and k2 between 4 and 60 then 'ok  ' else 'FAIL' end, n || '/' || k1 || '/' || k2, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', ru_p, 'role', 'authenticated')::text, true);
    arr := array(select rx.id from public.ready_item_ids(120) with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) the result does not depend on who asks: the owner does not get their own hidden item either%s', case when arr = array[ri7, ri1, ri3, ri4] then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', ru_q, 'role', 'authenticated')::text, true);
    arr := array(select rx.id from public.ready_item_ids(120) with ordinality rx(id, o) where rx.id in (ri1, ri2, ri3, ri4, ri5, ri6, ri7) order by rx.o);
    res := res || format('%s (19) a signed-in person gets the same ready items (the queued person does not see a special list)%s', case when arr = array[ri7, ri1, ri3, ri4] then 'ok  ' else 'FAIL' end, E'\n');
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    select count(*) into n from public.item_queue_lengths(array[ri1, ri2, ri7, gen_random_uuid(), null, ri1]::uuid[]);
    select count(*) into k1 from public.item_queue_lengths(array[ri1, ri2, ri7]::uuid[]) t where (t.item_id = ri1 and t.queue_length = 0) or (t.item_id = ri2 and t.queue_length = 1) or (t.item_id = ri7 and t.queue_length = 0);
    res := res || format('%s (19) item_queue_lengths: one row per distinct non-NULL id (an unknown id gives 0), and the counts are right (%s)%s', case when n = 4 and k1 = 3 then 'ok  ' else 'FAIL' end, n || '/' || k1, E'\n');
    select count(*) into n from public.item_queue_lengths(array[ri1, ri2, ri7]::uuid[]) t where t.queue_length = public.item_queue_length(t.item_id);
    res := res || format('%s (19) item_queue_lengths gives the same numbers as item_queue_length (%s)%s', case when n = 3 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.item_queue_lengths(null::uuid[]);
    select count(*) into k1 from public.item_queue_lengths(array[]::uuid[]);
    res := res || format('%s (19) a NULL or empty array returns no rows (%s)%s', case when n = 0 and k1 = 0 then 'ok  ' else 'FAIL' end, n || '/' || k1, E'\n');
    arr := (select array_agg(gen_random_uuid()) from generate_series(1, 200));
    select count(*) into n from public.item_queue_lengths(arr);
    res := res || format('%s (19) 200 ids in one call are accepted (%s)%s', case when n = 200 then 'ok  ' else 'FAIL' end, n, E'\n');
    arr := (select array_agg(gen_random_uuid()) from generate_series(1, 201));
    begin perform * from public.item_queue_lengths(arr);
          res := res || 'FAIL (19) 201 ids in one call were accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'too_many_items%' then 'ok   ' else 'FAIL ' end || '(19) 201 ids in one call are refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (19) both functions are security definer, stable, with a fixed search path, executable by anon and authenticated, and return exactly (id) and (item_id, queue_length)%s',
      case when (select count(*) from pg_proc where oid in ('public.ready_item_ids(integer, text, boolean)'::regprocedure, 'public.item_queue_lengths(uuid[])'::regprocedure)
                  and prosecdef and provolatile = 's' and proconfig::text like '%search_path%') = 2
                and has_function_privilege('anon', 'public.ready_item_ids(integer, text, boolean)', 'execute')
                and has_function_privilege('authenticated', 'public.ready_item_ids(integer, text, boolean)', 'execute')
                and has_function_privilege('anon', 'public.item_queue_lengths(uuid[])', 'execute')
                and has_function_privilege('authenticated', 'public.item_queue_lengths(uuid[])', 'execute')
                and (select proargnames from pg_proc where oid = 'public.ready_item_ids(integer, text, boolean)'::regprocedure) = array['p_limit','p_category','p_free','id']
                and (select proargnames from pg_proc where oid = 'public.item_queue_lengths(uuid[])'::regprocedure) = array['p_items','item_id','queue_length'] then 'ok  ' else 'FAIL' end, E'\n');
  exception when others then
    res := res || 'FAIL (19) the group stopped early: ' || left(sqlerrm, 120) || E'\n';
  end;
  end if;

  -- ===================================================== 20: prepare_account_deletion() against delete_my_account (own scenario, many small users)
  -- Subject 1 runs prepare, subject 2 runs delete_my_account on the same set up: both must close the same loans the same way.
  if not has20 then
    res := res || 'INFO 20-prepare-account-deletion not applied yet: prepare_account_deletion tests skipped' || E'\n';
  elsif not has18 then
    res := res || 'INFO 20: 18-return-time-stands is not applied, so the loan set up of this group is skipped' || E'\n';
  else
  begin
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into auth.users (id, email, raw_user_meta_data) values
      (pd_u1, 'pd-u1@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_u2, 'pd-u2@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_u3, 'pd-u3@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_u4, 'pd-u4@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_u5, 'pd-u5@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_z1, 'pd-z1@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_z2, 'pd-z2@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_w1, 'pd-w1@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_w2, 'pd-w2@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_x, 'pd-x@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_y, 'pd-y@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_n, 'pd-n@test.invalid', jsonb_build_object('over_18_confirmed', true));
    -- subject 1: lender of A (requested) and B (approved), borrower of C (requested) and D (approved), owner of E and a hidden F
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u1,'A item','camping',true,10,'Toronto',array[pd_u1::text||'/seed/a.jpg']) returning id into pd_ia1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u1,'B item','camping',true,10,'Toronto',array[pd_u1::text||'/seed/a.jpg']) returning id into pd_ib1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_w1,'C item','camping',true,10,'Toronto',array[pd_w1::text||'/seed/a.jpg']) returning id into pd_ic1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_w1,'D item','camping',true,10,'Toronto',array[pd_w1::text||'/seed/a.jpg']) returning id into pd_id1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u1,'E item','camping',true,10,'Toronto',array[pd_u1::text||'/seed/a.jpg']) returning id into pd_ie1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos,status) values (pd_u1,'F item','camping',true,10,'Toronto',array[pd_u1::text||'/seed/a.jpg'],'hidden') returning id into pd_if1;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ia1,pd_z1,true,10,false) returning id into pd_la1;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ib1,pd_z1,true,10,false) returning id into pd_lb1;
    alter table public.loans disable trigger loans_before_update;     -- 13 lets only the lender or borrower move a loan, not the console; also stops it stamping approved_at / handed_off_at; rolled back with the transaction
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lb1;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ic1,pd_u1,true,10,false) returning id into pd_lc1;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_id1,pd_u1,true,10,false) returning id into pd_ld1;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_ld1;
    -- subject 2: lender of A (requested) and B (approved), borrower of C (requested) and D (approved), owner of E and a hidden F
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u2,'A item','camping',true,10,'Toronto',array[pd_u2::text||'/seed/a.jpg']) returning id into pd_ia2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u2,'B item','camping',true,10,'Toronto',array[pd_u2::text||'/seed/a.jpg']) returning id into pd_ib2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_w2,'C item','camping',true,10,'Toronto',array[pd_w2::text||'/seed/a.jpg']) returning id into pd_ic2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_w2,'D item','camping',true,10,'Toronto',array[pd_w2::text||'/seed/a.jpg']) returning id into pd_id2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u2,'E item','camping',true,10,'Toronto',array[pd_u2::text||'/seed/a.jpg']) returning id into pd_ie2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos,status) values (pd_u2,'F item','camping',true,10,'Toronto',array[pd_u2::text||'/seed/a.jpg'],'hidden') returning id into pd_if2;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ia2,pd_z2,true,10,false) returning id into pd_la2;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ib2,pd_z2,true,10,false) returning id into pd_lb2;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lb2;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ic2,pd_u2,true,10,false) returning id into pd_lc2;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_id2,pd_u2,true,10,false) returning id into pd_ld2;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_ld2;
    -- case 3: lender of an item that is out (handed_off) plus a request: both functions must refuse and change nothing
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u3,'A3 item','camping',true,10,'Toronto',array[pd_u3::text||'/seed/a.jpg']) returning id into pd_ia3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u3,'B3 item','camping',true,10,'Toronto',array[pd_u3::text||'/seed/a.jpg']) returning id into pd_ib3;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ia3,pd_x,true,10,false) returning id into pd_la3;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_la3;
    update public.loans set status = 'handed_off', due_at = now() + interval '7 days' where id = pd_la3;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ib3,pd_x,true,10,false) returning id into pd_lb3;
    -- case 4: borrower of an item handed off today (blocked for 30 days) plus a request
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_x,'G4 item','camping',true,10,'Toronto',array[pd_x::text||'/seed/a.jpg']) returning id into pd_ig4;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_x,'H4 item','camping',true,10,'Toronto',array[pd_x::text||'/seed/a.jpg']) returning id into pd_ih4;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u4,'E4 item','camping',true,10,'Toronto',array[pd_u4::text||'/seed/a.jpg']) returning id into pd_ie4;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ig4,pd_u4,true,10,false) returning id into pd_lg4;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lg4;
    update public.loans set status = 'handed_off', due_at = now() + interval '7 days' where id = pd_lg4;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ih4,pd_u4,true,10,false) returning id into pd_lh4;
    -- case 5: borrower of an item handed off 31 days ago: not blocked
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_x,'G5 item','camping',true,10,'Toronto',array[pd_x::text||'/seed/a.jpg']) returning id into pd_ig5;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u5,'E5 item','camping',true,10,'Toronto',array[pd_u5::text||'/seed/a.jpg']) returning id into pd_ie5;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_ig5,pd_u5,true,10,false) returning id into pd_lg5;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lg5;
    update public.loans set status = 'handed_off', due_at = now() + interval '7 days' where id = pd_lg5;
    update public.loans set handed_off_at = now() - interval '31 days' where id = pd_lg5;
    alter table public.loans enable trigger loans_before_update;
    -- a bystander with an item and a request
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_y,'Y item','camping',true,10,'Toronto',array[pd_y::text||'/seed/a.jpg']) returning id into pd_iy;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_iy,pd_z1,true,10,false) returning id into pd_ly;
    select string_agg(status::text, ',' order by item_title) into pd_sig1 from public.loans where id in (pd_la1, pd_lb1, pd_lc1, pd_ld1);
    select string_agg(status::text, ',' order by item_title) into pd_sig2 from public.loans where id in (pd_la2, pd_lb2, pd_lc2, pd_ld2);
    res := res || format('%s (20) set up: both subjects start with the same loans (A requested, B approved, C requested, D approved) (%s)%s', case when pd_sig1 = 'requested,approved,requested,approved' and pd_sig2 = pd_sig1 then 'ok  ' else 'FAIL' end, pd_sig1, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u3, 'role', 'authenticated')::text, true);
    begin perform public.prepare_account_deletion();
          res := res || 'FAIL (20) prepare_account_deletion went through for a lender with an item that is out' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || '(20) prepare_account_deletion refuses a lender with an item that is out (' || left(sqlerrm, 18) || ')' || E'\n'; end;
    begin perform public.delete_my_account();
          res := res || 'FAIL (20) delete_my_account went through for a lender with an item that is out' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || '(20) delete_my_account refuses a lender with an item that is out too (' || left(sqlerrm, 18) || ')' || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) after the refusals nothing changed for a lender with an item that is out (loans, items)%s', case when (select status::text from public.loans where id = pd_la3) = 'handed_off' and (select status::text from public.loans where id = pd_lb3) = 'requested' and (select status::text from public.items where id = pd_ia3) = 'on_loan' and (select status::text from public.items where id = pd_ib3) = 'available' and exists (select 1 from public.profiles where id = pd_u3) then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u4, 'role', 'authenticated')::text, true);
    begin perform public.prepare_account_deletion();
          res := res || 'FAIL (20) prepare_account_deletion went through for a borrower within 30 days of the hand-off' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || '(20) prepare_account_deletion refuses a borrower within 30 days of the hand-off (' || left(sqlerrm, 18) || ')' || E'\n'; end;
    begin perform public.delete_my_account();
          res := res || 'FAIL (20) delete_my_account went through for a borrower within 30 days of the hand-off' || E'\n';
    exception when others then res := res || case when sqlerrm like 'loan_in_progress%' then 'ok   ' else 'FAIL ' end || '(20) delete_my_account refuses a borrower within 30 days of the hand-off too (' || left(sqlerrm, 18) || ')' || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) after the refusals nothing changed for a borrower within 30 days of the hand-off (loans, items)%s', case when (select status::text from public.loans where id = pd_lg4) = 'handed_off' and (select status::text from public.loans where id = pd_lh4) = 'requested' and (select status::text from public.items where id = pd_ie4) = 'available' and exists (select 1 from public.profiles where id = pd_u4) then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u5, 'role', 'authenticated')::text, true);
    begin perform public.prepare_account_deletion();
          res := res || 'ok   (20) prepare_account_deletion works for a borrower whose hand-off is older than 30 days' || E'\n';
    exception when others then res := res || 'FAIL (20) prepare_account_deletion refused an old hand-off: ' || left(sqlerrm, 40) || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) for that borrower the handed-off loan is left alone and the own listing is hidden%s', case when (select status::text from public.loans where id = pd_lg5) = 'handed_off' and (select status::text from public.items where id = pd_ie5) = 'hidden' then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u5, 'role', 'authenticated')::text, true);
    begin perform public.delete_my_account();
          res := res || 'ok   (20) delete_my_account works for the same borrower' || E'\n';
    exception when others then res := res || 'FAIL (20) delete_my_account refused an old hand-off: ' || left(sqlerrm, 40) || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) the old hand-off stays handed_off with the borrower removed after the deletion%s', case when not exists (select 1 from public.profiles where id = pd_u5) and (select status::text from public.loans where id = pd_lg5) = 'handed_off' and (select borrower_id from public.loans where id = pd_lg5) is null then 'ok  ' else 'FAIL' end, E'\n');
    -- subject 1: prepare; subject 2: delete_my_account; the loan outcomes must match
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u1, 'role', 'authenticated')::text, true);
    perform public.prepare_account_deletion();
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select string_agg(status::text, ',' order by item_title) into pd_sig1 from public.loans where id in (pd_la1, pd_lb1, pd_lc1, pd_ld1);
    res := res || format('%s (20) prepare closes the loans as expected: the own requested one declined, every other open one cancelled (%s)%s', case when pd_sig1 = pd_exp then 'ok  ' else 'FAIL' end, pd_sig1, E'\n');
    res := res || format('%s (20) prepare hides all four of the caller''s listings (the ones with loans and the free one); nothing is deleted%s', case when (select count(*) from public.items where owner_id = pd_u1 and status = 'hidden') = 4 and (select count(*) from public.items where owner_id = pd_u1) = 4 then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (20) the account is still there, and the other people''s listings (C, D) are back to available, not hidden%s', case when exists (select 1 from public.profiles where id = pd_u1) and (select status::text from public.items where id = pd_ic1) = 'available' and (select status::text from public.items where id = pd_id1) = 'available' then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u1, 'role', 'authenticated')::text, true);
    begin perform public.prepare_account_deletion();
          res := res || 'ok   (20) prepare_account_deletion can be called again' || E'\n';
    exception when others then res := res || 'FAIL (20) the second prepare_account_deletion call failed: ' || left(sqlerrm, 40) || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select string_agg(status::text, ',' order by item_title) into pd_sig1 from public.loans where id in (pd_la1, pd_lb1, pd_lc1, pd_ld1);
    res := res || format('%s (20) the second call changed nothing (idempotent)%s', case when pd_sig1 = pd_exp and (select count(*) from public.items where owner_id = pd_u1 and status = 'hidden') = 4 then 'ok  ' else 'FAIL' end, E'\n');
    select string_agg(status::text, ',' order by item_title) into pd_sig2 from public.loans where id in (pd_la2, pd_lb2, pd_lc2, pd_ld2);
    res := res || format('%s (20) subject 2, who did nothing yet, is untouched by what subject 1 did%s', case when pd_sig2 = 'requested,approved,requested,approved' and (select count(*) from public.items where owner_id = pd_u2 and status <> 'hidden') = 3 then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u2, 'role', 'authenticated')::text, true);
    perform public.delete_my_account();
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select string_agg(status::text, ',' order by item_title) into pd_sig2 from public.loans where id in (pd_la2, pd_lb2, pd_lc2, pd_ld2);
    res := res || format('%s (20) delete_my_account closes the same loans the same way as prepare (same outcome), and removes the account and the listings (%s)%s', case when pd_sig2 = pd_exp and pd_sig2 = pd_sig1 and not exists (select 1 from public.profiles where id = pd_u2) and not exists (select 1 from public.items where owner_id = pd_u2) then 'ok  ' else 'FAIL' end, pd_sig2, E'\n');
    -- queue offers: prepare must leave no open offer on the caller's listings, and the people who only wait keep their place
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into auth.users (id, email, raw_user_meta_data) values
      (pd_u6, 'pd-u6@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_z6, 'pd-z6@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_r1, 'pd-r1@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_r2, 'pd-r2@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_s1, 'pd-s1@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_s2, 'pd-s2@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (pd_t1, 'pd-t1@test.invalid', jsonb_build_object('over_18_confirmed', true));
    -- QA: an approved loan, two people waiting (R1 first). QB: S1 holds the offer and claimed it with a request, S2 waits behind. QC: hidden item with a standing offer for T1
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u6,'QA item','camping',true,10,'Toronto',array[pd_u6::text||'/seed/a.jpg']) returning id into pd_qa;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u6,'QB item','camping',true,10,'Toronto',array[pd_u6::text||'/seed/a.jpg']) returning id into pd_qb;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (pd_u6,'QC item','camping',true,10,'Toronto',array[pd_u6::text||'/seed/a.jpg']) returning id into pd_qc;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_qa,pd_z6,true,10,false) returning id into pd_lqa;
    alter table public.loans disable trigger loans_before_update;     -- console status move, see above
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lqa;
    alter table public.loans enable trigger loans_before_update;
    insert into public.queue_entries (item_id,user_id,status) values (pd_qa,pd_r1,'waiting');
    insert into public.queue_entries (item_id,user_id,status) values (pd_qa,pd_r2,'waiting');
    alter table public.queue_entries disable trigger queue_guard;
    update public.queue_entries set created_at = now() - interval '1 hour' where user_id = pd_r1 and item_id = pd_qa;
    alter table public.queue_entries enable trigger queue_guard;
    insert into public.queue_entries (item_id,user_id,status) values (pd_qb,pd_s1,'waiting');
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (pd_qb,pd_s1,true,10,false) returning id into pd_lqb;
    insert into public.queue_entries (item_id,user_id,status) values (pd_qb,pd_s2,'waiting');
    insert into public.queue_entries (item_id,user_id,status) values (pd_qc,pd_t1,'waiting');
    update public.items set status = 'hidden' where id = pd_qc;
    res := res || format('%s (20) set up: S1 holds an offer and has a request on QB, T1 holds an offer on a hidden QC, R1 and R2 wait on QA%s', case when (select status::text from public.queue_entries where user_id = pd_s1 and item_id = pd_qb) = 'offered' and (select status::text from public.queue_entries where user_id = pd_s2 and item_id = pd_qb) = 'waiting' and (select status::text from public.queue_entries where user_id = pd_t1 and item_id = pd_qc) = 'offered' and (select status::text from public.queue_entries where user_id = pd_r1 and item_id = pd_qa) = 'waiting' and (select status::text from public.loans where id = pd_lqb) = 'requested' then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u6, 'role', 'authenticated')::text, true);
    perform public.prepare_account_deletion();
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) no offer is left open on any of the caller''s listings%s', case when not exists (select 1 from public.queue_entries q join public.items i on i.id = q.item_id where i.owner_id = pd_u6 and q.status = 'offered') then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (20) all three listings are hidden, the approved loan is cancelled and the request is declined%s', case when (select count(*) from public.items where owner_id = pd_u6 and status = 'hidden') = 3 and (select status::text from public.loans where id = pd_lqa) = 'cancelled' and (select status::text from public.loans where id = pd_lqb) = 'declined' then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (20) the request that came from an offer was declined without offering the item to the next person (S2 still waits)%s', case when (select status::text from public.queue_entries where user_id = pd_s2 and item_id = pd_qb) = 'waiting' and (select status::text from public.queue_entries where user_id = pd_s1 and item_id = pd_qb) in ('cancelled','expired') then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (20) the approved loan was cancelled: the offer that started at that moment was ended (R1 expired, R2 keeps the place)%s', case when (select status::text from public.queue_entries where user_id = pd_r2 and item_id = pd_qa) = 'waiting' and (select status::text from public.queue_entries where user_id = pd_r1 and item_id = pd_qa) = 'expired' then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (20) a standing offer on an already hidden listing was ended too%s', case when (select status::text from public.queue_entries where user_id = pd_t1 and item_id = pd_qc) = 'expired' then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_u6, 'role', 'authenticated')::text, true);
    perform public.prepare_account_deletion();
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) calling prepare again changes nothing in the queues%s', case when (select status::text from public.queue_entries where user_id = pd_s2 and item_id = pd_qb) = 'waiting' and (select status::text from public.queue_entries where user_id = pd_r2 and item_id = pd_qa) = 'waiting' and not exists (select 1 from public.queue_entries q join public.items i on i.id = q.item_id where i.owner_id = pd_u6 and q.status = 'offered') then 'ok  ' else 'FAIL' end, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', pd_n, 'role', 'authenticated')::text, true);
    begin perform public.prepare_account_deletion();
          res := res || 'ok   (20) prepare_account_deletion for a person with no loans and no listings does nothing' || E'\n';
    exception when others then res := res || 'FAIL (20) prepare_account_deletion failed for a person with nothing: ' || left(sqlerrm, 40) || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (20) other people''s listings and loans are not affected by anyone else''s call (bystander, and the earlier refused cases)%s', case when (select status::text from public.items where id = pd_iy) = 'available' and (select status::text from public.loans where id = pd_ly) = 'requested' and (select status::text from public.items where id = pd_ia3) = 'on_loan' and (select count(*) from public.items where owner_id = pd_u3 and status = 'hidden') = 0 then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.prepare_account_deletion();
          res := res || 'FAIL (20) prepare_account_deletion ran without a signed-in person' || E'\n';
    exception when others then res := res || case when sqlerrm like 'not signed in%' then 'ok   ' else 'FAIL ' end || '(20) prepare_account_deletion needs a signed-in person (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    res := res || format('%s (20) prepare_account_deletion: security definer, fixed search path, executable by authenticated and not by anon%s',
      case when (select prosecdef and proconfig::text like '%search_path%' from pg_proc where oid = 'public.prepare_account_deletion()'::regprocedure)
                and has_function_privilege('authenticated', 'public.prepare_account_deletion()', 'execute')
                and not has_function_privilege('anon', 'public.prepare_account_deletion()', 'execute') then 'ok  ' else 'FAIL' end, E'\n');
  exception when others then
    res := res || 'FAIL (20) the group stopped early: ' || left(sqlerrm, 120) || E'\n';
  end;
  end if;

  -- ===================================================== 23: item locations (own scenario in an empty ocean area: privacy, derivation, set_item_location, meeting place, map_points, quota, account deletion)
  -- The 05/20 account-deletion checks for these tables are the last part of this group (they need 23's tables).
  if not has23 then
    res := res || 'INFO 23-item-locations not applied yet: location tests skipped' || E'\n';
  else
  begin
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into auth.users (id, email, raw_user_meta_data) values
      (lc_p, 'lc-p@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (lc_q, 'lc-q@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (lc_r, 'lc-r@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (lc_s, 'lc-s@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (lc_d, 'lc-d@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (lc_e, 'lc-e@test.invalid', jsonb_build_object('over_18_confirmed', true));
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_p,'LC tent','camping',true,10,'Seed area',array[lc_p::text||'/seed/a.jpg']) returning id into lc_i1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,is_free,fee_amount,fee_period,city,photos) values (lc_p,'LC paid','camping',true,10,false,5,'day','Seed area',array[lc_p::text||'/seed/a.jpg']) returning id into lc_i2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_p,'LC 100%_off lens','cameras',true,10,'Seed area',array[lc_p::text||'/seed/a.jpg']) returning id into lc_i3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos,status) values (lc_p,'LC hidden','camping',true,10,'Seed area',array[lc_p::text||'/seed/a.jpg'],'hidden') returning id into lc_i4;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_r,'LC other owner','camping',true,10,'Seed area',array[lc_r::text||'/seed/a.jpg']) returning id into lc_i5;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_p,'LC no location','camping',true,10,'Seed area',array[lc_p::text||'/seed/a.jpg']) returning id into lc_i6;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_p,'LC lend','camping',true,10,'Seed area',array[lc_p::text||'/seed/a.jpg']) returning id into lc_i7;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_d,'LC deleter item','camping',true,10,'Seed area',array[lc_d::text||'/seed/a.jpg']) returning id into lc_id_d;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (lc_e,'LC preparer item','camping',true,10,'Seed area',array[lc_e::text||'/seed/a.jpg']) returning id into lc_id_e;
    update public.items set description = 'carries a waterproof case' where id = lc_i5;

    -- ---------------------------------------------------- 23b derivation, 23c cell and set_item_location (as lc_p)
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    select count(*) into n from public.items where id in (lc_i1, lc_i2, lc_i3, lc_i4, lc_i5, lc_i6, lc_i7) and approx_lat is not null;
    res := res || format('%s (23) a listing without a location has no public point%s', case when n=0 then 'ok  ' else 'FAIL' end, E'\n');
    select * into lc_cell from public.item_location_cell('1 Zebra Crossing Road, Oceania', 10.123456, -150.123456);
    select o.u_lat, o.u_lng into lc_ulat, lc_ulng from public.location_offsets o where o.owner_id = lc_p;
    res := res || format('%s (23) the first use draws the lender''s secret offset, inside -0.5 .. 0.5 (%s, %s)%s',
      case when lc_ulat >= -0.5 and lc_ulat < 0.5 and lc_ulng >= -0.5 and lc_ulng < 0.5 then 'ok  ' else 'FAIL' end, lc_ulat, lc_ulng, E'\n');
    lc_xlat := round(10.123456 / 0.01 + lc_ulat) * 0.01;
    lc_xlng := round(-150.123456 / 0.01 + lc_ulng) * 0.01;
    res := res || format('%s (23) the fine cell is round(point / 0.01 + offset) * 0.01 (%s, %s), at most one step from the point, at most 2 decimals%s',
      case when lc_cell.lat = lc_xlat and lc_cell.lng = lc_xlng and abs(lc_cell.lat - 10.123456) <= 0.0101 and abs(lc_cell.lng + 150.123456) <= 0.0101
                and scale(lc_cell.lat) <= 2 and scale(lc_cell.lng) <= 2 then 'ok  ' else 'FAIL' end, lc_cell.lat, lc_cell.lng, E'\n');
    lc_xlat := round(10.123456 / 0.05 + lc_ulat) * 0.05;
    lc_xlng := round(-150.123456 / 0.05 + lc_ulng) * 0.05;
    res := res || format('%s (23) the wide cell is round(point / 0.05 + offset) * 0.05 (%s, %s), at most 2 decimals%s',
      case when lc_cell.wide_lat = lc_xlat and lc_cell.wide_lng = lc_xlng and abs(lc_cell.wide_lat - 10.123456) <= 0.0501 and abs(lc_cell.wide_lng + 150.123456) <= 0.0501
                and scale(lc_cell.wide_lat) <= 2 and scale(lc_cell.wide_lng) <= 2 then 'ok  ' else 'FAIL' end, lc_cell.wide_lat, lc_cell.wide_lng, E'\n');
    select * into lc_ap from public.set_item_location(lc_i1, '1 Zebra Crossing Road, Oceania (side door)', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
    res := res || format('%s (23) set_item_location returns the public cell of the item%s',
      case when lc_ap.approx_lat = lc_cell.lat and lc_ap.approx_lng = lc_cell.lng and lc_ap.approx_step = 0.01 then 'ok  ' else 'FAIL' end, E'\n');
    select count(*) into n from public.items i join public.item_locations lo on lo.item_id = i.id
     where i.id = lc_i1 and i.approx_lat = lc_cell.lat and i.approx_lng = lc_cell.lng and i.approx_step = 0.01 and i.city = 'Oceania test area'
       and lo.address = '1 Zebra Crossing Road, Oceania (side door)' and lo.lat = 10.123456 and lo.lng = -150.123456 and not lo.wide;
    res := res || format('%s (23) the item row carries the cell and the area label, the private row the exact address and point%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    -- the same spot saved again (another address text) gives the same cell and does not touch items.updated_at
    alter table public.items disable trigger items_updated_at;
    update public.items set updated_at = timestamptz '2001-01-01 00:00:00+00' where id = lc_i1;
    alter table public.items enable trigger items_updated_at;
    select * into lc_cell2 from public.item_location_cell('Zebra Crossing, Oceania, back gate', 10.123456, -150.123456);
    perform public.set_item_location(lc_i1, 'Zebra Crossing, Oceania, back gate', 10.123456, -150.123456, false, 'Oceania test area', lc_cell2.lat, lc_cell2.lng);
    select count(*) into n from public.items where id = lc_i1 and updated_at = timestamptz '2001-01-01 00:00:00+00' and approx_lat = lc_cell.lat and approx_lng = lc_cell.lng;
    res := res || format('%s (23) the same owner and spot give the same cell on every save, and a save inside the cell leaves items.updated_at alone%s',
      case when n=1 and lc_cell2.lat = lc_cell.lat and lc_cell2.lng = lc_cell.lng then 'ok  ' else 'FAIL' end, E'\n');
    -- a client can never write the public columns
    set local role authenticated;
    update public.items set approx_lat = 1.11, approx_lng = 2.22, approx_step = 0.05 where id = lc_i1;
    get diagnostics lc_k = row_count;
    reset role;
    select count(*) into n from public.items where id = lc_i1 and approx_lat = lc_cell.lat and approx_lng = lc_cell.lng and approx_step = 0.01;
    res := res || format('%s (23) approx values sent in an update are replaced by the database (%s row updated)%s', case when n=1 and lc_k=1 then 'ok  ' else 'FAIL' end, lc_k, E'\n');
    begin
      insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos,approx_lat,approx_lng,approx_step)
        values (lc_p,'LC probe','camping',true,10,'x',array[lc_p::text||'/seed/a.jpg'],5.55,6.66,0.05) returning id into lc_pid;
      select count(*) into n from public.items where id = lc_pid and approx_lat is null and approx_lng is null and approx_step is null;
      raise exception 'probe_done';
    exception when others then
      res := res || format('%s (23) approx values sent in an insert are replaced by NULL (%s)%s', case when sqlerrm = 'probe_done' and n=1 then 'ok  ' else 'FAIL' end, left(sqlerrm, 30), E'\n');
    end;
    -- two lenders at one spot have independent offsets
    perform set_config('request.jwt.claims', json_build_object('sub', lc_r, 'role', 'authenticated')::text, true);
    select * into lc_cell2 from public.item_location_cell('Harbour Road 9, Oceania', 10.123456, -150.123456);
    select o.u_lat, o.u_lng into lc_ulat2, lc_ulng2 from public.location_offsets o where o.owner_id = lc_r;
    res := res || format('%s (23) another lender gets an independent offset and the cell of their own grid%s',
      case when (lc_ulat2 <> lc_ulat or lc_ulng2 <> lc_ulng) and lc_cell2.lat = round(10.123456 / 0.01 + lc_ulat2) * 0.01 and lc_cell2.lng = round(-150.123456 / 0.01 + lc_ulng2) * 0.01 then 'ok  ' else 'FAIL' end, E'\n');
    perform public.set_item_location(lc_i5, 'Harbour Road 9, Oceania', 10.123456, -150.123456, false, 'Other bay', lc_cell2.lat, lc_cell2.lng);
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    -- poles and the antimeridian stay in range
    lc_lats := array[89.999999, -89.999999, 0, 0, 89.999999, -89.999999];
    lc_lngs := array[179.999999, -179.999999, 180, -180, -179.999999, 179.999999];
    lc_bad := 0;
    for lc_j in 1 .. 6 loop
      select * into lc_cell2 from public.item_location_cell('Edge ' || lc_j, lc_lats[lc_j], lc_lngs[lc_j]);
      if not (lc_cell2.lat between -90 and 90 and lc_cell2.lng between -180 and 180 and lc_cell2.wide_lat between -90 and 90 and lc_cell2.wide_lng between -180 and 180
              and scale(lc_cell2.lat) <= 2 and scale(lc_cell2.lng) <= 2 and scale(lc_cell2.wide_lat) <= 2 and scale(lc_cell2.wide_lng) <= 2) then
        lc_bad := lc_bad + 1;
      end if;
    end loop;
    res := res || format('%s (23) cells at the poles and at the antimeridian stay inside -90..90 and -180..180 (%s bad of 6)%s', case when lc_bad=0 then 'ok  ' else 'FAIL' end, lc_bad, E'\n');
    -- a point exactly on the 0.01 and 0.05 grids is not published as itself
    select * into lc_cell2 from public.item_location_cell('Grid Corner 1', 11.5, -151.5);
    res := res || format('%s (23) a point exactly on the grids is moved by one step, not published as itself (fine %s, %s; wide %s, %s)%s',
      case when lc_cell2.lat <> 11.5 and lc_cell2.lng <> -151.5 and lc_cell2.wide_lat <> 11.5 and lc_cell2.wide_lng <> -151.5
                and abs(lc_cell2.lat - 11.5) <= 0.0101 and abs(lc_cell2.lng + 151.5) <= 0.0101
                and abs(lc_cell2.wide_lat - 11.5) <= 0.0501 and abs(lc_cell2.wide_lng + 151.5) <= 0.0501 then 'ok  ' else 'FAIL' end,
      lc_cell2.lat, lc_cell2.lng, lc_cell2.wide_lat, lc_cell2.wide_lng, E'\n');
    begin
      select * into lc_cell2 from public.item_location_cell('Pole Station', 89.999999, 179.999999);
      select * into lc_ap from public.set_item_location(lc_i6, 'Pole Station', 89.999999, 179.999999, true, 'Pole', lc_cell2.wide_lat, lc_cell2.wide_lng);
      select count(*) into n from public.items where id = lc_i6 and approx_lat <= 90 and approx_lng between -180 and 180 and approx_step = 0.05;
      raise exception 'probe_done';
    exception when others then
      res := res || format('%s (23) a wide listing at the pole is saved and stays in range (%s)%s', case when sqlerrm = 'probe_done' and n=1 then 'ok  ' else 'FAIL' end, left(sqlerrm, 40), E'\n');
    end;
    -- deleting the location clears the public cell; deleting the item cascades without an error
    begin
      select * into lc_cell2 from public.item_location_cell('Cascade Lane 1', 11.5, -151.5);
      perform public.set_item_location(lc_i6, 'Cascade Lane 1', 11.5, -151.5, false, 'Cascade', lc_cell2.lat, lc_cell2.lng);
      delete from public.item_locations where item_id = lc_i6;
      select count(*) into n from public.items where id = lc_i6 and approx_lat is null and approx_lng is null and approx_step is null;
      raise exception 'probe_done';
    exception when others then
      res := res || format('%s (23) deleting the location clears the public cell (%s)%s', case when sqlerrm = 'probe_done' and n=1 then 'ok  ' else 'FAIL' end, left(sqlerrm, 40), E'\n');
    end;
    begin
      select * into lc_cell2 from public.item_location_cell('Cascade Lane 1', 11.5, -151.5);
      perform public.set_item_location(lc_i6, 'Cascade Lane 1', 11.5, -151.5, false, 'Cascade', lc_cell2.lat, lc_cell2.lng);
      delete from public.items where id = lc_i6;
      select count(*) into n from public.item_locations where item_id = lc_i6;
      raise exception 'probe_done';
    exception when others then
      res := res || format('%s (23) deleting the item removes its private location without an error (%s)%s', case when sqlerrm = 'probe_done' and n=0 then 'ok  ' else 'FAIL' end, left(sqlerrm, 40), E'\n');
    end;

    -- ---------------------------------------------------- 23c errors and the reuse rule
    begin perform public.set_item_location(lc_i1, 'Zebra Crossing, Oceania, back gate', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'ok   (23) the owner can save the location again' || E'\n';
    exception when others then res := res || 'FAIL (23) the owner could not save: ' || left(sqlerrm, 60) || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'Zebra Crossing, Oceania, back gate', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat + 0.01, lc_cell.lng);
          res := res || 'FAIL (23) a label for another cell was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'area_cell_changed%' then 'ok   ' else 'FAIL ' end || '(23) a label made for another cell is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'SHOULD NOT STICK, Oceania', 10.123456, -150.123456, false, 'SHOULD NOT STICK', lc_cell.lat, lc_cell.lng + 0.01);
          res := res || 'FAIL (23) a wrong cell was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'area_cell_changed%' then 'ok   ' else 'FAIL ' end || '(23) a wrong cell is refused too (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    select count(*) into n from public.items i join public.item_locations lo on lo.item_id = i.id
     where i.id = lc_i1 and i.city = 'Oceania test area' and lo.address = 'Zebra Crossing, Oceania, back gate';
    res := res || format('%s (23) a refused save changes neither the label nor the location (atomic)%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, -150.123456, false, '', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) an empty label was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'area_invalid%' then 'ok   ' else 'FAIL ' end || '(23) an empty area label is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, -150.123456, false, repeat('x', 81), lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) an 81-character label was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'area_invalid%' then 'ok   ' else 'FAIL ' end || '(23) an 81-character label is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, -150.123456, false, E'two\nlines', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) a label with a line break was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'area_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a label with a line break is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'ab', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) a 2-character address was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'address_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a 2-character address is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, repeat('y', 201), 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) a 201-character address was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'address_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a 201-character address is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, E'door\n5', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) an address with a line break was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'address_invalid%' then 'ok   ' else 'FAIL ' end || '(23) an address with a line break is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', 91, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) latitude 91 was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_invalid%' then 'ok   ' else 'FAIL ' end || '(23) latitude 91 is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, 181, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) longitude 181 was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_invalid%' then 'ok   ' else 'FAIL ' end || '(23) longitude 181 is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', null, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) a NULL latitude was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a NULL latitude is refused (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform * from public.item_location_cell('x', 91, 0);
          res := res || 'FAIL (23) item_location_cell took latitude 91' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_invalid%' then 'ok   ' else 'FAIL ' end || '(23) item_location_cell refuses latitude 91 (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.set_item_location(gen_random_uuid(), 'A fine address', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) an unknown item was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_not_owner%' then 'ok   ' else 'FAIL ' end || '(23) an unknown item id is refused as not yours (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) a stranger changed the location' || E'\n';
    exception when others then res := res || case when sqlerrm like 'location_not_owner%' then 'ok   ' else 'FAIL ' end || '(23) a stranger cannot set the location of somebody else''s item (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    begin perform public.set_item_location(lc_i1, 'A fine address', 10.123456, -150.123456, false, 'Oceania test area', lc_cell.lat, lc_cell.lng);
          res := res || 'FAIL (23) set_item_location worked without a signed-in user' || E'\n';
    exception when others then res := res || case when sqlerrm like 'not_signed_in%' then 'ok   ' else 'FAIL ' end || '(23) set_item_location needs a signed-in user (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform * from public.item_location_cell('x', 1, 1);
          res := res || 'FAIL (23) item_location_cell worked without a signed-in user' || E'\n';
    exception when others then res := res || case when sqlerrm like 'not_signed_in%' then 'ok   ' else 'FAIL ' end || '(23) item_location_cell needs a signed-in user (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    -- reuse rule: the same normalised address within about 200 m gives the stored point; 300 m away does not
    select * into lc_cell2 from public.item_location_cell('  ZEBRA Crossing,  oceania, BACK gate ', 10.123956, -150.123056);
    perform public.set_item_location(lc_i2, '  ZEBRA Crossing,  oceania, BACK gate ', 10.123956, -150.123056, false, 'Oceania test area', lc_cell2.lat, lc_cell2.lng);
    select count(*) into n from public.item_locations lo join public.items i on i.id = lo.item_id
     where lo.item_id = lc_i2 and lo.lat = 10.123456 and lo.lng = -150.123456 and i.approx_lat = lc_cell.lat and i.approx_lng = lc_cell.lng;
    res := res || format('%s (23) the same address (spacing and case aside) within 200 m reuses the stored point and so the same cell%s', case when n=1 and lc_cell2.lat = lc_cell.lat and lc_cell2.lng = lc_cell.lng then 'ok  ' else 'FAIL' end, E'\n');
    select * into lc_cell2 from public.item_location_cell('Zebra Crossing, Oceania, back gate', 10.126456, -150.123456);
    perform public.set_item_location(lc_i7, 'Zebra Crossing, Oceania, back gate', 10.126456, -150.123456, true, 'Oceania test area', lc_cell2.wide_lat, lc_cell2.wide_lng);
    select count(*) into n from public.item_locations lo join public.items i on i.id = lo.item_id
     where lo.item_id = lc_i7 and lo.lat = 10.126456 and lo.lng = -150.123456 and lo.wide and i.approx_step = 0.05 and i.approx_lat = lc_cell2.wide_lat and i.approx_lng = lc_cell2.wide_lng;
    res := res || format('%s (23) the same address 300 m away keeps its own point (wide listing: 0.05 cell)%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    select * into lc_cell2 from public.item_location_cell('Lens Pier 3, Oceania', 10.503, -149.907);
    perform public.set_item_location(lc_i3, 'Lens Pier 3, Oceania', 10.503, -149.907, false, 'Lens bay', lc_cell2.lat, lc_cell2.lng);
    select * into lc_cell2 from public.item_location_cell('Hidden Quay 2, Oceania', 10.604, -149.803);
    perform public.set_item_location(lc_i4, 'Hidden Quay 2, Oceania', 10.604, -149.803, false, 'Hidden bay', lc_cell2.lat, lc_cell2.lng);

    -- ---------------------------------------------------- 23g (25-reuse-excludes-own-row): the reuse comes from the owner's OTHER listings
    -- The probe points lie about 55 m on either side of a fine-cell edge of lc_p's own offset (read here as the table owner, as in 23b):
    -- lc_ta is in cell lc_ek, lc_tb is in cell lc_ek + 1, and they are 111 m apart, so the 200 m reuse rule WOULD join them. A wrong rule
    -- therefore changes the cell every time (no check below passes by luck).
    if to_regprocedure('public.item_location_cell(text, numeric, numeric, uuid)') is null then
      res := res || 'INFO 25-reuse-excludes-own-row not applied: the reuse still includes the listing''s own row (23g skipped)' || E'\n';
    else
      res := res || 'INFO 25-reuse-excludes-own-row applied: 23g runs' || E'\n';
      select o.u_lat into lc_ulat from public.location_offsets o where o.owner_id = lc_p;
      lc_ek := floor(12.3015 / 0.01 + lc_ulat - 0.5);
      lc_ta := round((lc_ek + 0.5 - lc_ulat) * 0.01 - 0.0005, 6);
      lc_tb := round((lc_ek + 0.5 - lc_ulat) * 0.01 + 0.0005, 6);
      begin
        -- a listing with no location yet: the preview without p_item, with p_item null and with the listing's id are one cell (cell lc_ek), and the save is it
        select * into lc_cell3 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234);
        select * into lc_cell4 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234, null);
        select * into lc_cell2 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234, lc_i6);
        res := res || format('%s (23g) the preview is one cell (%s) with three arguments, with p_item null and with the id of a listing that has no location%s',
          case when (lc_cell3.lat, lc_cell3.lng, lc_cell3.wide_lat, lc_cell3.wide_lng) = (lc_cell4.lat, lc_cell4.lng, lc_cell4.wide_lat, lc_cell4.wide_lng)
                and (lc_cell3.lat, lc_cell3.lng, lc_cell3.wide_lat, lc_cell3.wide_lng) = (lc_cell2.lat, lc_cell2.lng, lc_cell2.wide_lat, lc_cell2.wide_lng)
                and lc_cell3.lat = lc_ek * 0.01 then 'ok  ' else 'FAIL' end, lc_cell3.lat, E'\n');
        perform public.set_item_location(lc_i6, 'Tune Street 1, Oceania', lc_ta, -152.301234, false, 'Tune area', lc_cell3.lat, lc_cell3.lng);
        select count(*) into n from public.items i join public.item_locations lo on lo.item_id = i.id
         where i.id = lc_i6 and i.approx_lat = lc_ek * 0.01 and lo.lat = lc_ta and lo.lng = -152.301234;
        res := res || format('%s (23g) the preview equals the save for a new listing (the item carries cell %s, the exact point %s is stored)%s', case when n=1 then 'ok  ' else 'FAIL' end, lc_ek * 0.01, lc_ta, E'\n');
        -- fine-tune the pin of the same listing by 111 m, across the cell edge: the new point and the new cell are taken as chosen
        select * into lc_cell2 from public.item_location_cell('Tune Street 1, Oceania', lc_tb, -152.301234, lc_i6);
        perform public.set_item_location(lc_i6, 'Tune Street 1, Oceania', lc_tb, -152.301234, false, 'Tune area', lc_cell2.lat, lc_cell2.lng);
        select count(*) into n from public.items i join public.item_locations lo on lo.item_id = i.id
         where i.id = lc_i6 and lo.lat = lc_tb and lo.lng = -152.301234 and i.approx_lat = (lc_ek + 1) * 0.01 and i.approx_lat = lc_cell2.lat and i.approx_lng = lc_cell2.lng;
        res := res || format('%s (23g) a fine-tune of the listing''s own pin by 111 m across a cell edge is stored as chosen (point %s, cell %s) and the preview with p_item equals the save%s', case when n=1 then 'ok  ' else 'FAIL' end, lc_tb, (lc_ek + 1) * 0.01, E'\n');
        -- without p_item the preview counts every listing of the owner (the view of a NEW listing): back at lc_ta it snaps to the stored lc_tb, cell lc_ek + 1
        select * into lc_cell3 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234);
        res := res || format('%s (23g) without p_item the preview counts every listing of the owner: the point 111 m below the stored one gives the stored one''s cell %s, not its own cell %s%s',
          case when lc_cell3.lat = (lc_ek + 1) * 0.01 then 'ok  ' else 'FAIL' end, (lc_ek + 1) * 0.01, lc_ek * 0.01, E'\n');
        -- another listing of the same owner at the same address (spacing and case aside) is snapped to the first one's point: one public cell, though its own pin is across the edge
        select * into lc_cell3 from public.item_location_cell('  TUNE street 1,  oceania ', lc_ta, -152.301234, lc_i4);
        perform public.set_item_location(lc_i4, '  TUNE street 1,  oceania ', lc_ta, -152.301234, false, 'Tune area', lc_cell3.lat, lc_cell3.lng);
        select count(*) into n from public.item_locations lo join public.items i on i.id = lo.item_id
         where lo.item_id = lc_i4 and lo.lat = lc_tb and lo.lng = -152.301234 and i.approx_lat = (lc_ek + 1) * 0.01;
        res := res || format('%s (23g) a second listing at the same address is snapped to the first one''s point %s and so to the same cell %s although its own pin was across the edge%s', case when n=1 then 'ok  ' else 'FAIL' end, lc_tb, (lc_ek + 1) * 0.01, E'\n');
        -- the other way round: with two listings at one address a pin moved on one of them snaps to the other (the documented limit)
        select * into lc_cell3 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234, lc_i6);
        perform public.set_item_location(lc_i6, 'Tune Street 1, Oceania', lc_ta, -152.301234, false, 'Tune area', lc_cell3.lat, lc_cell3.lng);
        select count(*) into n from public.item_locations lo join public.items i on i.id = lo.item_id
         where lo.item_id = lc_i6 and lo.lat = lc_tb and i.approx_lat = (lc_ek + 1) * 0.01;
        res := res || format('%s (23g) with two listings at one address a pin moved on one of them snaps to the other (the documented limit; change the address text to part them)%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
        -- another person's listing id in p_item changes nothing and shows nothing (here the three-argument answer is the snapped cell lc_ek + 1)
        select * into lc_cell3 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234);
        select * into lc_cell4 from public.item_location_cell('Tune Street 1, Oceania', lc_ta, -152.301234, lc_i5);
        res := res || format('%s (23g) the id of somebody else''s listing in p_item gives the same answer as no id%s',
          case when (lc_cell3.lat, lc_cell3.lng, lc_cell3.wide_lat, lc_cell3.wide_lng) = (lc_cell4.lat, lc_cell4.lng, lc_cell4.wide_lat, lc_cell4.wide_lng)
                and lc_cell3.lat = (lc_ek + 1) * 0.01 then 'ok  ' else 'FAIL' end, E'\n');
        raise exception 'probe_done';
      exception when others then
        if sqlerrm <> 'probe_done' then res := res || 'FAIL (23g) the reuse tests stopped early: ' || left(sqlerrm, 120) || E'\n'; end if;
      end;
      -- signatures and grants of 25
      select count(*) into n from pg_proc where pronamespace = 'public'::regnamespace and proname in ('item_location_cell', '_resolve_location', 'set_item_location');
      res := res || format('%s (23g) item_location_cell, _resolve_location and set_item_location exist once each (%s), the three-argument forms are gone%s',
        case when n=3 and to_regprocedure('public.item_location_cell(text, numeric, numeric)') is null
                      and to_regprocedure('public._resolve_location(uuid, text, numeric, numeric)') is null then 'ok  ' else 'FAIL' end, n, E'\n');
      res := res || format('%s (23g) item_location_cell(…, p_item) is for authenticated only; _resolve_location is for nobody%s',
        case when has_function_privilege('authenticated', 'public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure, 'execute')
                  and not has_function_privilege('anon', 'public.item_location_cell(text, numeric, numeric, uuid)'::regprocedure, 'execute')
                  and not has_function_privilege('authenticated', 'public._resolve_location(uuid, text, numeric, numeric, uuid)'::regprocedure, 'execute')
                  and not has_function_privilege('anon', 'public._resolve_location(uuid, text, numeric, numeric, uuid)'::regprocedure, 'execute')
                  and has_function_privilege('authenticated', 'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'::regprocedure, 'execute')
                  and not has_function_privilege('anon', 'public.set_item_location(uuid, text, numeric, numeric, boolean, text, numeric, numeric)'::regprocedure, 'execute')
             then 'ok  ' else 'FAIL' end, E'\n');
    end if;

    -- ---------------------------------------------------- 23a privacy and grants
    reset role;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    select count(*) into n from public.item_locations where item_id in (lc_i1, lc_i2, lc_i3, lc_i4, lc_i7);
    res := res || format('%s (23) five listings of lc_p have a private location row (%s)%s', case when n=5 then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    select count(*) into n from public.item_locations where item_id in (lc_i1, lc_i2, lc_i3, lc_i4, lc_i7);
    res := res || format('%s (23) the owner reads their own location rows (%s, want 5)%s', case when n=5 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, 'Direct Road 1', 1, 1);
          res := res || 'FAIL (23) the owner inserted a location directly' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) the owner cannot insert a location directly (' || sqlstate || ')' || E'\n'; end;
    begin update public.item_locations set address = 'Hacked Road 1' where item_id = lc_i1;
          res := res || 'FAIL (23) the owner updated a location directly' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) the owner cannot update a location directly (' || sqlstate || ')' || E'\n'; end;
    begin delete from public.item_locations where item_id = lc_i1;
          res := res || 'FAIL (23) the owner deleted a location directly' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) the owner cannot delete a location directly (' || sqlstate || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select count(*) into n from public.item_locations;
    res := res || format('%s (23) a stranger sees no location rows (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.items i left join public.item_locations lo on lo.item_id = i.id where i.id in (lc_i1, lc_i2) and lo.item_id is not null;
    res := res || format('%s (23) joining items to item_locations gives a stranger nothing (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    foreach lc_t in array array['location_offsets', 'loan_meeting_places', 'geocode_usage', 'geocode_budget'] loop
      begin execute format('select count(*) from public.%I', lc_t);
            res := res || 'FAIL (23) authenticated read ' || lc_t || E'\n';
      exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) authenticated cannot read ' || lc_t || ' (' || sqlstate || ')' || E'\n'; end;
    end loop;
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    foreach lc_t in array array['item_locations', 'location_offsets', 'loan_meeting_places', 'geocode_usage', 'geocode_budget'] loop
      lc_bad := 0;
      begin execute format('select count(*) from public.%I', lc_t); exception when others then if sqlstate = '42501' then lc_bad := lc_bad + 1; end if; end;
      begin execute format('insert into public.%I default values', lc_t); exception when others then if sqlstate = '42501' then lc_bad := lc_bad + 1; end if; end;
      begin execute format('delete from public.%I', lc_t); exception when others then if sqlstate = '42501' then lc_bad := lc_bad + 1; end if; end;
      res := res || format('%s (23) anon gets permission denied for select, insert and delete on %s (%s of 3)%s', case when lc_bad=3 then 'ok  ' else 'FAIL' end, lc_t, lc_bad, E'\n');
    end loop;
    reset role;
    res := res || format('%s (23) none of the five tables is open to anon, and authenticated holds only SELECT on item_locations%s',
      case when not exists (select 1 from unnest(array['item_locations','location_offsets','loan_meeting_places','geocode_usage','geocode_budget']) as tb(tbl)
                            where has_table_privilege('anon','public.'||tb.tbl,'select,insert,update,delete,truncate,references,trigger,maintain')
                               or has_table_privilege('authenticated','public.'||tb.tbl,'insert,update,delete,truncate,references,trigger,maintain')
                               or (tb.tbl <> 'item_locations' and has_table_privilege('authenticated','public.'||tb.tbl,'select'))) then 'ok  ' else 'FAIL' end, E'\n');
    begin update public.item_locations set item_id = lc_i6 where item_id = lc_i1;
          res := res || 'FAIL (23) item_id was changed' || E'\n';
    exception when others then res := res || case when sqlerrm like 'item_locations.item_id is immutable%' then 'ok   ' else 'FAIL ' end || '(23) item_locations.item_id is immutable (' || left(sqlerrm, 30) || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, 'Check Road 1', 91, 0);
          res := res || 'FAIL (23) latitude 91 was stored' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(23) the table refuses latitude 91 (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, 'Check Road 1', 0, 181);
          res := res || 'FAIL (23) longitude 181 was stored' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(23) the table refuses longitude 181 (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, 'ab', 1, 1);
          res := res || 'FAIL (23) a 2-character address was stored' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(23) the table refuses a 2-character address (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, repeat('z', 201), 1, 1);
          res := res || 'FAIL (23) a 201-character address was stored' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(23) the table refuses a 201-character address (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, E'Line\nbreak', 1, 1);
          res := res || 'FAIL (23) an address with a line break was stored' || E'\n';
    exception when others then res := res || case when sqlstate = '23514' then 'ok   ' else 'FAIL ' end || '(23) the table refuses an address with a line break (' || sqlstate || ')' || E'\n'; end;
    begin insert into public.item_locations (item_id, address, lat, lng) values (lc_i6, 'Rounding Road 1', 10.1234567, -150.1234567);
          select count(*) into n from public.item_locations where item_id = lc_i6 and lat = 10.123457 and lng = -150.123457;
          raise exception 'probe_done';
    exception when others then res := res || format('%s (23) a point with 7 decimals is stored with 6 (%s)%s', case when sqlerrm = 'probe_done' and n=1 then 'ok  ' else 'FAIL' end, left(sqlerrm, 30), E'\n'); end;

    -- ---------------------------------------------------- 23e map_points (items: i1 i2 i3 i5 i7 have a point; i4 is hidden; i6 has none)
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points() mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points without filters: the five listed items with a point, not the hidden one, not the one without a point%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.ord) into lc_ids from public.map_points() with ordinality as mp(id, title, lat, lng, step, total, ord) where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x desc) from unnest(array[lc_i1, lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points order: created_at desc, then id desc (all test items share one creation time)%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_category => 'camping') mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i2, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points category camping%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_category => 'cameras') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points category cameras%s', case when lc_ids is not distinct from array[lc_i3] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_free => true) mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points Free%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_free => true, p_category => 'camping') mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points Free and camping%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points Ready with nobody queueing: all five%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    insert into public.queue_entries (user_id, item_id) values (lc_s, lc_i1);
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points Ready leaves out an item somebody waits for%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points() mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) map_points without Ready still shows the queued item%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    if has19 then
      select array_agg(rd.id order by rd.id) into lc_ids2 from public.ready_item_ids(120) rd where rd.id in (lc_i1, lc_i2, lc_i3, lc_i5, lc_i7);
      select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_ready => true) mp where mp.title like 'LC %';
      res := res || format('%s (23) map_points Ready agrees with ready_item_ids (19)%s', case when lc_ids is not distinct from lc_ids2 then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => 'tent') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q in the title%s', case when lc_ids is not distinct from array[lc_i1] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => '   TENT  ') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q ignores case and surrounding spaces%s', case when lc_ids is not distinct from array[lc_i1] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => 'waterproof') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q in the description%s', case when lc_ids is not distinct from array[lc_i5] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => 'bay') mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i3, lc_i5]) x);
    res := res || format('%s (23) map_points q in the area label (the hidden item is not found)%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => '100%') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q: a percent sign matches only itself%s', case when lc_ids is not distinct from array[lc_i3] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => '%') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q = a lone percent sign is not a wildcard%s', case when lc_ids is not distinct from array[lc_i3] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => '_') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q = a lone underscore is not a wildcard%s', case when lc_ids is not distinct from array[lc_i3] then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_q => 'zebra') mp where mp.title like 'LC %';
    res := res || format('%s (23) map_points q: a word that is only in the private address finds nothing%s', case when lc_ids is null then 'ok  ' else 'FAIL' end, E'\n');
    select count(*) into n from public.map_points() mp join public.item_locations lo on lo.item_id = mp.id where mp.title like 'LC %' and mp.lat = lo.lat and mp.lng = lo.lng;
    res := res || format('%s (23) no map point equals the exact point of its item (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*), max(mp.total) into n, lc_k from public.map_points(p_limit => 2) mp;
    res := res || format('%s (23) map_points limit 2 returns 2 rows and total counts all matches (%s rows, total %s, all %s)%s',
      case when n=2 and lc_k = (select count(*) from public.map_points()) then 'ok  ' else 'FAIL' end, n, lc_k, (select count(*) from public.map_points()), E'\n');
    select count(*) into n from public.map_points(p_limit => 0);
    select count(*) into lc_k from public.map_points(p_limit => null);
    res := res || format('%s (23) map_points limit 0 is raised to 1, NULL means the default (%s, %s)%s', case when n=1 and lc_k = (select count(*) from public.map_points()) then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
    -- the same answer for everybody
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    select array_agg(mp.id order by mp.id) into lc_ids2 from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    res := res || format('%s (23) anon gets the same map points as the console%s', case when lc_ids is not distinct from lc_ids2 then 'ok  ' else 'FAIL' end, E'\n');
    reset role;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_s, 'role', 'authenticated')::text, true);
    select array_agg(mp.id order by mp.id) into lc_ids2 from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    res := res || format('%s (23) a queued person gets the same map points as the console%s', case when lc_ids is not distinct from lc_ids2 then 'ok  ' else 'FAIL' end, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    select array_agg(mp.id order by mp.id) into lc_ids2 from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    res := res || format('%s (23) the owner gets the same map points as the console%s', case when lc_ids is not distinct from lc_ids2 then 'ok  ' else 'FAIL' end, E'\n');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    -- bounding box
    select min(mp.lat), max(mp.lat), min(mp.lng), max(mp.lng) into lc_minlat, lc_maxlat, lc_minlng, lc_maxlng from public.map_points() mp where mp.title like 'LC %';
    select count(*) into n from public.map_points(p_west => lc_minlng, p_south => lc_minlat, p_east => lc_maxlng, p_north => lc_maxlat) mp where mp.title like 'LC %';
    res := res || format('%s (23) a box with the extreme cell centres on its edges holds all five (%s)%s', case when n=5 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.map_points(p_west => lc_minlng, p_south => lc_maxlat + 0.01, p_east => lc_maxlng, p_north => lc_maxlat + 0.02) mp where mp.title like 'LC %';
    res := res || format('%s (23) a box north of every cell holds none (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.map_points(p_west => -10, p_south => -10, p_east => 10, p_north => 10) mp where mp.title like 'LC %';
    res := res || format('%s (23) a box far from the test area holds none (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin perform * from public.map_points(p_west => 1, p_south => 1);
          res := res || 'FAIL (23) a box with two corners was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'bbox_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a box needs all four values (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform * from public.map_points(p_west => 5, p_south => 1, p_east => 4, p_north => 2);
          res := res || 'FAIL (23) west > east was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'bbox_invalid%' then 'ok   ' else 'FAIL ' end || '(23) west greater than east is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform * from public.map_points(p_west => 1, p_south => 3, p_east => 2, p_north => 2);
          res := res || 'FAIL (23) south > north was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'bbox_invalid%' then 'ok   ' else 'FAIL ' end || '(23) south greater than north is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;
    begin perform * from public.map_points(p_west => 1, p_south => 1, p_east => 2, p_north => 91);
          res := res || 'FAIL (23) latitude 91 in a box was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'bbox_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a box outside the map is refused (' || left(sqlerrm, 20) || ')' || E'\n'; end;

    -- ---------------------------------------------------- 23d meeting place (all loan moves are made by the console with the loan guards switched off, rolled back with everything)
    delete from public.queue_entries where item_id = lc_i1 and user_id = lc_s;          -- loans_before_insert refuses an item with a queue, also for the console
    alter table public.loans disable trigger loans_before_update;
    if has16 then alter table public.loans disable trigger loans_due_at; end if;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_i1,lc_q,true,10,false) returning id into lc_l1;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_i3,lc_s,true,10,false) returning id into lc_l2;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_i6,lc_s,true,10,false) returning id into lc_l3;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_i2,lc_s,true,10,false) returning id into lc_l4;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_i7,lc_q,true,10,false) returning id into lc_l5;
    select count(*) into n from public.loan_meeting_places where loan_id in (lc_l1, lc_l2, lc_l3, lc_l4, lc_l5);
    res := res || format('%s (23) requested loans have no meeting-place snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) loan_meeting_place gives the borrower nothing while the loan is only requested (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set status = 'approved' where id = lc_l1;
    update public.loans set status = 'approved' where id = lc_l3;
    update public.loans set status = 'approved' where id = lc_l4;
    update public.loans set status = 'approved' where id = lc_l5;
    select count(*) into n from public.loan_meeting_places where loan_id in (lc_l1, lc_l4, lc_l5) and address is not null;
    res := res || format('%s (23) approving a loan whose item has a location takes the snapshot (%s of 3)%s', case when n=3 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.loan_meeting_places where loan_id = lc_l3;
    res := res || format('%s (23) approving a loan whose item has no location takes no snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points() mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i1, lc_i2, lc_i3, lc_i5, lc_i7]) x);
    res := res || format('%s (23) an item that is out on loan stays on the map%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    select array_agg(mp.id order by mp.id) into lc_ids from public.map_points(p_ready => true) mp where mp.title like 'LC %';
    lc_exp := (select array_agg(x order by x) from unnest(array[lc_i3, lc_i5]) x);
    res := res || format('%s (23) map_points Ready leaves out items that are out on loan%s', case when lc_ids is not distinct from lc_exp then 'ok  ' else 'FAIL' end, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select count(*), min(address) into n, lc_t from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) the borrower reads the address text while the loan is approved (%s rows: %s)%s', case when n=1 and lc_t = 'Zebra Crossing, Oceania, back gate' then 'ok  ' else 'FAIL' end, n, lc_t, E'\n');
    select count(*) into n from pg_proc where oid = 'public.loan_meeting_place(uuid)'::regprocedure and proargnames = array['p_loan', 'address'];
    res := res || format('%s (23) loan_meeting_place returns exactly one column, the address text%s', case when n=1 then 'ok  ' else 'FAIL' end, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) the lender reads it too (%s)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_r, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l1);
    select count(*) into lc_k from public.loan_meeting_place(gen_random_uuid());
    res := res || format('%s (23) a stranger and an unknown loan id get nothing (%s, %s)%s', case when n=0 and lc_k=0 then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
    select count(*) into n from public.loan_meeting_place(null);
    res := res || format('%s (23) a NULL loan id gets nothing (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- the lender edits the address after approval: the borrower keeps the old text until it is shared again
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    select * into lc_cell2 from public.item_location_cell('New Gate 5, Oceania', 10.123456, -150.123456);
    perform public.set_item_location(lc_i1, 'New Gate 5, Oceania', 10.123456, -150.123456, false, 'Oceania test area', lc_cell2.lat, lc_cell2.lng);
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select min(address) into lc_t from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) an address edit after approval does not reach the borrower by itself (%s)%s', case when lc_t = 'Zebra Crossing, Oceania, back gate' then 'ok  ' else 'FAIL' end, lc_t, E'\n');
    begin perform public.share_meeting_place(lc_l1);
          res := res || 'FAIL (23) the borrower shared the meeting place' || E'\n';
    exception when others then res := res || case when sqlerrm like 'meeting_not_lender%' then 'ok   ' else 'FAIL ' end || '(23) the borrower cannot share the meeting place (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    begin perform public.share_meeting_place(gen_random_uuid());
          res := res || 'FAIL (23) an unknown loan was shared' || E'\n';
    exception when others then res := res || case when sqlerrm like 'meeting_not_lender%' then 'ok   ' else 'FAIL ' end || '(23) an unknown loan id looks like somebody else''s (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin perform public.share_meeting_place(lc_l2);
          res := res || 'FAIL (23) a requested loan was shared' || E'\n';
    exception when others then res := res || case when sqlerrm like 'meeting_not_open%' then 'ok   ' else 'FAIL ' end || '(23) a requested loan cannot be shared yet (' || left(sqlerrm, 22) || ')' || E'\n'; end;
    begin perform public.share_meeting_place(lc_l3);
          res := res || 'FAIL (23) a loan without a location was shared' || E'\n';
    exception when others then res := res || case when sqlerrm like 'meeting_place_missing%' then 'ok   ' else 'FAIL ' end || '(23) an item without a location cannot be shared (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform public.share_meeting_place(lc_l1);
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select min(address) into lc_t from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) share_meeting_place gives the borrower the updated address (%s)%s', case when lc_t = 'New Gate 5, Oceania' then 'ok  ' else 'FAIL' end, lc_t, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_s, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l3);
    res := res || format('%s (23) approved loan without a snapshot: the borrower gets nothing (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- handed off: still readable. damaged: gone
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set status = 'handed_off' where id = lc_l1;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) the borrower still reads the address while the item is out (%s)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set status = 'damaged' where id = lc_l1;
    select count(*) into n from public.loan_meeting_places where loan_id = lc_l1;
    res := res || format('%s (23) a damaged loan loses its snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l1);
    res := res || format('%s (23) and the borrower reads nothing (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- returned
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set status = 'handed_off' where id = lc_l5;
    update public.loans set status = 'returned' where id = lc_l5;
    select count(*) into n from public.loan_meeting_places where loan_id = lc_l5;
    res := res || format('%s (23) a returned loan loses its snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- cancelled
    update public.loans set status = 'cancelled' where id = lc_l4;
    select count(*) into n from public.loan_meeting_places where loan_id = lc_l4;
    res := res || format('%s (23) a cancelled loan loses its snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- declined (a snapshot is planted by hand so that the delete is what is measured)
    insert into public.loan_meeting_places (loan_id, address) values (lc_l2, 'Planted address 1');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_s, 'role', 'authenticated')::text, true);
    select count(*) into n from public.loan_meeting_place(lc_l2);
    res := res || format('%s (23) a planted snapshot on a loan that is only requested is not readable: the status filter works on its own (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set status = 'declined' where id = lc_l2;
    select count(*) into n from public.loan_meeting_places where loan_id = lc_l2;
    res := res || format('%s (23) a declined loan loses its snapshot (%s)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
    -- anon cannot execute the meeting-place functions
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    begin perform * from public.loan_meeting_place(lc_l3);
          res := res || 'FAIL (23) anon called loan_meeting_place' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) anon cannot call loan_meeting_place (' || sqlstate || ')' || E'\n'; end;
    begin perform public.share_meeting_place(lc_l3);
          res := res || 'FAIL (23) anon called share_meeting_place' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) anon cannot call share_meeting_place (' || sqlstate || ')' || E'\n'; end;
    begin perform * from public.item_location_cell('x', 1, 1);
          res := res || 'FAIL (23) anon called item_location_cell' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) anon cannot call item_location_cell (' || sqlstate || ')' || E'\n'; end;
    begin perform public.set_item_location(lc_i1, 'A fine address', 1, 1, false, 'Area', 1, 1);
          res := res || 'FAIL (23) anon called set_item_location' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) anon cannot call set_item_location (' || sqlstate || ')' || E'\n'; end;
    begin perform public.geocode_take('search');
          res := res || 'FAIL (23) anon called geocode_take' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(23) anon cannot call geocode_take (' || sqlstate || ')' || E'\n'; end;
    reset role;
    alter table public.loans enable trigger loans_before_update;
    if has16 then alter table public.loans enable trigger loans_due_at; end if;

    -- ---------------------------------------------------- 23f geocode_take
    -- The caps depend on which file is applied: 23 alone (per user reverse 10; global 700 / 100 / 150 from Q = 1000) or 24-geocode-caps
    -- (per user reverse 40; global Q * 50 / 100, Q * 30 / 100, Q * 15 / 100 with Q read from the function text, line "v_q constant integer :=").
    lc_def := pg_get_functiondef('public.geocode_take(text)'::regprocedure);
    if lc_def like '%geocode-caps-24 marker%' then
      lc_cap_rev := 40;
      lc_qv := substring(lc_def from 'v_q constant integer := ([0-9]+)')::int;
      lc_gl_search := lc_qv * 50 / 100;
      lc_gl_rev := lc_qv * 30 / 100;
      lc_gl_label := lc_qv * 15 / 100;
    else
      lc_cap_rev := 10; lc_gl_search := 700; lc_gl_rev := 100; lc_gl_label := 150;
    end if;
    -- a user can take at most the smaller of the per-user cap and the global cap (they differ only for a very small Q)
    lc_exp_s := least(60, lc_gl_search); lc_exp_r := least(lc_cap_rev, lc_gl_rev); lc_exp_l := least(20, lc_gl_label);
    res := res || format('INFO 23f caps in force: per user search 60, reverse %s, label 20; global search %s, reverse %s (24-geocode-caps %s)%s', lc_cap_rev, lc_gl_search, lc_gl_rev, case when lc_def like '%geocode-caps-24 marker%' then 'applied' else 'not applied' end, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    delete from public.geocode_budget where day >= (now() at time zone 'utc')::date - 10;     -- real counters of today must not decide this test; rolled back
    insert into public.geocode_usage (user_id, day, kind, n) values (lc_p, (now() at time zone 'utc')::date - 5, 'search', 5);
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date - 5, 'search', 5);
    perform set_config('request.jwt.claims', json_build_object('sub', lc_p, 'role', 'authenticated')::text, true);
    lc_k := 0;
    for lc_j in 1 .. 61 loop if public.geocode_take('search') then lc_k := lc_k + 1; end if; end loop;
    res := res || format('%s (23) geocode_take search: 60 calls a day for one user, the 61st is refused (%s allowed, want %s)%s', case when lc_k=lc_exp_s then 'ok  ' else 'FAIL' end, lc_k, lc_exp_s, E'\n');
    lc_k := 0;
    for lc_j in 1 .. lc_cap_rev + 1 loop if public.geocode_take('reverse') then lc_k := lc_k + 1; end if; end loop;
    res := res || format('%s (23) geocode_take reverse: %s a day for one user (%s allowed, want %s)%s', case when lc_k=lc_exp_r then 'ok  ' else 'FAIL' end, lc_cap_rev, lc_k, lc_exp_r, E'\n');
    lc_k := 0;
    for lc_j in 1 .. 21 loop if public.geocode_take('label') then lc_k := lc_k + 1; end if; end loop;
    res := res || format('%s (23) geocode_take label: 20 a day (%s allowed, want %s)%s', case when lc_k=lc_exp_l then 'ok  ' else 'FAIL' end, lc_k, lc_exp_l, E'\n');
    select count(*) into n from public.geocode_usage where day < (now() at time zone 'utc')::date - 1;
    select count(*) into lc_k from public.geocode_budget where day < (now() at time zone 'utc')::date - 1;
    res := res || format('%s (23) geocode_take purges the counters older than yesterday for everybody (%s usage rows, %s budget rows left)%s', case when n=0 and lc_k=0 then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
    select g.n into lc_k from public.geocode_usage g where g.user_id = lc_p and g.kind = 'search' and g.day = (now() at time zone 'utc')::date;
    res := res || format('%s (23) the counter of the user holds the allowed calls (%s)%s', case when lc_k=lc_exp_s then 'ok  ' else 'FAIL' end, lc_k, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    delete from public.geocode_budget where day = (now() at time zone 'utc')::date;      -- start the global part from empty budgets (rolled back)
    perform set_config('request.jwt.claims', json_build_object('sub', lc_q, 'role', 'authenticated')::text, true);
    res := res || format('%s (23) another user is not affected by the first user''s limit%s', case when public.geocode_take('search') then 'ok  ' else 'FAIL' end, E'\n');
    -- the global caps are exact: with the budget one below the cap one more call is allowed and the next is refused (a cap that is too small fails here)
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date, 'reverse', lc_gl_rev - 1)
      on conflict (day, kind) do update set n = lc_gl_rev - 1;
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date, 'search', lc_gl_search - 1)
      on conflict (day, kind) do update set n = lc_gl_search - 1;
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date, 'label', lc_gl_label - 1)
      on conflict (day, kind) do update set n = lc_gl_label - 1;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_s, 'role', 'authenticated')::text, true);
    lc_k := case when public.geocode_take('reverse') then 1 else 0 end;
    lc_j := case when public.geocode_take('reverse') then 1 else 0 end;
    res := res || format('%s (23) the global reverse cap is exact: one below it a call is allowed, the cap itself is refused (%s, %s; cap %s)%s', case when lc_k=1 and lc_j=0 then 'ok  ' else 'FAIL' end, lc_k, lc_j, lc_gl_rev, E'\n');
    lc_k := case when public.geocode_take('search') then 1 else 0 end;
    lc_j := case when public.geocode_take('search') then 1 else 0 end;
    res := res || format('%s (23) the global search cap is exact (%s, %s; cap %s)%s', case when lc_k=1 and lc_j=0 then 'ok  ' else 'FAIL' end, lc_k, lc_j, lc_gl_search, E'\n');
    lc_k := case when public.geocode_take('label') then 1 else 0 end;
    lc_j := case when public.geocode_take('label') then 1 else 0 end;
    res := res || format('%s (23) the global label cap is exact (%s, %s; cap %s)%s', case when lc_k=1 and lc_j=0 then 'ok  ' else 'FAIL' end, lc_k, lc_j, lc_gl_label, E'\n');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    delete from public.geocode_budget where day = (now() at time zone 'utc')::date and kind = 'label';      -- the label budget is separate again from here on
    -- the global budget stops everybody; the label budget is separate
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date, 'reverse', lc_gl_rev)
      on conflict (day, kind) do update set n = lc_gl_rev;
    insert into public.geocode_budget (day, kind, n) values ((now() at time zone 'utc')::date, 'search', lc_gl_search)
      on conflict (day, kind) do update set n = lc_gl_search;
    perform set_config('request.jwt.claims', json_build_object('sub', lc_r, 'role', 'authenticated')::text, true);
    res := res || format('%s (23) with the global reverse budget used up, a fresh user is refused%s', case when not public.geocode_take('reverse') then 'ok  ' else 'FAIL' end, E'\n');
    res := res || format('%s (23) with the global search budget used up, a fresh user is refused%s', case when not public.geocode_take('search') then 'ok  ' else 'FAIL' end, E'\n');
    select coalesce(max(g.n), 0) into lc_k from public.geocode_usage g where g.user_id = lc_r and g.kind in ('reverse', 'search');
    res := res || format('%s (23) a call refused by the global cap is not counted against the user (%s)%s', case when lc_k=0 then 'ok  ' else 'FAIL' end, lc_k, E'\n');
    res := res || format('%s (23) the reserved label budget is not touched by searches%s', case when public.geocode_take('label') then 'ok  ' else 'FAIL' end, E'\n');
    begin perform public.geocode_take('lookup');
          res := res || 'FAIL (23) an unknown kind was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'geocode_kind_invalid%' then 'ok   ' else 'FAIL ' end || '(23) an unknown kind is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    begin perform public.geocode_take(null);
          res := res || 'FAIL (23) a NULL kind was accepted' || E'\n';
    exception when others then res := res || case when sqlerrm like 'geocode_kind_invalid%' then 'ok   ' else 'FAIL ' end || '(23) a NULL kind is refused (' || left(sqlerrm, 24) || ')' || E'\n'; end;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    begin perform public.geocode_take('search');
          res := res || 'FAIL (23) geocode_take worked without a signed-in user' || E'\n';
    exception when others then res := res || case when sqlerrm like 'not_signed_in%' then 'ok   ' else 'FAIL ' end || '(23) geocode_take needs a signed-in user (' || left(sqlerrm, 20) || ')' || E'\n'; end;

    -- ---------------------------------------------------- 05 / 20: account deletion leaves nothing behind (lc_d: delete_my_account; lc_e: prepare_account_deletion, then delete_my_account)
    perform set_config('request.jwt.claims', json_build_object('sub', lc_d, 'role', 'authenticated')::text, true);
    select * into lc_cell2 from public.item_location_cell('Deleter Dock 1, Oceania', 12.25, -152.25);
    perform public.set_item_location(lc_id_d, 'Deleter Dock 1, Oceania', 12.25, -152.25, false, 'Deleter bay', lc_cell2.lat, lc_cell2.lng);
    perform public.geocode_take('search');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_e, 'role', 'authenticated')::text, true);
    select * into lc_cell2 from public.item_location_cell('Preparer Pier 1, Oceania', 12.75, -152.75);
    perform public.set_item_location(lc_id_e, 'Preparer Pier 1, Oceania', 12.75, -152.75, false, 'Preparer bay', lc_cell2.lat, lc_cell2.lng);
    perform public.geocode_take('search');
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    -- both listings sit exactly on the 0.01 grid (12.25, -152.25 and 12.75, -152.75): the public cell must not equal the exact point on either axis, and stay within one step
    select count(*) into n from public.items i join public.item_locations lo on lo.item_id = i.id
     where i.id in (lc_id_d, lc_id_e)
       and (i.approx_lat = lo.lat or i.approx_lng = lo.lng or abs(i.approx_lat - lo.lat) > 0.0101 or abs(i.approx_lng - lo.lng) > 0.0101);
    select count(*) into lc_k from public.items i join public.item_locations lo on lo.item_id = i.id where i.id in (lc_id_d, lc_id_e);
    res := res || format('%s (23) listings on the exact grid are published one step away, on both axes (%s bad of %s)%s', case when n=0 and lc_k=2 then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
    alter table public.loans disable trigger loans_before_update;
    if has16 then alter table public.loans disable trigger loans_due_at; end if;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_id_d,lc_q,true,10,false) returning id into lc_ld;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (lc_id_e,lc_q,true,10,false) returning id into lc_le;
    update public.loans set status = 'approved' where id in (lc_ld, lc_le);
    alter table public.loans enable trigger loans_before_update;
    if has16 then alter table public.loans enable trigger loans_due_at; end if;
    select count(*) into n from public.loan_meeting_places where loan_id in (lc_ld, lc_le);
    select count(*) into lc_k from public.location_offsets where owner_id in (lc_d, lc_e);
    res := res || format('%s (23) before the deletions: 2 snapshots and 2 offsets exist (%s, %s)%s', case when n=2 and lc_k=2 then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
    perform set_config('request.jwt.claims', json_build_object('sub', lc_d, 'role', 'authenticated')::text, true);
    perform public.delete_my_account();
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select count(*) into n from public.item_locations where item_id = lc_id_d;
    select count(*) into lc_k from public.location_offsets where owner_id = lc_d;
    select count(*) into lc_bad from public.geocode_usage where user_id = lc_d;
    select count(*) into lc_j from public.loan_meeting_places where loan_id = lc_ld;
    res := res || format('%s (23) delete_my_account removes the private location, the offset, the geocode counters and the snapshot (%s, %s, %s, %s)%s',
      case when n=0 and lc_k=0 and lc_bad=0 and lc_j=0 then 'ok  ' else 'FAIL' end, n, lc_k, lc_bad, lc_j, E'\n');
    if not has20 then
      res := res || 'INFO 20-prepare-account-deletion not applied yet: the prepare_account_deletion location check was skipped' || E'\n';
    else
      perform set_config('request.jwt.claims', json_build_object('sub', lc_e, 'role', 'authenticated')::text, true);
      perform public.prepare_account_deletion();
      perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
      select count(*) into n from public.loan_meeting_places where loan_id = lc_le;
      select count(*) into lc_k from public.item_locations where item_id = lc_id_e;
      res := res || format('%s (23) prepare_account_deletion closes the approved loan (its snapshot is gone) and keeps the hidden listing and its location (%s, %s)%s',
        case when n=0 and lc_k=1 then 'ok  ' else 'FAIL' end, n, lc_k, E'\n');
      perform set_config('request.jwt.claims', json_build_object('sub', lc_e, 'role', 'authenticated')::text, true);
      perform public.delete_my_account();
      perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
      select count(*) into n from public.item_locations where item_id = lc_id_e;
      select count(*) into lc_k from public.location_offsets where owner_id = lc_e;
      select count(*) into lc_bad from public.geocode_usage where user_id = lc_e;
      res := res || format('%s (23) delete_my_account after prepare_account_deletion removes the rest (%s, %s, %s)%s', case when n=0 and lc_k=0 and lc_bad=0 then 'ok  ' else 'FAIL' end, n, lc_k, lc_bad, E'\n');
    end if;
    reset role;
  exception when others then
    res := res || 'FAIL (23) the group stopped early: ' || left(sqlerrm, 120) || E'\n';
  end;
  end if;

  -- >>> GROUP 26
      -- ===================================================== 26: conversations, blocks, caps, guards (own scenario; needs 26 and 18)
      -- Fourteen new people, kept apart from the earlier groups. Every probe that must fail is rolled back; the whole test is.
      if not has26 then
        res := res || 'INFO 26-conversations not applied yet: conversation tests skipped' || E'\n';
      elsif not has18 then
        res := res || 'INFO 26 is applied but 18-return-time-stands is not: the conversation tests are skipped' || E'\n';
      else
      declare
        gp uuid := gen_random_uuid(); gq uuid := gen_random_uuid(); gr uuid := gen_random_uuid(); gs uuid := gen_random_uuid(); gt uuid := gen_random_uuid();
        gu uuid := gen_random_uuid(); gv uuid := gen_random_uuid(); gw uuid := gen_random_uuid(); gx uuid := gen_random_uuid(); gx2 uuid := gen_random_uuid();
        gy uuid := gen_random_uuid(); gy2 uuid := gen_random_uuid(); gu2 uuid := gen_random_uuid(); gv2 uuid := gen_random_uuid();
        i1 uuid; i2 uuid; i3 uuid; i4 uuid; i5 uuid; j1 uuid; j2 uuid; r1 uuid; u1 uuid; u2i uuid; u3 uuid; y1 uuid; y1b uuid; y2i uuid; x2i uuid; w1 uuid; u9 uuid;
        l1 uuid; l2 uuid; l3 uuid; lj1 uuid; lr uuid; lj2 uuid; lrs uuid; lu1 uuid; lu2 uuid; lu3 uuid; lx uuid; lx2 uuid; lxb uuid; l9 uuid;
        q1 uuid; q2 uuid; qe uuid; conv_pq uuid; conv_rs uuid; conv2 uuid; k int; k0 int; cnt int; v text; m1 uuid; m1b uuid; m2 uuid; rid uuid; seq0 bigint;
      begin
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        create function public.zz_t_line(c boolean, label text) returns text language sql immutable as $f$ select (case when c is true then 'ok   ' else 'FAIL ' end) || label || E'\n' $f$;
        create function public.zz_t_err(e text, want text, label text) returns text language sql immutable as $f$ select (case when e like want || '%' then 'ok   ' else 'FAIL ' end) || label || ' (' || left(e, 44) || ')' || E'\n' $f$;
        create function public.zz_t_st(st text, want text, e text, label text) returns text language sql immutable as $f$ select (case when st = want then 'ok   ' else 'FAIL ' end) || label || ' (' || st || ': ' || left(e, 44) || ')' || E'\n' $f$;
        insert into auth.users (id, email, raw_user_meta_data) values
          (gp, 'p-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'P')),
    (gq, 'q-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'Q')),
    (gr, 'r-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'R')),
    (gs, 's-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'S')),
    (gt, 't-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'T')),
    (gu, 'u-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'U')),
    (gv, 'v-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'V')),
    (gw, 'w-m26@test.invalid', jsonb_build_object('over_18_confirmed', false, 'display_name', 'W')),
    (gx, 'x-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'X')),
    (gx2, 'x2-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'X2')),
    (gy, 'y-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'Y')),
    (gy2, 'y2-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'Y2')),
    (gu2, 'u2-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'U2')),
    (gv2, 'v2-m26@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'V2'));
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gp,'p1','camping',true,10,'Toronto',array[gp::text||'/seed/a.jpg']) returning id into i1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gp,'p2','camping',true,10,'Toronto',array[gp::text||'/seed/a.jpg']) returning id into i2;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gp,'p3','camping',true,10,'Toronto',array[gp::text||'/seed/a.jpg']) returning id into i3;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gp,'p4','camping',true,10,'Toronto',array[gp::text||'/seed/a.jpg']) returning id into i4;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gp,'p5','camping',true,10,'Toronto',array[gp::text||'/seed/a.jpg']) returning id into i5;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gq,'q1','camping',true,10,'Toronto',array[gq::text||'/seed/a.jpg']) returning id into j1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gq,'q2','camping',true,10,'Toronto',array[gq::text||'/seed/a.jpg']) returning id into j2;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gr,'r1','camping',true,10,'Toronto',array[gr::text||'/seed/a.jpg']) returning id into r1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gu,'u1','camping',true,10,'Toronto',array[gu::text||'/seed/a.jpg']) returning id into u1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gu,'u2','camping',true,10,'Toronto',array[gu::text||'/seed/a.jpg']) returning id into u2i;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gu,'u3','camping',true,10,'Toronto',array[gu::text||'/seed/a.jpg']) returning id into u3;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gy,'y1','camping',true,10,'Toronto',array[gy::text||'/seed/a.jpg']) returning id into y1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gy,'y1b','camping',true,10,'Toronto',array[gy::text||'/seed/a.jpg']) returning id into y1b;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gy2,'y2','camping',true,10,'Toronto',array[gy2::text||'/seed/a.jpg']) returning id into y2i;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gx2,'x2','camping',true,10,'Toronto',array[gx2::text||'/seed/a.jpg']) returning id into x2i;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gw,'w1','camping',true,10,'Toronto',array[gw::text||'/seed/a.jpg']) returning id into w1;
        insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (gu2,'u9','camping',true,10,'Toronto',array[gu2::text||'/seed/a.jpg']) returning id into u9;
        -- ---------------------------------------------------- the pair's conversation
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i1,gq,true,10,false) returning id into l1;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        select conversation_id into conv_pq from public.loans where id = l1;
        res := res || public.zz_t_line((conv_pq is not null and (select count(*) from public.conversations c where c.id = conv_pq and c.user_lo = least(gp, gq) and c.user_hi = greatest(gp, gq) and c.started_via = 'request' and c.created_by = gq) = 1), '(26) a request creates the pair''s conversation, counted for the borrower');
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (j1,gp,true,10,false) returning id into lj1;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select conversation_id from public.loans where id = lj1) = conv_pq and (select count(*) from public.conversations where user_lo in (gp, gq) and user_hi in (gp, gq)) = 1), '(26) the reverse direction finds the same conversation: one row per pair');
        begin perform public._conversation_for(gp, gp, 'message', gp);
        res := res || 'FAIL (26) no conversation with yourself: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_self', '(26) no conversation with yourself'); end;
        begin insert into public.conversations (user_lo, user_hi, started_via) values (greatest(gp, gq), least(gp, gq), 'message');
        res := res || 'FAIL (26) the pair is stored in order (check constraint): accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'new row for relation', '(26) the pair is stored in order (check constraint)'); end;
        begin insert into public.conversations (user_lo, user_hi, started_via) values (least(gp, gq), greatest(gp, gq), 'message');
        res := res || 'FAIL (26) the same pair cannot be stored twice: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'duplicate key', '(26) the same pair cannot be stored twice'); end;
        -- ---------------------------------------------------- messages under the live rules (an approved loan): fill, seq, time, mismatch, limits
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (r1,gs,true,10,false) returning id into lrs;
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lrs;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        select conversation_id into conv_rs from public.loans where id = lrs;
        select last_seq into seq0 from public.conversations where id = conv_rs;       -- the cards of the loan already took numbers (27)
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'hello from the old composer') returning id into m1;
        insert into public.messages (loan_id, sender_id, body, created_at) values (lrs, gs, 'forged time', now() - interval '5 days') returning id into m1b;
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.messages (loan_id, sender_id, body) values (lrs, gr, 'reply') returning id into m2;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select conversation_id from public.messages where id = m1) = conv_rs and (select seq from public.messages where id = m1) = seq0 + 1 and (select seq from public.messages where id = m1b) = seq0 + 2 and (select seq from public.messages where id = m2) = seq0 + 3), '(26) the old-style insert gets its conversation and the next seq numbers');
        res := res || public.zz_t_line(((select created_at from public.messages where id = m1b) = now()), '(26) the client cannot choose a message time');
        res := res || public.zz_t_line(((select last_seq from public.conversations where id = conv_rs) = seq0 + 3), '(26) last_seq follows the messages');
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (conversation_id, loan_id, sender_id, body) values (conv_rs, l1, gs, 'wrong loan');
        res := res || 'FAIL (26) a message with the loan of another pair is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_loan_mismatch', '(26) a message with the loan of another pair is refused'); end;
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select count(*) from public.conversations) = 0 and (select count(*) from public.messages) = 0 and (select count(*) from public.conversation_reads) = 0 and (select count(*) from public.blocks) = 0), '(26) a stranger reads no conversation, message, read mark or block');
        begin insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'spoof');
        res := res || 'FAIL (26) a stranger cannot send in somebody else''s name: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) a stranger cannot send in somebody else''s name'); end;
        begin insert into public.messages (conversation_id, loan_id, sender_id, body) values (conv_rs, lrs, gt, 'intruder');
        res := res || 'FAIL (26) a stranger cannot send into a conversation: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) a stranger cannot send into a conversation'); end;
        -- 30 per minute: count what S has sent in this transaction, then send until refused
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        select count(*) into k0 from public.messages where sender_id = gs;
        cnt := 0; v := 'no error';
        begin for k in 1..40 loop insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'burst ' || k); cnt := cnt + 1; end loop;
        exception when others then v := sqlerrm; end;
        res := res || public.zz_t_line(cnt + k0 = 30 and v like 'message_rate_limited%per minute%', '(26) the 31st text in one minute is refused (' || (cnt + k0) || ' sent, ' || left(v, 40) || ')');
        begin for k in 1..(30 - k0) loop insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'fill ' || k); end loop; exception when others then null; end;
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'probe the limit');
        res := res || 'FAIL (26) a stranger gets the RLS error, not the rate limit of somebody else: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) a stranger gets the RLS error, not the rate limit of somebody else'); end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        update public.messages set created_at = now() - interval '2 minutes' where sender_id = gs;      -- the next minute
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (lrs, gs, 'after the minute');
        res := res || 'ok   (26) it works again the next minute' || E'\n';
  exception when others then res := res || 'FAIL (26) it works again the next minute: ' || left(sqlerrm, 90) || E'\n'; end;
        -- 300 per hour
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        insert into public.messages (conversation_id, loan_id, sender_id, body, created_at) select conv_rs, lrs, gr, 'bulk ' || g, now() - interval '30 minutes' from generate_series(1, 300) g;
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (lrs, gr, 'one too many');
        res := res || 'FAIL (26) the 301st text in one hour is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_rate_limited: at most 300 messages per hour', '(26) the 301st text in one hour is refused'); end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        update public.messages set created_at = now() - interval '2 hours' where sender_id = gr and body like 'bulk %';
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (lrs, gr, 'an hour later');
        res := res || 'ok   (26) the hourly cap lifts when the texts are older than an hour' || E'\n';
  exception when others then res := res || 'FAIL (26) the hourly cap lifts when the texts are older than an hour: ' || left(sqlerrm, 90) || E'\n'; end;
        -- ---------------------------------------------------- message reports
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code, details, message_snapshot, created_at) values (gr, gs, m1, 'harassment', 'rude', 'FORGED SNAPSHOT', now() - interval '9 days') returning id into rid;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select message_snapshot from public.reports where id = rid) = 'hello from the old composer' and (select created_at from public.reports where id = rid) = now()), '(26) the snapshot comes from the message body and the time is the server''s');
        update public.messages set body = '[message removed]' where id = m1;
        res := res || public.zz_t_line(((select message_snapshot from public.reports where id = rid) = 'hello from the old composer'), '(26) the copy stays after the text is removed');
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code) values (gr, gs, m1b, 'spam');
        res := res || 'ok   (26) a second message of the same person can be reported' || E'\n';
  exception when others then res := res || 'FAIL (26) a second message of the same person can be reported: ' || left(sqlerrm, 90) || E'\n'; end;
        begin insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code) values (gr, gs, m1, 'spam');
        res := res || 'FAIL (26) a second report on the same message is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'duplicate key', '(26) a second report on the same message is refused'); end;
        begin insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code) values (gr, gr, m2, 'spam');
        res := res || 'FAIL (26) your own message cannot be reported: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'new row', '(26) your own message cannot be reported'); end;
        begin insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code) values (gr, gq, m1, 'spam');
        res := res || 'FAIL (26) the reported person must be the sender of the message: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) the reported person must be the sender of the message'); end;
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.reports (reporter_id, reported_user_id, reported_message_id, reason_code) values (gt, gs, m1b, 'spam');
        res := res || 'FAIL (26) a stranger cannot report a message of a chat they are not in: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) a stranger cannot report a message of a chat they are not in'); end;
        begin insert into public.reports (reporter_id, reported_user_id, reason_code) values (gs, gr, 'spam');
        res := res || 'FAIL (26) no oracle: a report filed as somebody else is refused with the RLS error: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: a report filed as somebody else is refused with the RLS error'); end;
        -- ---------------------------------------------------- block (P blocks Q)
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i2,gq,true,10,false) returning id into l2;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i3,gq,true,10,false) returning id into l3;

        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = l2;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = l3;
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.accept_return_time(l3, (select due_proposal_at from public.loans where id = l3));
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'handed_off' where id = l3;
        -- R borrows i4 (approved), Q waits for it; R borrows Q's j2, P waits for it
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i4,gr,true,10,false) returning id into lr;
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lr;
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.queue_entries (user_id, item_id) values (gq, i4) returning id into q1;
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (j2,gr,true,10,false) returning id into lj2;
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lj2;
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.queue_entries (user_id, item_id) values (gp, j2) returning id into q2;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select count(*) from public.queue_entries where id in (q1, q2) and status = 'waiting') = 2), '(26) fixture: two waiting queue places across the pair');
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.block_member(gq);
        perform public.block_member(gq);      -- idempotent
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select count(*) from public.blocks where blocker_id = gp and blocked_id = gq) = 1), '(26) the block is stored once');
        res := res || public.zz_t_line(((select status from public.loans where id = l1) = 'declined'), '(26) block by the lender: a request is declined');
        res := res || public.zz_t_line(((select status from public.loans where id = l2) = 'cancelled' and (select status from public.items where id = i2) = 'available' and not exists (select 1 from public.loan_meeting_places where loan_id = l2)), '(26) block by the lender: an accepted loan is cancelled and the item is free again');
        res := res || public.zz_t_line(((select status from public.loans where id = l3) = 'handed_off'), '(26) block: a handed-off loan is untouched');
        res := res || public.zz_t_line(((select status from public.loans where id = lj1) = 'cancelled'), '(26) block by the borrower: the blocker''s own request is withdrawn');
        res := res || public.zz_t_line(((select status from public.queue_entries where id = q1) = 'cancelled' and (select status from public.queue_entries where id = q2) = 'cancelled'), '(26) block: queue places end both ways');
        res := res || public.zz_t_line((coalesce((select last_read_seq from public.conversation_reads where user_id = gp and conversation_id = conv_pq), 0) = (select last_seq from public.conversations where id = conv_pq)), '(26) block: the blocker''s read mark moves to the newest position');
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select count(*) from public.blocks) = 0), '(26) the blocked person cannot read the block');
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i5,gq,true,10,false);
        res := res || 'FAIL (26) block: no request to the blocker: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'request_unavailable', '(26) block: no request to the blocker'); end;
        begin insert into public.queue_entries (user_id, item_id) values (gq, i4);
        res := res || 'FAIL (26) block: no queue join: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'queue_unavailable', '(26) block: no queue join'); end;
        begin insert into public.messages (loan_id, sender_id, body) values (l3, gq, 'hello?');
        res := res || 'FAIL (26) block: the blocked person cannot send: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_unavailable', '(26) block: the blocked person cannot send'); end;
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (l3, gp, 'hello?');
        res := res || 'FAIL (26) block: the blocker cannot send either: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_unavailable', '(26) block: the blocker cannot send either'); end;
        res := res || public.zz_t_line(((select reason from public.conversation_state(conv_pq)) = 'you_blocked' and (select count(*) from public.blocks) = 1), '(26) conversation_state: the blocker sees you_blocked, and reads the own block');
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select reason from public.conversation_state(conv_pq)) = 'unavailable'), '(26) conversation_state: the blocked person sees unavailable');
        -- no oracle: a stranger inserting as somebody else gets the RLS error whatever the victim's state is (Q is blocked by P and P's queue is closed to Q)
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.queue_entries (user_id, item_id) values (gq, i4);
        res := res || 'FAIL (26) no oracle: queue join as somebody else: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: queue join as somebody else'); end;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i5,gq,true,10,false);
        res := res || 'FAIL (26) no oracle: loan as somebody else: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: loan as somebody else'); end;
        begin insert into public.messages (conversation_id, loan_id, sender_id, body) values (conv_pq, l3, gq, 'hi');
        res := res || 'FAIL (26) no oracle: message as somebody else: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: message as somebody else'); end;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i5,gq,true,999,false);
        res := res || 'FAIL (26) no oracle: a loan as somebody else with a wrong damage price is still the RLS error: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: a loan as somebody else with a wrong damage price is still the RLS error'); end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        insert into public.reports (reporter_id, reported_item_id, reason_code, status) select gq, i1, 'spam', 'resolved' from generate_series(1, 10);       -- Q has used the daily report limit
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.reports (reporter_id, reported_item_id, reason_code) values (gq, i5, 'spam');
        res := res || 'FAIL (26) no oracle: a report as somebody else who is at the daily limit is still the RLS error: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(26) no oracle: a report as somebody else who is at the daily limit is still the RLS error'); end;
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.unblock_member(gq);
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select count(*) from public.blocks where blocker_id = gp) = 0 and (select status from public.loans where id = l2) = 'cancelled' and (select status from public.queue_entries where id = q1) = 'cancelled'), '(26) unblock deletes the block and reopens nothing');
        perform set_config('request.jwt.claims', json_build_object('sub', gq, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (i5,gq,true,10,false) returning id into lx;
        res := res || 'ok   (26) after the unblock a request works again' || E'\n';
  exception when others then res := res || 'FAIL (26) after the unblock a request works again: ' || left(sqlerrm, 90) || E'\n'; end;
        begin select public.block_member(gq);
        res := res || 'FAIL (26) you cannot block yourself: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'block_self', '(26) you cannot block yourself'); end;
        begin select public.block_member(gen_random_uuid());
        res := res || 'FAIL (26) blocking an unknown member is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'member_not_found', '(26) blocking an unknown member is refused'); end;
        -- ---------------------------------------------------- approval between a blocked pair; the borrower blocks
        perform set_config('request.jwt.claims', json_build_object('sub', gv, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (u1,gv,true,10,false) returning id into lu1;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (u2i,gv,true,10,false) returning id into lu2;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (u3,gv,true,10,false) returning id into lu3;
        perform set_config('request.jwt.claims', json_build_object('sub', gu, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lu3;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        insert into public.blocks (blocker_id, blocked_id) values (gu, gv);       -- console: lets a requested loan outlive a block
        perform set_config('request.jwt.claims', json_build_object('sub', gu, 'role', 'authenticated')::text, true); set local role authenticated;
        begin update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lu1;
        res := res || 'FAIL (26) an approval between a blocked pair is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'request_unavailable', '(26) an approval between a blocked pair is refused'); end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        delete from public.blocks where blocker_id = gu;
        perform set_config('request.jwt.claims', json_build_object('sub', gv, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.block_member(gu);
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select status from public.loans where id = lu1) = 'cancelled' and (select status from public.loans where id = lu2) = 'cancelled'), '(26) block by the borrower: requests are withdrawn');
        res := res || public.zz_t_line(((select status from public.loans where id = lu3) = 'approved'), '(26) block by the borrower: an accepted loan stays open');
        -- ---------------------------------------------------- the daily cap of new conversations (20)
        insert into public.conversations (user_lo, user_hi, started_via, created_by) select null, gx, 'message', gx from generate_series(1, 19);
        perform set_config('request.jwt.claims', json_build_object('sub', gx, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (y1,gx,true,10,false) returning id into lx2;
        res := res || 'ok   (26) the 20th new conversation works (through a request)' || E'\n';
  exception when others then res := res || 'FAIL (26) the 20th new conversation works (through a request): ' || left(sqlerrm, 90) || E'\n'; end;
        begin insert into public.queue_entries (user_id, item_id) values (gx, y2i);
        res := res || 'FAIL (26) the 21st is refused (through a queue join): accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'conversation_cap_reached', '(26) the 21st is refused (through a queue join)'); end;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (y1b,gx,true,10,false) returning id into lxb;
        res := res || 'ok   (26) a request inside an existing pair is free' || E'\n';
  exception when others then res := res || 'FAIL (26) a request inside an existing pair is free: ' || left(sqlerrm, 90) || E'\n'; end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        update public.conversations set created_at = now() - interval '25 hours' where created_by = gx and user_lo is null;
        perform set_config('request.jwt.claims', json_build_object('sub', gx, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.queue_entries (user_id, item_id) values (gx, y2i);
        res := res || 'ok   (26) conversations older than 24 hours do not count' || E'\n';
  exception when others then res := res || 'FAIL (26) conversations older than 24 hours do not count: ' || left(sqlerrm, 90) || E'\n'; end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        insert into public.conversations (user_lo, user_hi, started_via, created_by) select null, gx2, 'queue_offer', gx2 from generate_series(1, 25);
        perform set_config('request.jwt.claims', json_build_object('sub', gx2, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) select u9, gx2, true, 10, false;
        res := res || 'ok   (26) queue-offer conversations do not count toward the cap' || E'\n';
  exception when others then res := res || 'FAIL (26) queue-offer conversations do not count toward the cap: ' || left(sqlerrm, 90) || E'\n'; end;
        -- the same states, read through conversation_with
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        update public.conversations set created_at = now() where created_by = gx and user_lo is null;
        perform set_config('request.jwt.claims', json_build_object('sub', gx, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select state from public.conversation_with(gt)) = 'cap_reached'), '(26) conversation_with: cap_reached');
        -- ---------------------------------------------------- queue joins: 3 per item in 7 days
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.queue_entries (user_id, item_id) values (gs, i1) returning id into qe;
        update public.queue_entries set status = 'cancelled' where id = qe;
        insert into public.queue_entries (user_id, item_id) values (gs, i1) returning id into qe;
        update public.queue_entries set status = 'cancelled' where id = qe;
        insert into public.queue_entries (user_id, item_id) values (gs, i1) returning id into qe;
        update public.queue_entries set status = 'cancelled' where id = qe;
        begin insert into public.queue_entries (user_id, item_id) values (gs, i1);
        res := res || 'FAIL (26) the 4th join of one item in 7 days is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'too_many_joins_for_item', '(26) the 4th join of one item in 7 days is refused'); end;
        -- ---------------------------------------------------- conversation_with, read marks, loans.conversation_id, queue deletes
        perform set_config('request.jwt.claims', json_build_object('sub', gp, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select state from public.conversation_with(gp)) = 'self' and (select state from public.conversation_with(gen_random_uuid())) = 'not_found'), '(26) conversation_with: self and not_found');
        res := res || public.zz_t_line(((select state from public.conversation_with(gt)) = 'ok' and (select conversation_id from public.conversation_with(gt)) is null), '(26) conversation_with: a free start is ok, with no id');
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select conversation_id from public.conversation_with(gr)) = conv_rs and (select state from public.conversation_with(gr)) = 'ok'), '(26) conversation_with: an existing chat returns its id');
        perform set_config('request.jwt.claims', json_build_object('sub', gw, 'role', 'authenticated')::text, true); set local role authenticated;
        res := res || public.zz_t_line(((select state from public.conversation_with(gt)) = 'adult_only'), '(26) conversation_with: adult_only without the 18+ confirmation');
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.mark_conversation_read(conv_rs, 1);
        res := res || public.zz_t_line(((select last_read_seq from public.conversation_reads where user_id = gs and conversation_id = conv_rs) >= 1), '(26) mark_conversation_read moves the mark');
        perform public.mark_conversation_read(conv_rs, 1000000);
        res := res || public.zz_t_line(((select last_read_seq from public.conversation_reads where user_id = gs and conversation_id = conv_rs) = (select last_seq from public.conversations where id = conv_rs)), '(26) the mark never goes past last_seq');
        perform public.mark_conversation_read(conv_rs, 1);
        res := res || public.zz_t_line(((select last_read_seq from public.conversation_reads where user_id = gs and conversation_id = conv_rs) = (select last_seq from public.conversations where id = conv_rs)), '(26) the mark never goes backwards');
        perform set_config('request.jwt.claims', json_build_object('sub', gt, 'role', 'authenticated')::text, true); set local role authenticated;
        begin perform public.mark_conversation_read(conv_rs, 1);
        res := res || 'FAIL (26) a stranger cannot mark a chat read: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'read_not_member', '(26) a stranger cannot mark a chat read'); end;
        perform set_config('request.jwt.claims', json_build_object('sub', gs, 'role', 'authenticated')::text, true); set local role authenticated;

        begin update public.loans set conversation_id = (select id from public.conversations where id <> conv_rs limit 1) where id = lrs;
        res := res || 'FAIL (26) a party cannot move a loan to another conversation: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'immutable loan fields changed', '(26) a party cannot move a loan to another conversation'); end;
        -- queue rows: delete only an expired one
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.queue_entries (user_id, item_id) values (gr, i4) returning id into qe;
        delete from public.queue_entries where id = qe;      get diagnostics k = row_count;
        res := res || public.zz_t_line((k = 0), '(26) a waiting queue place cannot be deleted');
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        update public.queue_entries set status = 'offered' where id = qe;
        update public.queue_entries set status = 'expired' where id = qe;
        perform set_config('request.jwt.claims', json_build_object('sub', gr, 'role', 'authenticated')::text, true); set local role authenticated;
        delete from public.queue_entries where id = qe;      get diagnostics k = row_count;
        res := res || public.zz_t_line((k = 1), '(26) an expired queue place can be dismissed (deleted)');
        -- ---------------------------------------------------- privileges
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line((not has_table_privilege('anon', 'public.conversations', 'select') and not has_table_privilege('anon', 'public.conversation_reads', 'select') and not has_table_privilege('anon', 'public.blocks', 'select') and has_table_privilege('authenticated', 'public.blocks', 'select') and not has_table_privilege('authenticated', 'public.blocks', 'insert,update,delete') and not has_table_privilege('authenticated', 'public.conversations', 'insert,update,delete') and not has_table_privilege('authenticated', 'public.conversation_reads', 'insert,update,delete')), '(26) the new tables: anon nothing, authenticated select only');
        res := res || public.zz_t_line((not has_table_privilege('authenticated', 'public.messages', 'update') and not has_table_privilege('authenticated', 'public.messages', 'delete')), '(26) authenticated cannot update or delete messages');
        res := res || public.zz_t_line((not exists (select 1 from unnest(array['public._actor()','public._blocked(uuid,uuid)','public._pair_lock(uuid,uuid,boolean)','public._next_seq(uuid)','public._conversation_cap()','public._conversation_for(uuid,uuid,text,uuid)','public.loans_conversation()','public.queue_join_guard()','public.messages_guard()','public.messages_rate_limit()','public.reports_before_insert()','public.queue_guard()','public.loans_ack_damage()','public.reports_rate_limit()']) fnx where has_function_privilege('authenticated', fnx, 'execute') or has_function_privilege('anon', fnx, 'execute'))), '(26) no helper or trigger function is executable by users');
        res := res || public.zz_t_line((has_function_privilege('authenticated', 'public.block_member(uuid)', 'execute') and not has_function_privilege('anon', 'public.block_member(uuid)', 'execute') and has_function_privilege('authenticated', 'public.conversation_with(uuid)', 'execute') and not has_function_privilege('anon', 'public.conversation_with(uuid)', 'execute') and not has_function_privilege('anon', 'public.mark_conversation_read(uuid,bigint)', 'execute')), '(26) the RPCs are executable by authenticated only');
        -- ---------------------------------------------------- a member's account is deleted: the chat stays, nobody can write into it
        perform set_config('request.jwt.claims', json_build_object('sub', gv2, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (u9,gv2,true,10,false) returning id into l9;
        perform set_config('request.jwt.claims', json_build_object('sub', gu2, 'role', 'authenticated')::text, true); set local role authenticated;
        update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = l9;
        perform set_config('request.jwt.claims', json_build_object('sub', gv2, 'role', 'authenticated')::text, true); set local role authenticated;
        insert into public.messages (loan_id, sender_id, body) values (l9, gv2, 'see you soon');
        perform set_config('request.jwt.claims', json_build_object('sub', gu2, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.mark_conversation_read((select conversation_id from public.loans where id = l9), 1000000);
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        insert into public.blocks (blocker_id, blocked_id) values (gu2, gx), (gx, gu2);
        res := res || public.zz_t_line(((select count(*) from public.conversation_reads where user_id = gu2) = 1 and (select count(*) from public.blocks where gu2 in (blocker_id, blocked_id)) = 2), '(26) fixture: the member has a read mark and blocks');
        perform set_config('request.jwt.claims', json_build_object('sub', gu2, 'role', 'authenticated')::text, true); set local role authenticated;
        perform public.delete_my_account();
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        res := res || public.zz_t_line(((select count(*) from public.conversations c where c.id = (select conversation_id from public.loans where id = l9) and (c.user_lo is null or c.user_hi is null)) = 1), '(26) the conversation stays after a member deletes the account (the member becomes empty)');
        res := res || public.zz_t_line(((select count(*) from public.conversation_reads where user_id = gu2) = 0 and (select count(*) from public.blocks where gu2 in (blocker_id, blocked_id)) = 0), '(26) read marks and blocks of a deleted member are gone');
        perform set_config('request.jwt.claims', json_build_object('sub', gv2, 'role', 'authenticated')::text, true); set local role authenticated;
        begin insert into public.messages (loan_id, sender_id, body) values (l9, gv2, 'are you there?');
        res := res || 'FAIL (26) nobody can write into a conversation whose other member is gone: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_closed', '(26) nobody can write into a conversation whose other member is gone'); end;
        reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
        drop function public.zz_t_line(boolean, text); drop function public.zz_t_err(text, text, text); drop function public.zz_t_st(text, text, text, text);
      exception when others then
        res := res || 'FAIL (26) the group stopped early: ' || left(sqlerrm, 160) || E'\n';
        begin reset role; exception when others then null; end;
      end;
      end if;
  -- <<< GROUP 26

  -- >>> GROUP 27
  -- ===================================================== 27: loan cards, hand-off, undo, return mark, queue cards, unread (own scenario; needs 26, 27 and 18)
  -- Every person below is new. Cards are compared as one string per loan, in seq order: kind:outcome (open when not locked).
  if not has27 then
    res := res || 'INFO 27-loan-cards not applied yet: card tests skipped' || E'\n';
  elsif not has18 then
    res := res || 'INFO 27 is applied but 18-return-time-stands is not: the card tests are skipped' || E'\n';
  else
  declare
    ha uuid := gen_random_uuid(); hb uuid := gen_random_uuid(); hc uuid := gen_random_uuid(); hd uuid := gen_random_uuid(); he uuid := gen_random_uuid();
    hg uuid := gen_random_uuid(); hh uuid := gen_random_uuid(); hk uuid := gen_random_uuid(); hf uuid := gen_random_uuid(); hs1 uuid := gen_random_uuid(); hs2 uuid := gen_random_uuid();
    hn1 uuid := gen_random_uuid(); hn2 uuid := gen_random_uuid(); ho1 uuid := gen_random_uuid(); ho2 uuid := gen_random_uuid(); hp1 uuid := gen_random_uuid(); hp2 uuid := gen_random_uuid();
    hv1 uuid := gen_random_uuid(); hv2 uuid := gen_random_uuid(); hv3 uuid := gen_random_uuid(); hz uuid := gen_random_uuid(); hw uuid := gen_random_uuid(); hr1 uuid := gen_random_uuid(); hr2 uuid := gen_random_uuid(); hr3 uuid := gen_random_uuid();
    a1 uuid; a2 uuid; a3 uuid; a4 uuid; a5 uuid; a6 uuid; a7 uuid; a8 uuid; g1 uuid; h1 uuid; k1 uuid; s1i uuid; n1i uuid; o1i uuid; p1i uuid; v1i uuid; v2i uuid; v3i uuid;
    m1 uuid; m2 uuid; m3 uuid; m4 uuid; m5 uuid; m6 uuid; m7 uuid; m8 uuid; m9 uuid; m10 uuid; m11 uuid; m12 uuid; m13 uuid; m14 uuid; m15 uuid; mn uuid; mo uuid; mp uuid; ms uuid; mv1 uuid; mv2 uuid; mv3 uuid; mv4 uuid; mr1 uuid; mr2 uuid; r1i uuid; r2i uuid;
    e1 uuid; e2 uuid; e3 uuid; e4 uuid; e5 uuid; cv uuid; t1 timestamptz; t2 timestamptz; t3 timestamptz; v text; seq0 bigint; ap0 timestamptz; cid uuid;
  begin
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    create function public.zz_t_line(c boolean, label text) returns text language sql immutable as $f$ select (case when c is true then 'ok   ' else 'FAIL ' end) || label || E'\n' $f$;
    create function public.zz_t_err(e text, want text, label text) returns text language sql immutable as $f$ select (case when e like want || '%' then 'ok   ' else 'FAIL ' end) || label || ' (' || left(e, 44) || ')' || E'\n' $f$;
    create function public.zz_t_st(st text, want text, e text, label text) returns text language sql immutable as $f$ select (case when st = want then 'ok   ' else 'FAIL ' end) || label || ' (' || st || ': ' || left(e, 44) || ')' || E'\n' $f$;
    insert into auth.users (id, email, raw_user_meta_data) values
      (ha, 'ha-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HA')),
    (hb, 'hb-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HB')),
    (hc, 'hc-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HC')),
    (hd, 'hd-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HD')),
    (he, 'he-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HE')),
    (hg, 'hg-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HG')),
    (hh, 'hh-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HH')),
    (hk, 'hk-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HK')),
    (hf, 'hf-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HF')),
    (hs1, 'hs1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HS1')),
    (hs2, 'hs2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HS2')),
    (hn1, 'hn1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HN1')),
    (hn2, 'hn2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HN2')),
    (ho1, 'ho1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HO1')),
    (ho2, 'ho2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HO2')),
    (hp1, 'hp1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HP1')),
    (hp2, 'hp2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HP2')),
    (hv1, 'hv1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HV1')),
    (hv2, 'hv2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HV2')),
    (hv3, 'hv3-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HV3')),
    (hz, 'hz-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HZ')),
    (hw, 'hw-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HW')),
    (hr1, 'hr1-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HR1')),
    (hr2, 'hr2-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HR2')),
    (hr3, 'hr3-m27@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'HR3'));
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a1','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a2','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a3','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a4','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a4;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a5','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a5;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a6','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a6;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a7','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a7;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ha,'a8','camping',true,10,'Toronto',array[ha::text||'/seed/a.jpg']) returning id into a8;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hg,'g1','camping',true,10,'Toronto',array[hg::text||'/seed/a.jpg']) returning id into g1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hh,'h1','camping',true,10,'Toronto',array[hh::text||'/seed/a.jpg']) returning id into h1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hk,'k1','camping',true,10,'Toronto',array[hk::text||'/seed/a.jpg']) returning id into k1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hs1,'s1','camping',true,10,'Toronto',array[hs1::text||'/seed/a.jpg']) returning id into s1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hn1,'n1','camping',true,10,'Toronto',array[hn1::text||'/seed/a.jpg']) returning id into n1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (ho1,'o1','camping',true,10,'Toronto',array[ho1::text||'/seed/a.jpg']) returning id into o1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hp1,'p1','camping',true,10,'Toronto',array[hp1::text||'/seed/a.jpg']) returning id into p1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hv1,'v1','camping',true,10,'Toronto',array[hv1::text||'/seed/a.jpg']) returning id into v1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hv1,'v2','camping',true,10,'Toronto',array[hv1::text||'/seed/a.jpg']) returning id into v2i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hv1,'v3','camping',true,10,'Toronto',array[hv1::text||'/seed/a.jpg']) returning id into v3i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hr1,'r1','camping',true,10,'Toronto',array[hr1::text||'/seed/a.jpg']) returning id into r1i;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hr1,'r2','camping',true,10,'Toronto',array[hr1::text||'/seed/a.jpg']) returning id into r2i;
    insert into public.item_locations (item_id, address, lat, lng) values (a1, 'Address One', -30.5, -150.5), (s1i, 'Shared Street One', -31.5, -151.5);
    -- ---------------------------------------------------- the happy path with the borrower's confirm (m1)
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a1,hb,true,10,false) returning id into m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) = 'request:open' and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1 and (select from_id from public.loan_cards where loan_id = m1 and kind = 'request') = hb), '(27) a request posts its card, from the borrower');
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) = 'request:approved,return_time:open,approved:open' and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1), '(27) approval locks the request and posts the return-time card and the approved card, in that order');
    res := res || public.zz_t_line(((select outcome_by from public.loan_cards where loan_id = m1 and kind = 'request') = ha and (select from_id from public.loan_cards where loan_id = m1 and kind = 'return_time') = ha and (select due_at from public.loan_cards where loan_id = m1 and kind = 'return_time') = (select due_proposal_at from public.loans where id = m1) and (select changed_seq from public.loan_cards where loan_id = m1 and kind = 'request') is not null), '(27) the approval cards carry the lender, the proposed time and a changed_seq');
    res := res || public.zz_t_line((exists (select 1 from public.loan_meeting_places where loan_id = m1 and address = 'Address One')), '(27) fixture: the approval copied the listing''s address into the snapshot');
    select approved_at into ap0 from public.loans where id = m1;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.confirm_handoff(m1, now() + interval '7 days');
        res := res || 'FAIL (27) confirm_handoff: the lender cannot call it: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_not_open', '(27) confirm_handoff: the lender cannot call it'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hc, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.confirm_handoff(m1, now() + interval '7 days');
        res := res || 'FAIL (27) confirm_handoff: a stranger cannot call it: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_not_open', '(27) confirm_handoff: a stranger cannot call it'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.confirm_handoff(m1, now() + interval '5 days');
        res := res || 'FAIL (27) confirm_handoff: a time other than the shown one is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'due_at_changed', '(27) confirm_handoff: a time other than the shown one is refused'); end;
    perform public.confirm_handoff(m1, (select due_proposal_at from public.loans where id = m1));
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m1) = 'handed_off' and (select handed_off_by from public.loans where id = m1) = hb and (select due_at from public.loans where id = m1) is not null), '(27) confirm_handoff accepts the lender''s pending time and hands off; handed_off_by is the borrower');
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) = 'request:approved,return_time:agreed,approved:picked_up,out:open' and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1 and (select from_id from public.loan_cards where loan_id = m1 and kind = 'out') = hb and (select outcome_by from public.loan_cards where loan_id = m1 and kind = 'approved') = hb), '(27) the hand-off locks the approved card as picked up and posts the out card');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.confirm_handoff(m1, (select due_at from public.loans where id = m1));
        res := res || 'FAIL (27) confirm_handoff: a second call finds nothing to do: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_not_open', '(27) confirm_handoff: a second call finds nothing to do'); end;
    begin update public.loans set status = 'approved' where id = m1;
        res := res || 'FAIL (27) undo: the person who confirmed cannot undo it: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) undo: the person who confirmed cannot undo it'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.item_locations set address = 'Address Changed' where item_id = a1;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved' where id = m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m1) = 'approved' and (select approved_at from public.loans where id = m1) = ap0 and (select handed_off_at from public.loans where id = m1) is null and (select handed_off_by from public.loans where id = m1) is null), '(27) undo: back to approved, approved_at kept, the hand-off columns cleared');
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) = 'request:approved,return_time:agreed,approved:picked_up,out:undone,approved:open' and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1), '(27) undo locks the out card as undone and posts a new approved card');
    res := res || public.zz_t_line((exists (select 1 from public.loan_meeting_places where loan_id = m1 and address = 'Address One')), '(27) undo keeps the snapshot: the listing''s new address is NOT copied again');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(m1, (select due_at from public.loans where id = m1));
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'approved' where id = m1;
        res := res || 'FAIL (27) undo: once per person and loan (the lender used theirs): accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) undo: once per person and loan (the lender used theirs)'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() - interval '5 days' where id = m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select borrower_returned_at from public.loans where id = m1) = now() and (select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) like '%out:brought_back,return_check:open'  and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1), '(27) the return mark: the time is the server''s, the out card locks as brought back, a return check opens');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set borrower_returned_at = now() + interval '1 hour' where id = m1;
        res := res || 'FAIL (27) the return mark cannot be changed by the borrower once set: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'return_mark_locked', '(27) the return mark cannot be changed by the borrower once set'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = null where id = m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) like '%return_check:not_back,out:open' and (select borrower_returned_at from public.loans where id = m1) is null and (select count(*) from public.loan_cards k where k.loan_id = m1 and k.outcome is null and k.kind in ('request', 'approved', 'out', 'return_check')) = 1), '(27) Not back yet clears the mark, locks the check and posts a fresh out card');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id = m1;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'returned' where id = m1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m1) like '%return_check:returned_ok' and (select count(*) from public.loan_cards where loan_id = m1 and outcome is null) = 0 and (select status from public.items where id = a1) = 'available'), '(27) Returned OK locks the return check; no card stays open on a closed loan');
    res := res || public.zz_t_line((not exists (select 1 from public.loan_meeting_places where loan_id = m1)), '(27) the snapshot is gone when the loan closes');
    -- ---------------------------------------------------- the lender hands off alone; the borrower undoes once (m2); the borrower cannot cancel afterwards (F4)
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a2,hb,true,10,false) returning id into m2;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m2;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(m2, (select due_proposal_at from public.loans where id = m2));
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = m2;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select handed_off_by from public.loans where id = m2) = ha and (select outcome from public.loan_cards where loan_id = m2 and kind = 'approved') = 'handed_off' and (select from_id from public.loan_cards where loan_id = m2 and kind = 'out') = ha), '(27) the lender''s own hand-off stores handed_off_by and locks the approved card as handed over');
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'approved' where id = m2;
        res := res || 'FAIL (27) undo: the lender who confirmed cannot undo: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) undo: the lender who confirmed cannot undo'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved' where id = m2;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m2) = 'approved' and (select outcome_by from public.loan_cards where loan_id = m2 and kind = 'out') = hb), '(27) the borrower undid the lender''s hand-off (I don''t have it)');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'cancelled' where id = m2;
        res := res || 'FAIL (27) F4: after the borrower''s undo only the lender can cancel: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'borrower_cancel_closed', '(27) F4: after the borrower''s undo only the lender can cancel'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = m2;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'approved' where id = m2;
        res := res || 'FAIL (27) F3: the borrower cannot undo a second time: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) F3: the borrower cannot undo a second time'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set borrower_returned_at = null where id = m2;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set borrower_returned_at = now() where id = m2;
        res := res || 'FAIL (27) the lender cannot set the return mark: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'return_mark_locked', '(27) the lender cannot set the return mark'); end;
    -- ---------------------------------------------------- 24 hours, and an undo after the borrower has said it is back (F13)
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a3,hb,true,10,false) returning id into m3;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m3;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(m3, (select due_proposal_at from public.loans where id = m3));
  reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true); alter table public.loans disable trigger loans_before_update; update public.loans set handed_off_at = now() - interval '25 hours' where id = m3; alter table public.loans enable trigger loans_before_update;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'approved' where id = m3;
        res := res || 'FAIL (27) undo: not after 24 hours: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) undo: not after 24 hours'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a4,hb,true,10,false) returning id into m4;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m4;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(m4, (select due_proposal_at from public.loans where id = m4));
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = m4;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id = m4;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = null where id = m4;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'approved' where id = m4;
        res := res || 'FAIL (27) F13: the undo stays closed after the mark was set, even after Not back yet: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'handoff_undo_closed', '(27) F13: the undo stays closed after the mark was set, even after Not back yet'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a5,hb,true,10,false) returning id into m5;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m5;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set borrower_returned_at = now() where id = m5;
        res := res || 'FAIL (27) the return mark needs the item to be out: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'return_mark_locked', '(27) the return mark needs the item to be out'); end;
    -- ---------------------------------------------------- the lender blocked the borrower: the borrower's undo ends the loan (m7)
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hz,'z1','camping',true,10,'Toronto',array[hz::text||'/seed/a.jpg']) returning id into e1;
    insert into public.item_locations (item_id, address, lat, lng) values (e1, 'Block Street', -32.5, -152.5);
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e1,hb,true,10,false) returning id into m7;
    perform set_config('request.jwt.claims', json_build_object('sub', hz, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m7;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(m7, (select due_proposal_at from public.loans where id = m7));
    perform set_config('request.jwt.claims', json_build_object('sub', hz, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = m7;
    perform set_config('request.jwt.claims', json_build_object('sub', hw, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hw, e1);      -- somebody waiting for the item while it is out
    perform set_config('request.jwt.claims', json_build_object('sub', hz, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.block_member(hb);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m7) = 'handed_off'), '(27) block: the handed-off loan is untouched');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved' where id = m7;      -- the database turns this into the cancel, because the lender blocked the borrower
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m7) = 'cancelled' and (select closed_at from public.loans where id = m7) is not null and (select handed_off_at from public.loans where id = m7) is not null and (select handed_off_by from public.loans where id = m7) = hz), '(27) F2: the undo under a block cancels the loan and keeps the hand-off record');
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m7) like '%out:undone_blocked' and (select outcome_by from public.loan_cards where loan_id = m7 and kind = 'out') = hb and (select count(*) from public.loan_cards where loan_id = m7 and outcome is null) = 0), '(27) the out card locks with its own outcome, undone_blocked');
    res := res || public.zz_t_line((not exists (select 1 from public.loan_meeting_places where loan_id = m7)), '(27) F2: the address stops showing');
    res := res || public.zz_t_line(((select status from public.items where id = e1) = 'hidden'), '(27) S2: the item is hidden, not relisted: the lender decides');
    res := res || public.zz_t_line(((select status from public.queue_entries where item_id = e1 and user_id = hw) = 'waiting' and not exists (select 1 from public.loan_cards k where k.queue_entry_id in (select id from public.queue_entries where item_id = e1) and k.kind = 'queue_offer')), '(27) S2: the next person in line got no offer');
    res := res || public.zz_t_line(((select loans_completed + loans_damaged from public.profile_stats(hz)) = 0), '(27) a cancelled loan with a hand-off record counts in no public figure');
    -- ---------------------------------------------------- proposals while the item is out, and their limit (m8)
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a6,hb,true,10,false) returning id into m8;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m8;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(m8, (select due_proposal_at from public.loans where id = m8));
    update public.loans set due_proposal_at = now() + interval '8 days' where id = m8;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m8) like '%return_time:agreed,approved:picked_up,out:open,return_time:open' and (select from_id from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome is null) = hb), '(27) an extension posts a return-time card from the proposer; the agreed time card stays agreed');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set due_proposal_at = now() + interval '9 days' where id = m8;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome = 'replaced') = 1), '(27) the same person''s newer proposal replaces their older card');
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set due_proposal_at = now() + interval '10 days' where id = m8;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome = 'countered') = 1 and (select count(*) from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome is null) = 1), '(27) the other person''s proposal counters it; one open return-time card at most');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set due_proposal_at = now() + interval '11 days' where id = m8;
    update public.loans set due_proposal_at = now() + interval '12 days' where id = m8;
    update public.loans set due_proposal_at = now() + interval '13 days' where id = m8;
    begin update public.loans set due_proposal_at = now() + interval '14 days' where id = m8;
        res := res || 'FAIL (27) the 6th proposal by one person in 24 hours is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'due_at_too_many_proposals', '(27) the 6th proposal by one person in 24 hours is refused'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set due_proposal_at = now() + interval '15 days' where id = m8;
        res := res || 'ok   (27) the other person can still propose' || E'\n';
  exception when others then res := res || 'FAIL (27) the other person can still propose: ' || left(sqlerrm, 90) || E'\n'; end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.loans set due_agreed_at = now() - interval '1 hour', due_at = due_at - interval '1 hour' where id = m8 and false;
    alter table public.loans disable trigger loans_before_update; alter table public.loans disable trigger loans_due_at;
    update public.loans set due_agreed_at = now() - interval '1 hour' where id = m8;      -- (inside one test transaction now() never moves: an acceptance must differ from the earlier one)
    alter table public.loans enable trigger loans_before_update; alter table public.loans enable trigger loans_due_at;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(m8, (select due_proposal_at from public.loans where id = m8));
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome is null) = 0 and (select count(*) from public.loan_cards where loan_id = m8 and kind = 'return_time' and outcome = 'agreed') = 2), '(27) accepting locks the open return-time card as agreed' || ' [' || coalesce(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m8))::text, 'null') || ']');
    update public.loans set status = 'handed_off' where false;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id = m8;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'returned' where id = m8;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m8) like '%return_check:returned_ok' and (select count(*) from public.loan_cards where loan_id = m8 and outcome is null) = 0), '(27) closing the loan leaves no open card');
    -- ---------------------------------------------------- damage (own scenario: the borrower confirmed, so only 13's one hour applies)
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (a7,hb,true,10,false) returning id into m9;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m9;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(m9, (select due_proposal_at from public.loans where id = m9));
  reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true); alter table public.loans disable trigger loans_before_update; update public.loans set handed_off_at = now() - interval '2 hours' where id = m9; alter table public.loans enable trigger loans_before_update;
    perform set_config('request.jwt.claims', json_build_object('sub', ha, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'damaged', damage_note = 'the strap is torn off' where id = m9;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = m9) like '%out:damaged' and (select count(*) from public.loan_cards where loan_id = m9 and outcome is null) = 0 and (select status from public.items where id = a7) = 'hidden'), '(27) a damage report locks the out card as damaged; the item is hidden');
    -- ---------------------------------------------------- confirm_handoff: an extension stays pending; time passed; own proposal (m10-m12)
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hd,'d1','camping',true,10,'Toronto',array[hd::text||'/seed/a.jpg']) returning id into e2;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hd,'d2','camping',true,10,'Toronto',array[hd::text||'/seed/a.jpg']) returning id into e3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hd,'d3','camping',true,10,'Toronto',array[hd::text||'/seed/a.jpg']) returning id into e4;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e2,hb,true,10,false) returning id into m10;
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m10;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(m10, (select due_proposal_at from public.loans where id = m10));
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set due_proposal_at = now() + interval '12 days' where id = m10;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(m10, (select due_at from public.loans where id = m10));
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = m10) = 'handed_off' and (select due_proposal_at from public.loans where id = m10) is not null and (select count(*) from public.loan_cards where loan_id = m10 and kind = 'return_time' and outcome is null) = 1), '(27) confirm_handoff with an agreed time ahead leaves the newer proposal pending');
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e3,hb,true,10,false) returning id into m11;
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m11;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.loans disable trigger loans_before_update; alter table public.loans disable trigger loans_due_at;
    update public.loans set due_at = now() - interval '1 hour', due_agreed_at = now() - interval '2 hours', due_proposal_at = null, due_proposed_by = null where id = m11;
    alter table public.loans enable trigger loans_before_update; alter table public.loans enable trigger loans_due_at;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.confirm_handoff(m11, (select due_at from public.loans where id = m11));
        res := res || 'FAIL (27) confirm_handoff: an agreed time that has passed is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'due_at_too_early', '(27) confirm_handoff: an agreed time that has passed is refused'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e4,hb,true,10,false) returning id into m12;
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = m12;
    perform set_config('request.jwt.claims', json_build_object('sub', hb, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set due_proposal_at = now() + interval '6 days' where id = m12;
    begin select public.confirm_handoff(m12, (select due_proposal_at from public.loans where id = m12));
        res := res || 'FAIL (27) confirm_handoff: the borrower''s own pending proposal does not count as agreed: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'due_at_not_agreed', '(27) confirm_handoff: the borrower''s own pending proposal does not count as agreed'); end;
    -- ---------------------------------------------------- queue offers (owner HA's item a5 is in m5; use fresh items)
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hg,'q1','camping',true,10,'Toronto',array[hg::text||'/seed/a.jpg']) returning id into e5;
    perform set_config('request.jwt.claims', json_build_object('sub', he, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e5,he,true,10,false) returning id into mv1;
    perform set_config('request.jwt.claims', json_build_object('sub', hg, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mv1;
    perform set_config('request.jwt.claims', json_build_object('sub', he, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(mv1, (select due_proposal_at from public.loans where id = mv1));
    perform set_config('request.jwt.claims', json_build_object('sub', hc, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hc, e5);
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hd, e5);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.queue_entries disable trigger queue_guard;
    update public.queue_entries set created_at = now() - interval '1 hour' where item_id = e5 and user_id = hc;      -- C is ahead of D (one transaction: same now())
    alter table public.queue_entries enable trigger queue_guard;
    perform set_config('request.jwt.claims', json_build_object('sub', he, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id = mv1;
    perform set_config('request.jwt.claims', json_build_object('sub', hg, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'returned' where id = mv1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards k where k.kind = 'queue_offer' and k.outcome is null and k.item_id = e5 and k.from_id = hg and k.queue_entry_id = (select id from public.queue_entries where item_id = e5 and user_id = hc and status = 'offered')) = 1), '(27) the item frees up: the first waiter gets an offer card from the owner, in their chat' || ' [' || coalesce(((select string_agg(k.kind || ':' || coalesce(k.outcome, 'open') || ':' || coalesce(k.from_id::text, 'null'), ',') from public.loan_cards k where k.item_id = e5))::text, 'null') || ']');
    res := res || public.zz_t_line(((select count(*) from public.conversations c join public.loan_cards k on k.conversation_id = c.id where k.kind = 'queue_offer' and k.item_id = e5 and k.outcome is null and c.user_lo in (hg, hc) and c.user_hi in (hg, hc)) = 1), '(27) the offer card sits in the pair''s conversation');
    perform set_config('request.jwt.claims', json_build_object('sub', hc, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.queue_entries set status = 'cancelled' where item_id = e5 and user_id = hc;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select outcome from public.loan_cards k where k.kind = 'queue_offer' and k.item_id = e5 and k.queue_entry_id = (select id from public.queue_entries where item_id = e5 and user_id = hc order by created_at desc limit 1)) = 'passed' and (select count(*) from public.loan_cards k where k.kind = 'queue_offer' and k.item_id = e5 and k.outcome is null) = 1), '(27) passing locks the offer as passed and the next waiter gets one');
    perform set_config('request.jwt.claims', json_build_object('sub', hg, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.skip_offer((select id from public.queue_entries where item_id = e5 and user_id = hd and status = 'offered'));
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select outcome from public.loan_cards k where k.kind = 'queue_offer' and k.item_id = e5 and k.queue_entry_id = (select id from public.queue_entries where item_id = e5 and user_id = hd order by created_at desc limit 1)) = 'skipped'), '(27) the owner skipping an offer locks it as skipped');
    perform set_config('request.jwt.claims', json_build_object('sub', hc, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hc, e5);
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (e5,hc,true,10,false) returning id into mv2;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select outcome from public.loan_cards k where k.kind = 'queue_offer' and k.item_id = e5 and k.queue_entry_id = (select id from public.queue_entries where item_id = e5 and user_id = hc and status = 'fulfilled' or item_id = e5 and user_id = hc and status = 'offered' order by created_at desc limit 1)) = 'claimed' and (select count(*) from public.loan_cards where loan_id = mv2 and kind = 'request' and outcome is null) = 1), '(27) a claimed offer locks as claimed and the request card is posted');
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hd, e5);
    perform set_config('request.jwt.claims', json_build_object('sub', hg, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'declined' where id = mv2;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.queue_entries disable trigger queue_offered_at;
    update public.queue_entries set offered_at = now() - interval '49 hours' where item_id = e5 and user_id = hd and status = 'offered';
    alter table public.queue_entries enable trigger queue_offered_at;
    perform set_config('request.jwt.claims', json_build_object('sub', hd, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.queue_entries set status = 'cancelled' where item_id = e5 and user_id = hd and status = 'offered';
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((exists (select 1 from public.loan_cards k where k.kind = 'queue_offer' and k.item_id = e5 and k.outcome = 'expired' and k.outcome_by = hd)), '(27) leaving after the 48 hours locks the offer as ran out of time');
    update public.queue_entries set status = 'offered' where false;
    -- ---------------------------------------------------- queue offers and account deletion (D36)
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hh,'h1','camping',true,10,'Toronto',array[hh::text||'/seed/a.jpg']) returning id into h1;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (hk,'k1','camping',true,10,'Toronto',array[hk::text||'/seed/a.jpg']) returning id into k1;
    perform set_config('request.jwt.claims', json_build_object('sub', hc, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hc, h1);
    perform set_config('request.jwt.claims', json_build_object('sub', hf, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.queue_entries (user_id, item_id) values (hf, k1);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where kind = 'queue_offer' and outcome is null and item_id in (h1, k1)) = 2), '(27) fixture: two open offers on idle items');
    update public.items set status = 'hidden' where id = h1;     -- taken down
    perform set_config('request.jwt.claims', json_build_object('sub', hh, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.prepare_account_deletion();
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select outcome from public.loan_cards where kind = 'queue_offer' and item_id = h1) in ('closed')), '(27) an offer ended because the item was taken down locks as closed');
    perform set_config('request.jwt.claims', json_build_object('sub', hh, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.delete_my_account();
    perform set_config('request.jwt.claims', json_build_object('sub', hk, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.delete_my_account();     -- the owner deletes without preparing: the cascade deletes the offered row
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select outcome from public.loan_cards where kind = 'queue_offer' and item_id = k1) = 'closed' and (select outcome_by from public.loan_cards where kind = 'queue_offer' and item_id = k1) is null and (select from_id from public.loan_cards where kind = 'queue_offer' and item_id = k1) is null), '(27) deleting an owner who holds an open offer works: the card locks closed with no actor, names go empty');
    -- ---------------------------------------------------- account deletion against handed_off_by (F1) and the undo rule (F4)
    perform set_config('request.jwt.claims', json_build_object('sub', hn2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (n1i,hn2,true,10,false) returning id into mn;
    perform set_config('request.jwt.claims', json_build_object('sub', hn1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mn;
    perform set_config('request.jwt.claims', json_build_object('sub', hn2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(mn, (select due_proposal_at from public.loans where id = mn));
    perform set_config('request.jwt.claims', json_build_object('sub', hn1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = mn;
    perform set_config('request.jwt.claims', json_build_object('sub', hn2, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id = mn;
    perform set_config('request.jwt.claims', json_build_object('sub', hn1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'returned' where id = mn;
    perform public.delete_my_account();
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = mn) = 'returned' and (select handed_off_by from public.loans where id = mn) is null and (select lender_id from public.loans where id = mn) is null and (select count(*) from public.loan_cards where loan_id = mn and from_id is null) >= 1), '(27) F1: a lender whose hand-off is on record can delete the account; the record keeps no name');
    perform set_config('request.jwt.claims', json_build_object('sub', ho2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (o1i,ho2,true,10,false) returning id into mo;
    perform set_config('request.jwt.claims', json_build_object('sub', ho1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mo;
    perform set_config('request.jwt.claims', json_build_object('sub', ho2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(mo, (select due_proposal_at from public.loans where id = mo));
  reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true); alter table public.loans disable trigger loans_before_update; update public.loans set handed_off_at = now() - interval '31 days' where id = mo; alter table public.loans enable trigger loans_before_update;
    perform set_config('request.jwt.claims', json_build_object('sub', ho2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.delete_my_account();
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = mo) = 'handed_off' and (select borrower_id from public.loans where id = mo) is null and (select handed_off_by from public.loans where id = mo) is null), '(27) F1: a borrower who tapped I''ve got it can delete the account after 30 days');
    perform set_config('request.jwt.claims', json_build_object('sub', hp2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (p1i,hp2,true,10,false) returning id into mp;
    perform set_config('request.jwt.claims', json_build_object('sub', hp1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mp;
    perform set_config('request.jwt.claims', json_build_object('sub', hp2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(mp, (select due_proposal_at from public.loans where id = mp));
    perform set_config('request.jwt.claims', json_build_object('sub', hp1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id = mp;
    perform set_config('request.jwt.claims', json_build_object('sub', hp2, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved' where id = mp;
    perform public.prepare_account_deletion();      -- does not delete the account, so it must not close this loan either
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = mp) = 'approved'), '(27) F4: prepare_account_deletion leaves the loan of a borrower who undid alone (only delete_my_account closes it)');
    perform set_config('request.jwt.claims', json_build_object('sub', hp2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.delete_my_account();
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = mp) = 'cancelled' and (select borrower_id from public.loans where id = mp) is null), '(27) F4: a borrower who undid a hand-off can still delete the account (the loan closes)');
    -- ---------------------------------------------------- the lender blocks, then undoes the borrower's hand-off themselves (S1) and the hand-off backstop
    perform set_config('request.jwt.claims', json_build_object('sub', hr2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (r1i,hr2,true,10,false) returning id into mr1;
    perform set_config('request.jwt.claims', json_build_object('sub', hr1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mr1;
    perform set_config('request.jwt.claims', json_build_object('sub', hr2, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.confirm_handoff(mr1, (select due_proposal_at from public.loans where id = mr1));
    perform set_config('request.jwt.claims', json_build_object('sub', hr1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.block_member(hr2);
    update public.loans set status = 'approved' where id = mr1;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select status from public.loans where id = mr1) = 'cancelled' and (select handed_off_by from public.loans where id = mr1) = hr2 and (select string_agg(k.kind || ':' || coalesce(k.outcome, 'open'), ',' order by k.seq) from public.loan_cards k where k.loan_id = mr1) like '%out:undone_blocked' and (select outcome_by from public.loan_cards where loan_id = mr1 and kind = 'out') = hr1), '(27) S1: the lender''s undo under their own block ends the loan too (no approved loan stays under a block)');
    perform set_config('request.jwt.claims', json_build_object('sub', hr3, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (r2i,hr3,true,10,false) returning id into mr2;
    perform set_config('request.jwt.claims', json_build_object('sub', hr1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mr2;
    perform set_config('request.jwt.claims', json_build_object('sub', hr3, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(mr2, (select due_proposal_at from public.loans where id = mr2));
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.blocks (blocker_id, blocked_id) values (hr1, hr3);       -- console: an accepted loan under a block
    perform set_config('request.jwt.claims', json_build_object('sub', hr1, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'handed_off' where id = mr2;
        res := res || 'FAIL (27) a hand-off is refused while the lender has blocked the borrower: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'request_unavailable', '(27) a hand-off is refused while the lender has blocked the borrower'); end;
    -- ---------------------------------------------------- the meeting address: no card or message ever holds it
    perform set_config('request.jwt.claims', json_build_object('sub', hs2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (s1i,hs2,true,10,false) returning id into ms;
    perform set_config('request.jwt.claims', json_build_object('sub', hs1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = ms;
    perform public.share_meeting_place(ms);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where loan_id = ms and kind = 'address_update') = 0), '(27) sharing an unchanged address posts nothing');
    update public.item_locations set address = 'Shared Street Two' where item_id = s1i;
    perform set_config('request.jwt.claims', json_build_object('sub', hs1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.share_meeting_place(ms);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where loan_id = ms and kind = 'address_update' and outcome = 'info' and from_id = hs1) = 1 and exists (select 1 from public.loan_meeting_places where loan_id = ms and address = 'Shared Street Two')), '(27) a changed address posts one info card and updates the snapshot');
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.item_locations set address = 'Shared Street Three' where item_id = s1i;
    perform set_config('request.jwt.claims', json_build_object('sub', hs1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.share_meeting_place(ms);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.item_locations set address = 'Shared Street Four' where item_id = s1i;
    perform set_config('request.jwt.claims', json_build_object('sub', hs1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.share_meeting_place(ms);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.item_locations set address = 'Shared Street Five' where item_id = s1i;
    perform set_config('request.jwt.claims', json_build_object('sub', hs1, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.share_meeting_place(ms);
        res := res || 'FAIL (27) the 4th address change in 24 hours is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'meeting_share_limit', '(27) the 4th address change in 24 hours is refused'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not exists (select 1 from public.loan_cards k join public.item_locations il on position(lower(il.address) in lower(k::text)) > 0) and not exists (select 1 from public.messages m join public.item_locations il on position(lower(il.address) in lower(m.body)) > 0)), '(27) no card or message contains any listing address');
    res := res || public.zz_t_line(((select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'loan_cards' and data_type = 'text') = 3), '(27) loan_cards has no text column besides kind, outcome and item_title');
    -- ---------------------------------------------------- unread and 'your move' (O5), my_conversations
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (v1i,hv2,true,10,false) returning id into mv3;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select conversation_id into cv from public.loans where id = mv3;
    perform set_config('request.jwt.claims', json_build_object('sub', hv1, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select unread from public.my_unread() where conversation_id = cv) = 1 and (select needs_you from public.my_unread() where conversation_id = cv)), '(27) a new request: one unread and your move for the lender');
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line((not exists (select 1 from public.my_unread() where conversation_id = cv)), '(27) the borrower has nothing unread and no move after requesting');
    perform set_config('request.jwt.claims', json_build_object('sub', hv1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.mark_conversation_read(cv, 1000000);
    res := res || public.zz_t_line((not exists (select 1 from public.my_unread() u where u.conversation_id = cv and u.unread > 0) and (select needs_you from public.my_unread() where conversation_id = cv)), '(27) reading clears the count but the move stays while the card is open');
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = mv3;
    res := res || public.zz_t_line((not exists (select 1 from public.my_unread() where conversation_id = cv)), '(27) the lender''s own cards never count and nothing waits for them after approving');
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select unread from public.my_unread() where conversation_id = cv) = 2 and (select needs_you from public.my_unread() where conversation_id = cv)), '(27) after approval the borrower has two unread cards and can say I''ve got it');
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (v2i,hv2,true,10,false) returning id into mv4;
    perform public.mark_conversation_read(cv, 1000000);
    perform set_config('request.jwt.claims', json_build_object('sub', hv1, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'declined' where id = mv4;
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select unread from public.my_unread() where conversation_id = cv) = 1), '(27) a final answer counts once, even for a card the reader posted themselves');
    perform set_config('request.jwt.claims', json_build_object('sub', hs2, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select unread from public.my_unread() u where u.conversation_id = (select conversation_id from public.loans where id = ms)) = 2), '(27) address-update cards never count as unread (three were posted)');
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.loans disable trigger loans_before_update; alter table public.loans disable trigger loans_due_at;
    update public.loans set due_proposal_at = null, due_proposed_by = null where id = mv3;
    alter table public.loans enable trigger loans_before_update; alter table public.loans enable trigger loans_due_at;
    update public.loan_cards set outcome = 'agreed', outcome_at = now() where loan_id = mv3 and kind = 'return_time' and outcome is null;
    perform set_config('request.jwt.claims', json_build_object('sub', hv1, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select needs_you from public.my_unread() where conversation_id = cv)), '(27) F14: an approved loan with no usable return time is the lender''s move');
    perform set_config('request.jwt.claims', json_build_object('sub', hv2, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line((not coalesce((select needs_you from public.my_unread() where conversation_id = cv), false)), '(27) F14: and not the borrower''s');
    perform set_config('request.jwt.claims', json_build_object('sub', hv3, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (v3i,hv3,true,10,false) returning id into m13;
    perform set_config('request.jwt.claims', json_build_object('sub', hv1, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select count(*) from public.my_conversations()) = 2), '(27) my_conversations lists the two chats that have content');
    insert into public.queue_entries (user_id, item_id) values (hv1, a5);      -- an item that is out: the join opens a chat with nothing in it
    res := res || public.zz_t_line(((select count(*) from public.my_conversations()) = 2), '(27) a chat opened by a queue join with nothing in it is not listed');
    res := res || public.zz_t_line(((select conversation_id from public.my_conversations() where other_id = hv2) = cv and (select last_seq from public.my_conversations() where other_id = hv2) = (select last_seq from public.conversations where id = cv) and (select other_name from public.my_conversations() where other_id = hv2) = 'HV2' and (select last_type from public.my_conversations() where other_id = hv2) = 'card'), '(27) my_conversations: the chat row carries the person, last_seq and the kind of the last item');
    res := res || public.zz_t_line(((select count(*) from public.my_conversations(10, now() + interval '1 day', null)) >= 1), '(27) my_conversations: a time cursor without an id still pages');
    res := res || public.zz_t_line(((select count(*) from public.my_conversations(1)) = 1 and (select conversation_id from public.my_conversations(1, (select last_activity_at from public.my_conversations(1)), (select conversation_id from public.my_conversations(1)))) <> (select conversation_id from public.my_conversations(1))), '(27) my_conversations pages by keyset');
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not exists (select 1 from (select conversation_id, seq from public.messages union all select conversation_id, seq from public.loan_cards) x group by conversation_id, seq having count(*) > 1)), '(27) seq is used once per conversation across messages and cards');
    perform set_config('request.jwt.claims', json_build_object('sub', hf, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select count(*) from public.loan_cards where conversation_id = cv) = 0), '(27) a stranger sees no card');
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not has_table_privilege('anon', 'public.loan_cards', 'select,insert,update,delete') and has_table_privilege('authenticated', 'public.loan_cards', 'select') and not has_table_privilege('authenticated', 'public.loan_cards', 'insert,update,delete')), '(27) loan_cards: anon nothing, authenticated select only');
    res := res || public.zz_t_line((not exists (select 1 from unnest(array['public._card_post(uuid,text,uuid,uuid,uuid,text,uuid,timestamptz,text)','public._card_lock(uuid,text[],text,uuid)','public._card_lock_entry(uuid,text,uuid)','public._card_stage(public.loans,text,uuid)','public.loans_cards()','public.queue_cards()']) fnx where has_function_privilege('authenticated', fnx, 'execute') or has_function_privilege('anon', fnx, 'execute'))), '(27) card helpers and triggers are executable by nobody');
    res := res || public.zz_t_line((has_function_privilege('authenticated', 'public.confirm_handoff(uuid,timestamptz)', 'execute') and not has_function_privilege('anon', 'public.confirm_handoff(uuid,timestamptz)', 'execute') and has_function_privilege('authenticated', 'public.my_unread()', 'execute') and not has_function_privilege('anon', 'public.my_unread()', 'execute') and has_function_privilege('authenticated', 'public.my_conversations(integer,timestamptz,uuid)', 'execute') and not has_function_privilege('anon', 'public.my_conversations(integer,timestamptz,uuid)', 'execute')), '(27) confirm_handoff, my_unread and my_conversations: authenticated only');
    drop function public.zz_t_line(boolean, text); drop function public.zz_t_err(text, text, text); drop function public.zz_t_st(text, text, text, text);
  exception when others then
    res := res || 'FAIL (27) the group stopped early: ' || left(sqlerrm, 200) || E'\n';
    begin reset role; exception when others then null; end;
  end;
  end if;
  -- <<< GROUP 27

  -- >>> GROUP 28
  -- ===================================================== 28: plain messages and start_conversation (own scenario; needs 26, 27 and 28)
  if not has28 then
    res := res || 'INFO 28-open-messages not applied yet: plain message tests skipped' || E'\n';
  elsif not has27 then
    res := res || 'INFO 28 is applied but 27 is not: the plain message tests are skipped' || E'\n';
  else
  declare
    n1 uuid := gen_random_uuid(); n2 uuid := gen_random_uuid(); n3 uuid := gen_random_uuid(); n4 uuid := gen_random_uuid(); n5 uuid := gen_random_uuid(); n6 uuid := gen_random_uuid(); n7 uuid := gen_random_uuid(); n8 uuid := gen_random_uuid(); n9 uuid := gen_random_uuid(); n10 uuid := gen_random_uuid(); ia uuid; ib uuid; ic uuid; idd uuid; la uuid; lb uuid; lc uuid; ld uuid;
    cx uuid; cy uuid; cid1 uuid := gen_random_uuid(); cid2 uuid := gen_random_uuid(); mid uuid; cnt int; v text;
  begin
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    create function public.zz_t_line(c boolean, label text) returns text language sql immutable as $f$ select (case when c is true then 'ok   ' else 'FAIL ' end) || label || E'\n' $f$;
    create function public.zz_t_err(e text, want text, label text) returns text language sql immutable as $f$ select (case when e like want || '%' then 'ok   ' else 'FAIL ' end) || label || ' (' || left(e, 44) || ')' || E'\n' $f$;
    create function public.zz_t_st(st text, want text, e text, label text) returns text language sql immutable as $f$ select (case when st = want then 'ok   ' else 'FAIL ' end) || label || ' (' || st || ': ' || left(e, 44) || ')' || E'\n' $f$;
    insert into auth.users (id, email, raw_user_meta_data) values
      (n1, 'n1-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N1')),
    (n2, 'n2-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N2')),
    (n3, 'n3-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N3')),
    (n4, 'n4-m28@test.invalid', jsonb_build_object('over_18_confirmed', false, 'display_name', 'N4')),
    (n5, 'n5-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N5')),
    (n6, 'n6-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N6')),
    (n7, 'n7-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N7')),
    (n8, 'n8-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N8')),
    (n9, 'n9-m28@test.invalid', jsonb_build_object('over_18_confirmed', true, 'display_name', 'N9')),
    (n10, 'n10-m28@test.invalid', jsonb_build_object('over_18_confirmed', false, 'display_name', 'N10'));
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    cx := public.start_conversation(n2, 'hello there', cid1);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line(((select count(*) from public.conversations where user_lo in (n1, n2) and user_hi in (n1, n2)) = 1 and (select started_via from public.conversations where id = cx) = 'message' and (select created_by from public.conversations where id = cx) = n1), '(28) start_conversation creates the pair''s conversation, started by the caller');
    res := res || public.zz_t_line(((select count(*) from public.messages where conversation_id = cx) = 1 and (select seq from public.messages where conversation_id = cx) = 1 and (select loan_id from public.messages where conversation_id = cx) is null and (select client_id from public.messages where conversation_id = cx) = cid1), '(28) the first message is plain (no loan), numbered 1, with its client id');
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    cy := public.start_conversation(n2, 'hello there', cid1);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((cy = cx and (select count(*) from public.messages where conversation_id = cx) = 1), '(28) a retry with the same client id returns the same conversation and adds no message');
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    cy := public.start_conversation(n2, 'second message', gen_random_uuid());
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((cy = cx and (select count(*) from public.messages where conversation_id = cx) = 2 and (select count(*) from public.conversations where created_by = n1) = 1), '(28) a new message to an existing pair uses the same conversation and does not count as a start');
    perform set_config('request.jwt.claims', json_build_object('sub', n2, 'role', 'authenticated')::text, true); set local role authenticated;
    cy := public.start_conversation(n1, 'and back', null);
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((cy = cx and (select count(*) from public.messages where conversation_id = cx and sender_id = n2) = 1), '(28) the other person starting the same pair ends up in the same conversation');
    perform set_config('request.jwt.claims', json_build_object('sub', n2, 'role', 'authenticated')::text, true); set local role authenticated;
    begin insert into public.messages (conversation_id, sender_id, body) values (cx, n2, 'plain, no loan');
        res := res || 'ok   (28) a member can send a plain message into the conversation' || E'\n';
  exception when others then res := res || 'FAIL (28) a member can send a plain message into the conversation: ' || left(sqlerrm, 90) || E'\n'; end;
    res := res || public.zz_t_line(((select unread from public.my_unread() where conversation_id = cx) = 2), '(28) unread counts only the other person''s texts (N2 sees N1''s two, not their own)');
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select unread from public.my_unread() where conversation_id = cx) = 2), '(28) the other person has the two texts unread');
    begin insert into public.messages (conversation_id, sender_id, body) values (cx, n1, 'reply');
        res := res || 'ok   (28) and can answer' || E'\n';
  exception when others then res := res || 'FAIL (28) and can answer: ' || left(sqlerrm, 90) || E'\n'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', n3, 'role', 'authenticated')::text, true); set local role authenticated;
    res := res || public.zz_t_line(((select count(*) from public.messages where conversation_id = cx) = 0), '(28) a stranger reads no plain message');
    begin insert into public.messages (conversation_id, sender_id, body) values (cx, n3, 'intruder');
        res := res || 'FAIL (28) a stranger cannot send into a conversation: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(28) a stranger cannot send into a conversation'); end;
    begin insert into public.messages (conversation_id, sender_id, body) values (cx, n1, 'spoof');
        res := res || 'FAIL (28) nor in somebody else''s name: accepted' || E'\n';
  exception when others then res := res || public.zz_t_st(sqlstate, '42501', sqlerrm, '(28) nor in somebody else''s name'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.start_conversation(n1, 'to me', null);
        res := res || 'FAIL (28) you cannot start a conversation with yourself: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_self', '(28) you cannot start a conversation with yourself'); end;
    begin select public.start_conversation(gen_random_uuid(), 'to nobody', null);
        res := res || 'FAIL (28) an unknown member is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'member_not_found', '(28) an unknown member is refused'); end;
    begin select public.start_conversation(n3, '   ', null);
        res := res || 'FAIL (28) a blank first message is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'new row for relation', '(28) a blank first message is refused'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not exists (select 1 from public.conversations where user_lo in (n1, n3) and user_hi in (n1, n3))), '(28) a refused start leaves no conversation behind');
    perform set_config('request.jwt.claims', json_build_object('sub', n4, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.start_conversation(n1, 'hi', null);
        res := res || 'FAIL (28) without the 18+ confirmation a start is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_adult_only', '(28) without the 18+ confirmation a start is refused'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.conversations (user_lo, user_hi, started_via) values (least(n4, n6), greatest(n4, n6), 'backfill') returning id into cid2;
    perform set_config('request.jwt.claims', json_build_object('sub', n4, 'role', 'authenticated')::text, true); set local role authenticated;
    begin insert into public.messages (conversation_id, sender_id, body) values (cid2, n4, 'hi');
        res := res || 'FAIL (28) nor can they send a plain message: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_adult_only', '(28) nor can they send a plain message'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.block_member(n3);
    begin select public.start_conversation(n3, 'hi', null);
        res := res || 'FAIL (28) a block refuses the start before anything is created: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_unavailable', '(28) a block refuses the start before anything is created'); end;
    perform set_config('request.jwt.claims', json_build_object('sub', n3, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.start_conversation(n1, 'hi', null);
        res := res || 'FAIL (28) and from the blocked side: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_unavailable', '(28) and from the blocked side'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not exists (select 1 from public.conversations where user_lo in (n1, n3) and user_hi in (n1, n3))), '(28) nothing was created either way');
    perform set_config('request.jwt.claims', json_build_object('sub', n1, 'role', 'authenticated')::text, true); set local role authenticated;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    begin select public.start_conversation(n1, 'anon', null);
        res := res || 'FAIL (28) start_conversation needs a signed-in member: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'not_signed_in', '(28) start_conversation needs a signed-in member'); end;
    insert into public.conversations (user_lo, user_hi, started_via, created_by) select null, n5, 'message', n5 from generate_series(1, 20);
    perform set_config('request.jwt.claims', json_build_object('sub', n5, 'role', 'authenticated')::text, true); set local role authenticated;
    begin select public.start_conversation(n1, 'one too many', null);
        res := res || 'FAIL (28) the 21st new conversation in 24 hours is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'conversation_cap_reached', '(28) the 21st new conversation in 24 hours is refused'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((not exists (select 1 from public.conversations where user_lo in (n1, n5) and user_hi in (n1, n5))), '(28) and leaves nothing behind');
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.conversations (user_lo, user_hi, started_via) values (n6, null, 'backfill') returning id into cid2;
    perform set_config('request.jwt.claims', json_build_object('sub', n6, 'role', 'authenticated')::text, true); set local role authenticated;
    begin insert into public.messages (conversation_id, sender_id, body) values (cid2, n6, 'is anyone there');
        res := res || 'FAIL (28) a plain message into a conversation whose other member is gone is refused: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_closed', '(28) a plain message into a conversation whose other member is gone is refused'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (n7,'i1','camping',true,10,'Toronto',array[n7::text||'/seed/a.jpg']) returning id into ia;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (n7,'i2','camping',true,10,'Toronto',array[n7::text||'/seed/a.jpg']) returning id into ib;
    perform set_config('request.jwt.claims', json_build_object('sub', n8, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (ia,n8,true,10,false) returning id into la;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (ib,n8,true,10,false) returning id into lb;
    perform set_config('request.jwt.claims', json_build_object('sub', n7, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id in (la, lb);
    perform set_config('request.jwt.claims', json_build_object('sub', n8, 'role', 'authenticated')::text, true); set local role authenticated;
    perform public.accept_return_time(la, (select due_proposal_at from public.loans where id = la)); perform public.accept_return_time(lb, (select due_proposal_at from public.loans where id = lb));
    perform set_config('request.jwt.claims', json_build_object('sub', n7, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set status = 'handed_off' where id in (la, lb);
    perform set_config('request.jwt.claims', json_build_object('sub', n8, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = now() where id in (la, lb);
    perform set_config('request.jwt.claims', json_build_object('sub', n7, 'role', 'authenticated')::text, true); set local role authenticated;
    update public.loans set borrower_returned_at = null where id = lb;      -- Not back yet: the return check stays on record
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.loans disable trigger loans_before_update; update public.loans set handed_off_at = now() - interval '2 hours' where id in (la, lb); alter table public.loans enable trigger loans_before_update;
    perform set_config('request.jwt.claims', json_build_object('sub', n7, 'role', 'authenticated')::text, true); set local role authenticated;
    begin update public.loans set status = 'damaged', damage_note = 'the lid is cracked' where id = la;
        res := res || 'ok   (28) damage_unconfirmed does not apply once the borrower set the return mark' || E'\n';
  exception when others then res := res || 'FAIL (28) damage_unconfirmed does not apply once the borrower set the return mark: ' || left(sqlerrm, 90) || E'\n'; end;
    begin update public.loans set status = 'damaged', damage_note = 'the lid is cracked' where id = lb;
        res := res || 'ok   (28) nor after Not back yet (the return check is on record)' || E'\n';
  exception when others then res := res || 'FAIL (28) nor after Not back yet (the return check is on record): ' || left(sqlerrm, 90) || E'\n'; end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (n10,'i3','camping',true,10,'Toronto',array[n10::text||'/seed/a.jpg']) returning id into ic;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (n10,'i4','camping',true,10,'Toronto',array[n10::text||'/seed/a.jpg']) returning id into idd;
    perform set_config('request.jwt.claims', json_build_object('sub', n9, 'role', 'authenticated')::text, true); set local role authenticated;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (ic,n9,true,10,false) returning id into lc;
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (idd,n9,true,10,false) returning id into ld;
    perform set_config('request.jwt.claims', json_build_object('sub', n10, 'role', 'authenticated')::text, true); set local role authenticated;
    begin insert into public.messages (loan_id, sender_id, body) values (lc, n10, 'is this still free');
        res := res || 'FAIL (28) M3: a member without the 18+ confirmation cannot text on a requested loan: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_adult_only', '(28) M3: a member without the 18+ confirmation cannot text on a requested loan'); end;
    update public.loans set status = 'declined' where id = ld;
    begin insert into public.messages (loan_id, sender_id, body) values (ld, n10, 'sorry');
        res := res || 'FAIL (28) M3: nor on a declined loan: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_adult_only', '(28) M3: nor on a declined loan'); end;
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = lc;
    begin insert into public.messages (loan_id, sender_id, body) values (lc, n10, 'see you then');
        res := res || 'ok   (28) M3: once the loan is approved the loan-bound message keeps today''s rule (no 18+ test)' || E'\n';
  exception when others then res := res || 'FAIL (28) M3: once the loan is approved the loan-bound message keeps today''s rule (no 18+ test): ' || left(sqlerrm, 90) || E'\n'; end;
    begin insert into public.messages (conversation_id, sender_id, body) values ((select conversation_id from public.loans where id = lc), n10, 'plain');
        res := res || 'FAIL (28) M3: a plain message in the same conversation still needs the confirmation: accepted' || E'\n';
  exception when others then res := res || public.zz_t_err(sqlerrm, 'message_adult_only', '(28) M3: a plain message in the same conversation still needs the confirmation'); end;
    reset role; perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || public.zz_t_line((has_function_privilege('authenticated', 'public.start_conversation(uuid,text,uuid)', 'execute') and not has_function_privilege('anon', 'public.start_conversation(uuid,text,uuid)', 'execute')), '(28) start_conversation: authenticated only');
    drop function public.zz_t_line(boolean, text); drop function public.zz_t_err(text, text, text); drop function public.zz_t_st(text, text, text, text);
  exception when others then
    res := res || 'FAIL (28) the group stopped early: ' || left(sqlerrm, 200) || E'\n';
    begin reset role; exception when others then null; end;
  end;
  end if;
  -- <<< GROUP 28

  raise exception E'BEHAVIOUR TEST REPORT (transaction rolled back)\n%', res;
end $test$;

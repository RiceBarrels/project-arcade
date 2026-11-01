-- project-arcade behaviour test for the schema after 01-09 (plus 10-21 when applied: each of those parts is skipped with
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
  has11 boolean; has12 boolean; has13 boolean; has14 boolean; has15 boolean; has16 boolean; has17 boolean; has18 boolean; has19 boolean; has20 boolean; has21 boolean;
  pd_u6 uuid := gen_random_uuid(); pd_z6 uuid := gen_random_uuid(); pd_r1 uuid := gen_random_uuid(); pd_r2 uuid := gen_random_uuid();
  pd_s1 uuid := gen_random_uuid(); pd_s2 uuid := gen_random_uuid(); pd_t1 uuid := gen_random_uuid();
  pd_qa uuid; pd_qb uuid; pd_qc uuid; pd_lqa uuid; pd_lqb uuid;
  pd_sig1 text; pd_sig2 text; pd_exp text := 'declined,cancelled,cancelled,cancelled';
  pd_u1 uuid := gen_random_uuid(); pd_u2 uuid := gen_random_uuid(); pd_u3 uuid := gen_random_uuid(); pd_u4 uuid := gen_random_uuid(); pd_u5 uuid := gen_random_uuid(); pd_z1 uuid := gen_random_uuid(); pd_z2 uuid := gen_random_uuid(); pd_w1 uuid := gen_random_uuid(); pd_w2 uuid := gen_random_uuid(); pd_x uuid := gen_random_uuid(); pd_y uuid := gen_random_uuid(); pd_n uuid := gen_random_uuid();
  pd_ia1 uuid; pd_ib1 uuid; pd_ic1 uuid; pd_id1 uuid; pd_ie1 uuid; pd_if1 uuid; pd_la1 uuid; pd_lb1 uuid; pd_lc1 uuid; pd_ld1 uuid; pd_ia2 uuid; pd_ib2 uuid; pd_ic2 uuid; pd_id2 uuid; pd_ie2 uuid; pd_if2 uuid; pd_la2 uuid; pd_lb2 uuid; pd_lc2 uuid; pd_ld2 uuid; pd_ia3 uuid; pd_ib3 uuid; pd_la3 uuid; pd_lb3 uuid; pd_ig4 uuid; pd_ih4 uuid; pd_ie4 uuid; pd_lg4 uuid; pd_lh4 uuid; pd_ig5 uuid; pd_ie5 uuid; pd_lg5 uuid; pd_iy uuid; pd_ly uuid;
  ru_p uuid := gen_random_uuid(); ru_q uuid := gen_random_uuid(); ru_r uuid := gen_random_uuid();
  ri1 uuid; ri2 uuid; ri3 uuid; ri4 uuid; ri5 uuid; ri6 uuid; ri7 uuid; arr uuid[];
  u_p uuid := gen_random_uuid(); u_q uuid := gen_random_uuid(); u_r uuid := gen_random_uuid(); u_s uuid := gen_random_uuid();
  item3 uuid; item4 uuid; loan_q uuid; loan_s uuid; part21 boolean; ks text[]; k1 int; k2 int;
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
  has21 := exists (select 1 from pg_trigger where tgname = 'messages_realtime_ins' and not tgisinternal);
  if has16 and not has18 then
    res := res || 'INFO 16 is applied but 18-return-time-stands is not: the loan flows below approve with the old one-column time, and the return time checks (which describe the model after 18) are skipped' || E'\n';
  end if;
  res := res || format('INFO applied files: 11=%s 12=%s 13=%s 14=%s 15=%s 16=%s 17=%s 18=%s 19=%s 20=%s 21=%s%s', has11, has12, has13, has14, has15, has16, has17, has18, has19, has20, has21, E'\n');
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
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city) values (L,'x','Power Tools',true,10,'Z');
        res := res || 'FAIL power-tools category accepted' || E'\n';
  exception when others then res := res || 'ok   power-tools category rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,city) values (L,'x','camping',false,10,'Z');
        res := res || 'FAIL safety_ack=false accepted' || E'\n';
  exception when others then res := res || 'ok   safety_ack=false rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,city) values (L,'x','camping',true,'Z');
        res := res || 'FAIL missing damage_price accepted' || E'\n';
  exception when others then res := res || 'ok   missing damage_price rejected (' || sqlstate || ')' || E'\n'; end;
  begin insert into public.items (owner_id,title,category,safety_ack,damage_price,damage_waived,city) values (L,'x','camping',true,10,true,'Z');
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
    res := res || format('%s (17) BEFORE INSERT order on loans: %s%s', case when v = case when has16 then 'loans_ack_damage,loans_before_insert,loans_due_at' else 'loans_ack_damage,loans_before_insert' end then 'ok  ' else 'FAIL' end, v, E'\n');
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
  update public.messages set body = 'edited' where id = msg;   get diagnostics n = row_count;
  res := res || format('%s messages cannot be edited (%s rows)%s', case when n=0 then 'ok  ' else 'FAIL' end, n, E'\n');
  delete from public.messages where id = msg;                   get diagnostics n = row_count;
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
        res := res || 'FAIL message on a declined loan accepted' || E'\n';
  exception when others then res := res || 'ok   no messages on a declined loan (' || sqlstate || ')' || E'\n'; end;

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
    res := res || 'INFO 10-places not applied yet: places tests skipped' || E'\n';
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
        res := res || 'FAIL message on a merely requested loan accepted' || E'\n';
  exception when others then res := res || 'ok   no messages before approval (' || sqlstate || ')' || E'\n'; end;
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
    res := res || format('%s (13) message rate limit: %s accepted then "%s" (want 29 then message_rate_limited)%s',
      case when cnt = 29 and v like 'message_rate_limited%' then 'ok  ' else 'FAIL' end, cnt, left(v, 22), E'\n');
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
    res := res || format('%s (13) the borrower message in that thread is redacted (%s, want 1)%s', case when n=1 then 'ok  ' else 'FAIL' end, n, E'\n');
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
  res := res || format('%s message threads kept (%s msgs, want 3)%s', case when n=3 then 'ok  ' else 'FAIL' end, n, E'\n');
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
    update public.items set status = 'on_loan' where id = ri6;     -- set by the console; users cannot do this by hand (11)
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
    alter table public.loans disable trigger loans_before_update;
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
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = pd_lqa;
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

  -- ===================================================== 21: live updates (ids-only events on private topics) and unread counts
  -- Own scenario with four new people: P lends item3 and item4, Q borrows item3, R and S queue for it, S asks for item4.
  -- Everything is rolled back with the transaction. Message and read times are moved around by the console steps below,
  -- because now() is constant inside one transaction.
  if not has21 then
    res := res || 'INFO 21-realtime not applied yet: live update and unread tests skipped' || E'\n';
  elsif not has18 then
    res := res || 'INFO 21-realtime is applied but 18-return-time-stands is not: the live update tests are skipped' || E'\n';
  else
  begin
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    insert into auth.users (id, email, raw_user_meta_data) values
      (u_p, 'p21@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (u_q, 'q21@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (u_r, 'r21@test.invalid', jsonb_build_object('over_18_confirmed', true)),
      (u_s, 's21@test.invalid', jsonb_build_object('over_18_confirmed', true));
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (u_p,'Ladder','camping',true,30,'Toronto',array[u_p::text||'/seed/a.jpg']) returning id into item3;
    insert into public.items (owner_id,title,category,safety_ack,damage_price,city,photos) values (u_p,'Rope','camping',true,12,'Toronto',array[u_p::text||'/seed/a.jpg']) returning id into item4;
    -- does realtime.messages have a partition for today? realtime.send swallows its own errors, so look at what arrived
    perform realtime.send(jsonb_build_object('probe', 1), 'probe21', 'probe21:' || u_p::text, true);
    select count(*) into n from realtime.messages where topic = 'probe21:' || u_p::text;
    part21 := (n = 1);
    if not part21 then
      res := res || 'INFO 21: realtime.messages has no partition for today, so the event checks are skipped (the other checks still run)' || E'\n';
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item3,u_q,true,30,false) returning id into loan_q;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    if part21 then
      select count(*) into k1 from realtime.messages where topic = 'user:' || u_p::text and event = 'loan' and payload->>'loan_id' = loan_q::text and payload->>'status' = 'requested' and payload->>'old_status' is null and payload->>'role' = 'lender' and payload->>'actor' = u_q::text;
      select count(*) into k2 from realtime.messages where topic = 'user:' || u_q::text and event = 'loan' and payload->>'loan_id' = loan_q::text and payload->>'status' = 'requested' and payload->>'role' = 'borrower';
      res := res || format('%s (21) a new request sends one loan event to each person, with the right role%s', case when k1 = 1 and k2 = 1 then 'ok  ' else 'FAIL' end, E'\n');
      select (select array_agg(k order by k) from jsonb_object_keys(m.payload) k) into ks from realtime.messages m where m.topic = 'user:' || u_p::text and m.event = 'loan' limit 1;
      res := res || format('%s (21) a loan event carries only ids, states and roles%s', case when ks = array['actor','id','item_id','loan_id','old_status','role','status'] then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = loan_q;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    perform public.accept_return_time(loan_q, (select due_proposal_at from public.loans where id = loan_q));
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    if part21 then
      select count(*) into k1 from realtime.messages where topic = 'user:' || u_p::text and event = 'loan' and payload->>'loan_id' = loan_q::text;
      select count(*) into k2 from realtime.messages where topic = 'user:' || u_q::text and event = 'loan' and payload->>'loan_id' = loan_q::text;
      res := res || format('%s (21) approving and agreeing the return time each send a loan event to both people (%s)%s', case when k1 = 3 and k2 = k1 then 'ok  ' else 'FAIL' end, k1::text, E'\n');
      select count(*) into n from realtime.messages where topic = 'user:' || u_q::text and event = 'loan' and payload->>'status' = 'approved' and payload->>'old_status' = 'requested' and payload->>'role' = 'borrower' and payload->>'actor' = u_p::text;
      res := res || format('%s (21) the approval event says requested to approved, role borrower, and who acted%s', case when n >= 1 then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    insert into public.messages (loan_id,sender_id,body) values (loan_q,u_q,'hello from Q');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_r, 'role', 'authenticated')::text, true);
    begin insert into public.messages (loan_id,sender_id,body) values (loan_q,u_r,'let me in');
          res := res || 'FAIL (21) a stranger posted into the thread' || E'\n';
    exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(21) a refused write (stranger posting into the thread) is refused (' || sqlstate || ')' || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.messages set created_at = now() - interval '3 hours' where loan_id = loan_q;
    if part21 then
      select count(*) into k1 from realtime.messages where topic = 'user:' || u_p::text and event = 'message' and payload->>'loan_id' = loan_q::text and payload->>'sender_id' = u_q::text;
      select count(*) into k2 from realtime.messages where topic = 'user:' || u_q::text and event = 'message' and payload->>'loan_id' = loan_q::text;
      select count(*) into n from realtime.messages where topic = 'user:' || u_r::text;
      res := res || format('%s (21) one message sends exactly one event to each person and none to a stranger or after a refused write%s', case when k1 = 1 and k2 = 1 and n = 0 then 'ok  ' else 'FAIL' end, E'\n');
      select (select array_agg(k order by k) from jsonb_object_keys(m.payload) k) into ks from realtime.messages m where m.topic = 'user:' || u_p::text and m.event = 'message' limit 1;
      select count(*) into n from realtime.messages where payload::text like '%hello%' or payload::text like '%let me in%';
      res := res || format('%s (21) a message event carries ids only, never the text%s', case when ks = array['id','loan_id','message_id','sender_id'] and n = 0 then 'ok  ' else 'FAIL' end, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    insert into public.messages (loan_id,sender_id,body) values (loan_q,u_p,'p1'), (loan_q,u_p,'p2');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    update public.messages set created_at = now() - interval '2 hours' where loan_id = loan_q and sender_id = u_p;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    n := coalesce((select unread from public.my_unread() where loan_id = loan_q), 0);
    res := res || format('%s (21) the borrower has 2 unread messages (the lender sent 2) (%s)%s', case when n = 2 then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    n := coalesce((select unread from public.my_unread() where loan_id = loan_q), 0);
    res := res || format('%s (21) the lender has 1 unread message (own messages never count) (%s)%s', case when n = 1 then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_r, 'role', 'authenticated')::text, true);
    select count(*) into n from public.my_unread();
    res := res || format('%s (21) a stranger has no unread counts (%s)%s', case when n = 0 then 'ok  ' else 'FAIL' end, n, E'\n');
    begin perform public.mark_loan_read(loan_q);
          res := res || 'FAIL (21) a stranger marked a thread read' || E'\n';
    exception when others then res := res || case when sqlerrm like 'read_not_party%' then 'ok   ' else 'FAIL ' end || '(21) mark_loan_read refuses a stranger (' || left(sqlerrm, 16) || ')' || E'\n'; end;
    begin perform public.mark_loan_read(gen_random_uuid());
          res := res || 'FAIL (21) an unknown loan was marked read' || E'\n';
    exception when others then res := res || case when sqlerrm like 'read_not_party%' then 'ok   ' else 'FAIL ' end || '(21) mark_loan_read treats an unknown loan like a stranger (' || left(sqlerrm, 16) || ')' || E'\n'; end;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    perform public.mark_loan_read(loan_q);
    perform public.mark_loan_read(loan_q);
    select count(*) into n from public.my_unread();
    res := res || format('%s (21) after mark_loan_read the borrower has no unread (called twice) (%s)%s', case when n = 0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into k1 from public.loan_reads where user_id = u_q;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    select count(*) into k2 from public.loan_reads where user_id = u_q;
    res := res || format('%s (21) a read row is visible to its owner only (%s)%s', case when k1 = 1 and k2 = 0 then 'ok  ' else 'FAIL' end, k1 || '/' || k2, E'\n');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    if part21 then
      select count(*) into n from realtime.messages where topic = 'user:' || u_q::text and event = 'read' and payload->>'loan_id' = loan_q::text;
      select count(*) into k2 from realtime.messages where topic = 'user:' || u_p::text and event = 'read';
      res := res || format('%s (21) reading sends one read event to the reader only; the second call sends none (%s)%s', case when n = 1 and k2 = 0 then 'ok  ' else 'FAIL' end, n || '/' || k2, E'\n');
    end if;
    -- time passes: the borrower's last read moves back one hour (the trigger is switched off for this one update)
    alter table public.loan_reads disable trigger loan_reads_realtime;
    update public.loan_reads set last_read_at = now() - interval '1 hour' where loan_id = loan_q and user_id = u_q;
    alter table public.loan_reads enable trigger loan_reads_realtime;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    insert into public.messages (loan_id,sender_id,body) values (loan_q,u_p,'p3');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    n := coalesce((select unread from public.my_unread() where loan_id = loan_q), 0);
    perform public.mark_loan_read(loan_q);
    k1 := (select count(*) from public.my_unread());
    res := res || format('%s (21) a new message makes 1 unread again and reading clears it (%s)%s', case when n = 1 and k1 = 0 then 'ok  ' else 'FAIL' end, n || '/' || k1, E'\n');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    if part21 then
      select count(*) into n from realtime.messages where topic = 'user:' || u_q::text and event = 'read' and payload->>'loan_id' = loan_q::text;
      res := res || format('%s (21) a read that changes something sends a second read event (%s)%s', case when n = 2 then 'ok  ' else 'FAIL' end, n, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    update public.loans set status = 'handed_off' where id = loan_q;
    perform public.mark_loan_read(loan_q);
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.loan_reads disable trigger loan_reads_realtime;
    update public.loan_reads set last_read_at = now() - interval '1 hour' where loan_id = loan_q and user_id = u_p;
    alter table public.loan_reads enable trigger loan_reads_realtime;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    insert into public.messages (loan_id,sender_id,body) values (loan_q,u_q,'late message');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    n := coalesce((select unread from public.my_unread() where loan_id = loan_q), 0);
    res := res || format('%s (21) the lender has 1 unread again after the borrower wrote (%s)%s', case when n = 1 then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_r, 'role', 'authenticated')::text, true);
    insert into public.queue_entries (item_id,user_id,status) values (item3,u_r,'waiting');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_s, 'role', 'authenticated')::text, true);
    insert into public.queue_entries (item_id,user_id,status) values (item3,u_s,'waiting');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    alter table public.queue_entries disable trigger queue_guard;
    update public.queue_entries set created_at = now() - interval '1 hour' where user_id = u_r and item_id = item3;
    alter table public.queue_entries enable trigger queue_guard;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    update public.loans set status = 'returned' where id = loan_q;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select count(*) into n from public.queue_entries where user_id = u_r and item_id = item3 and status = 'offered';
    res := res || format('%s (21) returning the item offered it to the first person in the queue (setup for the queue events)%s', case when n = 1 then 'ok  ' else 'FAIL' end, E'\n');
    if part21 then
      select count(*) into k1 from realtime.messages where topic = 'user:' || u_r::text and event = 'queue' and payload->>'role' = 'waiter' and payload->>'status' = 'offered' and payload->>'old_status' = 'waiting';
      select count(*) into k2 from realtime.messages where topic = 'user:' || u_s::text and event = 'queue' and payload->>'status' = 'offered';
      select (select array_agg(k order by k) from jsonb_object_keys(m.payload) k) into ks from realtime.messages m where m.topic = 'user:' || u_p::text and m.event = 'queue' limit 1;
      select count(*) into n from realtime.messages where topic = 'user:' || u_p::text and event = 'queue' and payload->>'role' = 'owner' and payload->>'item_id' = item3::text;
      res := res || format('%s (21) an offer reaches the offered person and the owner (ids only); the other waiting person gets nothing (%s)%s', case when k1 = 1 and k2 = 0 and n = 1 and ks = array['id','item_id','role'] then 'ok  ' else 'FAIL' end, k1 || '/' || k2 || '/' || n, E'\n');
      select count(*) into n from realtime.messages where topic = 'user:' || u_s::text and event = 'queue' and payload->>'status' = 'waiting';
      res := res || format('%s (21) joining the queue sends the waiting person one queue event (%s)%s', case when n = 1 then 'ok  ' else 'FAIL' end, n, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_s, 'role', 'authenticated')::text, true);
    insert into public.loans (item_id,borrower_id,borrower_ack_damage_price,damage_price,damage_waived) values (item4,u_s,true,12,false) returning id into loan_s;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    update public.loans set status = 'approved', due_proposal_at = now() + interval '7 days' where id = loan_s;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_s, 'role', 'authenticated')::text, true);
    insert into public.messages (loan_id,sender_id,body) values (loan_s,u_s,'hi from S');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    k1 := coalesce((select unread from public.my_unread() where loan_id = loan_s), 0);
    update public.loans set status = 'cancelled' where id = loan_s;
    k2 := coalesce((select unread from public.my_unread() where loan_id = loan_s), 0);
    res := res || format('%s (21) a message counts while the loan is open and stops counting when the loan is cancelled (%s)%s', case when k1 = 1 and k2 = 0 then 'ok  ' else 'FAIL' end, k1 || '/' || k2, E'\n');
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select count(*) into k1 from realtime.messages where topic = 'user:' || u_p::text and event = 'message_changed';
    select count(*) into k2 from realtime.messages where topic = 'user:' || u_p::text and event = 'loan';
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_q, 'role', 'authenticated')::text, true);
    begin perform public.delete_my_account();
    exception when others then res := res || 'FAIL (21) delete_my_account failed with the realtime triggers in place: ' || left(sqlerrm, 80) || E'\n'; end;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select count(*) into n from public.profiles where id = u_q;
    res := res || format('%s (21) the borrower''s account is deleted (the realtime triggers did not block it) (%s)%s', case when n = 0 then 'ok  ' else 'FAIL' end, n, E'\n');
    select count(*) into n from public.loan_reads where user_id = u_q;
    res := res || format('%s (21) the deleted person''s read rows are gone (%s)%s', case when n = 0 then 'ok  ' else 'FAIL' end, n, E'\n');
    if part21 then
      select count(*) into n from realtime.messages where topic = 'user:' || u_p::text and event = 'loan';
      select count(*) into k1 from realtime.messages where topic = 'user:' || u_p::text and event = 'message_changed' and payload->>'loan_id' = loan_q::text;
      res := res || format('%s (21) the remaining person gets message_changed (redaction) and a loan event (anonymised loan) (%s)%s', case when k1 >= 1 and n >= k2 + 1 then 'ok  ' else 'FAIL' end, k1 || '/' || n, E'\n');
    end if;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    n := coalesce((select unread from public.my_unread() where loan_id = loan_q), 0);
    perform public.mark_loan_read(loan_q);
    k1 := (select count(*) from public.my_unread() where loan_id = loan_q);
    res := res || format('%s (21) a message from a deleted account counts as unread until it is read (%s)%s', case when n = 1 and k1 = 0 then 'ok  ' else 'FAIL' end, n || '/' || k1, E'\n');
    -- who may join which topic: Realtime runs the policy with the topic setting; simulate it
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    select count(*) into n from pg_policies where schemaname = 'realtime' and tablename = 'messages';
    res := res || format('%s (21) pa_own_topic_read is the only policy on realtime.messages and it is a select policy (%s)%s', case when n = 1 and exists (select 1 from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname = 'pa_own_topic_read' and cmd = 'SELECT') then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    perform set_config('realtime.topic', 'user:' || u_p::text, true);
    select count(*) into k1 from realtime.messages;
    perform set_config('realtime.topic', 'user:' || u_q::text, true);
    select count(*) into k2 from realtime.messages;
    perform set_config('realtime.topic', '', true);
    select count(*) into n from realtime.messages;
    if part21 then
      res := res || format('%s (21) a person can read the broadcast table only with their own topic (own / someone else''s / none) (%s)%s', case when k1 > 0 and k2 = 0 and n = 0 then 'ok  ' else 'FAIL' end, k1 || '/' || k2 || '/' || n, E'\n');
    else
      res := res || format('%s (21) someone else''s topic and no topic show nothing (%s)%s', case when k2 = 0 and n = 0 then 'ok  ' else 'FAIL' end, k2 || '/' || n, E'\n');
    end if;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    perform set_config('realtime.topic', 'user:' || u_p::text, true);
    select count(*) into n from realtime.messages;
    res := res || format('%s (21) a visitor who is not signed in sees nothing, even with a valid topic name (%s)%s', case when n = 0 then 'ok  ' else 'FAIL' end, n, E'\n');
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', u_p, 'role', 'authenticated')::text, true);
    if part21 then
      begin insert into realtime.messages (topic, extension, payload, event, private) values ('user:' || u_p::text, 'broadcast', '{}'::jsonb, 'forged', true);
            res := res || 'FAIL (21) a signed-in person inserted a broadcast' || E'\n';
      exception when others then res := res || case when sqlstate = '42501' then 'ok   ' else 'FAIL ' end || '(21) a signed-in person cannot send a broadcast (' || sqlstate || ')' || E'\n'; end;
    end if;
    reset role;
    perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
    res := res || format('%s (21) grants: anon cannot run mark_loan_read / my_unread, authenticated can; nobody can run the helpers or write loan_reads%s',
      case when not has_function_privilege('anon', 'public.mark_loan_read(uuid)', 'execute') and not has_function_privilege('anon', 'public.my_unread()', 'execute')
                and has_function_privilege('authenticated', 'public.mark_loan_read(uuid)', 'execute') and has_function_privilege('authenticated', 'public.my_unread()', 'execute')
                and not has_function_privilege('authenticated', 'public.rt_notify(uuid, text, jsonb)', 'execute') and not has_function_privilege('anon', 'public.rt_notify(uuid, text, jsonb)', 'execute')
                and not has_function_privilege('authenticated', 'public.messages_realtime()', 'execute') and not has_function_privilege('authenticated', 'public.loans_realtime()', 'execute')
                and not has_function_privilege('authenticated', 'public.queue_realtime()', 'execute') and not has_function_privilege('authenticated', 'public.loan_reads_realtime()', 'execute')
                and not has_table_privilege('anon', 'public.loan_reads', 'select,insert,update,delete')
                and has_table_privilege('authenticated', 'public.loan_reads', 'select')
                and not has_table_privilege('authenticated', 'public.loan_reads', 'insert,update,delete') then 'ok  ' else 'FAIL' end, E'\n');
  exception when others then
    res := res || 'FAIL (21) the group stopped early: ' || left(sqlerrm, 120) || E'\n';
  end;
  end if;

  raise exception E'BEHAVIOUR TEST REPORT (transaction rolled back)\n%', res;
end $test$;

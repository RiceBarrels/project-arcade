# Questions for native-speaker reviewers (11 languages)

- **Date:** 2026-10-24
- **For:** native speakers reviewing the translations, one person per language. Lawyer questions are marked separately; they are not for the language reviewer.
- **Status:** every translation in this project is machine-assisted. Each was written by one agent and checked by a second, independent agent. No native speaker and no lawyer has reviewed any of it.
- **Where the text lives:** UI strings are in `i18n/messages/<code>.json` (the key is the English text). The privacy page is `docs/legal-drafts/<code>/privacy.md`, copied to `content/legal/<code>/privacy.md`. The longer copy with notes is `docs/copy-<code>.md`. Terms are in `docs/glossary.md`.
- **How to answer:** for each question, say "fine as is" or give the better wording. Short labels (badges, buttons) must stay short; they show on phones.
- **Sources:** items from batch F and the privacy update (2026-10-24) were written for this file. Items marked "earlier round" are copied from `docs/i18n-dictionary-notes.md` (2026-10-20 to 2026-10-23) and were not re-checked against later changes: skip any that no longer match the file.

## All languages

1. Read the whole UI once in context (on a phone). The translations were never checked in a browser: badge and button widths, line breaks, RTL layout (ar) and uppercase with diacritics (vi) are unchecked.
2. The stage name "alpha" is kept in Latin script in every language (before 2026-10-24 it was "pre-alpha"; ja writes alpha版). Does that read naturally, or should prose use a local word (the glossary had one for "pre-alpha" in prose)? The term tables at the end of some copy docs still describe pre-alpha.
3. Privacy page, new paragraphs (2026-10-24): "Your profile record is public", "Counts anyone can look up", "Queues", the photo re-save sentences and the 30-day deletion rule. Please check that each reads naturally in the formal register of the legal pages (glossary section 4) and that technical words (record, bucket, canvas, "not hidden", "owner of an item", "member") are understandable to an ordinary reader.
4. Lender-side sentences now have a version for a deleted account ("A deleted account wants to borrow {item}." and six more). Check that "deleted account" reads as an account, not as a person's name.
5. Lawyer, not language: every [TO CONFIRM], [NEEDS REVIEW] and DRAFT marker on the legal pages; the translation of "legal claim" inside [NEEDS REVIEW] (zh 法律性表述, es afirmación legal, ar ادعاء قانوني, ko 법적 진술); and the fair-use limits text in section 29.3 of each copy doc.

## zh (Simplified Chinese)

- "Offered {date}" = 轮到时间：{date}. Natural, or something like 轮到你/轮到对方的时间?
- "Skip this offer?" = 跳过这一位？ (alternative 跳过对方？)
- "Marked as handed off." = 已标记为已交接。 The double 已 is heavy; alternative 已标记为交接完成。
- "listing" is 物品 in UI strings (删除这个物品, 查看你的物品) while the glossary says 物品信息. Is 物品 clear enough when it means the listing, not the object?
- "{item} is offered to a deleted account, next in line." = {item} 已轮到排在下一位的已删除账户。 (already 已删除的账户 elsewhere). Fine?
- Privacy: 'owner decision' = 需由站长决定; 'not hidden' = 未被隐藏 (the UI word for take down is 下架); 'the borrowed-damaged count' = 作为借用人归还时已损坏的计数.
- Copy doc section 29: translator glosses were added in brackets (下架, 重新上架, 轮到). Keep or drop?
- Earlier round: condition labels 几乎全新 / 使用较多; profile stats 收回时损坏 / 归还时损坏; 赔偿价：损坏不收费 (repetitive); {category}类共 {count} 件物品 with each category name; 少量收费 and 计费周期.

## zh-hant (Traditional Chinese, Taiwan base)

- "Relist" = 重新上架 while "List" is 刊登. 上架 sounds like e-commerce; 重新刊登 could read as "post again from scratch". Which is better?
- "Skip this offer?" = 要略過這次提供嗎？ (faithful but stiff). The 'Offered' badge is 已提供.
- "This turn is skipped, and the next person in line gets the offer." = 會略過這次輪到的機會，改為提供給排隊的下一位。
- Privacy: '以借用人身分損壞的數量' (alternative 以借用人身分歸還時已損壞的數量); '請不要在自我介紹或城市中填寫…' (a lawyer may want 請勿); 頭像 (or 大頭貼).
- Earlier round: 收一點費用 and 使用痕跡明顯; 損壞賠償：損壞時不收費; profile stats 出借過 / 借用過 (or 出借次數 / 借用次數); 你所有的物品和其照片 (alternative 你所有的物品及照片); 0 件物品 in the queue heading; badge 已提供給下一位 · {count} 人排隊 on narrow cards.

## ja (Japanese)

- "{name}" plus さん: when the other person's account is deleted, older strings show 削除済みアカウントさん. The new deleted-account strings avoid さん (削除済みアカウントが「{item}」を借りたいそうです。). Do the remaining places need a code change?
- "You can report damage from one hour after the handoff." = 破損の報告は、受け渡しの1時間後からできます。 The button the lender pressed says 破損として記録する; should this say 記録 too?
- "This isn't available yet." = まだ利用できません。 (no subject). Fine?
- Badges: 案内中 (Offered), 掲載中 (Listed), 取り下げ済み (Taken down).
- Privacy: 'profile record' = プロフィールの登録データ; 'owner of an item' = 物品の持ち主; 'member' = 利用者.
- City is 市区町村 (user decision 2026-10-24) and is also used for cities abroad. Does that read oddly for foreign cities (都市 would be neutral)?
- Earlier round: three-dot "..." on loading buttons versus the "…" character; 試行回数が多すぎます shared by login and the feedback form; お断り seen by the borrower; このサイト versus 本サイト in the UI; the ・ separator.

## es (Spanish, neutral Latin American)

- "You've already asked to borrow this item." = Ya pediste prestado este artículo. Could be read as "you already borrowed it"; alternative Ya enviaste una solicitud para este artículo.
- "Couldn't publish your listing." = No se pudo publicar tu artículo (artículo, while other listing strings say publicación). Align?
- Privacy: 'member' = miembro (the rest of the page says usuarios); 'the borrowed-damaged count' wording; lienzo (canvas) and bucket for a Latin American reader.
- Earlier round: "Borrowed" = Pedidos prestados (could read as "lent orders"; alternative Recibidos en préstamo); long badge "Ofrecido a quien sigue · {count} en la fila"; "Me" and "Profile" both Perfil; masculine generics (prestador, prestatario, ¿Eres nuevo?); "juego de destornilladores" as the example item; "2000" without a separator.

## fr (French)

- Badges: Publiée (Listed), Retirée (Taken down), Proposé (Offered). A reviewer may prefer "En ligne" for Listed.
- "Skipped. The next person in line gets the offer." = Tour passé. La personne suivante dans la file reçoit la proposition.
- Privacy: 'l'enregistrement de votre profil' (alternatives fiche, données de profil); 'Le propriétaire d'un objet'; 'compartiment (bucket)'; the Queues lead "Files (BROUILLON, à revoir)" (correct French, but looks like the English word "Files").
- Earlier round: "Disponible à l'emprunt" is long for a badge; Très utilisé (Well used); Petite somme (Small fee); Je le prends (Claim it); "Tu es n° {pos} sur {total} dans la file."; "dis-le-nous"; "0 objet" with the 'one' plural form; masculine generics (prêteur, emprunteur).

## ar (Arabic, MSA)

- "Taken down" badge = مُزال (alternative غير معروض, which would break the shared verb with "Take down" = إزالة العرض).
- "{name} wants to borrow {item}." = طلب من {name} لاستعارة {item}. (a noun phrase, also shown on approved cards). Natural?
- The 3-word Offered badge معروض على التالي.
- Privacy: "Do not put anything in your bio or city..." became يجب ألا يضع المستخدم ... (formal, slightly firmer); "legal claim" = ادعاء قانوني (may suggest a lawsuit; alternative عبارة ذات أثر قانوني).
- Earlier round: الانتظار as both tab and heading; تم الطلب: {title}; تخطٍّ versus تخطي; masculine generic imperatives; عاد تالفًا versus أُعيد تالفًا; ردّ خلال {left} with abbreviated units; dual forms in plurals; إنشاء حساب for both Sign up and Create account.

## tl (Tagalog / Filipino)

- Batch F confidence was medium overall: please read all 2026-10-24 strings.
- Take down = Tanggalin / Tinanggal, Delete = Burahin. Are they clearly different to a reader?
- ni/kay before {name}: {name} can be "Binurang account" (deleted account).
- Privacy and section 29: 'miyembro' (new; elsewhere "user"); 'hindi nakatago' (not hidden); 'naiabot sa ibang tao'; 'maghigpit sa isang account' (alternative limitahan ang isang account).
- Earlier round: "{item}, kausap: {name}"; "Katamtaman" versus "Puwede na" for Fair; "Dalas ng bayad"; "I-request na hiramin"; the idiom for first come, first served; "5 item sa Mga camera"; countdown units; long buttons (Tingnan ang katalogo, Mag-browse).

## vi (Vietnamese)

- Short badges: Đã dành (Offered), Đã đăng (Listed), Đã gỡ (Taken down).
- "Skip this offer?" = Bỏ qua lượt này?
- "Requests for your items" = Yêu cầu mượn đồ từ bạn (alternative Yêu cầu mượn các món đồ của bạn).
- Privacy: 'handed off to someone else' = đang ở trạng thái đã giao nhận cho người khác (alternative đã được giao cho người khác).
- Earlier round: Khá for Fair (alternatives Tạm được, Bình thường); the long Offered-to-next badge; profile stat labels; "{item}, do {name} mượn."; colons in the leave-queue toasts; diacritics with CSS uppercase; curly quotes.

## ko (Korean)

- Badges: 차례 돌아감 (Offered), 내려 둠 (Taken down), 게시 중 (Listed).
- "You've reached 60 listings." = 게시글이 60개에 도달했어요 (alternative 게시글이 60개가 됐어요).
- "{name} loses this turn..." = {name}님은 이번 차례를 놓치고 ... (놓치다 can imply it is the person's fault).
- Privacy: the lead 공개되는 프로필 기록 (alternative 프로필 기록은 공개됩니다); 물건의 주인 for owner of an item; 숨겨지지 않은 (alternative 숨김 처리되지 않은); 'member' is 이용자, following the copy-ko term table.
- Earlier round: "{site}" restructuring; the badge 지금 빌릴 수 있어요; 총 {total}명; '{total}명 중 #1'; 화면 {step} / {total}; 줄 서기 for several queue buttons; 배상금: 파손돼도 청구 없음; the hints 빌려주는 사람으로서 / 빌리는 사람으로서.

## pt (Portuguese, pt-BR)

- Offer card title in the past tense: "{name}, a próxima pessoa da fila, recebeu a oferta de {item}." (English is present tense).
- "Oferta pulada. ... recebe a oferta." says oferta twice.
- Relist = Publicar de novo (Republicar is shorter if the button wraps).
- Privacy: observação (request and queue notes) versus notas de danos; 'não estão ocultos' (alternative que não foram tirados do ar, matching the UI's "Fora do ar").
- Earlier round: "label: number" count lines; mixed moods in the home page step titles; long badges (Pronto para pegar emprestado, Oferecido ao próximo); "Me" and "Profile" both Perfil; ex.: Portland, OR; masculine generics (tomador, emprestador, Obrigado).

## ru (Russian)

- {name} after verbs that need a case is wrapped as "пользователю {name}" / "у пользователя {name}". Natural enough?
- Relist = Выложить снова ("Опубликовать снова" would pair with "Снять с публикации", but List is Выложить).
- "Отметить как переданное" (neuter, no noun; вещь is feminine).
- Privacy: 'участник' for member (elsewhere пользователь); общедоступна; вошли в аккаунт; автор проекта.
- Section 29.3 FAQ option: "Если упрёшься в одно из них" (colloquial; alternative Если достигнешь одного из них).
- Earlier round: "Каталог" as a home page step title; "Выложить свои вещи" as the /list heading; "Без платы за повреждение" after a colon; Вернулось / Возвращено с повреждением; Удовлетворительное and С заметным износом are long; the thread heading «{item}». Собеседник: {name}; "символов" with {max}; "в ваших переписках"; "Вещь проверена мной"; "платится".

## Round of 2026-10-31: Lending, return time, edit listing, request card

New strings in `i18n/messages/<code>.json` (68 keys) and section 30 of each copy doc. Same status as above: machine-assisted, checked by a second agent, no native-speaker or lawyer review, never rendered in a browser.

**All languages**

1. **Lending** (new tab and page name, replacing "List"). Each language uses one word for the tab, the page title, the link hint "check it under Out on loan in Lending" and the changelog. Does it read as "the page for what I lend", not as "loans I took" or as a bare verb? It must fit the phone bottom bar next to Home / Browse / Queue / Me.
2. **Return time.** It is a date and a time, set by the borrower and changeable by the lender, and the site does not enforce it. Some languages chose a deadline word (ja 返却期限, vi hạn trả, pt prazo, ru срок, ko 반납 기한 for "Return by"), and others a neutral "return time" or "return date" (zh, zh-hant, es, fr, ar, tl). Check that the deadline words do not sound stricter than the English. Check too that the "date" words (es fecha, fr date) are understood to include a time.
3. **Time zone.** The hint "Times are in your time zone ({zone})" and each return time show a short zone name. The code takes it from the browser in the page language, and when that language gives only an offset (GMT+1), it uses the English abbreviation (EST) if one exists. Is a Latin abbreviation or a GMT offset acceptable inside your sentence, including in RTL (ar)?
4. **Hour / Min** select placeholders (narrow boxes on phones). "Hour" is also the screen reader label of the hour list.
5. **Queue offer** has no established noun in most languages. The headings "Queue offers on your items" and "{count} queue offers not answered yet" are paraphrased around the item or the existing "offered to next" wording, and some are long for a heading on a phone.
6. Lawyer, not language: section 30.4 of each copy doc keeps "[NEEDS REVIEW: ...]" about whether the terms need a sentence saying the return time is an arrangement between the people.

**Per language**

- **zh:** "Return by" became 归还时间 to match the other return-time strings (归还期限 is more idiomatic); 编辑物品信息 (or the shorter 编辑物品); Visibility 上架状态; Hour / Min 小时 / 分钟 (the picker style would be 时 / 分).
- **zh-hant:** Lending 出借 (the first draft had 我的出借, next to the existing 我的 tab); 已提供給排隊者的物品 for queue offers (排隊者 is new); {item} 在 {name} 手上 with a deleted account.
- **ja:** 貸し出し (tab) next to 貸出中 (Out on loan) in the same hint; 返却期限 for a date and time; 自分の返事待ち (Waiting for your answer) and 返事が必要なリクエスト ("needed" may be firmer than the English); 時 / 分 as screen reader labels.
- **es:** the tab name is the verb Prestar (Préstamos could be read as loans you took); "Return by {date}" = Devolver a más tardar el {date} before the formatted date; "{name} te prestó {item}" (past tense) for "You're borrowing"; the long heading "Tus artículos ofrecidos a quien sigue en la fila".
- **fr:** Mes prêts (could be read as loans received); À remettre (Ready to hand over); "À rendre au plus tard le {date}" before the formatted date and time; "Propositions de file" is a coined phrase.
- **ar:** الإعارة next to the stat الإعارات (Lent out); موعد الإعادة for "Return by" (the "by" is implicit); الظهور for Visibility (alternative حالة العرض); the long queue-offer heading; bidi of a Latin zone abbreviation inside the sentence.
- **tl:** medium confidence overall, so please read all of them. Pagpapahiram as a tab name; "Ibalik hanggang" as a field label on its own; Oras for Hour (it also means time); hiling against the existing "Nag-request" for "asked to borrow"; Pagpapakita for Visibility.
- **vi:** Cho mượn (tab) repeats inside "mục Đang cho mượn ở trang Cho mượn"; lượt dành for queue offers; "{item}, cho {name} mượn" as a card title.
- **ko:** 빌려주기 as a page title (reads like an action); 반납 기한 (Return by) next to 반납 시간 everywhere else; 시 / 분 as screen reader labels; the counter 건 in the queue-offer line.
- **pt:** Empréstimos (could be read as your own loans as a borrower; alternatives Emprestar, Meus empréstimos); prazo de devolução; "Você está com {item}, que {name} emprestou." is rephrased to avoid gender agreement.
- **ru:** Выдачи (the first draft had Мои выдачи); "Вернуть до {date}" (до can mean strictly before); the noun phrase "Твой запрос на «{item}» пользователю {name}." avoids a gendered past tense; "Предложения по очереди" is a new term.

## Round of 2026-10-31 (later): return time redesign and the privacy "expected back" sentence

Machine-assisted (one translator and one independent checker per language). Nothing here was reviewed by a native speaker or a lawyer.

### All languages

- **Propose vs suggest.** zh-hant, ar, tl, vi and ru use one verb for both "Propose a return time" and "Suggest another time". The two buttons never show at the same time, but please confirm the difference is not needed.
- **"time" as date.** es, fr and pt use their existing "return date" or "return deadline" word (fecha, date, prazo) for "time", although the value includes an hour. Confirm this reads naturally on "Accept this time" and "Suggest another time".
- **"Waiting for {name}."** Most languages add "answer" or "reply" (for example zh 等 {name} 回复, ko 답, pt resposta, ar رد), so it cannot be read as waiting for the person to arrive. Confirm this addition is fine.
- **"This replaces the agreed time until the other person accepts the new one."** Most languages split it into two sentences that say there is no agreed time until the new one is accepted (this is what supabase/16 does). Check that it is not heavier than the English and fits under the field.
- **"Expected back {date} ({countdown})"** on the public item page. Most languages use a noun phrase plus a colon (for example 预计归还：, Devolución prevista:, Ожидаемый возврат:). The countdown comes from Intl in the page language (for example "in 3 days"). Check that it reads as expected, not promised, and that the line looks right with the code-formatted date and time zone. zh, zh-hant and ja use full-width parentheses around {countdown}, as with {zone}.
- **Privacy sentence** ("If an item is out on loan, its page shows to anyone when it is expected back, without naming the people involved."). Every language translated only "anyone" and did not add "whether or not signed in", as the English does. A lawyer should confirm whether to say it outright, since item_return_time is executable by anon. The sentence and its [NEEDS REVIEW] marker are in docs/legal-drafts/<code>/privacy.md, content/legal/<code>/privacy.md and the §15 copy in docs/copy-<code>.md.

### Per language

- **zh:** 修改你的提议 vs 修改你提议的时间 (button); 归还时间刚刚被更改了 for "changed in the meantime" (alternative 在此期间有变动); 还没约定 vs 尚未约定 in status lines.
- **zh-hant:** 預計歸還時間：{date}（{countdown}）; 提議其他時間 vs 建議其他時間; 剛剛已更改 for "in the meantime"; privacy sentence uses 當事人 for "the people involved".
- **ja:** この日時に同意する (button); 自分の提案：{date}; 画面を開いている間に for "in the meantime"; the two hints use 決めて while status lines use 合意.
- **es:** Propuesta de {name}: {date} (avoids a gendered participle); toast "Se acordó la fecha de devolución."; word order in "Acuerda arriba una fecha de devolución y, en los mensajes de abajo, ...".
- **fr:** "{name} n'a pas encore répondu." for "Waiting for {name}."; "Date proposée par toi : {date}" vs "Ta proposition : {date}"; the replace note is about two lines long.
- **ar:** passive لم يُتفق عليه بعد (also shown on the public item page); "Only the lender and the borrower" phrasing (an idiomatic alternative is لا يمكن إلا للمُعير والمستعير); "تحقّق من" vs "اطّلع على" for "Check the new one".
- **tl:** "Inaasahang maibabalik sa {date} (sa 3 araw)" repeats "sa"; "Napagkasunduang" status lines vs "wala pang kasunduan"; "Napalitan na pala" (pala) for "in the meantime". Confidence medium for naturalness.
- **vi:** Đề xuất của ...: {date} as status lines; "Hạn trả đã qua." chosen to avoid an "overdue" tone; "Chấp nhận thời gian này" vs "Chấp nhận hạn trả này".
- **ko:** 반납 시간: 아직 합의 전 as a standalone line; 합의 (state) vs 정하다 (hints); 이 시간으로 수락 vs 이 시간 수락.
- **pt:** "qualquer um de vocês" in the changelog (masculine generic); "Proposto" agreeing with prazo; "Aguardando a resposta de {name}." length on narrow screens.
- **ru:** Предложение ...: noun phrases avoid gendered past tense; собеседник for "the other person"; "Предложенный срок уже прошёл. Предложи другой." repeats the root предлож-.

## Round of 2026-11-05: messages batch (chat, loan cards, blocking, privacy page)

Machine-assisted, not reviewed by a native speaker. Points for the owner's open list:

- **ru:** lines about {name} or "you" were rewritten to avoid gendered past tense (for example «{name}: твой запрос на «{item}» одобрен.», «Пользователь {name} заблокирован тобой», «Вещь у меня»); "Skipped" is «Пропущено владельцем» to keep it apart from "Passed" «Пропущено».
- **ja:** card buttons use plain forms per the glossary's no-ます rule (受け取った / 返した / 受け取っていない / 受け渡していない / "Not yet" = まだ); a reviewer may prefer softer wording.
- **tl:** "again later" is "mamaya", which can sound like "later today".
- **zh-hant:** "Queue offer" (stage chip and preview) is 提供給排隊者, long for a chip.
- **vi:** "Claimed" (Đã nhận) and "Picked up" (Đã nhận đồ) read alike.
- **All:** each language's word for "chat" and for "[message removed]" (listed in docs/i18n-dictionary-notes.md, update 2026-11-05).


## Round of 2026-11-05 (later): Account settings and the Language page

Machine-assisted, not reviewed by a native speaker. Points for the owner's open list:

- **Language page dialog titles** (copy-en 40): es, fr, pt, ru and vi put the language's own name in quote marks (for example ¿Cambiar el idioma a «Español»?), because language names are lowercase inside a sentence there and the name is shown as written in the list. A reviewer may prefer the plain lowercase name, which would need a separate string without the {language} placeholder.
- **tl:** English is "English" (as the dictionary already writes it) next to Tagalog spellings such as "Hapones" and "Biyetnames"; "Ingles" and "Vietnamese" are the alternatives.
- **zh-hant:** Tagalog is 他加祿文, to match the 文 ending of the other names; 他加祿語 is the more usual name in Taiwan.
- **ar:** Tagalog is التاغالوغية, a transliteration that is not common; the short docked label is إعدادات (without the article) so it appears inside إعدادات الحساب.

## Round of 2026-11-06: stepped sign-in and sign-up, the Me button, the privacy paragraph

Machine-assisted, not reviewed by a native speaker. Points for the owner's open list:

- **"One last check":** es "Un último detalle" (one last thing), pt "Uma última conferida" (casual Brazilian), vi "Kiểm tra lần cuối" (may read flat; "Xác nhận lần cuối" is the alternative), ko 마지막으로 확인해 주세요 (a request; 마지막 확인 is shorter).
- **ja:** "Which city are you in?" is どの市区町村にいますか？ (literal, like the English); お住まいの市区町村は？ ("live in") may read more naturally.
- **Page names in What's new:** fr and tl put « Moi » / "Ako" in quote marks so they read as a name; vi puts "Tôi" in quotes in the privacy paragraph so it isn't read as "I"; zh-hant drops "your" before 「我的」 in What's new.
- **Privacy paragraph:** zh writes `[NEEDS REVIEW:` without a space after the colon, as every marker on the zh page does. The quoted plan heading "Answers to 5号's cache questions" stays in English in every language so it can be found in the plan.

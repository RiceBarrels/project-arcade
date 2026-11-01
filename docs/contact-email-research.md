# Contact email research for project-arcade (receiving and replying)

Researched 2026-10-24 by session 4 (research). Docs only: no account registered, no DNS or setting changed, no git, no code. The owner's personal Gmail address is not written here; it appears only as "the owner's Gmail".

Evidence labels: strong = read on the provider's own page this session; medium = secondary sources agreeing, or a provider page that only partly covers it; weak = my reasoning or general knowledge. "Not verified" means I could not confirm it.

Scope: RECEIVING mail at a project address and replying from it. Sending of automatic mail stays on Resend SMTP (`no-reply@project-arcade.ricebarrel.com`), as already set up.

## 0. Summary

1. Gmail's "Send mail as" for non-Google addresses is being removed in January 2027 (medium: ImprovMX's and Forward Email's own pages say so, plus several news/blog posts; I did not find Google's primary announcement). Today is 2026-10-24. So "forward to Gmail, answer from Gmail as the project address" works for about two months, then stops. This changes the whole comparison, so decide the reply method first.
2. Cheapest receiving setup: ImprovMX Free (1 domain, 25 aliases, 500 forwards/day, $0; strong). Needs two MX records and no change to Resend's records.
3. Forward Email Free also forwards for $0 but puts the destination Gmail address in a public DNS TXT record (strong, their FAQ). Not recommended for privacy.
4. Cloudflare Email Routing needs Cloudflare DNS (strong for the product page; routing page itself silent); moving the zone away from Vercel DNS is a bigger change than the task warrants. Not recommended.
5. Recommendation: ImprovMX Free for receiving now; for replying, either (a) use Gmail send-as through the already-verified Resend domain until January 2027, then (b) switch to a real mailbox (Google Workspace for Nonprofits free edition if eligible, otherwise a paid plan). The user must decide reply method and who pays. DNS changes go through the release session with the owner's OK.

## 1. Comparison

| Option | Monthly cost | Forwarding limits | Replies show project address? | Spam handling | Who can read the mail | Evidence |
|---|---|---|---|---|---|---|
| ImprovMX Free | $0 | 1 domain, 25 aliases, 500 forwarded emails/day, 7-day delivery log, no SMTP; max message size not stated | Not by itself (free has no SMTP). Reply via Gmail "Send mail as" using Gmail's own SMTP (app password) works until Jan 2027 but lacks SPF/DKIM alignment for the project domain, so some recipients may spam-filter it (their page says so) | Not verified (they link a "Deliverability & Abuse Detection" page I did not read); Gmail's own filter applies after forwarding | Page says "We do not read your emails and never will" and "never log the content"; they log metadata (sender, subject, destination alias) for 7 days; emails waiting to forward are deleted once delivered. Self-declared, not audited | strong for limits and logging page; spam: not verified |
| ImprovMX Premium | $9/mo (up to 30 domains, 100 aliases/domain, 12,000 SMTP sends/month); Light $50/year (5 domains, 750 SMTP sends/month); Pro $24/mo | Same forwarding; adds SMTP | Yes, via `smtp.improvmx.com:587` in Gmail's "Send mail as" with SMTP credentials plus DKIM in DNS; their page says this avoids the "via Gmail" label. Still depends on Gmail send-as, so it also ends Jan 2027 unless you use another mail client | Same | Same | strong for prices; Jan 2027 caveat from their own guide |
| Forward Email Free | $0 | Basic forwarding; domain and alias counts for Free not stated on the pages I read; 50 MB attachment limit; webhooks and regex aliases listed as free features | No send. Outbound SMTP is paid only. Their own FAQ calls Gmail send-as deprecated | Checks against denylists; claims SPF, DKIM, DMARC, ARC and SRS support on all plans; no spam filter described in the FAQ excerpt | Claims no reading, no logs, in-memory processing, open source. But the free plan's forwarding rule is a public TXT record containing the destination address (`forward-email=hello:user@gmail.com`), and the FAQ says free-plan forwarded addresses are publicly searchable | strong (their FAQ/pricing); claims unaudited |
| Forward Email Enhanced Protection | $3/mo | Unlimited aliases, outbound SMTP included | Yes via SMTP, same Gmail send-as end date | | Hides destination from public DNS (paid) | medium (price from pricing page; details of plan not fully read) |
| Resend inbound | Receiving plan limits not stated on the pages I read; sending free tier is 3,000/month, 100/day | Not a forwarder: delivers to a webhook; forwarding needs code (a handler calling Resend's `forward()` helper) | No: forwarded copies come from a Resend address you choose; answering needs more code | Not verified | Resend processes the mail | strong (receiving docs). Not suitable: needs code and a deployed handler |
| Google Workspace | List $7/user/mo (Business Starter; a 50% promotional price and a conflicting 20-user footnote appear on the page, confirm before signing up). Google for Nonprofits: free edition $0 per user (eligibility page not read) | A real mailbox; no forwarding limit relevant | Yes, native: you send and reply as `contact@...` in Gmail | Google's spam filtering | Google (plus domain admin) | strong for prices; nonprofit eligibility: not verified; MX values: not verified |
| Cloudflare Email Routing | Free on Workers Free and Paid plans (stated) | Limits on a separate page I did not read | Send is a separate product ("Email Service") | Not verified | Cloudflare | strong for "free"; DNS requirement: the Email Service page says you must use Cloudflare DNS; the routing pages I read do not say. Not an option while the zone is on Vercel DNS |
| Gmail "Send mail as" (not a provider) | $0 | n/a | Yes while it lasts; shows the project address; Gmail's page says some recipients (Outlook) may see "on behalf of" | n/a | Google | strong for how it works (Google help page); ending Jan 2027: medium |

## 2. Gmail send-as removal (the key finding)

- ImprovMX guide: "Google is removing Gmail's 'Send mail as' in January 2027" and notes the Gmail-SMTP method lacks SPF, DKIM and DMARC authentication (strong that they say it).
- Forward Email FAQ calls the setup deprecated by Google (strong that they say it).
- Search results (androidheadlines, postboxservices, proton blog, mailmeteor) agree: third-party-address send-as, Gmailify and web POP are removed in January 2027; Google-hosted addresses and Workspace aliases are unaffected; IMAP/POP in other clients continues (medium). One page gave January 2026 for Gmailify/POP and sources conflict on the mobile app (medium to weak).
- Google's own help page for Gmail account fetch (answer 21289) mentions changes to Gmailify and POP but gave no dates and did not mention send-as (strong that it says no more; Google primary announcement for send-as: not found).

Consequence: any plan that relies on Gmail to answer as the project address needs a second step by January 2027: a real mailbox (Workspace), a different mail client over IMAP/SMTP, or answering from the personal address.

## 3. DNS records and conflicts with what we already have

Existing (from the coordinator): `*` and apex ALIAS to `cname.vercel-dns-016.com.`; explicit `project-arcade` ALIAS (needed because a wildcard stops applying to a name that has sub-names); Resend records: DKIM TXT, `send` and `rsend` CNAMEs, DMARC TXT at `_dmarc.project-arcade` (`p=none`, `rua` to the owner's Gmail).

### 3.1 ImprovMX (recommended receiver)

Records they publish for any domain (strong, ImprovMX generic DNS guide; host `@` means the domain you add):

| Type | Host | Value | Priority |
|---|---|---|---|
| MX | @ | `mx1.improvmx.com` | 10 |
| MX | @ | `mx2.improvmx.com` | 20 |
| TXT (SPF) | @ | `v=spf1 include:spf.improvmx.com ~all` | n/a |

For paid SMTP they also require DKIM records (host and value shown in their dashboard; not listed on the pages I read).

The guide gives no subdomain instructions, so whether ImprovMX accepts `project-arcade.ricebarrel.com` as the "domain" is not verified. The guide's sample uses the root domain. Test this inside their dashboard (adding a domain before touching DNS is free).

Choice of address and what it means in Vercel DNS:

| Address | Domain to add in ImprovMX | Vercel records (Name field) | Notes |
|---|---|---|---|
| `contact@ricebarrel.com` or `hello@ricebarrel.com` | `ricebarrel.com` | MX name blank/`@` x2; optional TXT blank/`@` | Apex already has an ALIAS. Vercel's email page shows root MX records (name empty) next to its normal records but does not say whether an ALIAS at the same name is a problem (strong that it is silent). A third-party DNS guide says ALIAS/ANAME coexists with MX/TXT at the apex (medium, not Vercel). Standard DNS reasoning: ALIAS is synthetic A/AAAA, so MX can sit beside it (weak). |
| `hello@project-arcade.ricebarrel.com` | `project-arcade.ricebarrel.com` (if accepted) | MX name `project-arcade` x2; optional TXT name `project-arcade` | Same coexistence question, but at the explicit `project-arcade` ALIAS. Advantage: this address is inside the domain Resend already verified, so Gmail send-as through Resend would be DKIM aligned (see 4.2). |

SPF merge with Resend: no merge needed in either case. Resend's SPF sits at `send.project-arcade` (own return-path name), and only one SPF record may exist per name (Vercel's and ImprovMX's pages both say so; strong). We would add the ImprovMX SPF on the apex or on `project-arcade`, where there is no SPF today (per the coordinator's list). Check first with `vercel dns ls ricebarrel.com --limit 100`. If an SPF TXT already exists at the chosen name, merge them into one record, for example `v=spf1 include:spf.improvmx.com include:<other> ~all` (ImprovMX's own combining example). Whether the ImprovMX SPF record is mandatory for plain forwarding: not verified (they have a "Why does ImprovMX need SPF" guide I did not read).

Wildcard behaviour: the wildcard `*` is an ALIAS (address answers). A wildcard record only supplies the types it contains, and names with their own records are not synthesized from it (RFC 4592 reading, medium). So adding MX at `project-arcade` or the apex does not change how the site resolves, and mail for any other name under `ricebarrel.com` finds no MX (an ALIAS has no MX). Vercel docs say nothing about wildcards and MX (strong that they are silent). Residual risk: Vercel's UI could refuse an MX at a name that has an ALIAS. If it does, send the exact error to the coordinator; do not delete the ALIAS.

MX priority conflict: Resend's inbound MX is not used by us; do not enable Resend receiving on the same name (Resend docs: its MX must be the lowest priority for the domain, so it would hijack or break mail; strong).

Other consequence of adding apex MX: `ricebarrel.com` will start to accept mail for all aliases/catch-all rules configured at ImprovMX, and DMARC for it does not exist today (the coordinator says the DMARC record is at `_dmarc.project-arcade` only). Spoofed mail from `ricebarrel.com` is unprotected (weak, but a known property of having no DMARC at the apex). A `p=none` record at `_dmarc.ricebarrel.com` would be the next step; not asked, so only noted.

### 3.2 Forward Email (not recommended)

MX (strong, their FAQ): `mx1.forwardemail.net` and `mx2.forwardemail.net`, both priority 0, no other MX records. TXT SPF: `v=spf1 a include:spf.forwardemail.net -all`. Free plan forwarding TXT: `forward-email=hello:user@gmail.com` at the root. Subdomain use on Free: not stated; wildcard/subdomain inheritance is paid only. Their SPF uses `-all`, which if merged into a record shared with other senders is riskier; the SPF text above is for a record that would be alone on the name. Clash with existing records: same ALIAS-vs-MX question at the apex; no clash with Resend's records.

### 3.3 Cloudflare Email Routing

Adds MX, SPF TXT and DKIM TXT to the root domain (strong, Cloudflare Email Service page; hostnames and values not listed there). Requires Cloudflare DNS (said for the Email Service page). We would have to move the nameservers from Vercel to Cloudflare and recreate every record there; Vercel project domains would then be pointed with CNAME/A, a major change. Not recommended.

### 3.4 Google Workspace

MX values: not verified (not on the pages I read; Google publishes them in its admin setup). Replaces ImprovMX entirely: only Google's MX should exist (Vercel and Forward Email both say to avoid mixing MX providers). SPF: add `include:_spf.google.com` to the single SPF record (ImprovMX's example shows exactly this merge for Workspace; strong).

## 4. Reply options

### 4.1 Reply from the owner's Gmail with no project address

Simplest. The recipient sees the owner's Gmail address. It reveals a personal address to users, which the project said it wants to avoid. Zero setup.

### 4.2 Gmail send-as using the Resend SMTP (until January 2027)

Resend SMTP facts (strong): host `smtp.resend.com`, port 465, username `resend`, password = an API key. Requires the From address to be on a domain verified in Resend. Our verified domain is `project-arcade.ricebarrel.com`, so From can be `hello@project-arcade.ricebarrel.com` but NOT `contact@ricebarrel.com` (apex is not verified in Resend). Mail sent this way carries Resend's DKIM and passes the existing DMARC at `_dmarc.project-arcade` as aligned. That is better than the Gmail-SMTP route ImprovMX documents, which lacks alignment (their own warning).

Steps in Gmail (strong, Google help page and ImprovMX guide): Settings > See all settings > Accounts and Import > Send mail as > Add another email address > name and address, uncheck "Treat as an alias" > SMTP server `smtp.resend.com`, port 465, user `resend`, password = key, SSL > Gmail emails a verification code to the address, which ImprovMX forwards to the owner's Gmail. Then choose the address in the From line, and set Reply-To under Edit info if needed (strong, Google page).

Cautions: (a) create a separate key named `gmail-sendas`, sending access only, restricted to the domain, and paste it only into Gmail; never into chat or repo; revoke it when the feature ends or if the phone/laptop is lost. (b) Replies share the Resend free daily cap of 100 emails (strong). (c) This stops working in January 2027 (medium). (d) Whether Gmail accepts `smtp.resend.com` for send-as: Gmail's help page lists SSL 465 and TLS 587 as common options and allows any SMTP server (strong), but I did not see anyone document this exact combination; treat as untested.

### 4.3 A real mailbox after January 2027

- Google Workspace for Nonprofits free edition: $0 per user, professional email at your own domain (strong, Google page). Eligibility, registration requirements and the verification process: not verified (the page did not list them). The project's non-profit status (registered or not) decides this. If eligible: one mailbox (for example `hello@`), MX moves to Google, ImprovMX is no longer needed, and replies are native.
- Workspace paid: $7/user/month list (strong, with confusing promo text). 
- ImprovMX Premium ($9/mo) or Forward Email paid ($3/mo) give SMTP, but the owner needs a mail client other than Gmail's web send-as (IMAP/SMTP in Thunderbird or similar), or their webmail; Forward Email says its webmail exists (strong that they say it). Not researched in detail.
- Contact form on the site (code): users write on the page and the site emails the owner through Resend with `Reply-To` set to the user. Replies still leave from the owner's own mailbox, so it does not create a project reply address. Not researched further.

## 5. Recommendation

Receiving: ImprovMX Free, one alias (`hello@`). Why: $0; no public disclosure of the destination (the destination is stored in their account, not in DNS, unlike Forward Email Free); no changes to the Resend records; no nameserver change; clear published logging policy.

Address: `hello@project-arcade.ricebarrel.com`, if ImprovMX accepts the subdomain and Vercel accepts MX beside the `project-arcade` ALIAS (both unverified); this keeps the send-as route DKIM-aligned. Fallback: `hello@ricebarrel.com` at the apex (then replies via Resend send-as are not possible; use the Gmail-SMTP route with its alignment warning, or answer from the owner's Gmail).

Replies: decision for the user, with my suggestion: use 4.2 now, and before January 2027 decide between Workspace for Nonprofits (check eligibility first) and answering from the owner's Gmail.

### 5.1 Steps for a non-expert owner (who does what)

1. [Owner, in a browser] Create an ImprovMX account and add the domain (try `project-arcade.ricebarrel.com`; if refused, `ricebarrel.com`). Create alias `hello` forwarding to the owner's Gmail. Nothing is live until DNS is changed. Do not send the account password or any API key to any Claude session.
2. [Owner] Tell the coordinator the exact MX values shown in ImprovMX (expected: `mx1.improvmx.com` priority 10, `mx2.improvmx.com` priority 20).
3. [Release session with the owner's OK; the only session that touches production DNS] First check existing records: `vercel dns ls ricebarrel.com --limit 100`. Then add only: `vercel dns add ricebarrel.com project-arcade MX mx1.improvmx.com 10` and `... mx2.improvmx.com 20`. For an apex address, use `'@'` instead of `project-arcade`. Add the ImprovMX SPF TXT only if ImprovMX asks for it, as one merged SPF record per name. Never edit or delete the existing ALIAS or Resend records.
4. [Anyone with a terminal] Verify: `dig MX project-arcade.ricebarrel.com +short` (or the apex) shows both ImprovMX hosts; then in ImprovMX click the DNS check. Also re-run `vercel dns ls` and `dig` the site hostname to confirm the website still resolves.
5. [Owner] Send a test mail to `hello@...` from another account; check the Gmail inbox and spam folder; check the ImprovMX log.
6. [Owner, optional, until January 2027] Create the `gmail-sendas` key in Resend, add the send-as address in Gmail as in 4.2, send a test to another mailbox, open "Show original" and look for SPF/DKIM/DMARC pass (same check as the Resend setup doc).
7. [Coordinator, then the privacy page copy session] Put the final address into the privacy page's contact placeholder after step 5 passes; the copy comes from `docs/copy-en.md`.

### 5.2 Rollback

Remove the two MX records with `vercel dns ls` / `vercel dns rm <record-id>` (release session); remove the ImprovMX SPF TXT if it was added; delete the alias and domain in ImprovMX; revoke the `gmail-sendas` key in Resend and remove the send-as address in Gmail. Nothing else is touched. After removal, mail to the address bounces (no MX), which is the state before this work.

## 6. Decided myself / not verified

Decided myself: ImprovMX Free as the recommended receiver; preferring the subdomain address for DKIM alignment; excluding Cloudflare and Resend inbound; treating January 2027 as the send-as end date (medium).

Not verified:
- Google's primary announcement on send-as removal (dates, mobile app).
- Whether ImprovMX accepts a subdomain as the domain; its max message size; its spam-handling details; whether its SPF record is required for plain forwarding; the DKIM records for its SMTP.
- Whether Vercel DNS accepts an MX record at a name that has an ALIAS (apex or `project-arcade`); whether Resend's SMTP works as a Gmail send-as server (untested).
- Forward Email Free alias/domain limits, subdomain support on Free, and its spam filter.
- Cloudflare Email Routing limits and its exact DNS requirement for routing.
- Google Workspace for Nonprofits eligibility and Google's MX values; the Workspace promo price conflict.
- Resend inbound plan limits.

## Sources

- https://improvmx.com/pricing/
- https://improvmx.com/guides/generic-dns-configuration
- https://improvmx.com/guides/combining-spf-records
- https://improvmx.com/guides/send-emails-using-gmail
- https://improvmx.com/guides/gmail-smtp
- https://improvmx.com/transparency/what-do-we-log
- https://improvmx.com/faq/
- https://forwardemail.net/en/faq
- https://forwardemail.net/en/private-business-email
- https://resend.com/docs/dashboard/receiving/introduction
- https://resend.com/docs/dashboard/receiving/custom-domains
- https://resend.com/docs/dashboard/receiving/forward-emails
- https://resend.com/docs/send-with-supabase-smtp (SMTP host, port, user)
- https://developers.cloudflare.com/email-routing/ and https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/
- https://support.google.com/mail/answer/22370 and https://support.google.com/mail/answer/21289
- https://workspace.google.com/pricing and https://www.google.com/nonprofits/offerings/workspace/
- https://vercel.com/kb/guide/set-up-email-with-your-vercel-domain and https://vercel.com/docs/domains/managing-dns-records
- Secondary (send-as removal): https://androidheadlines.com/2026/08/google-is-making-a-major-change-to-gmails-send-as-feature.html , https://postboxservices.com/industry-updates/gmail-drops-third-party-send-as-2027/ , https://mailmeteor.com/questions/gmailify-pop-changes

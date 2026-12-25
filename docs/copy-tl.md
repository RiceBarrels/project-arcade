# Lanaut — Mga teksto sa Filipino (v1 draft na salin)

- **Language / Wika:** Tagalog / Filipino (tl)
- **Date / Petsa:** 2026-10-20
- **Status / Katayuan:** machine-assisted draft — needs native-speaker review (borador na ginawa sa tulong ng makina; kailangang suriin ng katutubong tagapagsalita). Hindi pa ito nasusuri ng katutubong tagapagsalita.
- **Variant / Uri:** modernong Filipino (batay sa Tagalog) gaya ng ginagamit sa mga consumer app sa Pilipinas. Ginagamit ang ilang English na loanword na talagang sinasabi ng mga tao sa app (email, password, account, link, spam, request, listing, item, user, settings, profile), pero hindi isinusulat sa Taglish ang buong pangungusap. Tingnan ang talahanayan ng mga termino sa dulo.

> **Tala ng tagasalin (hindi bahagi ng page copy):** Ito ang salin sa Filipino ng `docs/copy-en.md`. Tugma ang numero ng mga seksyon sa bersyong English. Hindi binago ang mga placeholder (`{amount}`, `{item}`, `{left}`, `{Lender}`, `{Name}`, `{n}`, `{email}`, `{listing / user}`) at ang mga placeholder sa bracket (`[contact email]`, `[Link to privacy policy]`), pati ang mga link path (`/terms`, `/privacy`, `/lending/new`). Hindi pa kumpirmado ang mga termino; tingnan ang "Mga terminong kukumpirmahin pa" sa dulo. Mga borador na legal ang seksyon 8 at 15: tapat na isinalin ang mga ito, at pinanatili nang buo ang mga markang DRAFT, TO CONFIRM at NEEDS LAWYER CONFIRMATION ng orihinal.
>
> Batayang bersyong English: copy-en.md (bersyon ng 2026-11-01). Kapag nagbago ang English, kailangang i-update din ang file na ito.

Tono: parang laro, palakaibigan, diretso. Walang pagmamalabis at walang pangakong hindi kayang tuparin ng site (sa v1, walang hinahawakang bayad o alitan ang site). Impormal na "ka / mo / ikaw" ang gamit sa user sa UI copy (lahat ng seksyon maliban sa 8 at 15); hindi gumagamit ng "po / opo" doon. Sa mga legal na page, seksyon 8 (/terms) at 15 (Patakaran sa Privacy), pormal at magalang na "kayo / ninyo / inyo" ang gamit; tingnan ang hanay na "address form" sa talahanayan sa dulo.

## 1. Pangalan ng site at tagline (NAPAGPASYAHAN NA)

**Pangalan ng site:** Lanaut (hindi isinasalin)
**Maliit na linya sa ilalim ng pangalan:** alpha (hindi isinasalin)
**Tagline:** Manghiram ng gamit. Ibalik ang gamit. Isa pang round.

(Pinalitan ang pangalan noong 2026-12-25 (owner): Lanaut, isang salita, malaking L, walang å; hindi kailanman isinasalin. "Låna ut" ang nakasulat sa logo. Nananatiling project-arcade.ricebarrel.com ang domain at ang address ng nagpapadala.)

**Abiso tungkol sa alpha (footer o maliit na banner):** Nasa alpha pa ang Lanaut. Maagang bersyon pa lang ito, kaya puwedeng magbago o ma-reset ang mga feature at data.
**Maikling bersyon (tooltip ng badge):** Maagang bersyon. Puwede pang magbago.
**Mas mahabang bersyon (about page o unang bisita):** Maaga ka. Ang Lanaut ay isang community project na nasa alpha pa, kaya asahan ang ilang gaspang, mga feature na nagbabago, at paminsan-minsang reset. Sabihin sa amin kung ano ang sira o nakakalito gamit ang "Magpadala ng feedback" (tingnan ang seksyon 19).

Maikling meta description (~150 character; mas mahaba nang kaunti ang Filipino): Non-profit na pahiraman ng gamit para sa komunidad. Mag-browse, pumila, manghiram sa mga kapitbahay, at ipasa sa iba. Walang ads, walang singil ang site.

## 2. Hero ng homepage

**Headline:** Hiramin. Gamitin. Ipasa.

**Subhead:** Isang pahiraman ng gamit para sa komunidad. Tingnan kung ano ang handang ipahiram ng mga tao malapit sa iyo, idagdag ito sa pila mo, at kunin ito kapag ikaw na.

**Button:** I-list ang gamit mo  (ang tanging button, sa filled na primary style. Inalis noong 2026-11-01 ang "Browse the catalogue" sa hero, nang isanib ang Mag-browse sa home page.)

**Footnote ng hero:** Non-profit. Walang ads. Walang singil ang platform.

## 3. Paano ito gumagana

**Pamagat ng seksyon:** Paano ito gumagana

1. **Mag-browse** — Maghanap ng gamit sa katalogo: mga kasangkapan, camera, gamit pang-camping, laro, instrumentong pangmusika, at iba pa. Mag-filter ayon sa kategorya at lugar.
2. **Pumila** — Idagdag sa pila mo ang gusto mo. Kung may nakahiram pa nito, hawak mo pa rin ang puwesto mo sa pila. Kapag bakante na ito, ikaw na ang susunod.
3. **Manghiram** — Aaprubahan ng nagpapahiram ang request mo, at magkakasundo kayo sa oras at lugar ng abutan. Kunin, gamitin, at i-enjoy.
4. **Ibalik** — Ibalik ito sa parehong kondisyon noong natanggap mo. Mamarkahan ito ng nagpapahiram na naibalik na, at turn na ng susunod sa pila.

**Pangwakas na linya:** May gamit kang inaalikabok lang? [I-list ito](/lending/new) at hayaang mapakinabangan ng iba.

## 4. Intro ng page na /lending/new (ang form ng pag-list; nagre-redirect dito ang lumang address na /list)

**Pamagat:** I-list ang gamit mo

**Intro:** May gamit kang handang ipahiram? Idagdag ito dito. Ilang minuto lang: isang pamagat, ilang litrato, ang kondisyon nito, at ang lugar mo.

**Helper text ng mga field**
- **Libre o may bayad:** Libre ang pagpapahiram bilang default. Kung gusto mo ng maliit na bayad, puwede kang maglagay. Anumang bayad ay pinagkakasunduan at binabayaran nang direkta sa pagitan mo at ng nanghihiram, hindi sa pamamagitan ng site na ito.
- **Bayad-pinsala:** Ang dapat bayaran ng nanghihiram kung bumalik ang item nang sira o kung nawala ito. Maglagay ng makatarungang halaga, gaya ng gastos sa pagpapaayos o ng halaga ng pagpapalit. Nakikita ito ng mga nanghihiram bago sila mag-request.
- **Lugar ng kuhaan:** Pumili ng lungsod o pangkalahatang lugar. Huwag ilagay ang eksaktong address mo sa listing.

**Pampanatag na linya:** Ikaw ang nag-aapruba sa bawat request. Puwede kang tumanggi, at puwede mong tanggalin ang isang listing anumang oras.

**Button:** I-publish ang listing

## 5. Pahayag na non-profit

**Pamagat:** Hindi para kumita. Para lang magpahiram.

Pinapatakbo ang site na ito bilang isang non-profit na community project. Walang ads, walang singil ang platform, at walang bayarang dumadaan sa site. Wala kaming kinukuhang porsiyento sa kahit ano, at hindi namin ibinebenta ang data mo. Puwedeng piliin ng mga nagpapahiram na maningil ng maliit na bayad para sa isang item; pinagkakasunduan at binabayaran iyon nang direkta sa pagitan ng dalawang tao, hindi sa pamamagitan ng site.

Simple lang ang punto: maraming kapaki-pakinabang na gamit ang nakatengga lang, at maraming tao ang nangangailangan nito para sa isang weekend. Gusto naming pagtagpuin ang dalawa.

*(Tala para sa may-ari: bago ilunsad, kumpirmahin kung paano talaga pinapatakbo at pinopondohan ang proyekto, at iayon ang linyang "hindi namin ibinebenta ang data mo" sa totoong privacy policy.)*

## 6. Paliwanag sa bayad-pinsala

**Pamagat:** Ano ang bayad-pinsala?

Bawat listing ay may bayad-pinsala. Ito ang halagang pumapayag ang nanghihiram na bayaran sa nagpapahiram kung bumalik ang item nang sira o kung nawala ito.

- **Ang mga nagpapahiram** ang nagtatakda nito kapag nagli-list. Gawin itong makatarungan: gastos sa pagpapaayos o halaga ng pagpapalit.
- **Ang mga nanghihiram** ay nakakakita nito bago mag-request, kaya walang sorpresa.
- **Kapag may nangyaring hindi maganda,** mamarkahan ng nagpapahiram na sira ang item pagbalik nito, at may bisa na ang bayad-pinsala.
- **Kayong dalawa ang bahala sa bayaran.** Hindi nangongolekta o humahawak ng pera ang site, at hindi nito kayang pilitin ang sinuman na magbayad. Pag-usapan ito, maging makatwiran, at ayusin nang direkta.

Hindi itinuturing na pinsala ang normal na pagkaluma dahil sa paggamit. Kung may duda, kumuha ng litrato sa abutan at sa pagbabalik.

**Maikling bersyon (para sa tooltip / hakbang ng checkout):** Bayad-pinsala: ang babayaran mo sa nagpapahiram kung bumalik ito nang sira o kung nawala ito. Kayong dalawa ang direktang mag-aayos nito.

## 6a. Tanong tungkol sa bayad-pinsala sa /lending/new

**Pamagat ng tanong:** Kung masira o mawala ito, magkano ang dapat bayaran ng nanghihiram?

**Label ng input:** Bayad-pinsala
**Hint ng input:** Maglagay ng halaga. Ito ang halagang pumapayag ang nanghihiram na bayaran sa iyo kung bumalik ang item nang sira o kung nawala ito.

**Help text:** Isipin ang gastos sa pagpapaayos o ang halaga ng pagpapalit, alinman ang mas makatarungan. Nakikita ito ng mga nanghihiram bago sila mag-request, kaya mas madaling pumayag ang mga tao kapag makatotohanan ang halaga. Hindi kinokolekta ng site ang perang ito. Kayo ng nanghihiram ang direktang mag-aayos nito.

**Validation:** Pakilagay ang bayad-pinsala, kahit maliit lang.

## 6b. Checkbox ng kumpirmasyon ng nanghihiram

Ipinapakita sa hakbang ng request, katabi ng bayad-pinsala ng item.

**Checkbox:** Naiintindihan ko na kung bumalik ang item na ito nang sira o kung nawala ito, babayaran ko sa nagpapahiram ang bayad-pinsala na {amount}, at direkta naming aayusin ito.

**Helper sa ilalim ng checkbox:** Hindi tumatanggap o humahawak ng anumang bayad ang site.

**Error kapag hindi naka-check:** Pakikumpirma ang bayad-pinsala para maipadala ang request mo.

## 6c. FAQ: bayad-pinsala

**Sino ang nagtatakda ng bayad-pinsala?**
Ang nagpapahiram, kapag inili-list niya ang item. Makikita mo ito sa listing bago ka mag-request, kaya alam mo na ito mula sa simula.

**Sino ang nangongolekta ng pera? Tumatanggap ba ng bayad ang site?**
Hindi. Hindi kailanman nangongolekta, humahawak, o nagpapasa ng pera ang site. Kapag minarkahang sira o nawala ang isang item, ang nanghihiram at ang nagpapahiram ang direktang mag-aayos ng bayad-pinsala sa pagitan nila. Hindi kayang pilitin ng site ang sinuman na magbayad, kaya panatilihing magiliw ang usapan at maging makatwiran.

**Paano ako magtatakda ng makatarungang presyo?**
Gamitin ang magagastos sa pagpapaayos o pagpapalit ng item, alinman ang mas makatotohanan. Kung luma na ang item, isipin kung magkano ang katulad na second-hand. Kapag masyadong mataas, umaatras ang mga nanghihiram; kapag masyadong mababa, ikaw ang malulugi kung may mangyaring hindi maganda. Nakakatulong sa magkabilang panig ang maikling tala tungkol sa kondisyon ng item sa listing.

**Ano ang mangyayari kung walang nasira?**
Wala. May babayarang bayad-pinsala lang kung mamarkahan ng nagpapahiram na sira o nawala ang item pagbalik. Kung maayos itong bumalik, mamarkahan ito ng nagpapahiram na naibalik nang maayos at walang magbabayad ng kahit ano. Hindi itinuturing na pinsala ang normal na pagkaluma dahil sa paggamit.

## 7. Maliliit na UI string (opsyonal)

- Walang laman ang katalogo: Wala pang laman dito. Maging una sa pag-list ng kahit ano.
- Walang laman ang pila: Walang laman ang pila mo. Maghanap ka ng magandang gamit.
- Available ang item: Puwede nang hiramin
- Nakahiram ang item: May nakahiram pa. Pumila ka.
- Naipadala ang request: Naipadala na ang request. Babalikan ka ng nagpapahiram.
- Naibalik nang maayos: Naibalik nang buo at ligtas. Ayos 'yan.
- Naibalik nang sira: Minarkahang sira. May bisa na ang bayad-pinsala; ayusin ito kasama ang nagpapahiram.

## 8. /terms — maikling tuntunin at disclaimer (BORADOR)

> **DRAFT — needs review by a lawyer before launch.** (BORADOR — kailangang suriin ng abogado bago ilunsad.) Ito ay product copy na nakasulat sa simpleng wika, hindi legal na payo. Dapat suriin ng isang kwalipikadong abogado ang pananalita, ang hurisdiksyon, ang mga limitasyon sa pananagutan, at ang mga patakaran sa edad.
>
> **Tala ng tagasalin (hindi bahagi ng page copy):** Tapat na salin ang seksyong ito ng borador sa English, walang binagong kahulugan, at hindi ito legal na payo. Kailangan ding suriin ng abogado ang bersyong Filipino bago ito i-publish.

**Pamagat:** Mga Tuntunin ng Paggamit

**Huling update:** Oktubre 20, 2026

> **TODO before launch:** (gagawin bago ilunsad) Ilagay ang totoong petsa ng paglalathala sa "Huling update" ng mga tuntunin (seksyon 8) at ng patakaran sa privacy (seksyon 15). Pansamantalang petsa lang ng draft ang Oktubre 20, 2026. I-update din ang lahat ng salin. Mula noon, palitan ang petsa tuwing magbabago ang nilalaman.

**Ang maikling bersyon:** Tinutulungan ng site na ito ang magkakapitbahay na magpahiraman ng gamit. Ipinapakilala namin kayo sa isa't isa; ang lahat ng iba pa ay nasa pagitan ninyo at ng kabilang tao.

1. **Bulletin board kami, hindi nagpapahiram.** Ang site ay hindi ang nagpapahiram, hindi ang nanghihiram, at hindi partido sa anumang hiraman. Pinag-uugnay lang namin ang mga tao.
2. **Hindi kami humahawak ng mga item o pera.** Hindi kailanman napapasaamin ang anumang gamit, at hindi kami nangongolekta, humahawak, o naglilipat ng anumang uri ng bayad.
3. **Wala kaming ginagarantiya tungkol sa mga item.** Hindi namin sinusuri, bineberipika, o ginagarantiya ang kondisyon, kaligtasan, kalidad, o legalidad ng anumang item, o ang pagkakakilanlan o pagiging maaasahan ng sinumang user. Mga user ang sumusulat ng mga paglalarawan sa listing.
4. **Dapat 18 taong gulang kayo o higit pa** para gumawa ng account, mag-list ng mga item, o manghiram.
5. **Gamitin sa sarili ninyong panganib.** Kayo ang may pananagutan sa pagpapasya kung magpapahiram o manghihiram kayo, sa ligtas na paggamit ng mga item, at sa pagsunod sa anumang patakarang sumasaklaw sa inyo. Suriin ang mga item bago gamitin, at huwag magpahiram o manghiram ng anumang hindi ligtas o ilegal.
6. **Kayo ang mag-aayos ng bayad-pinsala.** Kung bumalik ang item nang sira o kung nawala ito, direktang aayusin ng nanghihiram at ng nagpapahiram ang bayad-pinsala. Hindi ito kinokolekta o ipinapatupad ng site, at hindi nito nilulutas ang mga alitan tungkol dito.
7. **Maging disenteng tao.** Bawal ang pekeng listing, panliligalig, o anumang ilegal. Puwede naming tanggalin ang mga listing o account na lumalabag sa mga patakarang ito.
8. **Pag-report.** Kung may listing o user na mukhang mapang-abuso, hindi ligtas, o peke, gamitin ang button na I-report. Susuriin namin ang mga report, pero hindi kami makakapangakong aaksyunan ang bawat isa o lulutasin ang mga alitan sa pagitan ng mga user. Para sa mga bug at ideya, ang "Magpadala ng feedback" ang gamitin ninyo sa halip.
9. **Mga pagbabago.** Puwede naming i-update ang mga tuntuning ito. Ang patuloy na paggamit sa site ay nangangahulugang tinatanggap ninyo ang kasalukuyang bersyon.
10. **Hindi pinapayagan sa v1.** Para manatiling ligtas, hindi muna puwedeng i-list ang mga kategoryang ito: mga de-kuryenteng kasangkapan (power tools), mga sasakyan, gamit sa climbing, at kagamitang medikal. Puwede naming tanggalin ang mga listing sa mga kategoryang ito o sa iba pang kategoryang mataas ang panganib.
11. **Ang mga nagpapahiram ang may pananagutan sa kaligtasan ng item.** Kapag nag-list kayo ng isang bagay, kinukumpirma ninyong ligtas itong ipahiram at tama ang paglalarawan dito. Ang mga nanghihiram ang may pananagutan sa ligtas na paggamit nito habang nasa kanila ito.
12. **Privacy (isang linya, kukumpirmahin ng may-ari bago ilunsad).** Kinokolekta lang namin ang kailangan para patakbuhin ang site, at hindi namin ibinebenta ang data ninyo. [Link to privacy policy]
13. **Non-profit.** Non-profit ang site. Ang site mismo ay walang sinisingil na anumang bayarin, hindi nagpapakita ng ads, at hindi tumatanggap ng anumang bayad. Puwedeng piliin ng mga nagpapahiram na maningil ng maliit na bayad para sa isang item; anumang bayad ay pinagkakasunduan at binabayaran nang direkta sa pagitan ng nagpapahiram at ng nanghihiram, hindi sa pamamagitan ng site. [NEEDS LAWYER CONFIRMATION: pananalita tungkol sa mga bayad.]

**Makipag-ugnayan:** [contact email]

*(Gagawin ng may-ari / abogado: pananalita ng limitasyon sa pananagutan at ng indemnity, governing law (batas na sumasaklaw), kinakailangang edad ayon sa hurisdiksyon, link sa privacy policy, kung paano legal na nakaorganisa ang non-profit, paghawak ng mga alitan.)*

## 9. Button at dialog ng I-report

**Label ng button:** I-report
**Tooltip ng button:** May problema ba sa listing o user na ito? Sabihin sa amin.

**Pamagat ng dialog:** I-report ang {listing / user} na ito
(Sa code, dalawang buong pangungusap: "I-report ang listing na ito" / "I-report ang user na ito".)

**Intro:** Salamat sa pagpansin. Sabihin sa amin kung ano ang mali at titingnan namin.

**Dahilan (pumili ng isa):**
- Hindi ligtas o mapanganib na item
- Ilegal o ipinagbabawal na item
- Peke o mapanlinlang na listing
- Hindi tugma ang item sa paglalarawan
- Panliligalig o pang-aabuso
- Spam
- Iba pa

**Label ng field ng detalye:** May iba pa ba kaming dapat malaman? (opsyonal)
**Placeholder ng detalye:** Ano ang nangyari? Ilahad lang ang mga totoong pangyayari.

**Mga button:** Ipadala ang report / Kanselahin

**Kumpirmasyon:** Naipadala na ang report. Salamat sa pagtulong na panatilihing magiliw ang Lanaut.

**Kumpirmasyon bago ipadala:** Ipadala ang report na ito? Susuriin namin ito, pero baka hindi ka namin masagot nang personal.

**Fine print sa ilalim ng dialog:** Sinusuri namin ang mga report bilang isang maliit na non-profit na proyekto, kaya baka matagalan ang sagot. Kung emergency, makipag-ugnayan sa lokal na emergency services, hindi sa amin. May nakita ka bang bug o may ideya ka? Gamitin na lang ang "Magpadala ng feedback".

## 10. Palugit sa pagsagot sa pila (48h)

**Abiso sa susunod na nanghihiram sa pila (kapag available na ang item):**
Ikaw na ang susunod! Sumagot sa loob ng 48 oras para makuha ang item na ito. Kung wala kaming matanggap na sagot mo, mapupunta ito sa susunod na tao sa pila.

**Banner sa listahan ng pila (para sa taong turn na):**
Ikaw na: {item}. Sumagot sa loob ng {left} para mapanatili ang puwesto mo.

**Mga button:** Kunin ito / Laktawan muna

**Paubos na ang oras (wala pang 6h):** Huling tawag: {left} na lang para sumagot.

**Mensahe kapag nag-expire:** Ubos na ang oras. Napunta na ito sa susunod na tao sa pila. Puwede kang pumila ulit anumang oras.

**Paliwanag (page ng pila / FAQ):**
Bakit 48 oras? Para hindi nakatengga ang mga item habang malayo ang mga tao sa phone nila. Kapag ikaw na, may 48 oras ka para sumagot. Kapag lumampas ka, mapupunta ang item sa susunod na tao; puwede kang pumila ulit anumang oras.

## 11. Checkbox ng responsibilidad sa kaligtasan

Ipinapakita sa nanghihiram kapag nagre-request (at sa nagpapahiram kapag nagli-list, nang may binagong pananalita).

**Checkbox ng nanghihiram:** Ako ang may pananagutan sa kaligtasan ng item na ito habang nasa akin ito. Susuriin ko ito bago gamitin, at gagamitin ko ito nang tama.

**Checkbox ng nagpapahiram (sa listing):** Nasuri ko na ligtas ipahiram ang item na ito at tama ang paglalarawan ko, sa abot ng aking kaalaman.

**Error kapag hindi naka-check:** Pakikumpirma para makapagpatuloy.

**Linya sa ilalim ng checkbox:** Hindi sinusuri o ginagarantiya ng site ang mga item. Suriin ito bago ipahiram, at muli bago mo gamitin.

## 12. Kumpirmasyon na 18+

**Checkbox sa sign-up:** 18 taong gulang na ako o higit pa.

**Helper text:** Dapat hindi bababa sa 18 taong gulang ka para magamit ang site na ito.

**Error kapag hindi naka-check:** Kailangang 18 taong gulang ka o higit pa para makasali.

**Alternatibong pinagsamang linya sa sign-up:** Kinukumpirma kong 18 taong gulang na ako o higit pa at sumasang-ayon ako sa [Mga Tuntunin ng Paggamit](/terms).

## 13. Pagmamarka sa pagbabalik: Maayos / Sira

Ipinapakita sa nagpapahiram kapag ibinalik ng nanghihiram ang item.

**Pamagat ng prompt:** Ano ang lagay nito pagbalik?

**Intro:** Suriin ang item at sabihin sa amin. Isasara nito ang hiraman.

**Opsyon 1 — Maayos**
- **Label:** Naibalik nang maayos
- **Paglalarawan:** Ayos ang lahat. Walang may utang.
- **Kumpirmasyon:** Minarkahang naibalik nang maayos. Salamat sa pagpapahiram!

**Opsyon 2 — Nasira o nawala**
- **Label:** Nasira o nawala
- **Paglalarawan:** Bumalik ang item nang sira, o hindi na bumalik. May bisa ang bayad-pinsala na {amount}.
- **Label ng tala (kailangan):** Ano ang nangyari?
- **Patakaran sa tala:** Kailangan ang tala kapag nag-uulat ng pinsala: hindi bababa sa 10 character.
- **Error kapag masyadong maikli:** Pakilarawan ang pinsala nang hindi bababa sa 10 character.
- **Placeholder ng tala:** hal. basag na screen, kulang na piyesa
- **Paalala:** Kayo ng nanghihiram ang direktang mag-aayos nito. Hindi nangongolekta o humahawak ng bayad ang site. Makakatulong ang mga litrato mula sa abutan at sa pagbabalik.
- **Kumpirmasyon:** Minarkahang sira. May bisa ang bayad-pinsala na {amount}; ayusin ito kasama ang nanghihiram.

**Tala sa normal na pagkaluma:** Hindi itinuturing na pinsala ang normal na pagkaluma dahil sa paggamit.

**Notification sa nanghihiram (maayos):** Minarkahan ni {Lender} na maayos ang pagbabalik mo. Tapos na lahat. Ayos 'yan.

**Notification sa nanghihiram (sira):** Minarkahan ni {Lender} na sira ang pagbabalik na ito. May bisa ang bayad-pinsala na {amount}. Makipag-ugnayan sa kanya para maayos ito.

**Confirm dialog bago i-save ang "Sira":** Markahang sira? Sasabihan nito ang nanghihiram na may bisa ang bayad-pinsala. Puwede kang magdagdag ng tala tungkol sa nangyari.
**Mga button:** Markahang sira / Bumalik

## 14. Mga brief para sa ilustrasyon (para sa SVG, walang emoji kahit saan)

(Panloob na tala ang seksyong ito para sa design at development, hindi page copy. Hindi kailangang i-localize ang mga ilustrasyong walang teksto.)

Estilo (binago noong 2026-11-01): pinananatili ng kasalukuyang mga ilustrasyon ang pagkakaguhit na inilalarawan sa ibaba. Walang anumang uri ng anino (walang iginuhit na nakausog na hugis, walang CSS shadow sa frame ng ilustrasyon). Lagi silang gumagamit ng mga kulay ng maliwanag na tema, pati sa dark mode (may .theme-light na scope ang frame ng ilustrasyon); sa mga theme token lang sa app/globals.css nanggagaling ang mga kulay (currentColor o fill na token). Puwede ang makapal na outline sa sarili nating mga SVG. Walang gradient, walang glow. Walang emoji sa copy o sa UI; gumamit ng mga icon ng Lucide o ng mga SVG na ilustrasyong ito. Sa dark mode, ang bahaging may ilustrasyon ay may background ng light theme, kaya pareho ang hitsura ng ilustrasyon sa light mode; nananatiling madilim ang natitirang bahagi ng card.

**Hero ng homepage:** Isang counter ng pahiraman na may tent, toolbox at camera sa ibabaw, handang hiramin. (In-update noong 2026-12-25 para tumugma sa drawing sa components/illustrations/hero.tsx.)

**Hakbang 1, Mag-browse:** Isang grid ng mga card ng katalogo (tent, bola, kahon, mug at gitara), at isang malaking magnifying glass na nakatutok sa isang laro (isang play button). (In-update noong 2026-12-25 para tumugma sa components/illustrations/step-browse.tsx.)

**Hakbang 2, Pumila:** Tatlong pigura, palaki nang palaki, na nakapila papunta sa isang kahong may takip. (In-update noong 2026-12-25 para tumugma sa components/illustrations/step-queue.tsx.)

**Hakbang 3, Manghiram:** Dalawang taong magkaharap ang nag-aabutan ng kahong may tape, at may pakurbang arrow sa itaas na nagpapakita kung saan ito papunta. (In-update noong 2026-12-25 para tumugma sa components/illustrations/step-borrow.tsx.)

**Hakbang 4, Ibalik:** Isang kahon ng padala na napapaligiran ng malaking pabilog na arrow ng pagbabalik, may badge na check mark. (In-update noong 2026-12-25 para tumugma sa components/illustrations/step-return.tsx.)

**Walang laman ang katalogo:** Isang bakanteng kabinet na may dalawang istante, at isang magnifying glass na may tandang pananong. (In-update noong 2026-12-25 para tumugma sa components/illustrations/empty-search.tsx.)

**Walang laman ang pila:** Dalawang poste ng pila na pinagdurugtong ng nakalaylay na lubid, walang nakapila, at isang arrow na nakaturo pasulong. (In-update noong 2026-12-25 para tumugma sa components/illustrations/empty-queue.tsx.)

## 15. Patakaran sa Privacy (BORADOR)

> **DRAFT — needs lawyer review.** (BORADOR — kailangang suriin ng abogado.) Makatotohanang paglalarawan ng kung paano gumagana ang site, nakasulat bilang copy sa simpleng wika, hindi legal na payo. Ang mga bahaging may markang **[TO CONFIRM]** (kukumpirmahin pa) ay hindi pa nakukumpirma ng may-ari. Huwag i-publish hangga't hindi pa nakukumpirma at nasusuri.
>
> **Tala ng tagasalin (hindi bahagi ng page copy):** Tapat na salin ang seksyong ito ng borador sa English, walang binagong kahulugan, at hindi ito legal na payo. Kailangan ding suriin ng abogado ang bersyong Filipino bago ito i-publish.

**Pamagat:** Patakaran sa Privacy

**Huling update:** Disyembre 25, 2026

> **TODO before launch:** (gagawin bago ilunsad) Ilagay ang totoong petsa ng paglalathala sa "Huling update" ng mga tuntunin (seksyon 8) at ng patakaran sa privacy (seksyon 15). Pansamantalang petsa lang ng draft ang Oktubre 20, 2026. I-update din ang lahat ng salin. Mula noon, palitan ang petsa tuwing magbabago ang nilalaman.

**Ang maikling bersyon:** Kinokolekta namin ang kailangan namin para patakbuhin ang pahiraman, iniimbak ito sa aming database provider, at hindi namin ito ginagamit para sa advertising.

### Ano ang kinokolekta namin
- **Detalye ng account:** ang email address ninyo (bineberipika sa sign-up) at ang impormasyon sa pag-sign in.
- **Profile:** display name, lungsod o lugar, at anumang iba pang detalye ng profile na pipiliin ninyong idagdag.
- **Mga listing:** mga pamagat, paglalarawan, kategorya, kondisyon, ang lugar ng pagkikita na kinukumpirma ninyo sa mapa (ang eksaktong mga coordinate nito) at ang teksto ng address para dito, kung pinili ninyo ang mas malawak na lugar, ang tinatayang lugar at ang pangalan ng lugar na tinutukoy mula sa mga ito, mga presyong itinakda ninyo (bayad at bayad-pinsala), at ang mga litratong ina-upload ninyo. Tingnan ang "Lokasyon at mga mapa" sa ibaba. [NEEDS REVIEW: batay sa table na item_locations at sa mga column ng items na approx_lat, approx_lng, approx_step at city sa supabase/23-item-locations.sql (na-apply na).]
- **Mga rekord ng panghihiram:** mga request, puwesto sa pila, mga pag-apruba, mga marka sa abutan at pagbabalik (maayos o sira), at mga kaugnay na tala. Puwedeng markahan ng sinuman sa inyong dalawa ang abutan, puwedeng markahan ng nanghihiram na naibalik na ang item, at puwedeng sumagot ang nagpapahiram na hindi pa ito naibabalik; iniimbak namin kung sino ang nagmarka sa bawat hakbang at kung kailan, kasama ang abutang binawi. Lumalabas din ang bawat hakbang bilang card ng hiraman sa usapan ninyo ng kabilang tao: kung aling hakbang, ang pangalan ng item, kung sino ang nag-tap nito, at kung kailan. [NEEDS REVIEW: batay sa mga column ng loans na handed_off_by at borrower_returned_at at sa table na loan_cards sa supabase/27-loan-cards.sql, na-apply na.]
- **Mga mensahe at chat:** ang mga mensaheng ipinapadala at natatanggap ninyo (ang teksto, kung sino ang nagpadala nito, at kung kailan) at ang mga chat ninyo, na tinatawag naming mga usapan dito: isa bawat pares ng mga miyembro. Para sa bawat usapan, iniimbak namin ang dalawang miyembro nito, kung sino ang nagsimula nito, kung paano (sa pamamagitan ng mensahe, ng request, o ng pagpila) at kung kailan; ganito binibilang ang pang-araw-araw na limit sa mga bagong usapan. Iniimbak din namin ang mga miyembrong bina-block ninyo, at kung hanggang saan na ang nabasa ninyo sa bawat usapan, para lang mabilang ang mga mensaheng hindi pa ninyo nababasa. [NEEDS REVIEW: batay sa mga table na conversations, conversation_reads at blocks at sa mga bagong column ng messages sa supabase/26-conversations.sql, na-apply na.]
- **Mga report:** mga report na ipinapadala ninyo, at mga report tungkol sa inyo o sa mga listing ninyo. Puwedeng tumukoy ang isang report sa isang mensahe. Sa ganoong kaso, iniingatan kasama ng report ang kopya ng teksto ng mensaheng iyon, kahit burahin pa ng nagpadala nito ang account niya pagkatapos. [NEEDS REVIEW: batay sa mga column ng reports na reported_message_id at message_snapshot sa supabase/26-conversations.sql, na-apply na; desisyon ng may-ari O4, 2026-11-04.]
- **Feedback:** kung gagamitin ninyo ang "Magpadala ng feedback", iniimbak namin ang mensahe ninyo, ang uring pinili ninyo (bug, ideya, o iba pa), ang page na kinaroroonan ninyo noon, at maikling tala tungkol sa browser ninyo. Kung naka-sign in kayo, naka-link ito sa account ninyo. Kung maglalagay kayo ng contact para sa pagsagot, iniimbak din namin iyon. [TO CONFIRM: eksaktong mga field, batay sa supabase/08-feedback.sql, na hindi pa umiiral noong isinulat ito.]
- **Batayang teknikal na data:** kapag bumibisita kayo, pinoproseso ng aming mga provider ng hosting at analytics ang batayang teknikal na impormasyon, gaya ng mga page na tinitingnan ninyo, ang inyong tinatayang lokasyon (bansa o rehiyon), at ang uri ng browser at device ninyo. Tingnan ang "Analytics at cookies" sa ibaba. [TO CONFIRM: kung paano hinahawakan ng Vercel at Supabase ang server logs at IP address. NEEDS REVIEW.]

### Saan ito iniimbak
Iniimbak ang inyong account, profile, mga listing, mga rekord ng panghihiram, mga mensahe, mga usapan, at mga litrato sa Supabase (database, authentication, at file storage). Nakaimbak ang data sa Canada (Supabase region ca-central-1). Naka-host ang website sa Vercel. Bago i-upload ang isang litrato, sine-save ito ulit ng inyong browser bilang bagong image file, at naaalis nito ang nakatagong data na puwedeng dala ng isang litrato, gaya ng posisyon ng GPS at mga detalye ng camera. Nananatiling nakaimbak ang mga litrato hanggang alisin ninyo ang mga ito sa listing, burahin ninyo ang listing, o burahin ninyo ang inyong account. [NEEDS REVIEW: batay sa components/listing/photos.ts (iginuguhit ulit ang litrato sa isang canvas at sine-save bilang bagong JPEG) at sa paglilinis ng mga litrato sa components/listing/actions.ts, components/loans/actions.ts at components/settings/actions.ts.] [TO CONFIRM: subukan gamit ang isang totoong litrato mula sa phone na may posisyon ng GPS.]

### Ano ang nakikita ng ibang user
Nakikita ng sinuman ang pampublikong profile ninyo, naka-sign in man sila o hindi. Ipinapakita rito ang display name ninyo, ang lungsod o lugar ninyo (kung maglalagay kayo nito), ang bio ninyo, ang buwan at taon ng pagsali ninyo, at ang mga listing ninyo kasama ang mga litrato nito. Ipinapakita rin dito ang mga simpleng bilang: kung ilang item ang na-list, naipahiram at nahiram ninyo, ilan ang naibalik nang maayos, at ilan ang nasira o nawala (bilang nagpapahiram at bilang nanghihiram). Hindi nito inililista kung kanino kayo nagpahiram o kung kanino kayo nanghiram. [NEEDS REVIEW: sinuri batay sa components/profile-stats.tsx at sa page ng profile noong 2026-10-20; suriin ulit kapag nagbago ang profile.]

**Pampubliko ang rekord ng inyong profile (BORADOR, kailangang suriin).** Mababasa ng sinuman ang rekord sa likod ng inyong profile, kasama ang mga taong hindi naka-sign in. Nakalagay rito ang inyong display name, lungsod o lugar, bio, ang link sa inyong avatar image kung mayroon kayo nito, ang petsa ng pagsali ninyo, at kung kinumpirma ninyong 18 taong gulang na kayo o higit pa at kung kailan ninyo ito kinumpirma. Huwag ilagay sa inyong bio o lungsod ang anumang ayaw ninyong maging pampubliko. [NEEDS REVIEW: batay sa table na profiles at sa policy na profiles_select (using true) sa supabase/02-rls.sql, at sa SELECT grant sa profiles para sa anon sa supabase/09-table-grants.sql. Desisyon ng may-ari kung dapat manatili sa pampublikong rekord ang kumpirmasyon ng edad at ang link ng avatar; walang binago sa database.]

**Mga bilang na puwedeng tingnan ng sinuman (BORADOR, kailangang suriin).** Para sa sinumang miyembro, puwedeng tingnan ng sinuman ang mga bilang na ito: ang mga item na na-list nila na hindi nakatago; ang mga hiramang natapos nila bilang nagpapahiram; ang mga item nilang ipinahiram na bumalik nang sira o nawala; at, bilang nanghihiram, ang mga item na ibinalik nila nang maayos at ang mga item na ibinalik nila nang sira o nawala. [NEEDS REVIEW: batay sa function na profile_stats sa supabase/06-queue-fixes.sql, na puwedeng patakbuhin ng anon at authenticated (supabase/09-table-grants.sql); kinumpirma ni 6号 na sinadya itong gawing pampubliko, kasama ang bilang ng mga hiniram na nasira.]

**Mga pila (BORADOR, kailangang suriin).** Nakikita ng may-ari ng isang item kung sino ang naghihintay sa pila para dito, at ang tala sa bawat puwesto sa pila, kung mayroon. Hindi nakikita ng ibang mga miyembro ang mga puwesto sa pila ng isa't isa. Pampubliko kung ilang tao ang naghihintay para sa isang item. [NEEDS REVIEW: batay sa policy na queue_select sa supabase/02-rls.sql at sa function na item_queue_length sa supabase/01-schema.sql, na puwedeng patakbuhin ng anon.] Kung nakapahiram ang isang item, ipinapakita ng page nito sa sinuman kung kailan ito inaasahang babalik, nang hindi pinapangalanan ang mga taong kasangkot. [NEEDS REVIEW: batay sa function na item_return_time sa supabase/16-loan-return-date.sql, na puwedeng patakbuhin ng anon; ang ibinibigay lang nito ay ang oras ng pagbabalik at kung pumayag ang dalawang tao, at hindi kailanman pangalan, hiraman o mensahe.] Pampubliko ang mga litratong ina-upload ninyo para sa isang listing: mabubuksan ito ng sinumang may link papunta sa litrato, naka-sign in man sila o hindi. [NEEDS REVIEW: batay sa supabase/03-storage.sql, kung saan pampubliko ang bucket na item-photos.] Huwag maglagay ng eksaktong address sa pamagat o paglalarawan ng isang listing: ang field ng address ng pagkikita ang lugar para dito, at ang nanghihiram lang na inaprubahan ninyo ang makakakita nito. [NEEDS REVIEW: pumapalit sa "Your exact address should not be put in listings." para sa batch G.] Nakikita ng mga miyembrong naka-sign in ang eksaktong lugar ng pagkikita ng bawat listing ninyo bilang isang pin sa mapa (hindi ang nakasulat na address), maliban kung may pag-block sa pagitan ninyo; tingnan ang "Lokasyon at mga mapa". [NEEDS REVIEW: item_spots sa supabase/31-exact-spots.sql.] Hindi kailanman ipinapakita sa publiko o sa ibang mga miyembro ang email address ninyo.

**Mga mensahe at usapan (BORADOR, kailangang suriin).** Puwedeng magmensahe ang sinumang naka-sign in na miyembro sa sinumang ibang miyembro. Sa site, ang dalawang miyembro lang ng isang usapan ang makakakita nito, kasama ang mga mensahe at mga card ng hiraman nito. Hindi end-to-end encrypted ang mga mensahe: nababasa ng mga nagpapatakbo ng site ang mga ito sa database. [NEEDS REVIEW: batay sa row-level security ng conversations, messages at loan_cards sa supabase/26-conversations.sql at 27-loan-cards.sql, na-apply na.] Binabasa ng mga moderator ang isang ni-report na mensahe at ang usapan sa paligid nito sa dashboard ng Supabase; hindi binabasa ang ibang mga usapan maliban kung hinihingi ng batas. Walang palatandaang nabasa na ang mensahe, palatandaang may nagta-type, o status na online: hindi sinasabihan ang kabilang tao kapag binasa ninyo ang mga mensahe niya. [NEEDS REVIEW: batch ng mga mensahe, mga seksyon 1.11 at 4.12 ng plano; suriin ulit kapag idinagdag ang mga live na update.]

**Pag-block (BORADOR, kailangang suriin).** Puwede ninyong i-block ang sinumang miyembro. Pagkatapos nito, hindi na kayo makakapagmensahe sa isa't isa, makakahiling na hiramin ang mga item ng isa't isa, o makakapila sa mga pila ng isa't isa. Isinasara ang mga bukas na request sa pagitan ninyo, at natatapos ang mga puwesto ninyo sa pila ng isa't isa. Kung kayo ang nagpapahiram sa isang hiramang hindi pa naiaabot, kinakansela ito at hindi na ipinapakita ang inyong address ng pagkikita. Patuloy na gumagana ang mga hiraman kung saan kayo ang nanghihiram, at ang mga hiramang naiabot na, sa pamamagitan ng kanilang mga card hanggang matapos ang mga ito; para sa item na ipinahiram ninyo na naiabot na, nakikita pa rin ng nanghihiram ang inyong address ng pagkikita hanggang matapos ang hiraman. Nakikita pa rin ng taong na-block ninyo ang inyong pampublikong profile at mga listing, nababasa pa rin niya ang mga dati ninyong mensahe, at puwede pa rin niya kayong i-report. Hindi namin siya pinapadalhan ng abiso, pero puwede niya itong mapansin, dahil hindi na natutuloy ang mga mensahe, request, at pagpila niya sa inyo. [NEEDS REVIEW: batay sa block_member sa supabase/26-conversations.sql (na-apply na) at sa seksyon 1.8 ng plano para sa mga mensahe.]

### Lokasyon at mga mapa (DRAFT, needs review) (BORADOR, kailangang suriin)
**Ano ang iniimbak namin tungkol sa lokasyon**
- Kapag nag-list kayo ng item, pipili kayo ng lugar ng pagkikita: ang puwesto kung saan ninyo ito iaabot, gaya ng isang library, pasukan ng parke, o ang pinto ninyo. Igagalaw ninyo ang mapa sa ilalim ng isang nakapirming pin at kukumpirmahin ninyo ang puwesto. Puwede kayong maghanap ng lugar o magsimula sa kasalukuyan ninyong lokasyon, at puwede ring kusang magbukas ang mapa sa kasalukuyan ninyong lugar (tingnan ang "Ang lokasyon ng inyong device" sa ibaba). Pagkatapos, maglalagay kami ng address para sa puwestong iyon, na puwede ninyong i-edit, halimbawa "Library, hilagang pinto". Iniimbak namin ang puwestong kinumpirma ninyo (ang eksaktong mga coordinate nito; kung nasa kasalukuyan ninyong posisyon ang mapa at doon ninyo ito kinumpirma, iyon ang kinaroroonan ninyo noon), ang teksto ng address, at kung pinili ninyo ang mas malawak na lugar. Sa pamamagitan ng site, kayo lang ang makakabasa ng teksto ng address (matatanggap ito ng nanghihiram na inaprubahan ninyo, tingnan sa ibaba), at nakikita ng mga miyembrong naka-sign in ang mismong puwesto (tingnan sa ibaba). Nababasa ng mga nagpapatakbo ng site ang database. [NEEDS REVIEW: batay sa table na item_locations (mababasa lang ng may-ari ang sarili niyang mga row, at sa pamamagitan lang ng set_item_location ito sinusulatan) sa supabase/23-item-locations.sql (na-apply na), at sa map picker sa form ng listing (binago noong 2026-11-02: ang iniimbak na punto ay ang kinumpirmang puwesto, hindi na ang punto mula sa serbisyo ng address; binago noong 2026-11-03: puwedeng kusang magbukas ang mapa sa kasalukuyang posisyon, naka-zoom out, desisyon ng may-ari D5; simula sa supabase/31-exact-spots.sql, ibinibigay ng item_spots sa mga miyembrong naka-sign in ang punto ng bawat listing na nasa pampublikong mapa, at hindi kailanman ang teksto ng address).]
- Mula sa puwestong kinumpirma ninyo, tinutukoy namin ang isang pampublikong tinatayang lugar at isang pangalan ng lugar (gaya ng isang kapitbahayan at isang lungsod). Nakikita ang mga ito ng sinuman, kasama ang mga bisitang hindi naka-sign in, at ang lugar lang ang nakikita ng mga bisitang hindi naka-sign in, hindi kailanman ang puwesto. Nasa isang grid ang lugar na inilipat nang isang lihim na halaga na nakatakda para sa bawat nagpapahiram, kaya puwedeng umabot nang hanggang mga 1.5 km ang layo ng ipinapakitang punto mula sa inyong lugar ng pagkikita, o mga 7 km kung pipiliin ninyo ang mas malawak na lugar. Ang binabago lang ng mas malawak na lugar ay ang ipinapakita sa mga taong nakakakita ng lugar sa halip na ng puwesto (tingnan ang susunod na talata). Iisang tinatayang lugar ang ginagamit ng ilang listing na nasa iisang puwesto. Kung walang mahanap na pangalan ng kapitbahayan o bayan para sa inyong puwesto, awtomatikong ginagamit ang mas malawak na lugar. Ipinapakita ng inyong pampublikong profile ang mga pangalan ng lugar ng inyong mga listing (hindi ng mga ibinaba na ninyo) kasama ang inyong pangalan. [NEEDS REVIEW: batay sa location_offsets, item_location_cell at sa mga column ng items na approx_lat, approx_lng, approx_step at city sa supabase/23-item-locations.sql (na-apply na), at sa mga hakbang sa paglalagay ng pangalan ng lugar sa components/listing/actions.ts; ang nakikita ng mga miyembrong naka-sign in sa halip nito: supabase/31-exact-spots.sql; mga listing lang na nakikita ng sinuman ang inililista ng profile, at may label ng lugar nito ang bawat card (app/[locale]/profile/[id]/page.tsx, components/item-card.tsx).]
- Nakikita ng mga miyembrong naka-sign in ang eksaktong puwestong kinumpirma ninyo para sa bawat listing ninyo sa pampublikong mapa, kasama ang mga item na kasalukuyang nakapahiram (hindi ang mga listing na ibinaba na ninyo). Ipinapakita ito bilang isang pin sa mapa sa home at sa page ng item, na nagpapakita rin ng inyong display name, at natatanggap ng browser nila ang eksaktong mga coordinate ng puwesto ayon sa pagkumpirma ninyo sa mga ito, hindi lang isang larawan ng mapa. Hindi nila natatanggap ang teksto ng address. Puwedeng maging miyembro ang sinumang magsa-sign up gamit ang isang email address at magkukumpirmang 18 taong gulang na siya o higit pa, at puwedeng kolektahin ng isang miyembro nang maramihan ang mga eksaktong puwesto ng lahat ng listing, hindi lang tingnan ang mga ito nang isa-isa. Kung i-block ninyo ang isang miyembro, o i-block niya kayo, ang tinatayang lugar lang ng inyong mga listing ang nakikita niya, gaya ng isang bisitang hindi naka-sign in. Hindi nababawi ng pag-block ang isang puwestong nakita na niya, at puwede pa rin niya itong makita sa pamamagitan ng pag-sign in gamit ang ibang account. Nalalapat ito sa bawat listing na may lugar ng pagkikita, kasama ang mga listing na ginawa bago ang pagbabagong ito; walang setting para i-off ito para sa isang listing. Madalas na isang tahanan ang puwesto. Kung ayaw ninyong makita ng mga miyembro ang pinto ninyo, pumili ng pampublikong lugar, gaya ng isang library o pasukan ng parke: puwede ninyong palitan ang lugar ng pagkikita ng isang listing anumang oras, at napapatungan ang lumang puwesto (tingnan ang "Pag-iingat at pagbura ng data"). [NEEDS REVIEW: batay sa item_spots sa supabase/31-exact-spots.sql (mga miyembrong naka-sign in na nagkumpirmang 18 taong gulang na sila o higit pa, hindi mga anonymous na user; mga listing na hindi nakatago (hidden) ang status at may pampublikong lugar; walang pag-block sa alinmang direksyon sa pagitan ng miyembro at ng nagpapahiram, ang _blocked ng 26; hanggang 1000 listing bawat tawag; ibinabalik nito ang id ng item at ang punto sa buong katumpakang nakaimbak, walang address), lib/data/spots.ts, components/catalogue/map-panel.tsx at app/[locale]/item/[id]/page.tsx.]
- Matatanggap ng nanghihiram na inaprubahan ninyo ang eksaktong address bilang teksto sa card ng hiramang iyon sa usapan ninyo, mula sa sandaling mag-apruba kayo, habang naaprubahan o naiabot na ang item; walang iniimbak na address ang card mismo. Ito ang address noong nag-apruba kayo: kung papalitan ninyo ito pagkatapos, makikita lang nila ang pagbabago kung i-tap ninyo ang "Ibahagi ang bagong address". Kapag naibalik na ang item, o tinanggihan o kinansela ang request, hindi na nila makikita ang address sa site, pero puwedeng naitala na nila ito. Gaya ng ibang mga miyembrong naka-sign in, nakikita nila ang puwesto sa mapa habang nasa mapa ang listing, maliban kung may pag-block sa pagitan ninyo (tingnan sa itaas). [NEEDS REVIEW: batay sa loan_meeting_places, loan_meeting_place at share_meeting_place sa supabase/23-item-locations.sql (na-apply na); binabasa ng card ang kopya ng nanghihiram at walang iniimbak na address (plano para sa mga mensahe 1.14, supabase/27-loan-cards.sql, na-apply na); pumapalit ang huling pangungusap sa "They never get the coordinates." para sa supabase/31-exact-spots.sql.]
- Walang lugar ng pagkikita ang mga listing na ginawa bago idinagdag ang mga address ng pagkikita hangga't hindi kayo naglalagay nito. Lumalabas pa rin ang mga ito sa listahan at sa paghahanap, pero hindi sa mapa. Hindi ginagamit para sa mapa ang lungsod o lugar na tina-type ninyo sa inyong profile. [NEEDS REVIEW]

**Ang lokasyon ng inyong device**
- Sa home page, hinihingi namin sa inyong browser ang pahintulot na gamitin ang inyong lokasyon kapag nagbukas ang page, pagkatapos nitong mag-load at hindi habang ipinapakita ang mga welcome screen. Hindi kami nagtatanong doon kung, sa device na ito, tumanggi kayo dati (sa tanong na iyon o sa isa sa mga button sa ibaba) o walang sagot ang isang naunang tanong. Natatandaan lang ito ng inyong device habang iniingatan ng inyong browser ang data ng site na ito: puwede itong burahin ng Safari pagkatapos ng mga isang linggong walang pagbisita, at nakakalimutan ito ng mga private window kapag isinara ang mga ito. Puwede ring magtanong ulit ang inyong browser sa mga susunod na pagbisita ayon sa sarili nitong mga patakaran (ganito ang Safari, maliban kung nakatakda sa "Payagan" ang site sa settings nito). Kapag in-tap ninyo ang "Malapit sa akin" o "Gamitin ang kasalukuyan kong lokasyon", hinihingi namin sa inyong browser ang inyong posisyon. Ganoon din ang "Pinakamalapit", pero kapag hindi pa alam ang inyong posisyon sa tab na iyon; kung alam na, ginagamit nito ang alam na posisyon. Kung naghihintay pa ng sagot ninyo ang isang naunang tanong, gaya ng sa home page, hinihintay ng tap ang sagot na iyon sa halip na magtanong ulit. Puwede kayong tumanggi at gagana pa rin ang lahat ng iba pa, at puwede ninyo itong i-off ulit sa settings ng inyong browser o device. [NEEDS REVIEW: nagtatanong ang home page pagbukas nito, desisyon ng may-ari noong 2026-11-03; ang skip flag ay ang entry na pa:location-ask sa local storage (components/my-position.ts); ang pagbura ng Safari pagkatapos ng 7 araw na walang pagbisita ay bahagi ng tracking prevention nito; ang mga button: beripikasyon ni 4号 noong 2026-11-03, sinuri sa components/my-position.ts (readPosition), sortable-grid.tsx, area-map.tsx at listing/address-field.tsx: ginagamit ng "Pinakamalapit" ang posisyong alam na sa tab, laging tinatawag ng "Malapit sa akin" at "Gamitin ang kasalukuyan kong lokasyon" ang readPosition, at sumasabay ang isang tap sa request na bukas pa (hanggang 30 segundo).]
- Puwedeng ipakita ng dalawang mapa (ang mapa sa home at ang mapa sa form ng listing) ang kasalukuyan ninyong posisyon bilang isang tuldok. Kusang lumalabas ang tuldok kapag nagbukas ang isang mapa kung pumayag kayo sa lokasyon sa site na ito sa tab na ito (kasama sa home page), o kung iniuulat ng inyong browser na pinayagan na ninyo ito; kung hindi, lalabas lang ito pagkatapos ninyong i-tap ang "Gamitin ang kasalukuyan kong lokasyon" o "Malapit sa akin". Iniingatan ang inyong posisyon sa memory ng tab na iyon hanggang isara o i-reload ninyo ang tab, at ginagamit ito para sa mga mapa, sa hanay na "Malapit sa iyo" at sa pag-sort na "Pinakamalapit". Hindi ito kailanman ipinapadala sa amin, hindi kailanman iniimbak, at hindi kailanman inilalagay sa address ng page. [NEEDS REVIEW: tuldok ng posisyon sa dalawang mapa, idinagdag noong 2026-11-02; sinuri sa G build noong 2026-11-03 (4号, R4 item 8): kapag may pahintulot, sinisimulan ng pagbukas ng tab na Mapa ang watchPosition, at walang request URL o body na nagdala ng (pekeng) posisyon sa alinmang sitwasyon; nananatiling ?view=map ang address bar. Iniingatan sa memory ng tab at ginagamit para sa Near you: pagbabago sa lokasyon sa home, 2026-11-03.]
- Kung pumayag kayo sa lokasyon sa site na ito, nagbubukas ang tab na Mapa sa home page nang nakasentro sa inyong lugar, na ni-round off sa mga 11 km, at naka-zoom out nang sapat para maipakita man lang ang pinakamalapit na item, ayon sa pagpapakita nito sa mapa (ang pin nito o ang lugar nito); kinukuwenta ito sa inyong browser. Sa ganoong kaso, puwedeng matukoy ng serbisyo ng map tile (OpenFreeMap) ang humigit-kumulang na lugar ninyo mula sa mga map tile na ipinapadala nito. Sa computer, humihingi rin sa aming site ang listahan sa tabi ng mapa ng mga card ng mga item na nakikita sa mapa, kaya puwedeng matukoy ng aming site kung aling mga item ang ipinapakita ng inyong mapa, at mula roon, ang humigit-kumulang na lugar ninyo. Sa parehong kaso, kusang nagbubukas ang mapa sa form ng listing sa kasalukuyan ninyong lugar, naka-zoom out sa antas ng mga kalye sa paligid, at kailangan ninyong mag-zoom in bago gumana ang "Gamitin ang puwestong ito". Sa ganoong kaso, puwedeng matukoy ng OpenFreeMap kung nasaan kayo nang humigit-kumulang (sa loob ng ilang kilometro) mula sa mga map tile na ipinapadala nito para sa lugar na iyon. Hindi kailanman ipinapadala sa amin ang mismong posisyon ninyo. [NEEDS REVIEW: nagbubukas ang mapa ng listing sa kasalukuyang lugar kapag may pahintulot na, desisyon ng user noong 2026-11-02 pagkatapos ng pagsusuri ni 4号; nagbubukas itong naka-zoom out at kailangang mag-zoom in bago ang "Gamitin ang puwestong ito", desisyon ng may-ari D5 noong 2026-11-03; nakasentro ang mapa sa home sa posisyong ni-round off sa 0.1 degree, sa zoom 10 o mas mababa, 2026-11-03 (components/area-map.tsx); simula sa supabase/31, sinusukat ang pinakamalapit na item hanggang sa mga punto ng mapa, na mga eksaktong puwesto para sa isang miyembrong naka-sign in (meCamera sa components/area-map.tsx); ang listahan sa tabi ng mapa: ipinapadala ang mga id ng mga item na nakikita (hanggang 200) sa loadMapCards sa components/catalogue/map-cards.tsx, mula sa components/catalogue/map-view.tsx.]
- "Malapit sa akin" sa mapa, ang hanay na "Malapit sa iyo" sa home page at ang pag-sort na "Pinakamalapit": nananatili sa inyong browser ang inyong posisyon at hindi ito kailanman ipinapadala sa amin o iniimbak. Kinukuwenta ng inyong browser ang mga distansya mula sa mga pampublikong tinatayang lugar ng mga listing na nasa page na, kahit kapag naka-sign in kayo: ipinapakita ng "Malapit sa iyo" ang hanggang 12 sa 120 pinakabagong listing na nasa loob ng 50 km mula sa inyo ang lugar, ang pinakamalapit muna; inaayos ng "Pinakamalapit" ang 60 pinakabagong tumutugma, o ang bawat item sa isang bahagi ng mapa na pinili ninyo. Kapag alam ang inyong posisyon, nakaayos ayon sa "Pinakamalapit" ang mga listahan ng resulta pagbukas ng mga ito. Kapag in-tap ninyo ang "Malapit sa akin", lumilipat ang mapa sa inyong lugar, kaya nakikita ng serbisyo ng map tile ang lugar na iyon, gaya ng sa anumang view ng mapa. Naglo-load mula sa aming site ang mga litrato ng mga ipinapakitang listing, at ang mga page nito kung i-hover o i-tap ninyo ang isa, gaya ng sa anumang listing na nasa screen, kaya puwedeng magpahiwatig ng humigit-kumulang na lugar ninyo kung aling mga listing ang ipinakita sa inyo. [NEEDS REVIEW: Near you at Nearest bilang default kapag alam ang posisyon, pagbabago sa lokasyon sa home noong 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx at sortable-grid.tsx); hindi nilo-load nang maaga ang mga page ng mga card na nakaayos ayon sa posisyon kapag lumabas ang mga ito sa screen. Sinuri noong 2026-12-20 batay sa supabase/31: ginagamit ng Near you (mga lugar mula sa items.approx sa app/[locale]/page.tsx), ng Nearest at ng badge ng distansya (byDistance sa approx sa lib/location.ts) ang mga pampublikong lugar para sa lahat; inililipat ng button na Near me ang mapa sa posisyong ni-round off sa 0.1 degree (nearMeView sa components/area-map.tsx) at wala itong ginagamit na mga punto ng item.]
- "Gamitin ang kasalukuyan kong lokasyon" sa form ng listing: lumilipat ang mapa sa inyong posisyon; wala pang ipinapadala. Kapag in-tap ninyo ang "Gamitin ang puwestong ito", pinipili ang puwesto sa ilalim ng pin (na puwedeng ang kasalukuyan ninyong posisyon) bilang punto ng pagkikita ng listing (iniimbak ito kapag in-publish o in-save ninyo ang listing), ipinapadala ang isang ni-round off na bersyon nito (mga 110 m o mas maliit) sa serbisyo ng address (tingnan ang "Pagbabahagi") para mahanap ang kalye (o, kung hindi available o naka-off ang serbisyong iyon, sa backup na serbisyo sa pamamagitan ng aming server), at ipinapadala ang eksaktong puwesto sa aming server para matukoy ang pampublikong lugar. [NEEDS REVIEW: batay sa button na Near me at sa pag-sort (components/area-map.tsx), sa map picker sa form ng listing (binago noong 2026-11-02) at sa app/api/geocode/route.ts.]

**Mga mapa**
- Kapag may ipinapakitang mapa, naglo-load ang inyong browser ng mga map tile mula sa OpenFreeMap. Nakikita ng serbisyong iyon ang inyong IP address, ang uri ng inyong browser, ang address ng aming site (hindi ang page), at kung aling bahagi ng mapa ang tinitingnan ninyo. Hindi namin ipinapadala rito ang data ng inyong account o ng inyong mga listing. Tingnan ang mga tuntunin nito sa openfreemap.org.
- Naglo-load lang ang mga map tile kapag binuksan ninyo ang tab na Mapa o isang link ng mapa; kapag naka-sign in kayo at binuksan ninyo ang page ng isang item na nakikita ninyo ang eksaktong puwesto (naglo-load ang mapa nito kasabay ng page); at sa form ng listing habang nasa screen ang isa sa mga mapa nito: ang mapa ng lugar ng pagkikita (sa computer, sa sandaling magbukas ang form; sa phone, sa hakbang ng lugar ng pagkikita) at, sa phone, ang preview ng pampublikong lugar sa buod, kung saan nagbubukas ang pag-edit ng isang listing. Kung hindi, walang request para sa mapa na ginagawa, at ipinapakita ng tab na Listahan ang parehong mga item bilang teksto. [NEEDS REVIEW: sinuri sa G build noong 2026-11-03 (4号, pagsusuri sa network); idinagdag ang kaso ng buod sa phone pagkatapos ng pagsusuri sa G (F14, components/list-form.tsx at components/listing/area-preview.tsx); idinagdag kasama ng supabase/31 ang mapa ng page ng item (components/item-spot-map.tsx), at hindi pa ito sakop ng pagsusuri sa network.]
- Kapag naka-sign in kayo, nagbubukas ang mapa sa page ng isang item nang nakasentro sa eksaktong lugar ng pagkikita ng item na iyon, at sa mapa sa home, puwede kayong mag-zoom in hanggang sa antas ng kalye sa paligid ng mga pin. Mula sa mga map tile na ipinapadala ng OpenFreeMap para sa mga view na iyon, nalalaman nito, kasama ng inyong IP address, ang lugar sa paligid ng puwestong tinitingnan ninyo: isang lugar na mga 2 km ang lapad o mas maliit. Hindi nito natatanggap ang eksaktong punto, ang address, o kung aling listing ito. [NEEDS REVIEW: may maxzoom 14 ang paglalarawan ng OpenFreeMap sa mga tile nito (tiles.openfreemap.org/planet, binasa noong 2026-12-20), kaya muling ginagamit ng mas malalapit na view ang mga tile sa zoom 14, na mga 2.4 km ang lapad sa ekwador at lumiliit papunta sa mga polo; nagbubukas ang mapa ng page ng item sa zoom 16 sa puwesto (START_ZOOM, components/spot-map.tsx) at umaabot sa zoom 18 ang mapa sa home para sa mga eksaktong puwesto (SPOT_MAX_ZOOM sa components/area-map.tsx). Hindi pa ito sakop ng pagsusuri sa network.]
- Sa mapa, nakikita ng isang miyembrong naka-sign in ang bawat item bilang isang pin sa eksaktong lugar ng pagkikita nito (bilang isang tinatayang lugar kung may pag-block sa pagitan niya at ng nagpapahiram), at nakikita ng isang bisitang hindi naka-sign in ang bawat item bilang isang tinatayang lugar. Sa alinmang kaso, pinagsasama-sama ang mga item kapag magkakalapit ang ilan, at hindi kailanman nagpapakita ang mapa ng address ng pagkikita. Nalalapat sa mapa ang mga salitang hinahanap, ang kategorya, at ang mga filter na Libre at Puwede nang hiramin, gaya ng sa listahan. Kung i-tap ninyo ang "Hanapin sa lugar na ito", isinasama sa address ng page ang mga gilid ng nakikitang bahagi ng mapa, na ni-round off sa mga kalahati ng nakikitang lapad; ipinapadala sa aming analytics ang mga address ng page nang wala ang bahaging iyon (tingnan ang "Analytics at cookies"). Umaabot pa rin sa aming mga provider ng hosting at database ang address ng page na may mga gilid na iyon, gaya ng anumang request ng page, at puwede itong lumabas sa kanilang mga log. Ganoon din ang address ng request na ipinapadala ng mapa sa aming site para kunin ang mga item nito, na may parehong mga gilid, mga salitang hinahanap, at mga filter. Ang laman ng bawat isa ay ang lugar na pinili ninyo, hindi ang inyong posisyon, at walang kusang nagdaragdag nito. [NEEDS REVIEW: hindi pa nasusuri kung iniingatan ng mga log ng hosting at database ang mga address ng page at ang mga request ng mapa; ang request ng mapa ay /api/map-view, kasama ang sariling query ng page at ang wika ng page (MapLoader sa components/catalogue/map-view.tsx, app/api/map-view/route.ts).] [NEEDS REVIEW: batay sa map_points sa supabase/23-item-locations.sql (na-apply na), item_spots sa supabase/31-exact-spots.sql, components/area-map.tsx, components/catalogue/map-panel.tsx at sa pag-round off ng bbox sa batch G.]
- Inihahatid ng OpenFreeMap ang mga tile nito sa pamamagitan ng isang content delivery network (Cloudflare), kaya dumadaan dito ang inyong request. [NEEDS REVIEW: sumagot ang tiles.openfreemap.org nang may "server: cloudflare" sa pagsusuri sa network noong 2026-11-03.] [TO CONFIRM: kung saan pinoproseso ng Cloudflare ang mga request, at gaano katagal iniingatan ng OpenFreeMap o ng Cloudflare ang mga IP address; hindi namin alam. NEEDS REVIEW.]
- Pinapatakbo ng isang third party ang serbisyo ng mapa, at wala itong garantiya ng serbisyo. Kung hindi ito available, hindi maglo-load ang mapa at puwede ninyong gamitin ang listahan sa halip.
- Walang itinakdang cookie ang map host sa aming pagsusuri. [NEEDS REVIEW: pagsusuri sa network ng G build noong 2026-11-03 (4号); suriin ulit kapag nagbago ang serbisyo ng mapa.]

**Mga credit.** Galing sa mga contributor ng OpenStreetMap at sa OpenMapTiles ang data ng mapa, at inihahatid ito ng OpenFreeMap. Ginagamit ng paghahanap ng address ang serbisyong Nominatim ng OpenStreetMap, at LocationIQ.com ang reserba. Galing sa data ng OpenStreetMap ang mga address at pangalan ng lugar (© OpenStreetMap contributors, ODbL 1.0).

Mga tanong tungkol sa mga mapa o sa data ng inyong lokasyon: [contact email].

### Analytics at cookies (DRAFT, needs review) (BORADOR, kailangang suriin)
Gumagamit kami ng Vercel Web Analytics para bilangin ang mga pagbisita sa mga page, para makita namin kung aling mga bahagi ng site ang ginagamit. Batay sa dokumentasyon ng Vercel (docs na "Privacy and Compliance", huling na-update noong 2026-06-26):
- Hindi ito gumagamit ng third-party cookies. Pinagkakaiba ang mga bisita sa pamamagitan ng hash na ginagawa mula sa papasok na request.
- Hindi permanenteng iniimbak ang impormasyon tungkol sa session ng bisita; itinatapon ito pagkalipas ng 24 na oras.
- Hindi ito nangongolekta ng impormasyong magbibigay-daan sa sinuman na sundan kayo sa iba't ibang website o app, at ginagamit lang ito para sa pinagsama-samang estadistika.
- Puwedeng kasama sa bawat page view ang mga sumusunod: ang oras, ang path ng page, ang page na pinanggalingan, ang tinatayang lokasyon (bansa, rehiyon, lungsod), ang operating system at bersyon nito, ang browser at bersyon nito, at ang uri ng device (mobile, tablet o desktop).

Bago ipadala ang isang page view, inaalis namin sa path ng page ang mga ID ng item, ng usapan, ng hiraman at ng miyembro, at inaalis namin ang mga query parameter at anumang kasunod ng simbolong #. Hindi kailanman nire-report ang mga link mula sa aming mga email (ang mga page na /auth/... na nagbubukas kapag nag-click kayo sa link para sa pag-sign up o sa pag-reset ng password), at para sa ibang mga page, ang path lamang ang nire-report, gaya ng /en/login. Kapag binuksan ang home page nang may paghahanap o mga filter, nire-report ang view bilang /{language}/results/ na sinusundan ng kategorya, ng "free" (libre) o "ready" (puwede nang hiramin), ng "search" kung may tinype na mga salita, at ng "area" kung may piniling lugar sa mapa, at hindi kailanman ang mismong mga salita o ang mismong lugar. Hindi namin ipinapadala ang inyong user ID. Hindi namin mababago ang page na pinanggalingan, na kusang isinasama ng analytics tool. [NEEDS REVIEW: batay sa pagsusuri ng builder sa code noong 2026-10-20; ang path na /results/ ay mula sa pagsusuri ni 4号 sa G build noong 2026-11-03; ang mga ID ng usapan at ng miyembro (/messages/{id}, /messages/with/{id}) ay mula sa pagsusuri ni 4号 sa scrubUrl sa components/analytics.tsx para sa batch ng mga mensahe noong 2026-11-05.]

Hindi namin ito ginagamit para magpakita ng ads, at hindi namin ito ibinebenta.

Cookies: ang itinatakda lang ng site ay ang mga cookies na kailangan nito para gumana (dalawang uri, at may ikatlo habang nasa pribadong beta).
- Pinapanatili kayong naka-sign in ng isang cookie para sa pag-sign in, na itinatakda ng aming provider ng pag-sign in (Supabase). Puwede itong hatiin sa ilang bahagi.
- Tinatandaan ng isang cookie para sa wika ang wikang pinili ninyo. Tumatagal ito nang 1 taon.
- Habang naka-on ang password ng pribadong beta, tinatandaan ng isang access cookie na tinatawag na pa_access na nailagay na ninyo ang password. Tumatagal ito nang 30 araw at wala itong personal na impormasyon. Hindi na namin ito itinatakda kapag naka-off na ang password. [NEEDS REVIEW: sinuri sa code noong 2026-11-03 (4号, R4 item 14): tumatagal nang 30 araw ang pa_access (lib/access.ts) at itinatakda lang ito ng /access/check kapag nakatakda ang SITE_ACCESS_PASSWORD; tumatagal nang 1 taon ang cookie para sa wika (components/locale-switcher.tsx).]

Iniimbak din ng site ang inyong setting sa pag-vibrate, ang napili ninyong tema (Maliwanag o Madilim; walang iniimbak kung iiwan ninyo ito sa System), ang progreso ninyo sa mga welcome screen, kung hindi na dapat magtanong ang home page tungkol sa inyong lokasyon (itinatakda kapag tumanggi kayo o walang sagot ang isang tanong, inaalis kapag pumayag kayo; wala itong posisyon) at, pagkatapos ng isang paghahanap ng address, ang oras ng huling paghahanap (para may pagitan na hindi bababa sa isang segundo ang mga paghahanap) sa local storage ng inyong browser, sa sarili ninyong device. Para sa kasalukuyang session, puwede rin nitong itala na lumipat ang mga paghahanap sa reserbang serbisyo. Hindi cookies ang mga ito at hindi ipinapadala sa amin. [NEEDS REVIEW: ang dalawang entry tungkol sa paghahanap ng address ay mula sa pagsusuri ni 4号 sa G build noong 2026-11-03; ang entry tungkol sa lokasyon (pa:location-ask) ay mula sa pagbabago sa lokasyon sa home, 2026-11-03.]

Habang naka-sign in kayo, nag-iimbak din ang site ng kopya ng mga page ng item na tiningnan ninyo (ang huling 20, at mga listing lang na nakikita ng sinuman) at ng inyong mga page na Ako, Pagpapahiram at "Ang pila ko" sa local storage ng inyong browser, sa sarili ninyong device, para maipakita nito ang kopyang iyon, nang malamlam, habang naglo-load ang isang page. Nakalagay sa kopya ang sarili ninyong profile (display name, lungsod, ang petsa ng pagsali ninyo, bio at mga bilang), ang ipinakita ng bawat item (pamagat, status, kategorya, kondisyon, bayad at bayad-pinsala, paglalarawan, at ang pampublikong teksto ng lugar kasama ang laki ng bilog nito), ang yugto at pamagat ng item ng bawat hiraman ninyo, ang pamagat, kategorya at status ng bawat listing ninyo, ang yugto ng bawat item na pinipilahan ninyo (nakapila, ikaw na, ubos na ang oras o kinuha) kasama ang pamagat at kategorya nito, kung kailan ninyo huling nakita ang bawat page, isang ginulong bersyon ng inyong user ID at ng ID ng bawat naka-save na page ng item (para malaman kung kanino ang kopya at kung saang item ito nabibilang), at ang web address ng unang litrato ng bawat item. Pampubliko ang address na iyon at naglalaman ito ng mga internal ID ng nagpapahiram at ng item. Para sa isang listing na nakikita ng sinuman, ito rin ang address na ipinapakita ng page ng item sa bawat bisita. Hindi nakalagay sa kopya ang mga pangalan ng ibang miyembro, mga mensahe, mga address ng pagkikita o mga coordinate, ang inyong lokasyon, mga countdown, mga oras ng pagbalik, ang puwesto ninyo sa isang pila, o kung ilang tao ang naghihintay. Walang iniimbak habang naka-sign out kayo. Sa device na ito, binubura ang lahat ng ito kapag nag-sign out kayo, kapag binura ninyo ang inyong account, at kapag may ibang miyembrong nag-sign in dito. Kung buburahin ninyo ang inyong account, binubura ang kopya sa iba pa ninyong device sa unang pagkakataong buksan doon ang site kapag tapos na ang inyong pag-sign in, na puwedeng abutin nang hanggang mga 1 oras. Hindi kailanman ipinapakita ang isang kopya nang higit sa 7 araw pagkatapos ninyong huling makita ang page na iyon, at binubura ang mas lumang kopya sa susunod na pagkakataong buksan ninyo ang site; kung hindi na ninyo bubuksan ulit ang site, nananatili ito hanggang burahin ng inyong browser ang data ng site na ito. Hindi ito cookie at hindi ito ipinapadala sa amin. [NEEDS REVIEW: mula sa docs/next-batch-plan.md, bahagi C ("Answers to 5号's cache questions" at ang mga allow-list), sinuri ni 1号 batay sa lib/last-seen.ts at components/last-seen/ at ni 4号 batay sa bahagi C (S1, S2, M1, M3; S3 iii tungkol sa kung kailan binubura ang mga lumang kopya), 2026-11-06. Ipinapalagay ng "hanggang mga 1 oras" na 3600 segundo ang default na tagal ng bisa ng sign-in token.]

Hindi kami nagtatakda ng cookies para sa advertising o para sa cross-site tracking (pagsubaybay sa iba't ibang site). [NEEDS REVIEW: batay sa pagsusuri ng builder sa code noong 2026-10-20; suriin ulit kapag may idinagdag.] Tinatalakay ang mapa sa "Lokasyon at mga mapa" sa itaas.

[TO CONFIRM: mula sa Vercel o sa dashboard, dahil hindi ito nakasaad sa pahina ng dokumentasyon sa itaas: (1) kung iniimbak ang mga IP address o ginagamit lang nang sandali para matukoy ang tinatayang lokasyon; (2) gaano katagal iniingatan ang pinagsama-samang data ng analytics; (3) kung saan iniimbak at pinoproseso ang data ng analytics. Huwag mag-publish ng anumang pahayag tungkol sa mga ito hangga't hindi pa nasusuri.]

### Paano namin ito ginagamit
Para patakbuhin ang site: ipakita ang mga listing kasama ang mga tinatayang lugar nito (para sa mga miyembrong naka-sign in, ang mga eksaktong lugar ng pagkikita nito) at sa mapa, ipakita muna ang mga listing na malapit sa inyo (kinukuwenta sa inyong browser), pamahalaan ang mga pila at request, ibigay ang address ng pagkikita sa nanghihiram na inaprubahan ninyo, hayaang makapagmensahe sa isa't isa ang mga miyembro, asikasuhin ang mga report at pag-block, at panatilihing ligtas ang site. [NEEDS REVIEW: idinagdag ang mga lugar ng pagkikita para sa batch G; idinagdag noong 2026-11-03 ang mga listing na malapit sa inyo; idinagdag kasama ng batch ng mga mensahe ang pagmemensahe sa pagitan ng sinumang miyembro at ang pag-block; idinagdag kasama ng supabase/31 ang mga eksaktong lugar ng pagkikita para sa mga miyembrong naka-sign in.]

### Ano ang hindi namin ginagawa
- Hindi namin ibinebenta ang data ninyo.
- Hindi kami nagpapakita ng ads.
- Walang tinatanggap na bayad ang site, kaya hindi kami nangongolekta ng detalye ng card o bangko.

### Pagbabahagi
Ibinabahagi namin ang data sa mga service provider na kailangan para patakbuhin ang site (gaya ng mga provider ng database at hosting). Puwede kaming magbunyag ng impormasyon kung hinihingi ng batas. [TO CONFIRM / lawyer: kumpletong listahan ng mga processor.]

**Mga map tile (OpenFreeMap) (BORADOR, kailangang suriin).** Kapag may ipinapakitang mapa, humihingi ang inyong browser ng mga map tile sa OpenFreeMap, isang third-party na serbisyo, at nakikita nito ang inyong IP address. Hindi namin ipinapadala rito ang data ng inyong account o ng inyong mga listing. Tingnan ang "Lokasyon at mga mapa" sa itaas. [NEEDS REVIEW: tumatanggap ang OpenFreeMap ng mga IP address ng mga bisita, hindi ng data ng account, kaya hindi ito nakalista kasama ng mga processor sa itaas.]

**Paghahanap ng address (Nominatim ng OpenStreetMap, at LocationIQ bilang reserba) (BORADOR, kailangang suriin).** Para makahanap ng mga lugar at address sa form ng listing, direktang kumokontak ang inyong browser sa Nominatim, ang paghahanap ng address na pinapatakbo ng OpenStreetMap Foundation (UK). Ginagawa lang nito ito kapag pinindot ninyo ang "Maghanap", kapag in-tap ninyo ang "Gamitin ang puwestong ito", at isang beses kapag nagpatuloy kayo mula sa lugar ng pagkikita ("Susunod" o "Tapos na" sa hakbang na iyon, o "I-publish" o "I-save") para hanapin ang pangalan ng lugar; hindi kailanman habang nagta-type kayo, kapag gumagalaw ang mapa, o kapag nag-load ang isang page. Natatanggap ng Nominatim ang: ang tina-type ninyo sa search box; kapag in-tap ninyo ang "Gamitin ang puwestong ito", ang puwesto sa ilalim ng pin na ni-round off sa mga 110 m o mas maliit (antas ng kalye, kaya kayo mismo ang maglalagay ng numero ng bahay; walang ipinapadala kung nasa resulta ng paghahanap pa ang mapa); at ang gitna ng tinatayang lugar, para hanapin ang pangalan nito. Dahil ang inyong browser ang gumagawa ng mga request na ito, nakikita ng OpenStreetMap Foundation at ng content delivery network nito (Fastly) ang inyong IP address, ang uri ng inyong browser at device, ang setting ng wika ng inyong browser, at na galing sa aming site ang request. Nalalapat sa data na iyon ang patakaran sa privacy ng OpenStreetMap Foundation (https://osmfoundation.org/wiki/Privacy_Policy); sinasabi nito na puwedeng suriin ng Foundation ang mga query sa paghahanap para mapabuti ang OpenStreetMap, halimbawa para mahanap ang mga nawawalang address. Hindi namin natatanggap o kinokontrol ang mga log nito. [NEEDS REVIEW: desisyon ng may-ari noong 2026-11-03 ang Nominatim sa panig ng browser; mga katotohanan mula sa patakaran sa privacy ng OSMF (huling na-edit noong 2026-01-25: kasama sa mga rekord ang IP address, ang uri ng browser at device, at ang page na pinanggalingan; nakaimbak ang data sa United Kingdom at sa Netherlands; walang nakasaad na panahon ng pag-iingat para sa Nominatim) at sa patakaran sa paggamit ng Nominatim (https://operations.osmfoundation.org/policies/nominatim/). Sinuri ni 4号 ang pag-round off na ~110 m at ang mga trigger sa code at sa G build noong 2026-11-03.] [TO CONFIRM: ang papel ng Fastly at gaano katagal nito iniingatan ang mga log; kung itinuturing ng OSMF na personal na data ang isang ni-round off na punto ayon sa patakaran nito sa paggamit. NEEDS REVIEW.]

Kung hindi available ang Nominatim, naka-off ito, o wala itong mahanap na pangalan para sa inyong lugar, dumadaan ang mga paghahanap sa aming server papunta sa LocationIQ, na pinapatakbo ng Unwired Labs (India) Pvt Ltd. Sa ganoong kaso, ang aming server ang nagpapadala ng request, kaya ang aming server ang nakikita ng LocationIQ, hindi ang inyong IP address, at hindi namin ipinapadala rito ang inyong pangalan o mga detalye ng account. Ayon sa patakaran sa privacy ng LocationIQ, iniimbak nito ang mga IP address at mga estadistika tungkol sa mga request na natatanggap nito, at walang nakasaad na panahon ng pag-iingat o lokasyon ng data. [TO CONFIRM batay sa patakaran sa privacy ng LocationIQ (https://locationiq.com/privacy, "Last updated May 22, 2020", sinuri noong 2026-11-02: "We also collect and store IP addresses to check for abuse", pati ang mga estadistika ng paggamit ng API gaya ng dami ng request at mga timestamp): gaano katagal nito iniingatan ang mga ito at kung saan pinoproseso ang mga ito. NEEDS REVIEW.] Ito lang ang dalawang serbisyo ng address na ginagamit namin. Puwede naming iimbak ang mga address at pangalan ng lugar na ibinibigay ng mga ito, basta binibigyan namin ng credit ang OpenStreetMap. [NEEDS REVIEW: OSMF Geocoding Guideline (inendorso noong 2017-08-24: ang mga resulta ay "may be stored (either permanently or temporarily)", nang may credit sa OpenStreetMap) at https://locationiq.com/tos ("You can store response data forever"); OpenStreetMap ang pinagbabatayang data, ODbL 1.0.] Iniingatan ng aming server sa memory ang mga pangalan ng lugar na hinahanap nito nang hanggang 24 na oras, isa bawat pampublikong lugar, nang walang data ng user. Iniingatan lang ng inyong browser ang mga resulta ng paghahanap sa memory ng nakabukas na tab (tingnan ang "Analytics at cookies" para sa dalawang entry na iniimbak nito). [NEEDS REVIEW: mula sa code, kinumpirma ng koordinador noong 2026-11-03: in-memory cache bawat pampublikong cell, hanggang 5000 entry bawat server instance.]

**Paghahatid ng email (Resend) (BORADOR, kailangang suriin).** Ginagamit namin ang Resend para magpadala ng mga email para sa inyong account: pag-verify ng inyong email, pag-reset ng inyong password, at mga abiso tungkol sa seguridad. Nanggagaling ang mga email na ito sa no-reply@project-arcade.ricebarrel.com. Para maipadala ang mga ito, natatanggap ng Resend ang inyong email address at ang nilalaman ng mensahe. Ginagamit lang namin ang Resend para magpadala ng mga email na may kaugnayan sa inyong account, at natatanggap lang ng Resend ang inyong email address para sa layuning iyon. Hindi kami nagpapadala ng mga email para sa marketing. Ayon sa patakaran sa privacy ng Resend, inililipat nito ang data sa United States at doon ito pinoproseso. [TO CONFIRM: mula sa Resend: (1) kung kumikilos ang Resend bilang aming processor at kung may umiiral na data processing agreement (kasunduan sa pagproseso ng data); (2) gaano katagal iniingatan ng Resend ang nilalaman ng mga naipadalang email at ang mga log (walang binabanggit na panahon ang patakaran nito sa privacy); (3) ang mga sub-processor ng Resend (inililista nito ang mga ito sa resend.com/legal/subprocessors). Susuriin ng abogado ang pananalita tungkol sa paglilipat ng data sa ibang bansa.]

### Pag-iingat at pagbura ng data
*Feedback:* kung buburahin ninyo ang inyong account, pinapanatili ang feedback ninyo pero hindi na ito naka-link sa inyo. [TO CONFIRM: tugma sa `user_id ON DELETE SET NULL` sa supabase/08-feedback.sql; ang panahon ng pag-iingat, at kung binubura rin ang contact para sa pagsagot.]

Puwede ninyong burahin ang inyong account nang kayo mismo sa settings ng account ninyo. Kapag ginawa ninyo ito, mabubura ang profile ninyo, ang mga item ninyo at ang mga litrato nito, ang puwesto ninyo sa mga pila, ang mga pag-block ninyo at ang mga pag-block sa inyo ng ibang mga miyembro, at kung hanggang saan na ang nabasa ninyo sa bawat usapan. Isasara ang mga nakabinbin at naaprubahan ninyong request, at papalitan ng "[inalis ang mensahe]" ang teksto ng mga mensaheng ipinadala ninyo sa bawat usapan, maliban sa kopyang iniingatan kasama ng isang report tungkol sa isa sa mga mensahe ninyo. Ang mga rekord ng panghihiram (pangalan ng item, mga petsa, bayad-pinsala, mga tala tungkol sa pinsala, at status), ang mga card ng hiraman sa mga usapan ninyo (ipinapakita ng mga ito ang "Binurang account" sa halip na ang pangalan ninyo), ang mga mensaheng ipinadala ng kabilang tao sa mga usapan ninyo, at ang mga report ay pinapanatili, pero hindi na naka-link sa inyo. Nananatili ang mga usapan ninyo para sa kabilang tao. Hindi ninyo mabubura ang inyong account habang naiabot sa ibang tao ang isa sa mga item ninyo. Kung nanghiram kayo ng item at hawak pa rin ninyo ito nang higit sa 30 araw pagkatapos ng abutan, puwede pa rin ninyong burahin ang inyong account: mananatiling bukas ang rekord ng panghihiram para maisara ito ng nagpapahiram, pero hindi na nito ipinapakita ang pangalan ninyo, ang tala ninyo sa request, o ang mga mensahe ninyo. [NEEDS REVIEW: legal na pahayag. Batay sa supabase/13-loan-integrity.sql (delete_my_account), na napatakbo na.] [TO CONFIRM: gaano katagal iniingatan ang mga log at ang mga pinanatiling rekord. Susuriin ng abogado ang anumang legal na pangangailangan sa pag-iingat ng data. Batay sa supabase/05-messages-and-deletion.sql, na napatakbo na.] [NEEDS REVIEW: mga pag-block, mga marka ng pagbasa, mga card ng hiraman at ang kopya sa report, batay sa supabase/26-conversations.sql at 27-loan-cards.sql (na-apply na) at sa desisyon ng may-ari O4.]

*Mga mensahe:* walang awtomatikong pag-expire. Nagiging "[inalis ang mensahe]" ang mga mensahe kapag binura ng nagpadala ng mga ito ang account niya.

*Mga address ng pagkikita:* kapag pinalitan ninyo ang isang lugar ng pagkikita (ang puwesto o ang address nito), napapatungan ang luma; walang naiingatang mga naunang bersyon. Iniingatan ang address habang nakababa ang isang listing, at binubura ito kapag binura ninyo ang listing o ang inyong account. Binubura ang kopya ng nanghihiram kapag naibalik na ang item (maayos o sira) o kapag tinanggihan o kinansela ang request. Iniingatan ng mga counter na naglilimita sa mga paghahanap ng address ang inyong user ID para sa araw ng paghahanap at sa susunod na araw, at inaalis ang mga ito sa susunod na pagkakataong gamitin ng site ang reserbang serbisyo nito ng address pagkatapos niyon. [NEEDS REVIEW: batay sa mga cascade at sa trigger na loan_meeting_places sa supabase/23-item-locations.sql (na-apply na), sa set_item_location (isang row ng item_locations bawat listing, na ina-update sa mismong row na iyon), at sa geocode_usage.] [TO CONFIRM: gaano katagal iniingatan ng mga backup ng Supabase ang binurang data.]

### Ang inyong mga pagpipilian
Puwede ninyong i-edit ang inyong profile at mga listing sa app, kasama ang lugar ng pagkikita ng isang listing (ang puwesto at ang address nito) at kung nagpapakita ito ng mas malawak na lugar sa mga taong nakakakita ng lugar sa halip na ng puwesto, at burahin ang inyong account anumang oras. Puwede ninyong i-block ang isang miyembro mula sa profile niya o mula sa usapan ninyo, at i-unblock siya sa Settings ng account. Puwede kayong tumanggi sa access sa lokasyon, o i-off ulit ito sa settings ng inyong browser o device. Kung hindi na nagtatanong ang home page at gusto ninyong magtanong itong muli, i-tap ang "Malapit sa akin" o "Pinakamalapit" at payagan ang lokasyon, o burahin ang data ng site na ito sa inyong browser. [NEEDS REVIEW: idinagdag para sa batch G ang mga pagpipilian tungkol sa address ng pagkikita at lokasyon; idinagdag noong 2026-11-03 ang pagtatanong ulit; idinagdag kasama ng batch ng mga mensahe ang pag-block.] Para sa iba pang tanong tungkol sa data ninyo, makipag-ugnayan po kayo sa amin sa [contact email].

### Edad
Para sa mga taong 18 taong gulang o higit pa ang site. Hindi kami sadyang nangongolekta ng data mula sa sinumang wala pang 18.

### Mga pagbabago
Puwede naming i-update ang patakarang ito, at papalitan namin ang petsa sa itaas kapag ginawa namin ito.

### Makipag-ugnayan
[contact email]

*(Gagawin ng abogado: mga naaangkop na batas sa privacy (hal. GDPR / UK GDPR / CCPA depende sa mga user), legal na batayan at pananalita ng mga karapatan, international transfers, cookie notice, mga panahon ng pag-iingat ng data, listahan ng mga processor.)*

## 16. Pagmemensahe, pagbura ng account, pag-verify ng email, pag-sign in

Walang emoji; gumamit ng mga icon ng Lucide.

### 16a. Mga mensahe sa loob ng app

**Pamagat ng page:** Mga Mensahe
**Empty state:** Wala pang mensahe. Kapag naaprubahan ang isang request, puwede kang makipag-chat dito sa kabilang tao.
**Header ng thread:** {Name} tungkol sa {item}
**Placeholder ng input:** Sumulat ng mensahe
**Button ng pagpapadala:** Ipadala
**Abiso sa itaas ng thread:** Nananatili sa site ang mga mensahe. Hindi kailanman makikita ng kabilang tao ang email address mo. Gamitin ang mga mensahe para magkasundo sa oras at lugar ng abutan.
**Tip sa kaligtasan:** Kung kaya, magkita sa pampublikong lugar, at huwag magbahagi ng personal na detalyeng hindi kailangan.
**Naka-lock na thread (bago maaprubahan):** Magbubukas ang pagmemensahe kapag inaprubahan na ng nagpapahiram ang request.
**Banner ng tapos na hiraman:** Tapos na ang hiramang ito. Puwede pa rin kayong magmensahe tungkol sa claim sa pinsala.
**Notification ng bagong mensahe:** Pinadalhan ka ni {Name} ng mensahe tungkol sa {item}.
**Error:** Hindi naipadala ang mensahe mo. Pakisubukan ulit.
**Link sa pag-report sa thread:** I-report ang usapang ito

### 16b. Burahin ang account

**Entry (settings ng account, danger section):**
- **Heading:** Burahin ang account
- **Teksto:** Permanenteng burahin ang account mo. Hindi na ito maibabalik.
- **Button:** Burahin ang account ko

**Confirmation dialog**
- **Pamagat:** Burahin ang account mo?
- **Body:** Buburahin nito ang profile at mga litrato mo. Tatanggalin ang mga item mo. Mananatili sa site ang mga rekord ng panghihiram mo, pero gagawing anonymous, kaya hindi na naka-link sa iyo.
- **Babala kung may bukas na hiraman:** May mga item kang nakapahiram o may hiramang kasalukuyang nagaganap. Pakitapos o pakikansela muna ang mga ito bago burahin ang account mo.
- **Label ng confirm field:** I-type ang DELETE para kumpirmahin
- **Mga button:** Burahin ang account ko / Panatilihin ang account ko
- **Tagumpay:** Nabura na ang account mo. Salamat sa pagiging bahagi ng Lanaut.
- **Error:** Hindi nabura ang account mo. Pakisubukan ulit o makipag-ugnayan sa amin sa [contact email].

(Kinumpirma ng may-ari: binubura kasama ng account mo ang mga item na na-list mo. Tingnan ang 17.7 para sa kasalukuyang pananalita ng dialog.)

### 16c. I-verify ang email mo

**Pamagat:** Tingnan ang email mo
**Body:** Nagpadala kami ng verification link sa email address na ginamit mo sa pag-sign up. I-click ito para i-activate ang account mo. (Pinalitan na ng seksyon 17.3: hindi kailanman ipinapakita ang address.)
**Sub-text:** Hindi mo makita? Tingnan ang spam folder mo.
**Mga button:** Ipadala ulit ang email
**Naipadala ulit:** Naipadala ulit ang verification email. Puwedeng abutin ng isang minuto bago ito dumating.
**Rate limit:** Maghintay muna sandali bago humingi ng panibagong email.
**Pamagat ng success page:** Na-verify na ang email
**Success body:** Pasok ka na. Simulang mag-browse, o i-list ang una mong item.
**Mga success button:** Tingnan ang katalogo / I-list ang gamit mo
**Expired na link:** Expired na ang link na iyan. Humingi ng bagong verification email.
**Gate message (kapag sinubukang manghiram o mag-list ng user na hindi pa verified):** Paki-verify muna ang email mo. Sandali lang ito.

### 16d. Mag-sign in / Mag-sign up

**Mag-sign in**
- **Pamagat:** Maligayang pagbabalik
- **Mga field:** Email / Password
- **Button:** Mag-sign in
- **Mga link:** Nakalimutan ang password mo? / Bago ka rito? Gumawa ng account
- **Error:** Mali ang email o password.
- **Error kapag hindi verified:** Paki-verify muna ang email mo. Ipadala ulit ang verification email.

**Mag-sign up**
- **Pamagat:** Sumali sa Lanaut
- **Subtitle:** Non-profit, walang ads, walang singil ang site.
- **Mga field:** Display name / Email / Password / Lungsod o lugar
- **Hint sa password:** Hindi bababa sa 8 character.
- **Checkbox 18+:** 18 taong gulang na ako o higit pa.
- **Linya ng tuntunin:** Sumasang-ayon ako sa [Mga Tuntunin ng Paggamit](/terms) at sa [Patakaran sa Privacy](/privacy).
- **Button:** Gumawa ng account
- **Link:** May account ka na? Mag-sign in
- **Mga error:** Naka-register na ang email na iyan. / Pakilagay ang isang valid na email. / Masyadong maikli ang password. / Kailangang 18 taong gulang ka o higit pa para makasali.

**Nakalimutan ang password**
- **Pamagat:** I-reset ang password mo
- **Body:** Ilagay ang email mo at padadalhan ka namin ng link para magtakda ng bago.
- **Button:** Ipadala ang reset link
- **Kumpirmasyon:** Kung may account para sa email na iyan, papunta na ang reset link. Galing ito sa no-reply@project-arcade.ricebarrel.com, kaya tingnan mo rin ang spam o junk folder mo. [NEEDS REVIEW]

## 17. UI copy, round 3 (login, signup, pag-verify, mga mensahe, settings, preview)

Patakaran: hindi kailanman ipinapakita ng site ang email address ng sinumang user, kasama ang sariling address ng user. Ang copy sa ibaba ay tumutukoy lang sa "email mo" o sa "address na ginamit mo sa pag-sign up" at hindi kailanman ipinapakita ang address. Pinapalitan nito ang anumang copy sa itaas na nagpapakita ng {email} (tingnan ang 16c).

### 17.1 /login

**Pamagat:** Maligayang pagbabalik
**Subtitle:** Mag-sign in para makita ang pila at mga request mo.
**Mga label:** Email / Password
**Button:** Mag-sign in
**Mga link:** Nakalimutan ang password mo? / Bago ka rito? Gumawa ng account
**Mga error**
- Maling credentials: Hindi tama ang email o password na iyan. Subukan ulit.
- Hindi verified: Paki-verify muna ang email mo bago mag-sign in. Ipadala ulit ang verification email
- Sobrang daming subok: Sobrang dami nang subok. Maghintay ng ilang minuto at subukan ulit.
- Generic: May nangyaring mali. Pakisubukan ulit.

### 17.2 /signup

**Pamagat:** Sumali sa Lanaut
**Subtitle:** Non-profit, walang ads, walang singil ang site.
**Mga label:** Display name / Lungsod (opsyonal) / Email / Password
**Hint sa password:** Hindi bababa sa 8 character.
**Checkbox 18+:** 18 taong gulang na ako o higit pa. (gamitin ulit ang seksyon 12)
**Linya ng tuntunin:** Sumasang-ayon ako sa [Mga Tuntunin ng Paggamit](/terms) at sa [Patakaran sa Privacy](/privacy).
**Button:** Gumawa ng account
**Link:** May account ka na? Mag-sign in
**Mga error**
- Masyadong maikli ang password: Kailangang may hindi bababa sa 8 character ang password mo.
- Maling format ng email: Pakilagay ang isang valid na email address.
- Hindi naka-check ang 18+: Kailangang 18 taong gulang ka o higit pa para makasali.
- Generic na pagkabigo: Hindi namin nagawa ang account mo. Pakisuri ang mga detalye mo at subukan ulit.

**Pagka-submit (laging parehong mensahe, naka-register man o hindi ang email, para hindi nito maibunyag kung sino ang may account):** Malapit na. Kung puwedeng gamitin ang address na ito para mag-sign up, makakatanggap ka ng email mula sa amin maya-maya. Sundan ang link sa loob para matapos.

### 17.3 /check-email

**Pamagat:** Tingnan ang email mo
**Body:** Nagpadala kami ng verification link sa address na ginamit mo sa pag-sign up. I-click ito para i-activate ang account mo.
**Tip:** Hindi mo makita? Tingnan ang spam o junk folder mo. Galing ang mga email namin sa no-reply@project-arcade.ricebarrel.com. [NEEDS REVIEW]
**Pamagat ng resend form:** Hindi mo natanggap?
**Label ng resend field:** Email
**Helper ng resend:** Ilagay ang email na ginamit mo sa pag-sign up at ipapadala namin ulit ang link.
**Resend button:** Ipadala ulit ang email
**Tagumpay ng resend (parehong mensahe, umiiral man o hindi ang address):** Kung may account na naghihintay ma-verify ang address na iyan, papunta na ang bagong link. Puwedeng abutin ng isang minuto.
**Rate limit:** Maghintay muna sandali bago humingi ng panibagong email.

### 17.4 Hindi na-verify (expired o hindi valid na link)

**Pamagat:** Hindi gumana ang link na iyan
**Body:** Expired na o hindi na valid ang verification link. Humingi ng bago at subukan ulit.
**Entry ng resend:** Ilagay ang email mo at padadalhan ka namin ng bagong link. (parehong form sa 17.3)
**Button:** Magpadala ng bagong link
**Pangalawang link:** Bumalik sa pag-sign in

### 17.5 Pag-sign out at header

**Button sa header (kapag naka-sign out):** Mag-sign in
**Button ng pag-sign out:** Mag-sign out
**Toast ng pag-sign out:** Naka-sign out ka na. Kita-kits sa susunod.

### 17.6 Mga mensahe sa loob ng app

(Isang usapan bawat hiraman; nagbubukas lang kapag inaprubahan na ng nagpapahiram.)

**Pamagat ng /messages:** Mga Mensahe
**Intro ng /messages:** Isang usapan bawat hiraman. Gamitin ito para magkasundo sa oras at lugar ng abutan.
**Empty state:** Wala pang usapan. Lalabas dito ang mga request na ipinadala o natanggap mo.
(Binago noong 2026-10-31: may usapan na ngayon mula sa sandaling maipadala ang isang request; nagbubukas lang ang pag-type kapag inaprubahan na ng nagpapahiram. Pinalitan ang naunang empty state, "Once a lender approves a request, you can chat here.")
**Status ng row, hindi pa nasasagot ang request (nakikita ng nagpapahiram):** Hinihintay ang sagot mo
**Status ng row, hindi pa nasasagot ang request (nakikita ng nanghihiram):** Hinihintay ang sagot ng nagpapahiram
**Linya ng row, bukas na hiraman:** isa sa tatlong linya ng oras ng pagbalik sa seksyon 30.4 (Hindi pa napagkakasunduan ang oras ng pagbalik / Iminungkahing oras ng pagbalik: {date} (hindi pa napagkakasunduan) / Napagkasunduang oras ng pagbalik: {date})
**Linya ng row, nagmungkahi ng oras ang kabilang tao:** Hinihintay ang sagot mo
**Row sa listahan:** {Name} tungkol sa {item}
**Pamagat ng usapan:** {item} kasama si {Name}
**Placeholder ng input:** Sumulat ng mensahe
**Button ng pagpapadala:** Ipadala
**Abiso sa kaligtasan (itaas ng thread):** Hindi makikita ng kabilang tao ang email address mo. Dito lang sa site makipag-chat.
**Paalala sa sensitibong impormasyon:** Huwag magbahagi ng password, detalye ng bayad, o ID number sa mga mensahe.
**Tip sa pagkikita:** Kung kaya, magkita sa pampublikong lugar.
**Banner ng tapos na hiraman:** Tapos na ang hiramang ito. Puwede pa rin kayong magmensahe tungkol sa claim sa pinsala.
(Desisyon ng may-ari: nananatiling bukas ang mga thread pagkatapos ng hiraman. Walang read-only na estado para sa mga natapos na hiraman.)
**Hindi pa aprubado (nakikita ng nanghihiram):** Magbubukas ang pagmemensahe kapag inaprubahan na ng nagpapahiram ang request.
**Hindi pa aprubado (nakikita ng nagpapahiram, sa page ng card ng request):** Magbubukas ang pagmemensahe kapag inaprubahan mo na ang request.
**Error:** Hindi naipadala ang mensahe mo. Pakisubukan ulit.

### 17.7 /settings

**Pamagat:** Settings

**Seksyon ng profile**
- **Heading:** Profile
- **Mga label:** Display name / Lungsod / Bio
- **Placeholder ng bio:** Isa o dalawang linya tungkol sa iyo at sa mga gamit na gusto mo. Huwag isama ang contact details.
- **Button:** I-save ang mga pagbabago
- **Tagumpay:** Na-save ang profile.
- **Error:** Hindi na-save ang mga pagbabago mo. Pakisubukan ulit.

**Seksyon ng pagbura ng account**
- **Heading:** Burahin ang account
- **Teksto:** Permanenteng burahin ang account mo. Hindi na ito maibabalik. Bago ka magkumpirma, makikita mo kung ano mismo ang mabubura at ano ang mananatili.
- **Button:** Burahin ang account ko

**Confirmation dialog**
- **Pamagat:** Burahin ang account mo?
- **Body:** Hindi na ito maibabalik.
- **Heading ng mabubura:** Ano ang mabubura
- **Listahan ng mabubura:**
  - Ang profile mo
  - Lahat ng item mo at ang mga litrato nito
  - Ang puwesto mo sa anumang pila
  - Ang mga nakabinbin at naaprubahan mong request (awtomatikong isasara ang mga ito)
  - Ang teksto ng mga mensaheng ipinadala mo (papalitan ng "[inalis ang mensahe]")
  - Ang mga talang isinulat mo noong nag-request ka ng mga item
- **Heading ng mananatili:** Ano ang mananatili (hindi na naka-link sa iyo)
- **Listahan ng mananatili:**
  - Mga rekord ng panghihiram: pangalan ng item, mga petsa, bayad-pinsala, mga tala tungkol sa pinsala, at status. Kung may hawak ka pang hiniram na item, mananatiling bukas ang rekord, nang hindi kasama ang pangalan mo, para maisara ito ng nagpapahiram.
  - Mga mensaheng ipinadala ng kabilang tao sa mga usapan ninyo
  - Mga report
- **Babala sa bukas na hiraman (pinipigilan ang pagbura), iisang string, gamitin ito kung hindi kayang paghiwalayin ng code ang mga nagpapahiram at ang mga nanghihiram:** May hiraman pang kasalukuyang nagaganap. Puwedeng burahin ng mga nagpapahiram ang account nila kapag naibalik na ang mga item nila. Puwedeng burahin ng mga nanghihiram ang account nila 30 araw pagkatapos ng abutan.
- **Babala sa bukas na hiraman, dalawang variant, gamitin ang mga ito kung kayang paghiwalayin ng code ang dalawa:**
  - Nagpapahiram: May mga item kang kasalukuyang naiabot na. Tapusin muna ang mga hiramang iyon bago burahin ang account mo.  (ang kasalukuyang string, hindi binago)
  - Nanghihiram, sa loob ng 30 araw mula sa abutan: May hinihiram kang item na wala pang 30 araw mula nang maiabot. Ibalik ito, o subukan ulit kapag lumipas na ang 30 araw mula sa abutan.
- **Confirm prompt:** I-type ang DELETE para kumpirmahin.
- **Placeholder ng input:** DELETE
- **Mga button:** Burahin ang account ko / Kanselahin
- **Hint kapag hindi tugma:** I-type ang DELETE nang eksakto gaya ng nakikita para makapagpatuloy.
- **Tagumpay:** Nabura na ang account mo. Salamat sa pagiging bahagi ng Lanaut.
- **Error:** Hindi nabura ang account mo. Pakisubukan ulit.

### 17.8 Preview mode

**Abisong ipinapakita pagkatapos ng anumang submit habang naka-off ang totoong pag-save:** Preview lang: wala pang naipadala o na-save.
**Banner (opsyonal, itaas ng page):** Preview mode. Puwede kang tumingin-tingin, pero wala pang nase-save.

### 17.9 Pagsusuri sa mga string na isinulat ng builder

Pinapanatili gaya ng pagkakasulat maliban kung may tala. Naka-bold ang inirerekomendang pananalita. (Nasa panipi ang orihinal na English; nasa panaklong ang salin sa Filipino.)

**Mga mensahe**
- "Write a message before sending." (Sumulat ng mensahe bago ipadala.): ayos. Alternatibo: **Sumulat muna ng mensahe.**
- "Messages can be up to 2,000 characters." (Hanggang 2,000 character lang ang mensahe.): ayos. Ipakita ang live count malapit sa limitasyon, hal. **{n} / 2,000**.
- "No messages yet." (Wala pang mensahe.): ayos. Idagdag: **Bumati, at magkasundo sa oras at lugar.**
- "This request is closed, so messaging is off." (Sarado na ang request na ito, kaya naka-off ang pagmemensahe.): palitan ng **Sarado na ang request na ito, kaya hindi ka na makakapagpadala ng bagong mensahe.** (ipinapakita lang para sa mga request na tinanggihan o kinansela)
- "The other person deleted their account, so new messages can't be sent." (Binura ng kabilang tao ang account niya, kaya hindi na puwedeng magpadala ng bagong mensahe.): ayos. Opsyonal na mas maikli: **Nabura na ang account ng kabilang tao, kaya hindi ka na makakapagpadala ng bagong mensahe.**
- Ganito lumalabas ang mga mensahe mula sa binurang account: **[inalis ang mensahe]** (mula sa messages batch, 2026-11-05, ipinapakita ng screen ang salin ng key na "[message removed]" sa diksiyonaryo; English pa rin ang text na naka-store sa database)
- Banner ng halimbawang usapan: **Halimbawang usapan. Walang totoo o naka-save dito.**

**Nakalimutan ang password**
- "That link has expired. Request a new one below." (Expired na ang link na iyan. Humingi ng bago sa ibaba.): ayos, panatilihin.
- "Your password has been updated." (Na-update na ang password mo.): panatilihin. (Binawi na ang naunang mungkahing "You can sign in now": iniiwan ng reset flow na naka-sign in ang user sa /profile. Opsyonal: **Na-update na ang password mo. Naka-sign in ka na.**)
- Label ng nagpadala para sa mga mensahe mula sa binurang account: **Binurang account**

**Error sa antas ng page**
- Pamagat: **May nangyaring mali**
- Body: **Hindi namin ma-load ang page na ito sa ngayon. Pakisubukan ulit maya-maya.** (panatilihin gaya ng pagkakasulat)
- Button: **Subukan ulit** ; link: **Bumalik sa home**

### 17.10 Natitirang mga string ng builder (settings at mga mensahe)

Sinuri batay sa components/messages at components/settings. Tugma lahat sa tono; opisyal na copy na ang mga ito.

**Validation ng profile:** Pakilagay ang display name. / Hanggang 60 character lang ang display name. / Hanggang 80 character lang ang lungsod. / Hanggang 500 character lang ang bio.
**Mga button habang gumagana:** Binubura... (gumamit ng tatlong simpleng tuldok, walang espesyal na ellipsis character kung iniiwasan ito ng codebase)
**Mga label ng mensahe:** Ikaw / Binurang account
**Badge ng status ng hiraman para sa sirang pagbabalik:** **Nasira o nawala** (aprubado ng may-ari, tugma sa seksyon 13).

**Napagpasyahan (desisyon ng may-ari):** nananatiling bukas ang pagmemensahe pagkatapos maibalik ang isang hiraman o mamarkahang sira, gamit ang banner ng tapos na hiraman mula sa 17.6. Pinapayagan na ito ng SQL policy; tugma na rito ngayon ang UI at ang copy.

## 18. Mobile: onboarding pagkatapos mag-sign up at bottom bar

Walang emoji. Sumusunod ang mga ilustrasyon sa estilo ng seksyon 14.

### 18.1 Onboarding (4 na screen, puwedeng laktawan)

**Link na laktawan (kanang itaas sa bawat screen):** Laktawan
**Progreso:** 1 sa 4 (puwede na ang mga tuldok, hindi kailangan ng teksto)
**Sa huling screen, pinapalitan ng finish button ang "Susunod":** Simulang mag-browse

**Screen 1: Maligayang pagdating**
- **Pamagat:** Maligayang pagdating sa Lanaut
- **Teksto:** Isang non-profit na pahiraman ng gamit, pinapatakbo ng magkakapitbahay. Walang sinisingil ang site mismo. Nasa alpha pa ito, kaya puwedeng magbago ang mga bagay.
- **Button:** Susunod
- **Ilustrasyon:** Ang hero ng homepage (ang counter ng pahiraman), ginamit ulit nang walang binago. (In-update noong 2026-12-25 para tumugma sa components/mobile/onboarding.tsx.)

**Screen 2: Manghiram at magbalik**
- **Pamagat:** Pumila, manghiram, ibalik
- **Teksto:** Idagdag sa pila mo ang gusto mo. Kapag ikaw na, may 48 oras ka para sumagot; pagkatapos, kunin mo ito at ibalik.
- **Button:** Susunod
- **Ilustrasyon:** Tatlong maliliit na pigura na nakapila para sa isang item sa ibabaw ng pedestal, at may bilog na badge na orasan na may 48 sa itaas ng nauuna sa pila. (In-update noong 2026-12-25 para tumugma sa components/illustrations/onboarding.tsx.)

**Screen 3: Bayad-pinsala**
- **Pamagat:** Ano ang bayad-pinsala?
- **Teksto:** Ito ang babayaran mo sa nagpapahiram kung bumalik ang isang item nang sira o kung nawala ito. Kayo ang direktang mag-aayos nito; hindi kailanman tumatanggap ng pera ang site.
- **Button:** Susunod
- **Ilustrasyon:** Isang kahong may tape, may lamat sa harap at may price tag na nakasabit sa tali, walang barya o card. (In-update noong 2026-12-25 para tumugma sa components/illustrations/onboarding.tsx.)

**Screen 4: Kaligtasan at 18+**
- **Pamagat:** Mag-ingat
- **Teksto:** Dapat 18 taong gulang ka o higit pa. Makipag-chat sa pamamagitan lang ng mga mensahe sa site; hindi kailanman ipinapakita ang email mo kaninuman.
- **Button:** Simulang mag-browse
- **Ilustrasyon:** Isang speech bubble na may kalasag at check mark, katabi ng sobreng may kandado at may ekis sa ibabaw.

### 18.2 Mobile bottom bar

Mga label, sa ganitong pagkakasunod: **Home** / **Pagpapahiram** / **Mga Mensahe** / **Ako**
(Pagbabago sa nabigasyon noong 2026-10-31, desisyon ng user. Mga icon ng Lucide (components/mobile/bottom-nav.tsx): House, Handshake, MessagesSquare, UserRound. Pare-pareho ang hitsura ng apat na tab: hindi na naka-highlight sa pula ang Pagpapahiram. Katabi ng Ako ang Mga Mensahe. Nasa code na ang apat na label ("Home", "Pagpapahiram", "Mga Mensahe", "Ako"); walang bagong string.)
(Hindi na tab ang Mag-browse at ang Pila. Wala nang hiwalay na page na Mag-browse (2026-11-01): ang mga resulta mula sa field ng paghahanap at sa mga chip ay pumapalit sa mga hanay ng item sa mismong home page, at bumabalik ang mga hanay kapag nalinis ang mga filter. Nire-redirect ng /browse ang user sa home page (seksyon 31). Nabubuksan ang Pila mula sa bilog na button sa kanang itaas ng top bar ng home, na may label na "Ang pila ko" (seksyon 31.1). Dating bar, wala na ngayon: Home / Mag-browse / Pagpapahiram / Pila / Ako.)
Kapag hindi naka-sign in, dinadala sa sign-in ang pag-tap sa Pagpapahiram, Mga Mensahe o Ako, at bumabalik pagkatapos (?next=), gaya ng dati. Kabilang sa tab na Home ang page ng item (/item/{id}).

### 18.3 Mga entry sa page na "Ako" (Me)

Umiiral lang ang page na Ako kapag naka-sign in (kapag hindi naka-sign in, dinadala sa sign-in ng tab na Ako). Mula sa itaas: card ng profile, stats, abiso kapag may naghihintay na request (seksyon 30.6), saka ang link na Pagpapahiram (pamagat: Pagpapahiram, subline: Ang mga listing mo, at ang mga naipahiram mo; seksyon 30.1). (Inalis ang bloke ng Hitsura sa page na Ako noong 2026-11-01; sariling page na ito ngayon, seksyon 35, na binubuksan mula sa Settings.)

Mga row sa phone, sa ganitong pagkakasunod:
- **Ang pila ko** (subline: Ang puwesto mo sa anumang pila)  (kasalukuyan na ang dalawa; maliban dito, nasa top bar lang ng home ang button ng pila)
- **Settings** (subline: Profile at account)  (kasalukuyan na)
- **Wika** (subline: ang kasalukuyang wika sa sarili nitong pangalan, hal. "English", "Français"; binubuksan nito ang page na Wika, seksyon 32)  (kasalukuyan na ang label; ang subline ay ang sariling pangalan ng wika mula sa code, hindi isinaling string)
- **Magpadala ng feedback** (subline: May nakita kang bug o may ideya ka?)  (kasalukuyan na, seksyon 19)
- **Mag-sign out**  (kasalukuyan na)
(Inalis noong 2026-10-31: ang row na "Mga Mensahe" na may subline na "Chat with lenders and borrowers", dahil tab na sa bottom bar ang Mga Mensahe. Wala na sa code ang key na "Chat with lenders and borrowers"; wala na rin ang lumang label ng tab na "Queue" (may sariling key ang heading na "Queue" sa page ng item). Naaabot ng mga bisitang hindi naka-sign in ang page na Wika mula sa footer, o direkta sa /{locale}/language, na pampubliko.)

### 18.4 Settings: Ang device na ito

**Pamagat ng seksyon:** Ang device na ito
**Label ng toggle:** Mag-vibrate kapag nag-tap
**Paglalarawan:** Maikling vibrate kapag nag-tap ka ng mga button. Naka-save lang sa device na ito.
**Mensahe kapag hindi suportado ng browser:** Hindi kayang mag-vibrate ng browser na ito. May ilang device, kasama ang iPhone at iPad, na hindi sumusuporta rito.
(Pinanatili ang unang tatlo gaya ng pagkakasulat ng builder. Ang mensahe lang para sa hindi suportadong browser ang binago, para maiwasan ang tiyak na pahayag tungkol sa iPhone at iPad na baka hindi na totoo balang araw.)

## 19. Magpadala ng feedback (mga bug at ideya)

Hiwalay sa I-report. Para lang sa pang-aabuso sa mga item at user ang I-report (seksyon 9). Para naman sa mga bug, ideya, at anumang iba pa tungkol sa site mismo ang Magpadala ng feedback.

**Label ng entry (footer, page na Ako, menu):** Magpadala ng feedback
**Subline ng entry (page na Ako):** May nakita kang bug o may ideya ka?

**Pamagat ng dialog:** Magpadala ng feedback
**Intro:** Nasa alpha pa ang Lanaut, kaya malaking tulong ang mga puna mo. Sabihin sa amin kung ano ang sira, nakakalito, o kulang.

**Uri (pumili ng isa):** Bug / Ideya / Iba pa
**Label ng mensahe:** Ano ang nasa isip mo?
**Placeholder ng mensahe (Bug):** Ano ang nangyari, at ano ang inaasahan mo? Saang page ka noon?
**Placeholder ng mensahe (Ideya):** Ano ang makakapagpaganda pa rito?
**Placeholder ng mensahe (Iba pa):** Sabihin mo sa amin kahit ano.
**Label ng field ng sagot (opsyonal):** Paano ka namin masasagot? (opsyonal)
**Helper ng field ng sagot:** Punan lang ito kung gusto mong masagot. Hindi namin ito gagamitin sa iba pang bagay. Huwag isama ang password o detalye ng bayad.
**Tala:** Hindi kailanman ipinapakita rito ang email ng account mo. Kung gusto mong sagutin ka namin sa email, i-type ang address na gusto mong gamitin namin.

**Mga button:** Magpadala ng feedback / Kanselahin
**Tagumpay:** Salamat! Naipadala na ang feedback mo.
**Mga error**
- Walang laman ang mensahe: Pakisulat muna ang mensahe mo.
- Masyadong mahaba: Masyadong mahaba ang mensahe mo. Pakiikli ito. [limit TBD by the builder] (ang builder ang magtatakda ng limitasyon)
- Hindi naipadala: Hindi naipadala ang feedback mo. Pakisubukan ulit.
- Sobrang daming pagpapadala: Sobrang daming pagpapadala. Maghintay ng ilang minuto at subukan ulit.

**Kung saan ito lumalabas:** magdagdag din ng linya sa fine print ng dialog ng I-report (seksyon 9): May nakita ka bang bug o may ideya ka? Gamitin na lang ang "Magpadala ng feedback".

**Tala sa privacy (idagdag sa seksyon 15 kapag nakumpirma na kung paano iniimbak ang feedback):** Iniimbak ang feedback na ipinapadala mo kasama ng account mo at ng anumang contact para sa pagsagot na inilagay mo. [TO CONFIRM by the builder and owner: kung ano ang iniimbak at gaano katagal.]

## 20. Discord (hindi isinalin; English lang, ayon sa pasya ng koordinador)

Pinanatili sa English lang ang seksyon 20 ng copy-en.md.

## 21. Mga isinaling legal na page: paalala na hindi opisyal ang salin (kailangang suriin ng abogado)

> **Needs lawyer review.** (Kailangang suriin ng abogado.) Pinagmulan: docs/i18n-legal-notice.md (7号). Ginagamit ng wording sa ibaba ang "applies". Kung mas gusto ng abogado ang "prevails", palitan ito sa lahat ng 10 wika. Ginagamit na sa code ng page ang teksto ng N1 bilang iisang string na may link; huwag baguhin ang teksto ng key nito nang hindi sinasabihan si 1号 (project-arcade-46).

Ipinapakita lang sa mga isinaling page na /terms at /privacy, hindi kailanman sa mga page na English.

**N1 (banner, sa itaas ng tala na DRAFT):** Ito ay hindi opisyal na salin. Kung may pagkakaiba ito sa bersyong English, ang bersyong English ang masusunod.
**N1 na may link (eksaktong dictionary key na ginagamit ng code):** Ito ay hindi opisyal na salin. Kung may pagkakaiba ito sa <link>bersyong English</link>, ang bersyong English ang masusunod.
**N2 (teksto ng link):** Basahin ang bersyong English
**N3 (maikling label, hal. metadata ng page o pampalit ng wika sa mga legal na page):** Hindi opisyal na salin

## 22. i18n at mga string ng sistema (sinuri noong 2026-10-20)

Pagsusuri sa mga pansamantalang string na isinulat ng builder. Pinapanatili maliban kung may tala. (Naka-bold ang orihinal na English; kasunod ng tutuldok ang string sa Filipino.)

**Language** (label ng pampalit ng wika): Wika
(Panatilihin.)
**This is an unofficial translation. If it differs from the <link>English version</link>, the English version applies.**: Ito ay hindi opisyal na salin. Kung may pagkakaiba ito sa <link>bersyong English</link>, ang bersyong English ang masusunod.
(Panatilihin, gaya ng seksyon 21.)
**This page isn't available in your language yet, so it's shown in English.**: Hindi pa available ang page na ito sa wika mo, kaya English ang ipinapakita.
(Panatilihin. Simple at magiliw.)
**Last updated: {date}**: Huling update: {date}
(Panatilihin. I-format ang petsa ayon sa wika ng user.)
**Mga unit ng countdown:** {h} oras {m} min, at {m} min kapag wala pang isang oras. Panatilihin bilang mga unit key. Huwag magdagdag ng "left" sa mga unit key. Lumalabas lang ang oras sa loob ng dalawang buong pangungusap (seksyon 10): "Sumagot sa loob ng {left} para mapanatili ang puwesto mo." at "Huling tawag: {left} na lang para sumagot." Sa Filipino, ang "left" ay ang "na lang" na kasunod ng oras sa loob ng pangungusap, hindi bahagi ng unit key (hal. "Huling tawag: 5 oras 20 min na lang para sumagot."). Isinalin ang mga titik ng unit, at nananatili ang oras sa loob ng mga pangungusap na iyon.
**Page na 404 (nakikitang teksto, pumapalit sa naunang mungkahi):** panatilihin ang malaking "404".
- **Pamagat:** Walang laman ang istanteng ito
- **Body:** Hindi umiiral ang page o item na iyan, o inalis na ito.
- **Pangunahing button:** Bumalik sa home  (kasalukuyan na ang string. Binago noong 2026-11-01: inalis dito ang "Browse the catalogue", dahil pareho nang papunta sa home page ang dalawang button nang isanib dito ang Mag-browse.)
**Pamagat sa tab ng browser para sa 404:** Hindi nahanap ang page
**Meta description ng 404:** Hindi umiiral ang page o item na hinahanap mo, o inalis na ito.
(Binawi na ang naunang mungkahi na "Page not found" bilang nakikitang pamagat at bagong body: tugma na sa brand ang kasalukuyang nakikitang teksto, tumpak ito para sa mga page at item, at nagawa na ito.)
(Gumagamit na ang pangkalahatang error page ng "May nangyaring mali" kasama ang Subukan ulit at Bumalik sa home, seksyon 17.9.)

## 23. /lending/new: sariling pampili ng litrato

Pinapalitan nito ang sariling "Choose files" na kontrol ng browser ng isang button sa wika ng site. Panatilihin ang kasalukuyang label na "Mga litrato" at ang kasalukuyang hint na "Mas madaling pumayag ang mga nanghihiram kapag may ilang malinaw na litrato. Hanggang 8." (nasa code na ang mga ito, kaya hindi na inuulit dito ang limitasyon sa pag-upload; walang limitasyon sa laki ang hint, kaya walang idinagdag).

**Button (wala pang napiling litrato):** Pumili ng mga litrato
**Button (may napili nang litrato):** Palitan ang mga litrato
(Pinapalitan ng file picker ng browser ang naunang napili sa bawat pagpili, kaya tumpak ang "Palitan"; hindi tumpak ang "Magdagdag pa ng litrato".)
**Status, wala pang napili:** Wala pang napiling litrato
**Status, may napili (plural: one / other):**
- one: {count} litrato ang napili
- other: {count} litrato ang napili
(Sa Filipino, hindi nagbabago ang anyo ng pangngalan, kaya magkapareho ang dalawang anyo. Sa 0, "Wala pang napiling litrato" ang ipinapakita.)
**Label para sa screen reader ng button:** Pumili ng mga litrato para sa listing mo
**Label para sa screen reader ng button (kapag may napili nang litrato):** Palitan ang mga litrato para sa listing mo

**Opsyonal, kung naglilimita lang ang code sa bilang o laki ng mga litrato (ang error text ng code ang magpapasya; huwag ipakita ang dalawa nang sabay):**
- Sobra sa bilang: Hanggang 8 litrato lang ang puwede mong idagdag. Pumili ng mas kaunti.
- Hindi image file: Pumili lang ng mga image file.
- Walang napili (kailangan na ngayon ng litrato para ma-publish, desisyon ng user noong 2026-10-24; ipinapakita sa ilalim ng field na "Mga litrato" kapag pinindot mo ang "I-publish ang listing" nang walang litrato): Pakilagay ng kahit isang litrato.
(Hindi binabago ang label na "Mga litrato" at ang hint na "Mas madaling pumayag ang mga nanghihiram kapag may ilang malinaw na litrato. Hanggang 8.": maayos pa ring basahin ang hint at hindi nito kailangang sabihing "kailangan".)

## 24. Hitsura / madilim na tema

Kung saan ito lumalabas (mula 2026-11-01): sa sarili nitong page, /{locale}/appearance (seksyon 35), na binubuksan mula sa row na "Hitsura" sa Settings; at bilang menu ng tema sa footer (seksyon 27). Wala na ito sa page na Ako at sa header sa desktop. Maiikling label; iisa lang ang puwedeng piliin sa tatlong opsyon (radio group). Pinagsasaluhan ng page at ng menu sa footer ang mga string sa ibaba.

**Pamagat:** Hitsura
**Maikling paliwanag sa ilalim ng pamagat:** Piliin kung ano ang hitsura ng site sa device na ito.
(Naka-save lang ito sa device na ito, gaya ng setting na "Mag-vibrate kapag nag-tap" sa seksyon 18.4, kaya "sa device na ito" ang nasa linya.)

**Mga opsyon (nakikitang label at isang linyang paglalarawan):**
- System: "System: sumusunod sa setting ng device mo."
- Maliwanag: "Maliwanag: laging ginagamit ang maliwanag na tema."
- Madilim: "Madilim: laging ginagamit ang madilim na tema."
(Ang accessible name ng bawat radio ay ang nakikitang label nito: eksaktong "System", "Maliwanag", "Madilim". Ikinakabit ang paglalarawan gamit ang aria-describedby. Inalis na ang hiwalay na mga label para sa screen reader na nagsisimula sa "Gamitin ...": hindi naglalaman ang dating label na "Gamitin ang tema ng device mo" ng nakikitang salitang "System", kaya hindi ito pumapasa sa WCAG 2.5.3 (label in name) para sa voice control. Ang radio group mismo ang nagsasabi kung alin ang napili. Pinanatili ang "System" bilang loanword, gaya ng "settings" at "device" sa UI. Karaniwang nauuna ang pandiwa sa pangungusap na Filipino, kaya ginamit ang anyong "Label: ..." sa mga paglalarawan para mauna pa rin ang label, gaya ng sa English.)

**Label ng grupo para sa screen reader (radio group):** Tema

**Row sa Settings:** Hitsura (sub-line: ang kasalukuyang pinili, ibig sabihin "System", "Maliwanag" o "Madilim")  (kasalukuyan na ang dalawa; icon na SunMoon mula sa Lucide, dekorasyon lang)

(Inalis noong 2026-11-01 kasama ng button sa header sa desktop: "Change theme", wala na sa code at sa mga diksyunaryo. Inalis din noon ang "Theme: {theme}" at ibinalik sa parehong araw bilang accessible name ng menu ng tema sa footer, seksyon 27.)

## 25. Page para sa access sa beta

Ipinapakita sa sinumang walang access cookie habang naka-on ang password ng pribadong beta. Maikli at magiliw; walang emoji.

**Pamagat sa tab ng browser:** Pribadong beta
**Heading ng page:** Pribadong beta
**Intro:** Nasa pribadong beta pa ang Lanaut. Ilagay ang access password para magpatuloy.

**Form**
- Label ng field: Access password
- Placeholder: Ilagay ang password
- Submit button: Magpatuloy
- Submit button habang nagsusuri: Sinusuri...
- Error (maling password): Hindi tama ang password na iyan. Pakisubukan ulit.
- Error (may pumalya): May nangyaring mali. Pakisubukan ulit.
(Ang linya para sa maling password ay ang nasa brief na dinagdagan ng "Please try again." (Pakisubukan ulit.). Inalis ang error na "sobrang daming subok": walang rate limit ang code, isang maikli at nakapirming paghinto lang pagkatapos ng maling password, kaya hindi kailanman nangyayari ang sitwasyong iyon.)

**Screen reader**
- Field ng password: ang nakikitang label na "Access password" ang accessible name nito (hindi label ang placeholder).
- Error: binabasa kapag lumabas ito (role="alert"), at nakakabit sa field gamit ang aria-describedby.
- Submit button: ang nakikitang teksto ang pangalan nito; walang hiwalay na label.
- Page: panatilihin ang "Pribadong beta" bilang h1.

**Linya kapag walang password (WALA PA sa page; hawak ni 1号 hanggang mapagpasyahan ang contact):** Wala kang password? Makipag-ugnayan sa amin sa [contact email] at titingnan namin kung ano ang magagawa namin. [TO CONFIRM: ang contact address, kaparehong placeholder ng mga page ng tuntunin at privacy; huwag munang maglagay ng totoong address. Kumpirmahin din kung sino ang puwedeng magbigay ng access.]
(Mas maikling alternatibo: Wala kang password? Makipag-ugnayan sa amin sa [contact email].)

**Tala (para sa page ng privacy):** inilalarawan ang access cookie sa seksyon 15, Cookies.

## 26. Ano ang bago (pampublikong page ng changelog)

Isang pampublikong page na naglilista ng mga binago sa site, pinakabago muna. Isang pangungusap bawat entry, simpleng pananalita, walang panloob na detalye. Hiwalay ang bawat string para maisalin ito nang mag-isa. Ang code ang nagpapakita ng mga petsa sa wika ng bisita (ang mga ISO na petsa sa ibaba ang pinagmulan). Galing ang mga detalye sa git history at sa mga seksyon sa itaas; sinuri batay sa laman ng mga commit, hindi batay sa live na site.

**Pamagat ng page at h1:** Ano ang bago
**Pamagat sa tab ng browser:** Ano ang bago
**Intro (isang linya):** Non-profit ang Lanaut at nasa alpha pa ito. Narito ang mga binago namin hanggang ngayon.
**Kapag walang laman (walang entry):** Wala pang maipapakita. Bumalik ka ulit sa susunod.
**Label ng link sa footer:** Ano ang bago
**Label para sa petsa sa tabi ng bawat grupo ng release:** gamitin ang petsang naka-format para sa bisita; walang dagdag na salita.
**Label para sa grupong hindi pa nailalabas:** Malapit na

### Mga grupo ng release (pinakabago muna)

**2026-12-25** (pagpapalit ng pangalan sa Lanaut, seksyon 43 ng docs/copy-en.md; inaprubahan ng owner noong 2026-12-25; pansamantala ang petsa: kung lalabas ito pagkalipas ng araw na iyon, papalitan ito sa paglabas)
- Heading: Bagong pangalan: Lanaut
- Lanaut na ang tawag sa site, at may bago na itong logo.
- Pareho pa rin ang web address, pati ang account mo, mga listing, pila at mensahe mo.

**2026-12-25** (phase 2 ng mapa: lalabas kasama ng phase 2; pansamantala ang petsa at itatakda sa paglabas; tingnan ang seksyon 42.5 ng docs/copy-en.md)
- Heading: Eksaktong lugar ng pagkikita
- Kapag naka-sign in, nakikita mo na ang eksaktong lugar ng pagkikita ng bawat item sa mapa at sa page nito. Tinatayang lugar pa rin lang ang nakikita ng mga bisitang hindi naka-sign in.
- Nagpapahiram ka ba? Nakikita na ng mga miyembrong naka-sign in ang eksaktong lugar ng pagkikita ng mga listing mo, pati ang mga dati mong inilista. Tinatayang lugar lang ang nakikita ng mga miyembrong na-block mo, o nag-block sa iyo.
- Kung ayaw mong ipakita ang pinto mo, i-edit ang listing at ilipat ang lugar ng pagkikita sa pampublikong lugar, tulad ng library o pasukan ng parke.

**2026-12-25**
- Heading: Mas malaking mapa
- Pinupuno na ng mapa ang buong screen. Sa computer, ipinapakita ng listahan sa tabi nito ang mga item na nakikita habang ginagalaw mo ang mapa.
- Sumusunod na ang mga kulay ng mapa sa kulay ng site, at mas maraming kalye at daanan ang lumalabas kapag nag-zoom in ka.
- Dumudulas na ang paglipat sa pagitan ng "Listahan" at "Mapa", at nananatili ang mapa sa dati nitong puwesto kapag bumalik ka rito.

**2026-11-12**
- Heading: Pag-sign in nang hakbang-hakbang, at bagong button na "Ako"
- Isang tanong na lang bawat screen ngayon sa pag-sign in at pag-sign up. I-tap ang "Bumalik" o mag-swipe pabalik para baguhin ang isang sagot.
- Sa phone, bilog na button na ngayon sa top bar ang "Ako", at may tatlong tab ang bottom bar.
- Sa phone, kapag nagpalit ka ng tab, unti-unti na ngayong naglalaho ang isang page habang lumilitaw ang susunod.
- Habang naka-sign in ka, ipinapakita ng mga page ng item at ng mga page mong Ako, Pagpapahiram at "Ang pila ko" ang nakita mo noong huling beses, nang medyo malamlam, habang naglo-load ang mga ito. Nananatili ang kopyang iyon sa device mo at binubura ito kapag nag-sign out ka.

**2026-11-06**
- Heading: Makipag-chat sa kahit sinong miyembro
- Puwede ka nang magmensahe sa kahit sinong miyembro mula sa profile niya. Iisang chat lang ang gamit ninyong dalawa para sa lahat.
- Lumalabas na ngayon sa chat na iyon ang mga request, pag-apruba, abutan at pagbabalik, bilang mga card na sinasagot mo sa isang tap.
- Puwede mong i-block ang isang miyembro mula sa profile niya o sa chat ninyo, at i-report ang isang mensahe.
- Ipinapakita ng badge sa Mga Mensahe kung ilang chat ang kailangan ng pansin mo.

**2026-11-06**
- Heading: Mas malinis na disenyo, at mga setting sa bagong lugar
- Mas malinis na ang disenyo ng site, at mas kaunti na ang mga border at kahon.
- Ang Settings ay tinatawag na ngayong Settings ng account. Inilipat ang Hitsura sa page na Ako, o sa menu sa ilalim ng pangalan mo kapag nasa computer ka.
- Ipinapakita ng page na Wika ang pangalan ng bawat wika sa sarili nitong wika at sa wika mo, at nagtatanong muna ito bago lumipat.
- Sa phone, ibinabalik ka na ngayon ng "Bumalik" sa bahagi ng page kung nasaan ka kanina.

**2026-11-04**
- Heading: Mga lugar ng pagkikita, mapa at mga item na malapit sa iyo
- May lugar ng pagkikita na ang bawat listing. Igalaw ang mapa sa ilalim ng pin, i-tap ang "Gamitin ang puwestong ito", saka idagdag ang numero ng bahay kung makakatulong. Tinatayang lugar lang ang makikita ng iba hanggang aprubahan mo ang request nila.
- Ipinapakita ng mapa ang mga item ayon sa tinatayang lugar. Kung papayagan mo ang lokasyon, magbubukas ito sa lugar mo, at may bagong hanay na "Malapit sa iyo" sa home page na nagpapakita ng mga item na malapit.
- Nagtatanong na ang home page ng lokasyon mo pagbukas nito. Kung tatanggi ka, gagana pa rin ang lahat ng iba. Nananatili sa device mo ang lokasyon mo.
- Kapag alam na ang lokasyon mo, nakaayos ayon sa "Pinakamalapit" ang mga listahan ng resulta, at ipinapakita ng bawat card kung mga gaano kalayo ito.
- Sa phone, isang tanong na lang bawat screen kapag nag-list ng item, at masusuri mo ang lahat sa dulo. I-tap ang "Bumalik" o mag-swipe pabalik para baguhin ang isang sagot.
- Puwede mong kanselahin ang sarili mong request hangga't hindi pa naiaabot sa iyo ang item.

**2026-11-04**
- Heading: Bagong page na Pagpapahiram at mga oras ng pagbalik
- May bagong page na Pagpapahiram. Ipinapakita nito kung ano ang handa nang iabot, kung ano ang nakapahiram ngayon, at ang mga listing mo.
- Puwede mo nang i-edit ang isang listing pagkatapos mo itong i-publish, pati ang mga litrato nito.
- May oras ng pagbalik na ngayon ang bawat hiraman. Iminumungkahi ito ng nagpapahiram kapag inaaprubahan niya ang request, at tinatanggap ito ng nanghihiram o nagmumungkahi siya ng iba. Pagkatapos nito, puwedeng magmungkahi ng bagong oras ang sinuman sa inyong dalawa.
- Nagbubukas na ngayon bilang usapan ang mga request, at doon mo sinasagot ang mga ito. Puwede nang mag-type kapag inaprubahan na ng nagpapahiram.
(Ang opisyal na pinagmulan: content/changelog.ts, kinopya nang salita sa salita noong 2026-10-31; isinulat ulit ang ikatlong bullet nang araw ding iyon nang magbago ang disenyo ng oras ng pagbalik. Walang bullet na nangangakong may sasagot o magbabalik sa tamang oras. Hindi pa rin ginagamit ang label na "Malapit na".)

**2026-11-04**
- Heading: Nasa alpha na: magpahiram at manghiram nang totohanan
- Nasa alpha na ang site: talagang gumagana na ngayon ang pag-list, mga request, mga pila, mga mensahe, pagbabalik, at mga report. Asahang may ilang bahagi pang hindi pulido.
- I-list ang gamit mo nang may mga litrato. Inaalis ang mga detalye ng lokasyon sa mga litrato bago i-upload ang mga ito.
- Puwede na ngayong aprubahan o tanggihan ng mga nagpapahiram ang mga request at iabot ang mga item, at puwede rin nilang tanggalin, i-list ulit, o burahin ang mga listing nila.
- May mapa na ang page na Mag-browse kung saan makikita kung ilang item ang nasa bawat lungsod, at kapag nag-list ka ng gamit, pipiliin mo ang lungsod mo mula sa isang listahan.
- Nagbubukas na ngayon ng menu ang pampalit ng wika, at gumagana ang menu na ito nang pareho sa bawat device.
(Ang opisyal na pinagmulan ng limang bullet na ito at ng heading: content/changelog.ts, isinulat ni 1号 noong 2026-10-24; kinopya rito nang salita sa salita. Hinati sa dalawang pangungusap ang ikatlong bullet noong 2026-10-24, at pinalitan noong 2026-10-31 ng "Lenders can now approve, decline and hand items over, and take down, relist or delete their listings." Hindi pa kailanman nailathala ang grupong ito (lalabas ito sa parehong release ng grupong 2026-10-31), kaya itinama ito bago ang release sa halip na panatilihin bilang kasaysayan.)

**2026-10-23**
- Heading: Access sa pribadong beta
- Habang nasa pribadong beta, naglalagay ang mga bisita ng access password bago nila makita ang site.
- Isang beses mo lang itong kailangang ilagay sa bawat device, at hindi mo na ito kailangang ilagay ulit nang ilang panahon.
(Ito ang grupong "Malapit na" hanggang nailabas ang page ng password noong 2026-10-23. Sinadya ang "for a while" (nang ilang panahon): 30 araw ang tagal ng cookie, pero hindi ipinapangako sa mga user ang eksaktong haba. Wala nang grupong gumagamit ng label na "Malapit na"; panatilihin ang string, dahil puwede itong ipakita ulit ng page para sa isang grupong hindi pa nailalabas sa hinaharap.)

**2026-10-22**
- Heading: Madilim na tema at wikang Hapones
- Pumili ng temang System, Maliwanag o Madilim gamit ang button ng tema o sa settings mo.
- Available na rin ang site sa wikang Hapones, kaya nasa 12 wika na ito.
- Hindi lumalabas ang site sa mga search engine habang nasa alpha pa kami.
- Sinasabi na ngayon ng page na "Tingnan ang email mo" kung saang address galing ang mga email namin.
- Kapag binubura mo ang account mo, gumagana na rin ngayon ang pag-type ng DELETE gamit ang full-width na mga titik.

**2026-10-20 (ikalawang release)**
- Heading: Mas maraming wika at legal na page
- Nasa 11 wika na ngayon ang site, at may pampalit ng wika.
- Available na ngayon sa lahat ng wika ang mga page ng tuntunin at privacy, bilang hindi opisyal na salin ng tekstong English.
- Gumagamit na ngayon ng button sa sarili mong wika ang pagpili ng mga litrato para sa listing.
- Binibilang na namin ngayon ang mga pagbisita sa simple at anonymous na paraan, nang walang cookies para sa ads.

**2026-10-20 (unang release)**
- Heading: Gawa para sa phone
- Pinapadali ng bottom bar at back bar ang paggamit ng site sa phone.
- Puwede mong idagdag sa home screen mo ang site, gaya ng isang app.
- Mga bagong icon at bagong icon sa tab ng browser.
- Gamit ang link na "Magpadala ng feedback", puwede mong ipaalam sa amin ang isang bug o ibahagi ang isang ideya.
- Ipinapaliwanag ng maiikling welcome screen kung paano gumagana ang site sa una mong pag-sign in.
- Puwede mong i-on o i-off sa settings mo ang pag-vibrate kapag nag-tap.

**2026-10-19 (ikalawang release)**
- Heading: Bagong pangalan
- Nagkaroon ng bagong pangalan ang site, at ng tag na pre-alpha.
- Puwede nang magpadala ng mga mensahe sa pagitan ng nanghihiram at nagpapahiram.
- Kailangan na ngayong may hindi bababa sa 8 character ang mga password.
- Muling iginuhit ang mga ilustrasyon sa home page at sa page na Mag-browse.

**2026-10-19 (unang release)**
- Heading: Ang unang bersyon
- Mag-browse ng gamit na handang ipahiram ng mga tao sa komunidad mo.
- I-list ang sarili mong gamit nang libre o may maliit na bayad, kasama ang bayad-pinsala.
- Pumila para sa item na gusto mong hiramin.
- Inaaprubahan ng mga nagpapahiram ang mga request, at may sariling usapan ang bawat hiraman.
- Ipinapakita ng mga profile ang display name at lungsod.
- Puwede mong i-report ang isang item o isang tao.

(Mga patakaran para sa mga release sa iisang araw: ang petsa lang ang dapat ipakita ng code. Para sa koordinador ang mga tag na "(unang release)" at "(ikalawang release)" sa itaas, at hindi bahagi ng copy. Ipakita ang heading sa ilalim ng petsa, para manatili sa tamang ayos ang mga grupo sa iisang araw: pinakabago muna.)
(Tala ng tagasalin: "Gamit ang link na ..." ang ginamit para sa "report a bug" para hindi ito mapagkamalang I-report, na para lang sa pang-aabuso. Ang "Hapones" ang pangalan ng wika; ang "Hapon" ay ang bansa. Hindi pa kumpirmado ang "full-width na mga titik"; walang naunang termino para rito sa file na ito.)

---

## 27. Menu ng tema sa footer (kapalit ng panel ng tema sa header sa desktop)

Inalis noong 2026-11-01 ang button ng tema sa header sa desktop at ang panel nito. Pinipili na ngayon ang tema sa page na Hitsura (seksyon 35) o mula sa footer. Walang bagong string: nasa seksyon 24 na ang lahat ng nasa ibaba.

**Menu ng tema sa footer (isang dropdown, gaya ng menu ng wika sa footer)**
- Ipinapakita ng button ang isang icon (sun / moon / monitor, dekorasyon lang), ang kasalukuyang pinili ("System", "Maliwanag" o "Madilim") at isang chevron.
- Ang accessible name nito: Tema: {theme}  ({theme} = System / Maliwanag / Madilim, ang parehong mga salita ng mga opsyon sa seksyon 24; hal. "Tema: Maliwanag"). Ang nakikitang teksto ay ang kasalukuyang pinili, at kasama ito sa pangalan (WCAG 2.5.3). Inalis ang string na ito kasama ng button sa header at ibinalik noong 2026-11-01 para sa menu sa footer; ibinalik ang mga dating salin gaya ng dati.
- Heading ng menu: Tema
- Mga pagpipilian: System / Maliwanag / Madilim, bawat isa may isang linyang paglalarawan mula sa seksyon 24. Ipinapakita ang napili sa pamamagitan ng check mark (dekorasyon lang) at sinasabi ito ng radio role.
(Wala na ang lumang button sa footer na umiikot sa tatlong tema.)

**Mga entry sa footer (hitsura lang, walang pagbabago sa copy):** Ang Terms (Mga Tuntunin ng Paggamit), Mag-sign up, Ano ang bago, Magpadala ng feedback, ang menu ng wika at ang menu ng tema ay pawang simpleng button na walang underline, na may 44px na touch target.

## 28. Mapa sa page na Mag-browse (yugto 1)

Pinagmulan: docs/map-plan.md, inaprubahan ng user para sa yugto 1. Saklaw ng seksyong ito ang siyam na kinakailangang pahayag sa seksyon 11 ng planong iyon, pati ang pampili at ang mga estado sa paligid ng mga ito. Maiikling string na nakatayo nang mag-isa; walang emoji. May markang **needs review** (kailangang suriin) ang anumang parang legal. Mga lungsod lang ang ipinapakita ng mapa (mga bilog na may bilang ng item), hindi kailanman address o pin para sa bawat item.

Update 2026-11-01: Isinanib ang Mag-browse sa home page, kaya nasa home page na ngayon ang pampalit na Listahan / Mapa at ang mapa.

Status: copy lang. Wala pang live dito. Huwag isama ang 28.2 sa seksyon 15 (ang page ng privacy) hangga't hindi pa nailulunsad ang mapa, dahil dapat ilarawan lang ng page ng privacy ang talagang ginagawa ng site.

### 28.1 Mga string ng interface

**Pampalit na Listahan / Mapa**
- Accessible name ng pampalit (tab list): Paraan ng pag-browse
- Tab 1: Listahan
- Tab 2: Mapa
(Ang tab na Listahan pa rin ang default na view, at ito ang text alternative para sa mapa.)
(Mula 2026-11-01, laging nasa itaas ng home page ang pampalit, kapwa kapag may mga hanay ng item at kapag may mga resulta. May pandekorasyong Lucide icon ang bawat tab (List, Map; aria-hidden). Isang eksepsiyon: hangga't hindi pa nailalapat ang supabase/22, walang pampalit sa ilalim ng Libre o Puwede nang hiramin. Nananatili sa address ang napili (?view=map), pero hindi nagdaragdag ng hakbang sa history ng browser ang paglipat.)

**Mapa**
- Accessible name ng rehiyon ng mapa (aria-label): Mapa ng mga lungsod na may available na item
- Linya ng tulong sa ilalim ng mapa: Mga lungsod ang ipinapakita ng mapa, hindi mga address. Binibilang ng bawat bilog ang mga item na ibinabahagi sa lungsod na iyon.
- Turo papunta sa bersyong teksto: Gamitin ang tab na Listahan para sa bersyong teksto.
- Naglo-load: Naglo-load ang mapa...
- Error (pumalya ang WebGL, script o mga tile; panatilihing nakikita ang listahan sa ibaba): Hindi ma-load ang mapa. Gamitin na lang ang listahan.
- Walang laman (wala pang lungsod na may item): Wala pang item sa mapa.
- Walang laman para sa isang lugar (view na listahan, pagkatapos mag-filter ayon sa lungsod): Wala pang item sa lugar na ito.
(Sinadyang magkaiba ang dalawang linya kapag walang laman: ang una ay para sa buong mapa, ang ikalawa ay para sa isang lungsod.)

**Listahang "Mga item ayon sa lugar" (totoong mga link, sa ilalim ng mapa, ipinapakita rin kapag pumalya ang mapa)**
- Heading: Mga item ayon sa lugar
- Text ng link para sa bawat lungsod (plural: one / other):
  - one: {area}: {count} item
  - other: {area}: {count} item
- Ang {area} ay ang pangalan ng lungsod gaya ng pagkakaimbak nito; huwag itong isalin. Papunta ang bawat link sa listahan ng item na naka-filter sa lungsod na iyon.

**Linya ng bilang sa itaas ng listahan kapag may napiling lungsod (binabasa nang malakas kapag nagbago)**
- Kapag ipinapakita ang lahat ng item ng lungsod: ang parehong linyang "{area}: {count} item" sa itaas.
- Kapag mas marami ang item ng lungsod kaysa sa ipinapakita ng listahan (bago noong 2026-11-01; sumusunod ang plural sa {count}, ang kabuuan; ang {shown} ay kung ilan ang nakalista, pinakabago muna):
  - one: {area}: ang pinakabagong {shown} sa {count} item
  - other: {area}: ang pinakabagong {shown} sa {count} item
- Accessible name ng link: ang nakikitang teksto, walang dagdag na label.

**Pampili ng lungsod (form ng listing; pumapalit sa free-text na input na "Lugar ng kuhaan")**
- Label: Lungsod
- Placeholder (sarado): Piliin ang lungsod mo
- Placeholder ng search box (bukas): Maghanap ng lungsod
- Walang resulta: Walang nahanap na lungsod. Sumubok ng ibang baybay.
- Pattern ng opsyon, may rehiyon (halimbawa "Portland, Oregon, United States"): {city}, {region}, {country}
- Pattern ng opsyon, walang rehiyon (halimbawa "Singapore, Singapore"; ginagamit lang kapag walang pangalan ng rehiyon ang lugar sa data, kaya hindi kailanman lumalabas ang bakanteng bahagi at ang kuwit nito): {city}, {country}
- Linya ng tulong sa ilalim ng pampili: Ang lungsod lang na pipiliin mo ang iniimbak namin, hindi kailanman ang street address mo.
- Error kapag walang napili: Pakipili ng lungsod.

**Pamalit kapag walang napiling lugar o wala sa listahan ang bayan**
- Opsyon sa ibaba ng listahan: Wala sa listahan ang lungsod ko
- Label ng text field pagkatapos itong piliin: Ang lungsod mo
- Tulong ng text field: Lalabas ito sa listing mo pero hindi sa mapa.
(Sa listahan lang lumalabas, hindi sa mapa, ang mga kasalukuyang listing na may free-text na lungsod, hanggang pumili ng lungsod ang may-ari. Walang dagdag na string na kailangan para doon.)

**Mga label ng kontrol ng mapa (ipinapasa sa MapLibre bilang `locale` option nito, kaya sumusunod ang mga ito sa wika ng page)**
Sinuri batay sa naka-install na maplibre-gl 6.13.0: tumatanggap ang library ng `locale` object na may mga id na ito, at itinatakda nito ang aria-label ng canvas mula sa `Map.Title`. Ang mga kontrol lang na ipinapakita namin ang nangangailangan ng string.
- NavigationControl.ZoomIn: Mag-zoom in
- NavigationControl.ZoomOut: Mag-zoom out
- Map.Title (accessible name ng canvas): Mapa
- AttributionControl.ToggleAttribution: Ipakita ang mga credit ng mapa
- AttributionControl.MapFeedback: hindi ginagamit (itago ang link na ito; papunta ito sa sariling feedback page ng library, hindi sa amin)
- NavigationControl.ResetBearing: hindi kailangan (naka-off ang pag-ikot para sa mapa ng mga lungsod); kung ipapakita ang compass button, gamitin ang: Ibalik sa hilaga
- Hindi kailangan maliban kung i-enable sa ibang pagkakataon: fullscreen, geolocate (hindi ginagamit: ginagawa na ito ng sarili naming button na Malapit sa akin; binago noong 2026-11-03, hindi na totoo ang lumang dahilan na "hindi kami humihingi ng lokasyon"), globe, terrain, scale, help text ng cooperative-gestures.
(Ginagamit ulit ng mga label ng zoom ang sariling mga salitang English ng library, kaya ang salin ay ang karaniwang salita para sa "zoom in" / "zoom out".)
**Puwede bang "Mapa ng mga lungsod na may available na item" ang label ng canvas?** Oo, pero dalawang beses nang babasahin ng page ang parehong mahabang pangalan (ang container ng rehiyon at ang canvas sa loob nito). Rekomendasyon: panatilihin ang "Mapa ng mga lungsod na may available na item" sa container ng rehiyon at gamitin ang maikling "Mapa" para sa canvas (Map.Title). Ang "Mapa" ay kaparehong salita ng tab na Mapa, kaya iisang dictionary entry ito.

**Attribution at mga credit**
- Attribution control sa mapa at linya ng credit sa ilalim ng mapa: OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors
  - Aling pananalita ang ginamit, at bakit: Sinasabi ng home page ng OpenFreeMap na kailangan ang attribution, at "none specified" ang sinasabi ng page ng mga tuntunin nito. Sinusunod ng plano ang mas mahigpit na page. Binabanggit ng linyang ito ang tatlo (OpenFreeMap, OpenMapTiles, OpenStreetMap), kasama ang mga simbolong © na hinihingi ng mga lisensya ng OpenMapTiles at OpenStreetMap. Nagdadagdag ang MapLibre ng sarili nitong kontrol mula sa style file; dapat manatiling nakikita ang kontrol na iyon, at dapat tumugma ang teksto nito sa linyang ito. [TO CONFIRM: ang eksaktong attribution string sa style JSON na ginagamit ni 1号; kung iba ito, ang style JSON ang masusunod. NEEDS REVIEW.]
- Credit sa footer o sa About para sa data ng lungsod: Data ng lungsod mula sa GeoNames, sa ilalim ng lisensyang CC BY 4.0.
  (I-link ang pangalang GeoNames sa geonames.org at ang "CC BY 4.0" sa page ng lisensya; code ang mga target ng link, hindi copy.)

### 28.2 Mga pahayag para sa page ng privacy (isasama sa seksyon 15 kapag nailunsad na ang mapa)

**needs review** (kailangang suriin ng abogado) ang lahat ng linya sa ibaba. Inilalarawan ng mga ito ang plano, hindi ang code na nailabas na. Ang unang dalawa ay ang eksaktong mga linyang iminungkahi sa plano; ang iba ay binuo mula sa seksyon 2 at seksyon 11 ng plano.

**Sa "Ano ang kinokolekta namin", palitan ang "lugar ng kuhaan" sa bullet na Mga listing ng:** ang lungsod na pipiliin ninyo para sa kuhaan (pinili mula sa isang pampublikong listahan ng mga lungsod).
(Kasalukuyang teksto sa seksyon 15: "Mga listing: mga pamagat, paglalarawan, kategorya, kondisyon, lugar ng kuhaan, mga presyong itinakda ninyo...". Hindi binabago ang bullet ng profile na "lungsod o lugar": free-text na field ito ng profile at hindi ito ginagamit ng mapa.)

**Bagong subsection na "Lokasyon at mga mapa" (NEEDS REVIEW)**

Ano ang iniimbak namin tungkol sa lokasyon
- Naka-link ang bawat listing sa isang lungsod mula sa isang pampublikong listahan ng mga lungsod. Hindi kami nag-iimbak ng mga street address, posisyon ng GPS, o lokasyon ng inyong device.
- Hindi namin kailanman hinihingi sa inyong browser ang inyong lokasyon.
- Ang tanging mga coordinate sa aming database ay ang mga gitnang punto ng mga lungsod sa listahang iyon. Walang anumang tungkol sa kinaroroonan ng isang bisita.
- Isang bilog bawat lungsod ang ipinapakita ng mapa, kasama ang bilang ng mga item. Hindi ito kailanman nagpapakita ng pin para sa iisang item o tao.

Mga mapa
- Kapag binuksan ninyo ang tab na Mapa, naglo-load ang inyong browser ng mga map tile mula sa OpenFreeMap. Nakikita ng serbisyong iyon ang inyong IP address, ang uri ng inyong browser, ang page na pinanggalingan ninyo, at kung aling bahagi ng mapa ang tinitingnan ninyo. Hindi namin ipinapadala rito ang data ng inyong account o ng inyong mga listing. Tingnan ang mga tuntunin nito sa openfreemap.org.
- Naglo-load lang ang mga map tile kapag binuksan ninyo ang tab na Mapa, hindi kapag nag-load ang page. [Sinuri ni 1号 noong 2026-11-01: sa view na Listahan ng home page, walang map host na kinokontak kapag nag-load ang page; humihiling lang ng mga map tile pagkatapos buksan ang Mapa.]
- Gumagamit ang OpenFreeMap ng content delivery network (Cloudflare) para maghatid ng mga tile, kaya puwedeng dumaan dito ang inyong request. [TO CONFIRM: ang papel ng Cloudflare at kung saan pinoproseso ang mga request; hindi namin alam kung iniingatan ng OpenFreeMap o ng Cloudflare ang mga IP address, o kung gaano katagal. NEEDS REVIEW.]
- Kung hindi ninyo bubuksan ang tab na Mapa, walang request para sa mapa na ginagawa. Ipinapakita ng tab na Listahan ang parehong mga item bilang teksto.
- Serbisyo ng mapa: pinapatakbo ng isang third party ang serbisyo nang walang garantiya ng serbisyo. Kung hindi ito available, hindi maglo-load ang mapa at puwede ninyong gamitin ang listahan sa halip.

Cookies at ang mapa
- [TO CONFIRM: kung nagtatakda ng anumang cookie ang map host. Wala kaming alam na ganoon. Kailangan itong suriin gamit ang network panel at itala sa "Analytics at cookies" bago ilunsad. NEEDS REVIEW.]

Mga credit
- Galing sa GeoNames ang data ng lungsod, at may lisensya itong CC BY 4.0. Galing sa mga contributor ng OpenStreetMap at sa OpenMapTiles ang data ng mapa, at inihahatid ito ng OpenFreeMap.

Mga tanong tungkol sa mga mapa o sa data ng inyong lokasyon: [contact email]. [NEEDS REVIEW]

**Mga pagbabago sa kasalukuyang mga linya ng privacy kapag nailunsad na ang mapa (NEEDS REVIEW)**
- Sa "Pagbabahagi" (ang talatang bumabanggit sa Resend at sa mga provider ng hosting), idagdag ang OpenFreeMap bilang tumatanggap ng mga IP address ng mga bisita kapag bukas ang tab na Mapa. Huwag itong idagdag sa listahan ng mga processor na tumatanggap ng data ng account: wala itong natatanggap.
- Hindi binabago ang linyang "Hindi ito cookie at hindi ito ipinapadala sa amin" (local storage). Kung tatandaan ng mapa o ng view na listahan ang huling tab sa local storage, idagdag ito sa pangungusap na iyon; wala iyon sa plano, kaya walang string na isinulat dito.
- Hindi kailangang baguhin ang mga tuntunin (seksyon 8) para sa mapa; huwag magdagdag doon ng pangako tungkol sa mapa.

### 28.3 Tala para kay 7号 (tagasalin)

Panatilihin nang eksakto gaya ng pagkakasulat (huwag isalin, i-transliterate o i-localize):
- Mga pangalan ng serbisyo at data: OpenFreeMap, OpenMapTiles, OpenStreetMap, GeoNames, Cloudflare, CC BY 4.0, openfreemap.org, geonames.org.
- Ang mga simbolong © at ang buong linyang "OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors": credit ito ng lisensya. Ang salitang "contributors" lang ang puwedeng isalin kung hinihingi ito ng lokal na legal na kumbensyon; kung hindi sigurado, panatilihin ang buong linya sa English at walang idadagdag. [NEEDS REVIEW]
- Mga placeholder: {area}, {count}, {city}, {region}, {country}, at ang literal na [contact email]. Galing sa data ang mga pangalan ng lungsod, rehiyon at bansa sa loob ng {city}, {region}, {area}, kaya wala ang mga ito sa mga dictionary.

Isalin nang karaniwan: ang mga label ng tab (List, Map), ang lahat ng iba pang string sa 28.1, at ang mga pahayag tungkol sa privacy sa 28.2 (kailangan ding suriin ng abogado ang mga linya ng privacy sa bawat wika). Mga plural: kailangan ng "{area}: {count} item / items" ang mga plural form ng bawat wika, gaya ng sa seksyon 23.
Magbabago ang bilang ng mga marker kapag ginaya ang seksyong ito: magkakaroon ang mga copy document ng mga marker na [TO CONFIRM] at [NEEDS REVIEW] na nakasulat sa itaas. Gayahin ang mga ito kung ano sila; iulat sa akin ang mga bagong bilang.

## 29. Mga string na nakita sa code at wala pa sa file na ito (nakabinbin ang pagsusuri)

Inilista mula sa listahan ng mga key ng builder (80 bagong key; 73 ang wala pa sa file na ito, 7 ang mayroon na). Kinopya ang mga ito nang eksakto gaya ng nasa code, para magkatugma ang mga dictionary at ang file na ito. HINDI pa dumaan ang mga ito sa pagsusuri ng copy: ang mga tala sa ibaba ang una kong pagbasa, at mananatili sa code ang anumang minarkahan ko hangga't hindi ko sinasabi ang iba. Kung inuulit ng isang string ang isang patakaran mula sa SQL, binabanggit ang file. Walang inimbentong legal na pananalita rito.

### 29.1 Mga string ayon sa bahagi

**Mga hiraman at request (panig ng nanghihiram)**
- Nag-request ka na para hiramin ang item na ito.
- Nag-request na ang taong ito para sa item. Sagutin na lang ang request niya.
- May nakapila na para sa item na ito. Pumila ka na lang.
- Nakapila ka na para sa item na ito.
- Hindi available ang item na ito sa ngayon.
- Hindi pa ito available. Pakisubukan ulit mamaya.
- Hindi naipadala ang request mo. Pakisubukan ulit.
- May 10 kang bukas na request. Maghintay ng ilang sagot bago mag-request ng iba pa.  (supabase/13: 10 bukas na request)
- Masyado nang madalas ang pag-request mo sa item na ito. Pakisubukan ulit pagkalipas ng ilang araw.  (supabase/13: 3 request bawat item sa loob ng 7 araw)
- Ni-request noong {date}
- Inaalok
- Inalok noong {date}

**Mga hiraman at request (panig ng nagpapahiram; mula 2026-10-31, nasa thread ng mensahe ng hiraman ang card ng request, tingnan ang seksyon 30.5)**
- Gustong hiramin ni {name} ang {item}.
- Aprubahan
- Tanggihan
- Tanggihan ang request na ito?
- Makikita ni {name} na tumanggi ka.
- Tinanggihan ang request.
- Aprubado. Puwede ka nang magmensahe kay {name} tungkol sa abutan.
- Magkasundo sa oras ng pagbalik sa itaas, at sa oras at lugar ng abutan sa mga mensahe sa ibaba. Markahan itong naiabot na kapag hawak na niya ito.  (mula 2026-10-31; inalis ang naunang linya, "Agree a handoff time and place in Messages...")
- Markahang naiabot na
- Markahang naiabot na?
- Gawin ito kapag hawak na ni {name} ang item. Pagbalik nito, suriin ito sa "Nakapahiram ngayon".
- Minarkahang naiabot na.
- Kanselahin ang hiraman
- Kanselahin ang hiramang ito?
- Makikita ni {name} na kinansela ang hiraman, at bakante na ulit ang item mo.
- Kinansela ang hiraman.
- Tinanggal na ang item na ito o nakapahiram na ito. I-list ito ulit, o tanggihan ang request.
- Puwede mong iulat ang pinsala simula isang oras pagkatapos ng abutan.  (supabase/13: damage_too_soon, 1 oras)

**Pila**
- Inaalok ang {item} kay {name}, ang susunod sa pila.
- Kung hindi siya sumagot, puwede mo siyang laktawan at ialok ito sa susunod na tao.
- Laktawan ang alok na ito?
- Mawawala kay {name} ang turn na ito, at ang susunod na tao sa pila ang aalukin.
- Nilaktawan. Ang susunod na tao sa pila ang aalukin.
- Puwede kang maghintay sa hanggang 20 pila nang sabay-sabay.  (supabase/14: 20 aktibong puwesto sa pila)
- Hindi na-update ang pila mo. Pakisubukan ulit.

**Mga listing mo**
- Naka-list
- Tinanggal
- Tanggalin
- Tinanggal: {title}.
- Ikaw lang ang nakakakita ng mga tinanggal na listing. Puwede mong i-list ulit ang mga ito anumang oras.
- I-list ulit
- Na-list ulit: {title}.
- Burahin ang listing na ito
- Burahin ang listing na ito?
- Buburahin nito ang {title} at ang mga litrato nito, at mawawala ang puwesto ng sinumang naghihintay sa pila nito. Hindi na ito maibabalik. Para ihinto muna ito, tanggalin mo na lang ito.
- Binura: {title}.
- Hindi nabura ang listing. Pakisubukan ulit.
- May bukas na request o hiraman ang item na ito. Sagutin o tapusin muna ito, o tanggalin na lang ang listing.
- Nakapahiram ang item na ito. Tapusin muna ang hiraman.
- Tingnan ang listing mo
- Hindi na-publish ang listing mo. Pakisubukan ulit.
- Na-save ang listing mo pero hindi pa ito pampubliko.
- Na-save ang listing mo pero hindi pa ito pampubliko: {count} litrato ang hindi na-upload.
- Puwede kang magkaroon ng hanggang 25 aktibong listing. Magtanggal muna ng isa.  (supabase/11: 25 aktibo)
- Umabot ka na sa 60 listing. Magbura muna ng isa.  (supabase/11: 60 sa kabuuan)
- Marami kang naidagdag na listing sa nakalipas na isang oras. Pakisubukan ulit mamaya.  (supabase/11: 10 bawat oras)

**Mga litrato**
- Pakilagay ng kahit isang litrato.  (error sa ilalim ng field na Mga litrato; kailangan na ngayon ng kahit 1 litrato ang isang listing)
- Inihahanda ang mga litrato…
- Ina-upload ang litrato {n} sa {total}…
- Pinu-publish…
- Hanggang 25 MB lang ang bawat litrato. Pumili ng mas maliit.  (components/listing/photos.ts: limitasyon sa input)
- Hindi namin mabasa ang isa sa mga litrato mo. Pakisubukan ang litratong JPEG, PNG o WebP.
- Naabot mo na ang limit sa mga litrato. Magbura ng listing na hindi mo na kailangan, saka subukan ulit.  (supabase/12: 150 litrato)

**Mga mensahe at report**
- Naabot na ng usapang ito ang limit ng mensahe.  (supabase/13: 300 bawat thread)
- Marami kang naipadalang mensahe sa nakalipas na isang oras. Maghintay muna sandali at subukan ulit.  (supabase/13: 30 bawat oras)
- Hindi naipadala ang report mo. Pakisubukan ulit.
- Na-report mo na ito. Salamat, titingnan namin.  (supabase/13: isang bukas na report bawat tao at target)
- Marami kang naipadalang report ngayong araw. Pakisubukan ulit bukas.  (supabase/13: 10 bawat araw)

**Mga binurang account (ipinapakita kapag binura ng kabilang tao ang account niya)**
- (binurang item)
- {item}, kausap: Binurang account
- Binurang account tungkol sa {item}
- Gustong hiramin ng isang binurang account ang {item}.
- Inaalok ang {item} sa isang binurang account, ang susunod sa pila.
- {item}. Nanghiram: <b>Binurang account</b>. Suriin ang item at sabihin sa amin. Isasara nito ang hiraman.
- Aprubado.  (kumpirmasyon kapag binura ng kabilang tao ang account niya: ang bersyong walang pangalan ng "Aprubado. Puwede ka nang magmensahe kay {name} tungkol sa abutan.")
- Mamarkahang tinanggihan ang request.  (bersyong walang pangalan ng "Makikita ni {name} na tumanggi ka.")
- Gawin ito kapag naiabot na ang item. Pagbalik nito, suriin ito sa "Nakapahiram ngayon".  (bersyong walang pangalan ng "Gawin ito kapag hawak na ni {name} ang item...")
- Kakanselahin ang hiraman, at bakante na ulit ang item mo.  (bersyong walang pangalan ng "Makikita ni {name} na kinansela ang hiraman...")
- Lalaktawan ang turn na ito, at ang susunod na tao sa pila ang aalukin.  (bersyong walang pangalan ng "Mawawala kay {name} ang turn na ito...")
(Nasa mga seksyon 16 at 17.6 na ang label na "Binurang account" mismo. Ginagamit ng labing-isang ito (anim na nagbabanggit sa binurang account, limang bersyong walang pangalan ng mga linya ng nagpapahiram sa components/incoming-requests.tsx) ang parehong mga salita sa buong pangungusap, kaya puwedeng iakma ang ayos ng mga salita sa bawat wika. Formatting markup ang "<b>...</b>": panatilihin ito sa salin sa paligid ng parehong mga salita.)

**Sa buong site (pananalitang alpha)**
- Non-profit ang {site} at nasa alpha pa ito. Narito ang mga binago namin hanggang ngayon.
- Nasa alpha pa ang {site}, kaya malaking tulong ang mga puna mo. Sabihin sa amin kung ano ang sira, nakakalito, o kulang.
(Ang salita para sa yugto sa code ay "alpha" na ngayon; nagsasabi na ng alpha ang file na ito sa mga seksyon 1, 18, 19 at 20. Binago ang intro ng seksyon 26 at ang isang linya ng changelog para tumugma; ang mas lumang linya ng changelog na "may tag na itong pre-alpha" ay naglalarawan sa release noong 2026-10-19 at mananatili bilang kasaysayan.)

### 29.2 Unang pagbasa: mga puntong kailangang ayusin (walang binago sa code)
- "Take down" / "Taken down" (Tanggalin / Tinanggal) ang salitang ginagamit para sa pagtatago ng isang listing. Panatilihin ito sa lahat ng lugar (huwag ihalo sa "hide" o "unlist"); ang aksyong "Relist" (I-list ulit) ang kabaligtaran nito.
- Walang layon ang "Offered" (Inaalok). Label ito ng isang estado sa pila. Suriin kung malinaw itong basahin katabi ng "Offered {date}" (Inalok noong {date}).
- Gumagamit ang mga mensahe tungkol sa limitasyon ng "a lot of" (marami) sa halip na magbigay ng mga numero para sa mga rate limit (listing bawat oras, mensahe bawat oras, report bawat araw). Ayos iyon: puwedeng magbago ang mga numero sa SQL nang hindi binabago ang copy. Kung saan nagpapakita ng numero ang code (10 bukas na request, 25 aktibong listing, 60 listing, 20 pila, 25 MB), dapat tumugma ang mga numerong iyon sa SQL. Kung magbago ang isang limitasyon sa SQL, baguhin din ang string.
- Ang "Couldn't ... Please try again." (Hindi ... Pakisubukan ulit.) ang pinagsasaluhang istilo ng error, at tugma ito sa iba pang bahagi ng site.
- Baybay: napagpasyahan noong 2026-10-24 na gamitin ang "handoff" sa lahat ng lugar (walang gitling); nananatili ang "handed off" para sa status. Binago ang tatlong linyang dating may "hand-off" (mga babala sa bukas na hiraman sa 17.7, pangungusap tungkol sa pagbura sa seksyon 15). (Tala ng tagasalin: walang epekto ito sa Filipino; "abutan" pa rin para sa handoff at "naiabot" para sa handed off, gaya ng sa buong file.)

### 29.3 Mga limitasyon para sa patas na paggamit (DRAFT, needs review) (BORADOR, kailangang suriin; para sa mga tuntunin o sa isang FAQ, hindi para sa content/legal)
Para manatiling patas ang site at mapigilan ang pang-aabuso, nililimitahan namin kung gaano karami ang magagawa ng isang tao sa maikling panahon, gaya ng kung ilang listing, request, mensahe o report ang maipapadala niya. Puwedeng magbago ang mga limitasyong ito, at puwede kaming mag-alis ng nilalaman o maghigpit sa isang account na umaabuso sa site.
(Ikalawa at mas maikling opsyon para sa isang FAQ: Para manatiling patas, may limitasyon ang bawat tao sa kung ilang listing, request, mensahe at report ang magagawa niya nang sabay-sabay o sa maikling panahon. Kapag naabot mo ang isa, maghintay muna nang ilang sandali at subukan ulit.)
[NEEDS REVIEW: legal na pananalita, lalo na ang "puwede kaming mag-alis ng nilalaman o maghigpit sa isang account". Nasa supabase/11, 12, 13 at 14 ang mismong mga limitasyon, at wala pa sa mga ito ang napapatakbo. Huwag maglagay ng eksaktong numero sa mga tuntunin; puwedeng magbago ang mga ito.]

## 30. Pagpapahiram, oras ng pagbalik, pag-edit ng listing at card ng request (UI round noong 2026-10-31)

Isinulat mula sa 64 na bago at 7 inalis na string na inilista ni 1号 (g-keys.txt; pagkatapos ay inilapat ni 1号 ang mga binago kong pananalita, h-keys.txt, noong 2026-10-31, at ipinapakita na ngayon ng seksyong ito ang huling pananalita sa code) at mula sa pagbasa sa code (pagbasa lang: app/[locale]/lending/, app/[locale]/item/[id]/edit/, components/incoming-requests.tsx, components/request-form.tsx, components/list-form.tsx, components/borrowing/shared.ts, components/listing/shared.ts, components/messages/thread-view.tsx). Kinopya mula sa code ang bawat string sa ibaba. Wala nang naghihintay ng pagbabago rito. Pera: walang anumang bahagi rito na tumatanggap o humahawak ng bayad, at walang linyang nangangakong may sasagot, mag-aabot o magbabalik sa tamang oras.

### 30.1 Page na Pagpapahiram (/lending, para lang sa naka-sign in)

"Pagpapahiram" na ngayon ang dating "Mag-list". Ito ang tab ng nagpapahiram: kung ano ang handa nang iabot, kung ano ang nakapahiram ngayon, at ang sariling mga listing ng tao.

**Pamagat ng page, pamagat sa tab ng browser, link sa header, tab sa bottom bar:** Pagpapahiram
**Subtitle:** Ang mga naipahiram mo, at ang mga listing mo.
**Button (binubuksan ang form ng pag-list, 30.2):** I-list ang gamit mo
**Heading, aprubado at naghihintay ng abutan:** Handa nang iabot
**Heading, naiabot na:** Nakapahiram ngayon
**Maikling linya kapag walang nakapahiram (ipinapakita sa ilalim ng "Nakapahiram ngayon" kapag may handa nang iabot):** Wala kang gamit na nakapahiram ngayon.
**Empty state (walang handa nang iabot at walang nakapahiram):** Wala kang gamit na nakapahiram ngayon. Para magpahiram ng gamit, pindutin ang "I-list ang gamit mo".
(Sa ilalim ng mga seksyong ito, ipinapakita ng page ang "mga listing mo" mula sa kasalukuyang block na Mga listing mo (My listings); nasa seksyon 29.1, "Mga listing mo", ang mga string nito.)

**Card para sa hiramang handa nang iabot**
- Pamagat ng card na may pangalan: {item}, para kay {name}
- Pamagat ng card, binura ng nanghihiram ang account niya: {item}, para sa isang binurang account
- Linya ng pagbalik: isa sa tatlong linya sa 30.4 (Hindi pa napagkakasunduan ang oras ng pagbalik / Iminungkahing oras ng pagbalik: {date} (hindi pa napagkakasunduan) / Napagkasunduang oras ng pagbalik: {date})
- Hint: Magkasundo sa oras ng pagbalik at sa abutan sa Mga Mensahe, saka markahan itong naiabot na roon.
- Button (papunta sa thread ng mensahe ng hiraman, 30.5): Buksan ang request
("{item}, para kay {name}": link papunta sa profile ng nanghihiram ang {name}. Ipinapakita ang petsa kasama ang daglat ng time zone, hal. "Nov 7, 2026, 5:00 PM EST".)

**Entry sa page na "Ako" (mga phone) at link sa profile**
- Pamagat: Pagpapahiram
- Subline: Ang mga listing mo, at ang mga naipahiram mo

### 30.2 Page ng form ng pag-list (/lending/new)

Hindi nagbago ang form at ang teksto ng page nito (seksyon 4: ang pamagat na "I-list ang gamit mo", ang intro, ang pampanatag na linya, ang helper text ng mga field). Ang address lang ang nagbago, mula /list papuntang /lending/new; nagre-redirect ang /list. Sa mga phone, bumabalik sa Pagpapahiram ang back bar.

### 30.3 Pag-edit ng listing (/item/{id}/edit, para lang sa may-ari)

Nakikita ng may-ari ng isang listing ang "I-edit ang listing" sa page ng item sa halip na ang button ng request. Binubuksan nito ang parehong form ng 30.2, may laman na.

**Link sa page ng item at pamagat ng page (h1, tab ng browser, back bar):** I-edit ang listing
**Button sa bawat card sa Mga listing mo (page na Pagpapahiram):** I-edit
**Block ng mga litrato, label ng listahan para sa screen reader:** Mga litrato sa listing na ito
**Button para alisin ang isang litratong mananatili (icon lang; label para sa screen reader):** Alisin ang litrato {n}
**Linya sa ilalim ng mga litratong mananatili (plural: one / other):**
- one: Mananatili ang {count} litrato. Idaragdag ang mga bagong litrato pagkatapos nito.
- other: Mananatili ang {count} litrato. Idaragdag ang mga bagong litrato pagkatapos ng mga ito.
**Kapag inalis ang lahat ng litratong mananatili:** Walang litratong mananatili. Magdagdag ng kahit isa sa ibaba.
**Label ng field ng visibility at pangalan ng radio group:** Pagpapakita
(Ang mga opsyon ay ang kasalukuyang "Naka-list" at "Tinanggal", kasama ang kasalukuyang helper na "Ikaw lang ang nakakakita ng mga tinanggal na listing. Puwede mong i-list ulit ang mga ito anumang oras.")
**Kapag nakapahiram ang item (pinapalitan ang mga opsyon):** Nakapahiram ang item na ito, kaya hindi mo ito puwedeng tanggalin hangga't hindi pa tapos ang hiraman. Puwede mo pa ring baguhin ang ibang detalye.
(Binago noong 2026-10-31: dalawang beses na sinabi ng naunang "...it stays on loan until the loan is finished" ang iisang bagay, at hindi nito sinabi kung ano ang hindi magagawa ng tao.)
**Pagkatapos mag-save:** Na-save ang mga pagbabago.
**Link pagkatapos mag-save:** Bumalik sa mga listing mo
**Tinanggihan ang pag-list ulit, walang litrato ang listing (ipinapakita sa card ng listing sa Mga listing mo, at ibinabalik ng aksyong I-list ulit):** Walang litrato ang listing na ito, kaya hindi ito mai-list ulit. I-edit muna ito para magdagdag ng litrato.
(Pinapalitan nito ang "This listing has no photos, so it can't be relisted. Delete it and list it again with photos.", na hindi na totoo dahil puwede nang i-edit ang isang listing.)
(Nananatili ang kasalukuyang mga string para sa pag-save: I-save ang mga pagbabago / Sine-save… / Hindi na-save ang mga pagbabago mo. Pakisubukan ulit.)

### 30.4 Oras ng pagbalik (may oras ang bawat hiraman; pinagkakasunduan ito ng dalawang tao)

Paano ito gumagana (desisyon ng user noong 2026-10-31, pinapalitan ang unang bersyon ng seksyong ito):
- Hindi pumipili ng oras ang nanghihiram kapag nag-request siya. Ang nagpapahiram ang nagmumungkahi ng oras ng pagbalik kapag inaaprubahan niya ang request.
- Tinatanggap ito ng nanghihiram o nagmumungkahi siya ng iba. Pagkatapos nito, puwedeng magmungkahi ng bagong oras ang sinuman sa dalawa sa thread ng mensahe ng hiraman, at tinatanggap ito ng kabilang tao o nagmumungkahi siya ng iba.
- Kapag napagkasunduan na, mananatiling may bisa ang napagkasunduang oras hanggang tanggapin ng kabilang tao ang bagong mungkahi. Hindi ito inaalis ng bagong mungkahi; hiwalay itong ipinapakita, at hindi hihigit sa isa ang nakabinbing mungkahi sa isang pagkakataon (desisyon ng user F3, supabase/18-return-time-stands.sql; pananalita sa 30.4f, nasa code mula 2026-11-01).
- Gumagana lang ang "Markahang naiabot na" kapag nagkasundo na ang dalawang tao sa oras ng pagbalik at hindi pa lumilipas ang oras na iyon. Hindi ito hinaharangan ng nakabinbing mungkahi. Pagkatapos ng abutan, bagong mungkahi lang ang mas mahabang hiraman.
- Hanggang 30 araw lang mula ngayon ang oras. Ipinapakita ito sa sariling time zone ng tumitingin.
- Ipinapakita ng page ng item sa lahat, nang walang pangalan, kung kailan inaasahang maibabalik ang item (30.4d).
- Kasunduan ito sa pagitan ng dalawang tao: hindi ito ipinapatupad ng site, at hindi rin nagpapadala ang site ng mga paalala tungkol dito o naniningil ng kahit ano kapag nahuli (supabase/16-loan-return-date.sql: "Display only: there is NO overdue enforcement, reminder or penalty"). [NEEDS REVIEW: (1) kumpirmahin sa abogado na hindi kailangan ng mga tuntunin (seksyon 8) ng pangungusap na nagsasabing kasunduan sa pagitan ng mga tao ang oras ng pagbalik. (2) Ipinapakita ng page ng item ang inaasahang oras ng pagbalik sa sinuman, pati sa mga bisitang hindi naka-sign in (supabase/16: may grant sa anon ang item_return_time). Sinasabi na ito ngayon ng seksyon 15, "Ano ang nakikita ng ibang user" (idinagdag noong 2026-10-31 ayon sa desisyon ng user, bilang borador na naghihintay pa ng pagsusuri ng abogado); hindi binago ang mga tuntunin (seksyon 8).]

**30.4a Dialog ng pag-apruba (nagpapahiram)**
- Pamagat: Aprubahan ang request na ito?
- Body: Magmungkahi ng oras ng pagbalik. Puwede itong tanggapin ng nanghihiram, o puwede siyang magmungkahi ng iba sa mga mensahe.
- Label ng field: Ibalik hanggang
- Button ng petsa, wala pang napili: Pumili ng petsa  (walang hiwalay na label para sa screen reader; ang nakikitang teksto ang pangalan)
- Button ng petsa, label para sa screen reader, may napiling petsa: Petsa ng pagbalik: {date}  (isinusulat ang {date} sa parehong paraan ng nakikitang petsa sa button)
- Kalendaryo, mga button na nakaraan / susunod: Nakaraang buwan / Susunod na buwan
- Listahan ng oras, placeholder at label para sa screen reader: Oras
- Listahan ng minuto, placeholder: Min
- Listahan ng minuto, label para sa screen reader: Minuto
- Hint sa ilalim ng field: Hanggang 30 araw mula ngayon. Nasa time zone mo ({zone}) ang mga oras.
- Hint bago ma-load ang page sa browser: Hanggang 30 araw mula ngayon.
- Mga button: Aprubahan / Bumalik
- Pagkatapos mag-apruba: Aprubado. Puwede ka nang magmensahe kay {name} tungkol sa abutan.  (bersyong walang pangalan: Aprubado.)
(Patakaran sa time zone: ang {zone} at ang zone na ipinapakita pagkatapos ng bawat petsa ay laging ang maikling daglat, hal. EST. Kung offset lang ang ibinibigay ng wika ng page para sa zone na iyon (hal. GMT-5, GMT+1), ginagamit ang karaniwang daglat sa English kung mayroon, at kung wala, ang offset. Pinagmulan: timeZoneLabel sa components/request-form.tsx.)

**30.4b Block ng oras ng pagbalik sa card ng request (parehong tao, sa thread ng mensahe ng hiraman)**
Sinasabi ng unang linya ng block kung nasaan na ang oras:
- Wala pang iminumungkahi: Hindi pa napagkakasunduan ang oras ng pagbalik
- Iminungkahi ng tumitingin: Iminungkahi mo: {date}
- Iminungkahi ng kabilang tao: Iminungkahi ni {name}: {date}  (hindi link ang pangalan dito)
- Iminungkahi ng taong binura ang account niya: Iminungkahi ng isang binurang account: {date}
- Nagkasundo na ang dalawa: Napagkasunduang oras ng pagbalik: {date}
Isang tala sa ilalim nito, depende sa estado:
- Wala pang iminumungkahi: Magmungkahi ng oras ng pagbalik. Puwede itong tanggapin ng kabilang tao, o puwede siyang magmungkahi ng iba.
- Iminungkahi ng tumitingin, naghihintay: Hinihintay ang sagot ni {name}.  (ipinapakita lang kapag umiiral pa ang account ng kabilang tao)
- Iminungkahi ng kabilang tao: Hinihintay ang sagot mo
- Lumipas na ang iminungkahing oras: Lumipas na ang iminungkahing oras na ito. Magmungkahi ng ibang oras.
- Napagkasunduan, lumipas na ang oras, nakikita ng nanghihiram: Lumipas na ang napagkasunduang oras ng pagbalik. Magkasundo sa bagong oras bago ang abutan.  (nakikita ng nagpapahiram ang parehong pangungusap bilang error sa tabi ng "Markahang naiabot na", 30.4c)
- Napagkasunduan, lumipas na ang oras, naiabot na ang item: Lumipas na ang oras ng pagbalik.
Mga button:
- Tanggapin ang oras na ito  (para lang sa taong hindi nagmungkahi)
- Magmungkahi ng oras ng pagbalik  (wala pang iminumungkahi)
- Palitan ang mungkahi mo  (ang tumitingin ang nagmungkahi at hindi pa ito napagkakasunduan)
- Magmungkahi ng ibang oras  (lahat ng iba pang kaso)
Field ng mungkahi:
- Label ng field: Bagong oras ng pagbalik
- Tala, kapag may napagkasunduang oras: Mananatili ang napagkasunduang oras hanggang tanggapin ng kabilang tao ang bago.
- Mga button: Ipadala ang mungkahi / Bumalik
- Mga kumpirmasyon: Naipadala na ang mungkahi. / Napagkasunduan na ang oras ng pagbalik.

**30.4c Markahang naiabot na (nagpapahiram)**
- Ipinapakita ng dialog: Napagkasunduang oras ng pagbalik: {date}
- Kung hindi pa napagkakasunduan, ito ang error: Puwede mo itong markahang naiabot na kapag nagkasundo na kayong dalawa sa oras ng pagbalik.
- Kung lumipas na ang napagkasunduang oras: Lumipas na ang napagkasunduang oras ng pagbalik. Magkasundo sa bagong oras bago ang abutan.

**30.4d Mga anyong isang linya sa mga listahan at sa page ng item**
Ang parehong tatlong linya ng 30.4b, ginagamit sa listahan ng Mga Mensahe, sa card na Handa nang iabot, sa Nakapahiram ngayon at sa page ng item:
- Hindi pa napagkakasunduan ang oras ng pagbalik
- Iminungkahing oras ng pagbalik: {date} (hindi pa napagkakasunduan)
- Napagkasunduang oras ng pagbalik: {date}
Sa page ng item, ipinapakita sa lahat at walang pangalan (kinukuwenta ang countdown sa browser ng bisita at ipino-format ito ng code sa wika ng page, hal. "in 3 days", "in 5 hours"; huwag itong isalin nang hiwalay):
- Napagkasunduan at hindi pa lumilipas: Inaasahang maibabalik sa {date} ({countdown})
- Pareho, bago malaman ang orasan ng browser: Inaasahang maibabalik sa {date}
- Napagkasunduan, lumipas na ang oras: Lumipas na ang oras ng pagbalik.
- Iminungkahi pa lang: Iminungkahing oras ng pagbalik: {date} (hindi pa napagkakasunduan)
- Wala pang iminumungkahi: Hindi pa napagkakasunduan ang oras ng pagbalik

**30.4e Mga error (sa ilalim ng field o sa card)**
- Walang napili: Pakipili ang petsa at oras ng pagbalik.
- Nasa nakaraan: Pakipili ng oras ng pagbalik na mas huli kaysa ngayon.
- Higit sa 30 araw mula ngayon: Hanggang 30 araw lang mula ngayon ang oras ng pagbalik.
- Tapos na ang hiraman: Hindi na mababago ang oras ng pagbalik kapag tapos na ang hiraman.
- Hiraman ng ibang tao: Ang nagpapahiram at ang nanghihiram lang ang puwedeng magpalit ng oras ng pagbalik.
- Ikaw mismo ang nagmungkahi, kaya hindi mo ito matatanggap: Ikaw ang nagmungkahi ng oras na ito. Kailangan itong tanggapin ng kabilang tao.
- Binago ito ng kabilang tao habang tinitingnan mo: Napalitan na pala ang oras ng pagbalik. Tingnan ang bago.
- Nagtakda ng oras ang nanghihiram kapag nag-request (hindi posible sa mga screen; pangkaligtasang mensahe): Ang nagpapahiram ang nagmumungkahi ng oras ng pagbalik kapag inaaprubahan niya ang request.

**30.4f Nananatili ang napagkasunduang oras (F3, nasa code mula 2026-11-01)**

Kontrata: supabase/18-return-time-stands.sql (3号). Hanggang dalawang linya ang ipinapakita ng card: ang napagkasunduang oras (kung mayroon), at sa ilalim nito ang nakabinbing mungkahi (kung mayroon). Bago ang unang kasunduan, ang mungkahi lang ang nakikita. Walang pagbabago sa mga linyang hindi nakalista rito.

Mga estado ng card (unang linya / ikalawang linya / tala / mga button):
- Napagkasunduan, walang nakabinbin: Napagkasunduang oras ng pagbalik: {date} / (wala) / (wala) / Magmungkahi ng ibang oras
- Napagkasunduan, nakabinbin ang mungkahi ng tumitingin: Napagkasunduang oras ng pagbalik: {date} / Bagong oras na iminungkahi mo: {date} / Hinihintay ang sagot ni {name}. / Palitan ang mungkahi mo
- Napagkasunduan, nakabinbin ang mungkahi ng kabilang tao: Napagkasunduang oras ng pagbalik: {date} / Bagong oras na iminungkahi ni {name}: {date} / Hinihintay ang sagot mo / Tanggapin ang bagong oras, Magmungkahi ng ibang oras
- Napagkasunduan, nakabinbin ang mungkahi mula sa isang binurang account: Napagkasunduang oras ng pagbalik: {date} / Bagong oras na iminungkahi ng isang binurang account: {date} / Hinihintay ang sagot mo / Tanggapin ang bagong oras, Magmungkahi ng ibang oras
- Hindi pa napagkakasunduan, mungkahi ng tumitingin: Iminungkahi mo: {date} / (wala) / Hinihintay ang sagot ni {name}. / Palitan ang mungkahi mo
- Hindi pa napagkakasunduan, mungkahi ng kabilang tao: Iminungkahi ni {name}: {date} / (wala) / Hinihintay ang sagot mo / Tanggapin ang oras na ito, Magmungkahi ng ibang oras
- Hindi pa napagkakasunduan, mungkahi mula sa isang binurang account: Iminungkahi ng isang binurang account: {date} / (wala) / Hinihintay ang sagot mo / Tanggapin ang oras na ito, Magmungkahi ng ibang oras
- Walang napagkasunduan at walang iminumungkahi (mga lumang hiraman lang): Hindi pa napagkakasunduan ang oras ng pagbalik / Magmungkahi ng oras ng pagbalik. Puwede itong tanggapin ng kabilang tao, o puwede siyang magmungkahi ng iba. / Magmungkahi ng oras ng pagbalik
(Hindi ipinapakita ang "Hinihintay ang sagot ni {name}." kapag binura ang account ng kabilang tao, gaya ng dati. Kapag lumipas na ang nakabinbing oras, ipinapakita ang kasalukuyang tala na "Lumipas na ang iminungkahing oras na ito. Magmungkahi ng ibang oras." at walang button na Tanggapin; may bisa pa rin ang napagkasunduang oras sa itaas nito.)

Mga bagong string:
- Bagong oras na iminungkahi mo: {date}
- Bagong oras na iminungkahi ni {name}: {date}  (hindi link ang pangalan, gaya ng sa "Iminungkahi ni {name}: {date}")
- Bagong oras na iminungkahi ng isang binurang account: {date}
- Tanggapin ang bagong oras  (button kapag may napagkasunduang oras; nananatili ang "Tanggapin ang oras na ito" para sa unang kasunduan)

Mga binagong string (luma -> bago; wala na sa code at sa mga dictionary ang mga luma):
- Sa ilalim ng field ng mungkahi kapag may napagkasunduang oras: "Papalitan nito ang napagkasunduang oras hanggang tanggapin ng kabilang tao ang bagong oras." -> "Mananatili ang napagkasunduang oras hanggang tanggapin ng kabilang tao ang bago."
- Lumipas ang napagkasunduang oras bago ang abutan (tala ng nanghihiram, at error ng nagpapahiram sa tabi ng "Markahang naiabot na", 30.4c): "Lumipas na ang napagkasunduang oras ng pagbalik. Magmungkahi ng bagong oras bago ang abutan." -> "Lumipas na ang napagkasunduang oras ng pagbalik. Magkasundo sa bagong oras bago ang abutan."  (hindi na sapat ang mungkahi lang para mabuksan ang abutan; kailangan itong tanggapin)

Walang pagbabago at tama pa rin: ang linya sa dialog ng abutan na "Napagkasunduang oras ng pagbalik: {date}" at ang error nito na "Puwede mo itong markahang naiabot na kapag nagkasundo na kayong dalawa sa oras ng pagbalik."; ang mga linya sa listahan sa 30.4d (ipinapakita ng mga listahan ang napagkasunduang oras kung mayroon, kung wala ay ang mungkahi; idinadagdag ng listahan ng Mga Mensahe ang "Hinihintay ang sagot mo" kapag nakabinbin ang mungkahi ng kabilang tao); ang page ng item (ang napagkasunduang oras, o bago magkasundo ay ang mungkahi, hindi kailanman ang mas bagong nakabinbing mungkahi); ang "Lumipas na ang oras ng pagbalik." pagkatapos ng abutan; ang dialog ng pag-apruba; ang mga error sa 30.4e.

### 30.5 Card ng request sa thread ng mensahe ng hiraman

Inilipat ang card ng request ng nagpapahiram mula sa page ng profile papunta sa thread ng mensahe ng hiraman, sa itaas ng mga mensahe (/messages/{loanId}). Lumalabas din sa listahan ng Mga Mensahe ang mga naghihintay na request (30.6). Nagbubukas lang ang pagmemensahe kapag inaprubahan na ng nagpapahiram.

**Pamagat ng card, view ng nagpapahiram**
- Naghihintay o aprubado: Gustong hiramin ni {name} ang {item}.  (kasalukuyan na)
- Naiabot na: Hawak ni {name} ang {item}.
- Iba pa (tinanggihan, kinansela, naibalik): Hiniling ni {name} na hiramin ang {item}.
**Pamagat ng card, view ng nanghihiram**
- Naiabot na: Hinihiram mo ang {item} kay {name}.
- Iba pa: Hiniling mong hiramin ang {item} kay {name}.
**Ang parehong mga linya kapag binura ng kabilang tao ang account niya**
- Gustong hiramin ng isang binurang account ang {item}.  (kasalukuyan na, seksyon 29.1)
- Hawak ng isang binurang account ang {item}.
- Hiniling ng isang binurang account na hiramin ang {item}.
- Hinihiram mo ang {item} sa isang binurang account.
- Hiniling mong hiramin ang {item} sa isang binurang account.
(Sa mga linyang may {name}, link papunta sa profile ng tao ang pangalan.)

**Hint sa card**
- Nagpapahiram, aprubado: Magkasundo sa oras ng pagbalik sa itaas, at sa oras at lugar ng abutan sa mga mensahe sa ibaba. Markahan itong naiabot na kapag hawak na niya ito.
- Nagpapahiram, naiabot na: Pagbalik nito, suriin ito sa <link>Nakapahiram ngayon</link> sa Pagpapahiram.
  (Link papunta sa page na Pagpapahiram ang "<link>...</link>": panatilihin ang markup sa paligid ng mga salitang "Nakapahiram ngayon".)
- Nanghihiram, aprubado: Magkasundo sa oras ng pagbalik sa itaas, at sa oras at lugar ng abutan sa mga mensahe sa ibaba.
**Sa page ng item, ang sariling box ng request ng nanghihiram, pagkatapos mag-apruba ng nagpapahiram:** Inaprubahan ng nagpapahiram ang request mo at nagmungkahi siya ng oras ng pagbalik. Sa Mga Mensahe, tanggapin ito o magmungkahi ng iba, at magkasundo sa oras at lugar ng abutan.
**Kapag napagkasunduan na ang oras ng pagbalik at hindi pa ito lumilipas (mula sa browser test ni 1号 noong 2026-10-31, nasa code mula 2026-11-01; nananatili ang mga hint sa itaas para sa panahong wala pang napagkasunduang oras, o lumipas na ang napagkasunduang oras):**
- Nagpapahiram, aprubado: Magkasundo sa oras at lugar ng abutan sa mga mensahe sa ibaba. Markahan itong naiabot na kapag hawak na niya ito.
- Nanghihiram, aprubado: Magkasundo sa oras at lugar ng abutan sa mga mensahe sa ibaba.
- Page ng item, ang sariling box ng request ng nanghihiram: Aprubado na ang request mo at napagkasunduan na ang oras ng pagbalik. Sa Mga Mensahe, magkasundo sa oras at lugar ng abutan.
(Walang kasalukuyang string na akma: inalis ang lumang "Agree a handoff time and place in Messages..." at wala ito sa anumang dictionary.)
**Tala sa ilalim ng thread habang naghihintay ang request, view ng nagpapahiram:** Magbubukas ang pagmemensahe kapag inaprubahan mo na ang request.
**Tala sa ilalim ng thread habang naghihintay ang request, view ng nanghihiram:** Magbubukas ang pagmemensahe kapag inaprubahan na ng nagpapahiram ang request.
**Heading ng seksyon para sa mga alok sa pila sa mga item mo:** Mga alok sa pila para sa mga item mo
**Empty state para sa mga alok sa pila:** Walang naghihintay na alok sa ngayon.
(Inalis noong 2026-10-31: "Requests for your items" at "No requests right now.", dahil wala nang sariling listahan ang mga request. Nananatili ang kasalukuyang mga string ng pila: Inaalok / Inalok noong {date} / Inaalok ang {item} kay {name}, ang susunod sa pila. / Laktawan.)

### 30.6 Listahan ng Mga Mensahe at Profile

**Listahan ng Mga Mensahe: empty state:** Wala pang usapan. Lalabas dito ang mga request na ipinadala o natanggap mo.
**Listahan ng Mga Mensahe: status sa ilalim ng usapang hindi pa nasasagot ang request**
- Ikaw ang nagpapahiram: Hinihintay ang sagot mo
- Ikaw ang nanghihiram: Hinihintay ang sagot ng nagpapahiram
**Listahan ng Mga Mensahe: bukas na hiraman:** ang linya ng oras ng pagbalik mula sa 30.4d; kapag nagmungkahi ng oras ang kabilang tao, may ikalawang linya na nagsasabing: Hinihintay ang sagot mo
**Profile: block ng link papunta sa Mga Mensahe (lumalabas lang kapag may naghihintay; plural: one / other)**
- one: {count} request na naghihintay ng sagot mo
- other: {count} request na naghihintay ng sagot mo
- one: {count} alok sa pila na hindi pa nasasagot
- other: {count} alok sa pila na hindi pa nasasagot
(Hindi na naglilista ng mga request ang page ng profile; iisang link papunta sa Mga Mensahe ang dalawang linya.)

### 30.7 Mga mungkahi sa pananalita

Unang pagbasa (inilapat ni 1号 noong 2026-10-31, nasa code na lahat): ang error kapag walang oras ng pagbalik, ang teksto ng lock kapag nakapahiram, ang "Hindi na mababago ang oras ng pagbalik kapag tapos na ang hiraman.", ang mga label ng button ng petsa (WCAG 2.5.3), ang button na "I-list ang gamit mo" sa Pagpapahiram, at ang time zone na ipinapakita bilang daglat.

Ikalawang pagbasa (bagong disenyo ng oras ng pagbalik, 2026-10-31): sinuri ang 31 bagong string at maayos ang lahat ayon sa pagkakasulat (simple, walang emoji, walang pangako ng pag-aabot, bayad o pagbabalik sa tamang oras, isang salita ang "handoff", walang pangalan sa pampublikong page ng item). Inilapat ni 1号 ang tatlong binagong pananalita noong 2026-10-31 (nasa 30.5 ang huling pananalita):
1. Box ng nanghihiram sa page ng item kapag aprubado -> "Inaprubahan ng nagpapahiram ang request mo at nagmungkahi siya ng oras ng pagbalik. Sa Mga Mensahe, tanggapin ito o magmungkahi ng iba, at magkasundo sa oras at lugar ng abutan."
2. Hint ng nagpapahiram sa card kapag aprubado -> "Magkasundo sa oras ng pagbalik sa itaas, at sa oras at lugar ng abutan sa mga mensahe sa ibaba. Markahan itong naiabot na kapag hawak na niya ito."
3. Hint ng nanghihiram sa card kapag aprubado -> "Magkasundo sa oras ng pagbalik sa itaas, at sa oras at lugar ng abutan sa mga mensahe sa ibaba."

### 30.8 Tala para kay 7号 (tagasalin)

Isalin nang karaniwan: ang lahat ng nasa itaas. Huling bersyon na ang lahat. Mga naunang pananalita na wala na at hindi dapat isalin: "List an item", "Choose a return date", "Please choose the date and time you'll return it by.", "Return by {date}", "No return time set yet.", "Set return time", "Change return time", "Save return time", "Return time changed.", "Only the lender can change the return time.", "This return time has passed. Set a new one.", at "Agree the handoff in Messages, then mark it as handed off there.".
- Mga plural (anyong one / other): "{count} photo(s) kept ..." (30.3), "{count} request(s) waiting for your answer", "{count} queue offer(s) not answered yet" (30.6). Gamitin ang mga plural form ng bawat wika, gaya ng sa seksyon 23.
- "<link>Out on loan</link>" (30.5): panatilihin ang mga tag sa paligid ng mga salitang nagpapangalan sa heading na "Out on loan". Sa bawat wika, dapat tumugma ang mga salita sa loob ng mga tag sa salin ng heading na "Out on loan" at ng pangalan ng page na "Lending".
- Maikling anyo ng "Minutes" ang "Min" (30.4) at dapat itong manatiling maikli; ang "Hour" ay label ng isang listahan ng mga oras.
- Mga bahagi ng pangungusap ang "{item}, for {name}" at "A deleted account has {item}." na binuo mula sa tatlong bahagi; puwedeng magbago ang ayos ng mga salita sa bawat wika.
- Heading tungkol sa aksyon (hand over) ang "Ready to hand over", hindi ang pangngalang "handoff". Panatilihin ang "handoff" para sa pangngalan sa lahat ng iba pang lugar.
- Ipino-format ng code ang mga petsa sa mga linya ng oras ng pagbalik ("Agreed return time: {date}" at ang iba pa); huwag isalin ang petsa. Relatibong oras (hal. "in 3 days") ang "({countdown})" sa "Expected back {date} ({countdown})", na ginagawa ng code sa wika ng page: panatilihin ang panaklong at ang placeholder.
- Ginagamit pa rin ang "Return by", pero bilang label lang ng field sa dialog ng pag-apruba.
- Ginagamit ang "Waiting for your answer" sa dalawang lugar (request na naghihintay sa nagpapahiram, at iminungkahing oras na naghihintay sa iyo): ayos lang ang iisang salin para sa dalawa.
(Tala ng tagasalin: Sa Filipino, magkapareho ang anyong one at other ng "{count} request na naghihintay ng sagot mo" at "{count} alok sa pila na hindi pa nasasagot", gaya ng sa seksyon 23; sa "Mananatili ang {count} litrato...", "nito" / "ng mga ito" lang ang nagbabago. "Nakapahiram ngayon" ang nasa loob ng link, kapareho ng heading, at "Pagpapahiram" ang pangalan ng page. Pandiwang "iabot" ang nasa "Handa nang iabot"; "abutan" pa rin ang pangngalan para sa handoff. "Oras" ang label ng listahan ng oras at "Min" ang maikling anyo ng "Minuto".)

## 31. Home page: paghahanap, mabilis na filter at mga hanay ng item (pagbabago sa nabigasyon noong 2026-10-31)

Desisyon ng user noong 2026-10-31: inaayos ang home page (sa phone at desktop) na parang home ng isang shopping app, sa sarili nating istilo. Mula itaas pababa: isang field ng paghahanap, isang hanay ng mga chip, mga hanay ng item, saka ang kasalukuyang mga seksyon. Nasa code at mga dictionary na ang mga string na may markang "kasalukuyan na"; gamitin ang mga ito nang walang binabago. Huling pananalita mula kay 1号, 2026-11-01. Update 2026-11-01: Isinanib ang Mag-browse sa home page; pumapalit sa mga hanay ng item ang mga resulta ng paghahanap at ng mga chip, at nire-redirect ng /browse papunta sa /. Mga bagong key sa seksyong ito at sa seksyon 32: "Quick filters", "Just listed", "{count} free item(s)", "{count} item(s) ready to borrow", at ang paglalarawan ng page na Wika.

### 31.1 Top bar (sa phone)

**Button ng pila (bilog, icon lang, sa kanang itaas ng top bar ng home)**
- Label para sa screen reader: Ang pila ko  (kasalukuyan na: link sa header at pamagat ng page ng pila)
- Icon: Lucide ListOrdered, gaya ng sa link sa header sa desktop, pandekorasyon (aria-hidden). Walang badge ng bilang.

### 31.2 Field ng paghahanap

Buong lapad, sa itaas ng page. Ipinapakita ang mga resulta sa mismong home page.
- Label (para sa screen reader): Maghanap ng gamit  (kasalukuyan na)
- Placeholder: Maghanap ng tent, camera, laro…  (kasalukuyan na)
- Button na pang-submit (icon lang; label para sa screen reader): Maghanap  (kasalukuyan na)
(Totoong field ng paghahanap na nagsu-submit sa /?q=..., ayon sa pagkakagawa ni 1号. Pinananatili ng bagong paghahanap ang kasalukuyang kategorya at inaalis ang lungsod at ang Libre / Puwede nang hiramin. Palaging bumubukas ito sa view na Listahan, dahil hindi sinasala ng mga salitang hinahanap ang mapa (magmumukhang walang nangyari kung maghahanap sa Mapa). Pareho ito sa phone at desktop. Pareho ang mga string sa paghahanap sa header sa desktop. Wala nang sariling field ng paghahanap ang hero.)

### 31.3 Mga chip (iisang hanay, naiisod patagilid)

Sa ganitong pagkakasunod: **Lahat**, **Libre**, **Puwede nang hiramin**, saka ang 8 kategorya (Mga kasangkapang de-kamay, Mga camera, Camping, Mga laro, Mga instrumento, Sports, Kusina, Party at mga event, kasalukuyan na lahat). Ipinapakita ng bawat chip sa mismong page ang mga resulta para sa filter na iyon.
- Lahat  (kasalukuyan na; sa phone din mula 2026-11-01, tulad sa desktop. Napili kapag walang naka-on na filter. Kapag may salitang hinahanap, pinananatili ang mga ito at inaalis ang kategorya.)
Sa view ng lungsod (may piniling lungsod sa mapa), walang chip na minamarkahang napili, dahil lumalabas sa lungsod na iyon ang pag-tap sa alinmang chip. Itinuturing na filter ang lungsod, kaya hindi rin napipili ang Lahat doon.
- Libre  (kasalukuyan na: ang label ng presyo na "Libre" sa mga card ng item at sa form ng pag-list; pareho ang kahulugan, mga item na puwedeng hiramin nang walang bayad)
- Puwede nang hiramin  (kasalukuyan na: ang label ng status ng item; pinili noong 2026-10-31 sa halip na bagong "Available now", para tumugma sa hanay na "Puwede nang hiramin ngayon" at hindi na kailangan ng bagong salin)
- Pangalan ng grupo para sa screen reader (nav): Mabilis na filter  (bago)
Mga address: binubuksan ng Libre ang /?free=1, ng Puwede nang hiramin ang /?ready=1, at ng isang kategorya ang /?category={slug}.
**Linya ng bilang sa itaas ng mga resulta (binabasa nang malakas kapag nagbago), kapag ?free=1 o ?ready=1 lang at walang salitang hinahanap o kategorya (plural: one / other; may anyong =0 din ang dictionary):**
- =0: Walang libreng item
- one: {count} libreng item
- other: {count} libreng item
- =0: Walang item na puwede nang hiramin
- one: {count} item na puwede nang hiramin
- other: {count} item na puwede nang hiramin
(bago; kapag may kategorya o salitang hinahanap, ang kasalukuyang mga linya ng bilang ang ginagamit, hal. "{count} item sa {category}")

### 31.4 Mga hanay ng item

May pamagat at mga card na naiisod patagilid ang bawat hanay, at maliban sa Bagong lista, may link na "Tingnan lahat" (kasalukuyan na). Hindi ipinapakita ang hanay na walang item, kaya hindi kailangan ng linya para sa bakanteng hanay.
- Puwede nang hiramin ngayon  (kasalukuyan na; binubuksan ng Tingnan lahat ang /?ready=1)
- Bagong lista  (bago: ang pinakabagong mga listing; walang link na Tingnan lahat, inalis noong 2026-11-01 ayon sa desisyon ng user)
- Isang hanay para sa bawat kategoryang may item, na ang pangalan ng kategorya ang pamagat  (kasalukuyan na; binubuksan ng Tingnan lahat ang /?category={slug})
- Malapit sa iyo  (bago noong 2026-11-03, ang unang hanay kapag ipinapakita: hanggang 12 sa 120 pinakabagong listing na nasa loob ng 50 km mula sa iyo ang pampublikong lugar, ang pinakamalapit muna, na may badge ng distansya. Ipinapakita lang kapag pinayagan ang lokasyon at may kahit isang listing na ganoon kalapit, kahit umulit ito ng isang hanay sa ibaba (eksepsiyon sa tuntuning walang pag-uulit, desisyon ng may-ari D3). Walang link na Tingnan lahat. Kinukuwenta sa browser; tingnan ang seksyon 15, "Ang lokasyon ng inyong device".)
**Walang laman ang katalogo (walang kahit isang item, isang box ang pumapalit sa mga hanay):** Wala pang laman dito. Maging una sa <link>pag-list ng kahit ano</link>.  (kasalukuyan na, seksyon 7)

### 31.5 Ang natitirang bahagi ng page

Sa ilalim ng mga hanay, walang pagbabago: ang hero (seksyon 2), ang mga bilang (mga item na naka-list / mga miyembro / bayad sa platform), Paano ito gumagana (seksyon 3) at ang seksyon tungkol sa non-profit (seksyon 5). Wala nang sariling field ng paghahanap ang hero (napagpasyahan noong 2026-10-31): ang field sa itaas ang tanging field ng paghahanap. Walang binagong string.

## 32. Page na Wika (ikalawang antas)

Binubuksan mula sa row na "Wika" sa page na Ako (seksyon 18.3); kapag hindi naka-sign in, mula sa footer o direkta sa /{locale}/language, na pampubliko. Wala nang pampalit ng wika sa header sa desktop; nananatili ang pampalit sa footer gaya ng dati (seksyon 22).

**Pamagat ng page (h1, tab ng browser, back bar):** Wika  (kasalukuyan na)
**Isang linyang paglalarawan sa ilalim ng pamagat:** Piliin ang wika ng site. Sa device na ito lang naka-save ang pinili mo.  (bago; kinumpirma ni 1号: sa cookie na pa_locale lang itinatago ang pinili, hindi sa account, tugma sa seksyon 15: "A language cookie remembers the language you chose. It lasts 1 year.")
**Ang listahan:** bawat wika sa sarili nitong pangalan ("English", "Français", "日本語"…), mula sa code, hindi isinasalin.
**Kasalukuyang wika:** ipinapakita sa napiling estado at isang icon na check (pandekorasyon), nang walang dagdag na salita o pangungusap (napagpasyahan noong 2026-10-31: walang label na "Current"). Nakukuha ito ng screen reader mula sa checked na estado ng radio, o mula sa aria-current sa isang listahan ng link.
**Pangalan ng grupo para sa screen reader (radio group):** Wika  (kasalukuyan na)
(Walang pagbabago sa paalala sa mga legal na page: nananatili sa isinaling mga page ng tuntunin at privacy ang paalala na hindi opisyal ang salin, seksyon 21.)

## 33. Mga live na update at pagsubaybay sa nabasa na

(Tala ng tagasalin: hindi pa isinasalin ang seksyong ito dahil hinihintay pa nito ang realtime batch.)

## 34. Mga string mula sa findings round (2026-11-01)

Isinulat ni 1号 noong findings round at sinuri rito. Simple, walang emoji, walang pangako ng bayad o pagbabalik sa tamang oras.

- **Form ng request, binago ng may-ari ang bayad-pinsala habang bukas ang page sa nanghihiram (supabase/17):** Kababago lang ng bayad-pinsala ng item na ito. Pakitingnan ulit bago mo ipadala ang request mo.  (pinanatili ayon sa pagkakasulat)
- **Paglaktaw sa alok sa pila na hindi na naghihintay (nasagot, nilaktawan o nag-expire na, hal. sa ibang tab):** Hindi na naghihintay ang alok na ito. Nasagot na ito, nilaktawan, o naubos na ang oras.
- **Form ng pag-list, tinanggihan ng database ang path ng litrato (invalid_photo_path, supabase/11):** Hindi na-save ang mga litrato mo. Pakipili ulit ang mga ito.  (pinanatili; pinagsasaluhang istilo ng error na "Hindi ... Paki...")
**Pumalya ang pagbura ng account matapos tumakbo na ang unang hakbang (2026-11-01).** Nakadepende sa path kung aling abiso ang lalabas (components/settings/actions.ts). Kung wala pang nagbago, ang simpleng "Hindi nabura ang account mo. Pakisubukan ulit." ang lalabas.

Pangunahing path (kapag nailapat na ang supabase/20; ang unang hakbang, prepare_account_deletion, ay nagsasara ng anumang bukas na request at hiraman, nagtatapos ng mga alok sa pila sa mga item ng tao, at nagtatanggal ng mga listing; wala sa mga iyon ang maibabalik):
- Binura rin ang mga litrato: Hindi nabura ang account mo. Isinara ang anumang bukas na request at hiraman, at tinanggal ang mga listing mo nang walang mga litrato. Ligtas na subukan ulit. Para i-list ulit ang isang listing, magdagdag muna ng mga litrato rito.
- Walang binurang litrato, may mga listing ang tao: Hindi nabura ang account mo. Isinara ang anumang bukas na request at hiraman, at tinanggal ang mga listing mo. Ligtas na subukan ulit.
- Walang binurang litrato, walang listing: Hindi nabura ang account mo. Isinara ang anumang bukas na request at hiraman. Ligtas na subukan ulit.
(Isinulat mula sa pagsusuri ni 4号: ang taong susuko sa puntong ito ay dapat pa ring malaman na isinara ang mga request at hiraman niya. Sadyang hindi binanggit ang "mga alok sa pila": hindi ginagalaw ang sariling puwesto ng tao sa pila ng ibang tao, kaya maaaring maligaw siya tungkol sa sarili niyang pila kung babanggitin ang mga alok. Inalis ang "yet" (sa English), dahil maaaring hindi na subukan ulit ng tao.)

Lumang path (bago mailapat ang supabase/20; walang isinasarang request o hiraman, tinatanggal lang ang mga available na listing; buburahin ang dalawang abisong ito kapag nasa production na ang 20):
- Binura rin ang mga litrato: Hindi pa nabubura ang account mo. Tinanggal ang mga listing mo at binura ang mga litrato nila. Ligtas na subukan ulit. Para i-list ulit ang isang listing, magdagdag muna ng mga litrato rito.
- Tinanggal ang mga listing, walang binurang litrato: Hindi pa nabubura ang account mo. Tinanggal muna ang mga listing mo, kaya ligtas na subukan ulit.
(Pinapalitan ng una ang "Your account wasn't deleted, but photos were already removed from your listings.", na wala na sa code at sa mga diksyunaryo.)

## 35. Page na Hitsura (ikalawang antas)

Pampublikong page sa /{locale}/appearance, naaabot din kahit hindi naka-sign in, na kapareho ng ayos ng page na Wika (seksyon 32). Agad na nagkakabisa ang pinili. Binubuksan mula sa row na "Hitsura" sa Settings (seksyon 24) kapag naka-sign in; kapag hindi naka-sign in, sa address nito (direktang pinapalitan ng menu ng tema sa footer ang tema, nang hindi binubuksan ang page). Pumupunta sa Settings ang back bar kapag naka-sign in, at sa Home kung hindi. Walang bagong string.

**Pamagat ng page (h1, tab ng browser, back bar):** Hitsura  (kasalukuyan na)
**Isang linyang paglalarawan sa ilalim ng pamagat:** Piliin kung ano ang hitsura ng site sa device na ito.  (kasalukuyan na)
**Ang mga pagpipilian:** System / Maliwanag / Madilim bilang mga radio row, bawat isa may isang linyang paglalarawan (seksyon 24).
**Pangalan ng grupo para sa screen reader (radio group):** Tema  (kasalukuyan na)

## 36. Mga button sa header ng page na kumakapit sa top bar sa phone (BodyHeader, 2026-11-01)

Sa phone, ang button sa header ng page (BodyHeader) ay kumakapit sa dulo ng top bar kapag nag-scroll ka na lampas dito. Mula 360px ang lapad, ipinapakita ng nakakapit na button ang icon at isang maikling label (ang `short` prop ng BodyHeaderButton); kapag mas makitid sa 360px, icon lang. Ang accessible name nito ay nananatiling buong label. Dapat makita nang eksakto ang maikling label sa loob ng buong label, para bahagi ng accessible name ang nakikitang text (WCAG 2.5.3).

- **Page na Pagpapahiram, "I-list ang gamit mo" (Plus icon), maikling label:** I-list
  (Key na "body header short::List", hiwalay sa view tab na "List" sa browse page, na isang noun.)
- **Page na Ako, "Tingnan ang pampublikong profile mo" (UserRound icon), maikling label:** Profile mo
  (Key na "body header short::Public profile".)
- **Link na "Settings" sa page na Ako at "I-report" sa pampublikong profile:** Kumakapit din ang mga ito, pero buong text ang ipinapakita, kaya walang maikling label.
- **Nakakapit na title, i-tap para bumalik sa itaas ng page (accessible name ng title button; binabasa lang nang malakas, hindi ipinapakita):** {title}, bumalik sa itaas
  (Key na "docked title::{title}, back to top". Ang {title} ay ang title ng page, na puwedeng pangalan ng tao o ng item; ini-isolate ito ng code gamit ang bdi. Halimbawa: "Pagpapahiram, bumalik sa itaas". Ang nakikitang text ay ang title mismo, kaya bahagi ito ng name (WCAG 2.5.3).)

## 37. Address ng pagkikita, tinatayang lugar at ang mapa (batch G, 2026-11-02)

Pinagmulan: ang location redesign v2 (design file ng 2026-11-02, kasama ang mga desisyon ng may-ari sa parehong araw: Geoapify ang serbisyo ng address, buong mundo, preview pin na hindi mahihila, at makikita lang ng nanghihiram ang eksaktong address habang aprubado o naiabot na ang hiraman). Wala pang live dito hanggang mag-ship ang batch G. Boses: parang laro, palakaibigan, tuwiran; walang emoji. Ang code ang nagfo-format ng mga distansya at numero ayon sa wika ng page; galing sa data ang {area}, {address}, {label}, {name} at {lender} at hindi isinasalin.

### 37.1 Form ng listing: address ng pagkikita

Pinapalitan nito ang city picker at ang fallback nito (seksyon 28.1) at ang helper na "Pickup area" (seksyon 4).
- **Label ng field:** Address ng pagkikita
- **Helper sa ilalim ng field:** Kung saan mo ito iaabot: library, pasukan ng parke, o ang pinto mo. Tinatayang lugar lang ang makikita ng iba hanggang aprubahan mo ang isang request.
- **Placeholder:** Simulang mag-type ng address
- **Listahan ng suggestion (screen reader):** Mga mungkahing address
- **Habang hinahanap ang na-type na address (status, binabasa nang malakas):** Hinahanap ang address…
- **Nahanap ang na-type na text (status sa ilalim ng field):** Nailagay ang pin sa {label}
  (Ang {label} ay ang address na nahanap ng serbisyo; nananatili sa field ang sariling salita ng nagpapahiram.)
- **Huminto ang submit para masuri ng nagpapahiram ang nahanap na pin:** Tingnan ang pin, tapos i-publish ulit.
- **Error, walang address:** Pakilagay ang address ng pagkikita.
- **Error, walang tugma:** Hindi namin nahanap ang address na iyon. Tingnan ang baybay, o sumubok ng kalapit na kalye o lugar.
- **Error, down o hindi sumasagot ang serbisyo ng address:** Hindi gumagana ang paghahanap ng address ngayon. Pakisubukan ulit mamaya.
- **Error, masyadong maraming paghahanap:** Ang dami nang paghahanap. Maghintay ng isang minuto at subukan ulit.

**Mas malawak na lugar**
- **Checkbox:** Magpakita na lang ng mas malawak na lugar (mga 5 km)
- **Ipinapakita kapag kusang binuksan ang mas malawak na lugar (walang nahanap na pangalan ng barangay o bayan):** Walang nahanap na pangalan ng barangay o lugar dito, kaya mas malawak na lugar ang makikita ng iba (mga 5 km).
- **Nakatayong linya sa ilalim ng checkbox:** Makikita ng iba ang mga lugar ng lahat ng listing mo sa profile mo.

**Preview na mapa (pagkatapos mahanap ang address; hindi mahihila ang pin)**
- **Label ng region (screen reader):** (hindi pa isinasalin; kasunod ang salin kapag lumapag ang mga string, P2)
- **Caption sa ilalim ng preview:** (hindi pa isinasalin; kasunod ang salin kapag lumapag ang mga string, P2)

**Gamitin ang kasalukuyan kong lokasyon** (outline button na may LocateFixed icon)
- **Button:** Gamitin ang kasalukuyan kong lokasyon
- **Habang naghahanap ng lokasyon (status, binabasa nang malakas):** Hinahanap ang lokasyon mo…
- **Pagkatapos mapunan ang address:** Tingnan kung tama ang address na ito.
- **Masyadong malabo ang posisyon (higit 300 m):** Masyadong malabo ang lokasyon mo rito. I-type na lang ang address.
- **Tinanggihan ang pahintulot:** Nakapatay ang lokasyon para sa site na ito. I-type na lang ang address, o i-on ang lokasyon (tingnan sa ibaba).
- **Hindi available ang posisyon:** Hindi mahanap ng device mo ang lokasyon mo. I-type na lang ang address.
- **Nag-time out:** Natagalan ang paghahanap sa lokasyon mo. Subukan ulit, o i-type ang address.
- **Retry button (kasalukuyan na):** Subukan ulit

**Paano ibalik ang lokasyon** (ipinapakita kasama ng mga linyang "Tinanggihan ang pahintulot", dito at sa mapa; isang linya bawat platform)
- **iPhone at iPad (Safari; binago noong 2026-11-03, idinagdag ang setting para sa bawat site, dahil nagtatanong ulit ang Safari sa karamihan ng pagbisita maliban kung nakatakda sa Payagan ang site):** Sa iPhone o iPad: buksan ang Mga Setting, tapos Mga App, tapos Safari, tapos Lokasyon, at piliin ang Magtanong o Payagan. Tiyakin din na nakabukas ang Mga Serbisyo sa Lokasyon (sa Privacy at Seguridad) para sa Mga Website ng Safari. Tapos i-reload ang page na ito at subukan ulit.
  (Pumapalit sa "On iPhone or iPad: open Settings, then Privacy & Security, then Location Services, and make sure it's on for Safari Websites. Then reload this page and try again." Ina-update ni 6号 ang tatlong lugar na tumatawag dito: area-map.tsx, sortable-grid.tsx at listing/address-field.tsx.)
- **Chrome (Android at computer):** Sa Chrome: i-tap ang icon sa tabi ng web address, buksan ang Mga Pahintulot (o Mga setting ng site), at payagan ang Lokasyon. Tapos subukan ulit.
(TO CONFIRM on real devices before launch: the menu names on current iOS and Chrome; 6号 checks them in the browser test.)
(TO CONFIRM: Filipino menu names, best guesses, not checked on a device: iOS "Mga Setting", "Mga App", "Lokasyon", the choices "Magtanong" and "Payagan", "Privacy at Seguridad", "Mga Serbisyo sa Lokasyon", "Mga Website ng Safari" (we are not sure iOS offers Filipino as a system language at all; if not, the device shows the English Settings > Apps > Safari > Location, Ask / Allow); Chrome "Mga Pahintulot", "Mga setting ng site", "Lokasyon". Many people in the Philippines use the English menus, so check which the device shows.)

**Credit ng serbisyo ng address** (plain text sa ilalim ng field ng address, na may "Geoapify" bilang link sa geoapify.com; walang logo)
- Gamit ang <link>Geoapify</link>

**Intro ng page sa /lending/new** (app/[locale]/lending/new/page.tsx:25, binago; pinapalitan ang "...the condition it's in, and your area."): May gamit kang gusto mong ipahiram? Idagdag mo rito. Ilang minuto lang: pamagat, ilang litrato, kalagayan nito, at lugar ng pagkikita.

### 37.7 Ano ang bago (G)

- **2026-11-04 (formerly 2026-10-24), bullet 4 (replaces the city-list bullet):** May mapa na ng mga item, at kapag nag-list ka ng gamit, magdadagdag ka ng lugar ng pagkikita. Tinatayang lugar lang ang makikita ng iba.
- **Release entry (2026-11-04; covers batch G and everything since), heading:** Mga lugar ng pagkikita, mapa at mga item na malapit sa iyo
  - May lugar ng pagkikita na ang bawat listing. Igalaw ang mapa sa ilalim ng pin, i-tap ang "Gamitin ang puwestong ito", saka idagdag ang numero ng bahay kung makakatulong. Tinatayang lugar lang ang makikita ng iba hanggang aprubahan mo ang request nila.
  - Ipinapakita ng mapa ang mga item ayon sa tinatayang lugar. Kung papayagan mo ang lokasyon, magbubukas ito sa lugar mo, at may bagong hanay na "Malapit sa iyo" sa home page na nagpapakita ng mga item na malapit.
  - Nagtatanong na ang home page ng lokasyon mo pagbukas nito. Kung tatanggi ka, gagana pa rin ang lahat ng iba. Nananatili sa device mo ang lokasyon mo.
  - Kapag alam na ang lokasyon mo, nakaayos ayon sa "Pinakamalapit" ang mga listahan ng resulta, at ipinapakita ng bawat card kung mga gaano kalayo ito.
  - Sa phone, isang tanong na lang bawat screen kapag nag-list ng item, at masusuri mo ang lahat sa dulo. I-tap ang "Bumalik" o mag-swipe pabalik para baguhin ang isang sagot.
  - Puwede mong kanselahin ang sarili mong request hangga't hindi pa naiaabot sa iyo ang item.

37.2 hanggang 37.9: kasunod ang salin kapag lumapag ang mga string (P2).

## Mga terminong kukumpirmahin pa (tala ng tagasalin, hindi page copy)

Pansamantala ang mga terminong ito at kailangang kumpirmahin ng user. Kapag nakumpirma na, palitan nang pare-pareho sa buong file.

| English | Napili | Iba pang kandidato | Dahilan |
|---|---|---|---|
| damage price | bayad-pinsala | halaga ng danyos, presyo kung masira, "damage price" (English) | Maikli, kasya sa label ng field, at malinaw na bayad para sa pinsala. Saklaw rin ang pagkawala sa paliwanag ng bawat string. Hindi ginamit ang "deposito", "garantiya" o "piyansa" dahil walang hinahawakang pera ang site. Ang "the damage price applies" ay isinalin na "may bisa (na) ang bayad-pinsala" para maiwasan ang ulit na "bayaran ang bayad". |
| lender | nagpapahiram | may-ari, nagpahiram | Natural at walang tono ng bangko. Iniwasan ang "nagpapautang" at "kreditor" (pera ang dating). |
| borrower | nanghihiram | humihiram, humiram | "Nanghihiram" ang karaniwang naririnig sa usapan; tugma sa "nagpapahiram". |
| lend | magpahiram / ipahiram | magpahiram ng gamit | Karaniwang pandiwa. |
| borrow | manghiram / hiramin | humiram | "Manghiram" ang mas karaniwan sa usapan; "hiramin" kapag may layon ("Puwede nang hiramin"). |
| queue (pangngalan) | pila | listahan ng naghihintay, waitlist, queue | "Pila" ang salitang alam ng lahat; parang laro rin ("pila sa arcade"). |
| queue (pandiwa) / Queue it / queue up / Join the queue | pumila | sumali sa pila, magpalista | Isang salita, natural, at maikli para sa button at tab. |
| pre-alpha | pre-alpha (hindi isinasalin) | maagang bersyon, early access | English ang badge; sa prosa, ipinapaliwanag bilang "maagang bersyon". |
| gear | gamit | kagamitan, gear, kasangkapan | "Gamit" ang pinakanatural at saklaw ang lahat ng uri. Kapag iisang bagay, "item" (karaniwan sa mga app sa Pilipinas). Ang "kasangkapan" ay para sa "tools" lang. |
| listing | listing | post, paskil, alok | "Listing" ang ginagamit sa mga buy-and-sell app sa Pilipinas. Ang "post" ay parang social media; ang "paskil" ay pormal at bihira. |
| list (pandiwa) / List your gear | i-list / mag-list / "I-list ang gamit mo" | i-post, ilagay, ialok | Tugma sa "listing". Karaniwang Taglish na anyo ng pandiwa. (Hanggang 2026-10-31, "Mag-list" ang ikatlong tab; "Pagpapahiram" na ito ngayon, seksyon 18.2 at 30.1.) |
| loan / lending library | hiraman (isang loan) / pahiraman (ang library) | pautang, utang, aklatan ng gamit | "Hiraman" ang isang partikular na pagpapahiram ("Tapos na ang hiramang ito"); "pahiraman" ang serbisyo mismo. Iniwasan ang "pautang" dahil pera ang dating. |
| catalogue | katalogo | koleksyon, listahan ng gamit | Karaniwan at malinaw na baybay sa Filipino. |
| handoff | abutan | meetup, pag-aabot, turnover | "Abutan" ang mismong pag-abot ng gamit, saklaw ang pagkuha at pagbabalik. Ang "meetup" ay karaniwan sa buy-and-sell pero tumutukoy sa pagkikita, hindi sa pag-abot. Kaugnay: "naiabot" para sa "handed off". |
| Returned OK | Naibalik nang maayos | Maayos na naibalik, OK ang balik | Malinaw; mas mahaba kaysa sa English. |
| Damaged or lost | Nasira o nawala | Sira o nawala, May pinsala o nawala | Parehong pandiwang naganap na, magkatugma ang anyo. |
| the arcade (inalis noong 2026-12-25) | — | — | Mula nang maging Lanaut ang pangalan, hindi na ginagamit ang "the arcade": "Join Lanaut" (Sumali sa Lanaut) na ang dating "Join the arcade", at hindi isinasalin ang Lanaut. |
| Report | I-report (button), report (pangngalan) | Isumbong, Iulat, Mag-flag | "I-report" ang gamit ng mga pangunahing app sa Pilipinas. Ang "isumbong" ay parang bata; ang "iulat" ay pormal. Para na lang sa mapang-abuso, hindi ligtas, o pekeng listing at user ang I-report ngayon, at bagay pa rin dito ang "I-report"; may hiwalay nang "Magpadala ng feedback" para sa mga bug at ideya (seksyon 19). |
| Send feedback / feedback | Magpadala ng feedback (label ng entry, pamagat ng dialog, button), feedback (pangngalan, hal. "Naipadala na ang feedback mo") | Magbigay ng puna, Ipadala ang feedback, Mag-feedback, Puna | Karaniwang loanword sa mga app sa Pilipinas ang "feedback", at malinaw na iba ito sa "I-report", kaya hindi mapagkakamalang para sa pang-aabuso. Sumusunod sa anyong "Mag-..." ng ibang label (Mag-browse, Mag-list). Ang "puna" ay ginamit lang sa prosa ("mga puna mo") at hindi bilang label, dahil puwede itong mangahulugang pintas. Ang uri ng feedback: Bug / Ideya / Iba pa. |
| Me (bottom bar) | Ako | Profile, Akin, Account ko | Maikli at direktang salin, kasya sa tab. Ang "Profile" ay karaniwan din; pero may "Profile at account" na sa subline ng Settings sa 18.3. |
| Repeat (sa tagline) | Isa pang round. | Ulitin., Isa pang laro., Ulit-ulitin. | Parang sinasabi ng gamer: "isa pang round". Isang loanword lang; hindi buong Taglish na pangungusap. "Ulitin." kung gusto ng purong Filipino. |
| address form (you) | UI: impormal na ka / mo / ikaw, walang "po / opo". Seksyon 8 (/terms) at 15 (privacy): pormal na kayo / ninyo / inyo | UI: magalang na "po / opo" o pormal na "kayo / ninyo / inyo". Legal: "po" sa bawat pangungusap, o impormal na ka / mo | Bagay ang impormal sa tono ng laro at karaniwan sa mga consumer app. Para sa magalang na tono sa UI nang walang "po", ginagamit ang unlaping "paki-" (Pakilagay, Pakisubukan). Napagpasyahan ng user na pormal ang mga legal na page (seksyon 8 at 15) sa lahat ng wika: ang mga ito ay tuntunin at abiso tungkol sa personal na data, kaya magalang at pormal na pananalita ang inaasahan. Sa nakasulat na pormal na Filipino (hal. mga privacy notice at tuntunin), ang magalang na "kayo / ninyo / inyo" ang karaniwang anyo; ginagamit lang ang "po" kung saan natural ito sa tuwirang paanyaya ("makipag-ugnayan po kayo sa amin"), dahil nagiging pasalita at mabigat basahin kung nasa bawat pangungusap. Ang mga utos na walang panghalip (Suriin, Gamitin, Maging) ay neutral at hindi binago. |
| Mga English loanword sa UI | email, password, account, link, spam, request, item, user, settings, profile, display name, bio, ads, non-profit, feedback, bug | koreo / liham, hudyat, kahilingan, gumagamit, mga setting, pangalang ipapakita, patalastas | Ito ang talagang nakikita at sinasabi ng mga Pilipino sa mga app. Purong Filipino ang mga pangungusap at pandiwa sa paligid ng mga ito. |
| analytics / Web Analytics (seksyon 15) | analytics (hal. "mga provider ng hosting at analytics", "data ng analytics"); "Vercel Web Analytics" ay pangalan ng produkto at hindi isinasalin | pagsusuri ng trapiko, estadistika ng pagbisita, analitika | Karaniwang loanword sa tech na pagsusulat sa Pilipinas, at tugma sa pangalan ng produkto. Ang "estadistika" ay ginamit lang para sa "statistics" ("pinagsama-samang estadistika"). Ang "analitika" ay bihirang makita. |
| cookies (seksyon 15) | cookies (hindi isinasalin; "third-party cookies", "cross-site tracking" na may paliwanag sa panaklong) | mga cookie, cookie file | Ginamit na ang "cookies" sa naunang bersyon ng seksyon 15 at sa tala ng abogado ("cookie notice"). Walang karaniwang salin sa Filipino. |
| hash (seksyon 15) | hash (hindi isinasalin) | kodigong hash, pinaghalong code, hash value | Pinananatili ng tech na pagsusulat sa Filipino ang "hash"; ang anumang salin ay hindi kilala at puwedeng makalito sa legal na teksto. |
| Appearance (seksyon 24) | Hitsura | Itsura, Anyo, Display, Tema | Karaniwang salin sa mga setting ng phone at tugma sa paliwanag na "kung ano ang hitsura ng site". Ang "Display" ay mas para sa screen mismo (liwanag, laki ng teksto). |
| theme / dark mode (seksyon 24) | tema / madilim na tema | dark mode, madilim na mode | "Tema" ang karaniwang salita; "madilim na tema" ang natural na anyo sa Filipino. Ginagamit pa rin ng marami ang "dark mode" sa usapan. |
| System / Light / Dark (seksyon 24) | System / Maliwanag / Madilim | Sistema, Ayon sa device, Default ng system / Light / Dark | Maiikling salita na kasya sa radio group at sa "Tema: {theme}" (inalis ang "Theme: {theme}" noong 2026-11-01 kasama ng button sa header sa desktop at ibinalik sa parehong araw para sa menu ng tema sa footer). Pinanatili ang "System" bilang loanword; bihirang gamitin ang "Sistema" sa mga setting ng app. |

## Mga tanong na kailangan ng koordinasyon o suporta sa code (tala ng tagasalin)

1. **"[message removed]"** (naayos na noong 2026-11-05): Isinusulat pa rin ng database (`supabase/05-messages-and-deletion.sql`) ang English na literal na `[message removed]` bilang laman ng mga mensahe ng binurang user, pero mula sa messages batch, hindi na ipinapakita ng code ang naka-store na text: ipinapakita nito ang key na "[message removed]" sa diksiyonaryo, na isinalin bilang "[inalis ang mensahe]". Ginagamit ng seksyon 15 at 17.7 at ng privacy page ang saling ito.
2. **Salitang pangkumpirma na DELETE:** Pinanatili ang English na `DELETE` dahil eksaktong string na ito ang hinahanap ng code. Kung gusto mong mag-type ang mga user ng "BURAHIN", kailangan ng suporta sa code.
3. **Format ng {left} at {amount}:** Sa Filipino, hindi nagbabago ang anyo ng pangngalan sa singular at plural ("1 oras", "5 oras", "2 araw"), kaya walang plural rule para sa mga ito. Pero kailangang i-format ng code ang tagal sa Filipino (hindi "5 hours") at ang halaga ayon sa lokal na pera (hal. "₱500" o ang currency ng site). Para sa {n} at {amount}, gumamit ng digit, hindi ng salita.
4. **{listing / user}:** Dalawang buong pangungusap ang kailangan sa Filipino, hindi pagdudugtong: "I-report ang listing na ito" / "I-report ang user na ito". Nasa dulo ang "na ito", kaya hindi puwedeng basta idugtong ang salita sa harap.
5. **Petsa ng tuntunin at privacy:** "Oct 19, 2026" ang nasa copy-en.md ngayon, at iyon ang ginamit sa salin ("Oktubre 19, 2026"). May naunang bersyon na may taong 2025 na mukhang typo; kung magbago ulit ang petsa sa English, kailangang i-update ito rito. Pakikumpirma sa may-ari. Update (2026-10-20): "Oct 20, 2026" na ang dalawang petsa sa English at naka-sync na ang salin; pansamantalang petsa pa rin ito na papalitan ng totoong petsa ng paglalathala bago ilunsad (tingnan ang TODO sa seksyon 8 at 15).
6. **Bisa ng legal na teksto ayon sa wika:** Kung sabay na umiiral ang English at Filipino na bersyon ng mga tuntunin, ang abogado ang magpapasya kung alin ang masusunod. Walang idinagdag na sugnay tungkol dito ang salin. Kung may mga user sa Pilipinas, ang abogado rin ang magpapasya kung anong lokal na batas ang sumasaklaw. Update (2026-10-20): Nagpasya ang user na magpakita ang isinaling mga pahina ng tuntunin at privacy ng paalala na hindi opisyal ang salin at ang bersyong English ang masusunod (nasa docs/i18n-legal-notice.md ang wording). Ang abogado pa rin ang magpapasya kung may inaasahang legal na epekto ito sa bawat bansa.
7. **Mga marker sa paligid ng placeholder:** Gumagamit ang Filipino ng "si / ni / kay" bago ang pangalan ng tao ("Minarkahan ni {Lender}", "kasama si {Name}", "Pinadalhan ka ni {Name}"). Tama ito kung pangalan ng tao ang {Lender} at {Name}; kung minsan ay "Binurang account" o iba pang pangkalahatang label ang lalabas, magiging alanganin ang "ni". Iniwasan din ang pagdikit ng linker na "-ng" sa placeholder; ginamit ang hiwalay na "na" ("bayad-pinsala na {amount}").
8. **Haba ng teksto:** Karaniwang 20% hanggang 40% na mas mahaba ang Filipino kaysa sa English. Suriin sa screen ng phone ang mga button at maiikling label, lalo na ang "Naibalik nang maayos", "Ipadala ulit ang email", "Simulang mag-browse", "Burahin ang account ko", at ang tab na "Mag-browse" sa bottom bar (alternatibo kung masikip: "Browse" o "Hanap").
9. **Walang kasarian ang panghalip:** Neutral sa kasarian ang "siya / niya / kanya", kaya walang problema sa gender agreement sa {Lender} at {Name}.
10. **Spelling ng mga loanword na may unlapi:** Ginamit ang gitling sa pagitan ng unlapi at English na salita (i-list, mag-list, mag-sign in, na-save, i-report, nagli-list, nagre-request). Pareho dapat ang istilong ito sa buong UI.

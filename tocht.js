/* Het spoor in de mist: acht speurtochten met één maker.
   Elke tocht: briefje lezen, route lopen, meten, raadsel, en dan met de aanwijzingen het dier vinden.
   De volgorde van DIEREN nooit wijzigen: de opgeslagen voortgang hangt eraan. */
(() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), K = l => l[R(0, l.length - 1)];
const schud = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hoofd = s => s[0].toUpperCase() + s.slice(1);
const PLEK = { molen: ['de molen', 'molen'], hooischuur: ['de hooischuur', 'hooischuur'], silo: ['de silo', 'silo'], vijver: ['de vijver', 'vj_vijver'], boom: ['de grote boom', 'bh_boom'], bakkerij: ['de bakkerij', 'bakkerij'], tractor: ['de tractor', 'tractor'], brievenbus: ['de brievenbus', 'brievenbus'], marktkraam: ['de marktkraam', 'marktkraam'] };
/* brief: titel, beginplek, tekst, m = vraag in gewone taal, h = vraag waarbij je zelf moet nadenken (goede antwoord eerst), slot
   raadsels: m en h, steeds [raadsel, goede antwoord, drie andere, uitleg]
   meet: welke meetopdrachten bij dit dier passen */
const DIEREN = [
  { k: 'koe', naam: 'Bella', wie: 'koe Bella', meet: ['mand', 'melk', 'klok'], brieven: [
    { titel: 'De lege stal', plek: 'molen', tekst: 'Vanmorgen was de stal leeg. Bella was weg. Ik droeg gisteravond twee emmers melk. In elke hand één. Het hek bleef achter mij open staan. Bij de molen vond ik haar bel in het gras.', m: ['Hoe kon Bella weglopen?', 'Het hek stond open.', 'Iemand nam haar mee.', 'Ze sprong over een sloot.', 'De stal was kapot.'], h: ['Waarom deed Lisa het hek niet dicht?', 'Ze had geen hand vrij.', 'Het waaide te hard.', 'Het hek was kapot.', 'Bella stond ertegenaan.'], slot: 'Bella staat rustig te herkauwen. Haar bel mag weer om.' },
    { titel: 'De hoed van stro', plek: 'bakkerij', tekst: 'Op de toonbank van de bakker lag mijn nieuwe hoed van stro. Nu is hij weg. Er liggen alleen nog wat strootjes op de grond. De bakker hoorde iemand kauwen. Hij zag nog net een staart met een kwast.', m: ['Wat is er weg?', 'een hoed', 'een brood', 'een emmer', 'een kwast'], h: ['Wat is er waarschijnlijk met de hoed gebeurd?', 'Bella heeft hem opgegeten.', 'De wind nam hem mee.', 'De bakker heeft hem verkocht.', 'Lisa zette hem op.'], slot: 'Bella heeft nog één strootje in haar mond. De hoed was heerlijk.' }],
    m: [['Ik heb heel veel tanden, maar ik bijt nooit. Ik ga door je haar. Wat ben ik?', 'een kam', 'een muts', 'een spiegel', 'een elastiek', 'Een kam heeft tanden om je haar glad te maken.'], ['Hoe meer ik droog, hoe natter ik word. Wat ben ik?', 'een handdoek', 'de zon', 'een paraplu', 'een föhn', 'Een handdoek droogt jou af en wordt daar zelf nat van.'], ['Ik heb vier poten en een rug, maar ik kan niet lopen. Wat ben ik?', 'een stoel', 'een tafel', 'een ezel', 'een lamp', 'Een stoel heeft poten en een rugleuning. Een tafel heeft geen rug.']],
    h: [['Ik heb steden zonder huizen. Ik heb bossen zonder bomen. Ik heb zeeën zonder water. Wat ben ik?', 'een landkaart', 'een woestijn', 'een schip', 'een oerwoud', 'Op een landkaart zie je alles, maar niets is echt.'], ['Zes koeien staan in de wei. Ze lopen allemaal weg, op vier na. Hoeveel koeien staan er nog?', '4', '2', '6', '10', 'Op vier na betekent: vier lopen er niet weg.'], ['Hoe meer je van mij weghaalt, hoe groter ik word. Wat ben ik?', 'een gat', 'een taart', 'een berg zand', 'een sneeuwpop', 'Schep je zand uit een gat, dan wordt het gat groter.']] },
  { k: 'schaap', naam: 'Wolle', wie: 'schaap Wolle', meet: ['afdruk', 'stap', 'mand'], brieven: [
    { titel: 'Scheerdag', plek: 'hooischuur', tekst: 'Vandaag scheer ik de schapen. Wolle heeft daar geen zin in. Hij hoorde de machine zoemen en weg was hij. Vorig jaar zat hij onder het stro. Toen moest hij niezen en had ik hem meteen. Bij de hooischuur hangt nu een pluk wol.', m: ['Waarom verstopt Wolle zich?', 'Hij wil niet geschoren worden.', 'Hij is bang voor stro.', 'Hij heeft honger.', 'Hij is verkouden.'], h: ['Hoe vond Lisa hem vorig jaar?', 'Ze hoorde hem niezen.', 'Ze zag een pluk wol.', 'Ze hoorde de machine.', 'Ze struikelde over hem.'], slot: 'Wolle zucht. Hij krijgt straks een sjaal van zijn eigen wol.' },
    { titel: 'De kaart van ver', plek: 'brievenbus', tekst: 'Vandaag kwam er een kaart van achter de heuvel. Er stond op: Het gras is hier zo groen. Kom je ook? Kus van je zus. Wolle las de kaart drie keer. Toen pakte hij zijn sjaal. De kaart ligt nog bij de brievenbus.', m: ['Van wie is de kaart?', 'van de zus van Wolle', 'van Lisa', 'van de postbode', 'van de bakker'], h: ['Waarom ging Wolle weg?', 'Hij wil naar zijn zus.', 'Hij wil een kaart kopen.', 'Hij zoekt zijn sjaal.', 'Hij is boos op Lisa.'], slot: 'Wolle was verdwaald. Morgen brengt Lisa hem naar zijn zus.' }],
    m: [['Ik heb een hals, maar geen hoofd. Ik heb twee armen, maar geen handen. Wat ben ik?', 'een trui', 'een broek', 'een want', 'een muts', 'Een trui heeft een hals en twee mouwen.'], ['Wat is zwaarder: een kilo wol of een kilo stenen?', 'even zwaar', 'de wol', 'de stenen', 'dat weet je niet', 'Een kilo is een kilo. De berg wol is alleen veel groter.'], ['Ik ben wit en val zacht uit de lucht. In je hand word ik water. Wat ben ik?', 'een sneeuwvlok', 'een veer', 'een wolk', 'een druppel', 'Een sneeuwvlok smelt in je warme hand.']],
    h: [['Ik reis de hele wereld rond, maar ik blijf in mijn hoekje. Wat ben ik?', 'een postzegel', 'een vliegtuig', 'een koffer', 'een wereldbol', 'Een postzegel plakt in de hoek van een brief.'], ['Je loopt een donkere schuur in met één lucifer. Er staan een kaars, een lamp en een kachel. Wat steek je als eerste aan?', 'de lucifer', 'de kaars', 'de lamp', 'de kachel', 'Zonder brandende lucifer krijg je de rest niet aan.'], ['Het is van jou, maar anderen gebruiken het vaker dan jij. Wat is het?', 'je naam', 'je bed', 'je tandenborstel', 'je rugzak', 'Anderen roepen jouw naam. Zelf zeg je hem bijna nooit.']] },
  { k: 'varken', naam: 'Knor', wie: 'varken Knor', meet: ['stap', 'mand', 'afdruk'], brieven: [
    { titel: 'De grote plas', plek: 'tractor', tekst: 'Het regende de hele nacht. De dieren bleven vanmorgen binnen, want ze houden niet van natte poten. Maar Knor zag modder. Hij piepte van blijdschap en rende naar buiten. De spetters zitten tot op het stuur van de tractor.', m: ['Waarom was Knor zo blij?', 'Er was modder.', 'Hij kreeg eten.', 'Hij was jarig.', 'Hij mocht rijden.'], h: ['Waarom bleven de andere dieren binnen?', 'Buiten was het nat.', 'Ze sliepen nog.', 'Ze waren bang voor Knor.', 'De deur zat op slot.'], slot: 'Knor is bruin van kop tot staart. Hij ligt te snurken in de modder.' },
    { titel: 'De verdwenen taart', plek: 'marktkraam', tekst: 'Vanmorgen stonden er twaalf worteltaarten op de kraam. Nu zijn het er elf. De taart van de onderste plank is weg. Hoger is alles er nog. Op het kleed zit een ronde afdruk van een natte neus.', m: ['Hoeveel taarten zijn er weg?', '1', '2', '11', '12'], h: ['Waarom is juist de onderste taart weg?', 'De dief kan niet hoger komen.', 'De onderste taart was het mooist.', 'Hoger stonden geen taarten.', 'De onderste taart viel om.'], slot: 'Knor heeft kruimels op zijn neus. Hij kijkt alsof hij van niets weet.' }],
    m: [['Ik word steeds kleiner, maar jij wordt schoner. Wat ben ik?', 'een stuk zeep', 'een handdoek', 'een kraan', 'een bad', 'Een stuk zeep slijt elke keer dat je je wast.'], ['Ik ben een varken, maar ik knor nooit. Ik eet alleen munten. Wat ben ik?', 'een spaarvarken', 'een wild zwijn', 'een biggetje', 'een cavia', 'In een spaarvarken bewaar je je geld.'], ['Schijnt de zon, dan loop ik met je mee. In het donker ben ik weg. Wat ben ik?', 'je schaduw', 'je fiets', 'je hond', 'je jas', 'Zonder licht heb je geen schaduw.']],
    h: [['Ben ik schoon, dan ben ik zwart. Ben ik vies, dan ben ik wit. Wat ben ik?', 'een krijtbord', 'een zebra', 'een sneeuwpop', 'een laken', 'Op een zwart bord schrijf je met wit krijt.'], ['Een houten emmer zit vol water. Wat maak je in de emmer, zodat hij lichter wordt?', 'een gat', 'een golf', 'een ijsblok', 'een knoop', 'Door een gat loopt het water eruit.'], ['Zeg mijn naam en ik ben meteen weg. Wat ben ik?', 'de stilte', 'de nacht', 'een raam', 'een droom', 'Zodra je iets zegt, is het niet meer stil.']] },
  { k: 'kat', naam: 'Tijger', wie: 'kat Tijger', meet: ['klok', 'afdruk', 'route'], brieven: [
    { titel: 'De natte kat', plek: 'boom', tekst: 'Tijger moest vandaag in bad. Dat vond hij vreselijk. Hij was al half nat toen hij door het raam sprong. In de grote boom zitten nieuwe krassen. Eronder liggen druppels. Toch heeft het vandaag niet geregend.', m: ['Waarvoor vluchtte Tijger?', 'voor het bad', 'voor een hond', 'voor de regen', 'voor de haan'], h: ['Waar komen de druppels vandaan?', 'uit de vacht van Tijger', 'uit een wolk', 'uit de vijver', 'uit een emmer'], slot: 'Tijger likt zijn poot. Zo word je ook schoon, vindt hij.' },
    { titel: 'Het lege bord', plek: 'vijver', tekst: 'Ik ving vandaag één vis. Ik legde hem op een bord bij de vijver. Daarna deed ik mijn laarzen uit. Toen ik terugkwam, was het bord leeg en blinkend schoon. Er lag een oranje haar naast. Een eend heeft geen haren.', m: ['Wat lag er eerst op het bord?', 'een vis', 'een haar', 'een laars', 'een ei'], h: ['Waarom schrijft Lisa iets over een eend?', 'De eend kan het niet gedaan hebben.', 'De eend heeft haar geholpen.', 'De eend was de dief.', 'De eend is ook weg.'], slot: 'Tijger ligt met een dikke buik in de zon.' }],
    m: [['Ik heb wel 21 ogen, maar ik zie niets. Wat ben ik?', 'een dobbelsteen', 'een spin', 'een bril', 'een uil', '1 + 2 + 3 + 4 + 5 + 6 is samen 21.'], ['Ik heb een staart en ik vlieg. Jij houdt mij vast aan een touw. Wat ben ik?', 'een vlieger', 'een vogel', 'een vliegtuig', 'een vleermuis', 'Een vlieger vliegt op de wind, met een staart eraan.'], ['Ik loop dag en nacht, maar ik blijf altijd aan de muur hangen. Wat ben ik?', 'een klok', 'een spin', 'een jas', 'een kat', 'Een klok loopt, maar hij gaat nergens heen.']],
    h: [['Ik ben lichter dan een veer. Toch kan de sterkste man mij geen uur vasthouden. Wat ben ik?', 'zijn adem', 'een blad', 'een ballon', 'een pluisje', 'Je kunt je adem maar even inhouden.'], ['In elke hoek van een schuur zit een kat. Elke kat ziet drie andere katten. De schuur heeft vier hoeken. Hoeveel katten zijn er?', '4', '7', '12', '16', 'Er zijn vier hoeken met elk één kat. Ze zien steeds dezelfde katten.'], ['Drie katten vangen samen drie muizen in drie minuten. Hoe lang doen zes katten over zes muizen?', '3 minuten', '6 minuten', '1 minuut', '12 minuten', 'Elke kat vangt één muis in drie minuten. Dat doen ze tegelijk.']] },
  { k: 'kikker', naam: 'Kwaak', wie: 'kikker Kwaak', meet: ['stap', 'route', 'melk'], brieven: [
    { titel: 'Tellen tot tien', plek: 'vijver', tekst: 'Kwaak telde hardop tot tien. Nu moet je mij zoeken, riep hij. Dat klopt niet, zei Kees. Wie telt, moet zelf gaan zoeken. Maar Kwaak was al weg. Op de rand van de vijver zitten natte plekjes, ver uit elkaar.', m: ['Welk spel deed Kwaak?', 'verstoppertje', 'tikkertje', 'memory', 'voetbal'], h: ['Waarom zitten de natte plekjes ver uit elkaar?', 'Kwaak maakt grote sprongen.', 'Kwaak telt heel langzaam.', 'Het regent een beetje.', 'De vijver is erg diep.'], slot: 'Kwaak springt tevoorschijn. Nu wil hij nog een keer.' },
    { titel: 'Het lied in de nacht', plek: 'silo', tekst: 'Kwaak zong vannacht van negen tot drie uur. De haan kon er niet van slapen. Zing maar ergens anders, bromde hij. Kwaak pakte zijn koffertje. Nu is het stil en ik mis zijn lied. Bij de silo hoorde ik zacht gekwaak.', m: ['Waarom ging Kwaak weg?', 'De haan klaagde over zijn lied.', 'Hij ging op vakantie.', 'Zijn stem was weg.', 'Lisa stuurde hem weg.'], h: ['Hoe denkt Lisa over het zingen?', 'Ze vindt het fijn.', 'Ze vindt het te hard.', 'Ze heeft het nooit gehoord.', 'Ze vindt het vals.'], slot: 'De haan zegt sorry. Kwaak mag weer zingen, maar wel tot tien uur.' }],
    m: [['Ik zit vol gaten, maar ik houd toch water vast. Wat ben ik?', 'een spons', 'een zeef', 'een net', 'een kaas', 'Een spons zuigt water op in al zijn gaatjes.'], ['Drie kikkers zitten op een blad. Eén kikker wil in het water springen. Hoeveel kikkers zitten er op het blad?', '3', '2', '1', '0', 'Hij wil springen, maar hij heeft het nog niet gedaan.'], ['Ik word nat, zodat jij droog blijft. Wat ben ik?', 'een paraplu', 'een handdoek', 'een zwembroek', 'een spons', 'De regen valt op de paraplu en niet op jou.']],
    h: [['Ik heb een bed, maar ik slaap nooit. Ik loop altijd door, maar ik heb geen benen. Wat ben ik?', 'een rivier', 'een baby', 'een klok', 'een slak', 'De bodem waar een rivier door stroomt, heet het bed.'], ['Een kikker zit in een put van 5 meter diep. Overdag klimt hij 3 meter. In de nacht zakt hij 2 meter. Op welke dag is hij eruit?', 'dag 3', 'dag 5', 'dag 4', 'dag 2', 'Na dag 1 zit hij op 1 meter, na dag 2 op 2 meter. Op dag 3 klimt hij 3 meter en is hij boven.'], ['Een plant in de vijver wordt elke dag twee keer zo groot. Op dag 10 is de vijver vol. Op welke dag was hij half vol?', 'dag 9', 'dag 5', 'dag 8', 'dag 2', 'Van dag 9 naar dag 10 wordt de plant twee keer zo groot. Dus op dag 9 was het de helft.']] },
  { k: 'eend', naam: 'Dobber', wie: 'eend Dobber', meet: ['melk', 'klok', 'stap'], brieven: [
    { titel: 'Geen kruimels', plek: 'bakkerij', tekst: 'Elke ochtend gooit de bakker kruimels voor zijn deur. Dobber staat dan al klaar. Vandaag was de bakkerij dicht. Er hing een briefje: Morgen ben ik er weer. Maar Dobber kan niet lezen. Hij wachtte een uur en waggelde toen weg.', m: ['Waarom waren er geen kruimels?', 'De bakkerij was dicht.', 'Het brood was op.', 'Dobber was te laat.', 'De haan was eerst.'], h: ['Waarom bleef Dobber zo lang wachten?', 'Hij wist niet dat de bakker weg was.', 'Hij wilde het briefje lezen.', 'Hij had geen honger.', 'Hij was verdwaald.'], slot: 'Dobber krijgt een handje graan van Lisa. Nu kan hij wel tot morgen wachten.' },
    { titel: 'De nieuwe zwemmer', plek: 'brievenbus', tekst: 'Morgen is de zwemwedstrijd. Dobber wint altijd. Maar in de brievenbus lag een briefje van een zwaan. Ik doe ook mee, schreef hij. Wat een lange nek heeft hij, fluisterde Dobber. Zijn snavel trilde. Daarna zag niemand hem meer.', m: ['Wie doet er morgen nog meer mee?', 'een zwaan', 'een kikker', 'een vis', 'een haan'], h: ['Hoe voelt Dobber zich?', 'zenuwachtig', 'trots', 'slaperig', 'verveeld'], slot: 'Lisa zegt: meedoen is genoeg. Dobber haalt diep adem en knikt.' }],
    m: [['Je moet mij eerst breken voordat je mij kunt bakken. Wat ben ik?', 'een ei', 'een brood', 'een vis', 'een taart', 'Een ei zit in een schaal. Die breek je eerst.'], ['Ik val heel vaak, maar ik heb nooit pijn. Ik laat plassen achter. Wat ben ik?', 'de regen', 'de wind', 'de zon', 'een baby', 'Regen valt uit de wolken en maakt plassen.'], ['Ik heb twee vleugels, maar geen veren. In mijn buik zitten mensen. Wat ben ik?', 'een vliegtuig', 'een eend', 'een bus', 'een vlinder', 'In een vliegtuig reizen mensen door de lucht.']],
    h: [['Eén eend zwemt voor twee eenden. Eén eend zwemt achter twee eenden. Eén eend zwemt tussen twee eenden. Hoeveel eenden zijn er minstens?', '3', '5', '6', '9', 'Ze zwemmen op een rij. Dan klopt het met drie eenden.'], ['Als de regen omlaag komt, ga ik omhoog. Wat ben ik?', 'een paraplu', 'een druppel', 'een regenton', 'een laars', 'Zodra het regent, steek je de paraplu op.'], ['Aan een boot hangt een ladder. Eén trede is onder water. Het water stijgt drie treden. Hoeveel treden zijn nu onder water?', '1', '4', '3', '0', 'De boot drijft. Hij gaat met het water mee omhoog.']] },
  { k: 'haan', naam: 'Kukel', wie: 'haan Kukel', meet: ['klok', 'route', 'mand'], brieven: [
    { titel: 'De stille ochtend', plek: 'hooischuur', tekst: 'Vanmorgen bleef het stil. Iedereen sliep tot negen uur, ik ook. De koe stond te loeien, want haar uier was vol. Kukel is zijn stem kwijt en schaamt zich. Bij de hooischuur ligt een half snoepje voor zijn keel.', m: ['Waarom bleef het zo stil?', 'Kukel was zijn stem kwijt.', 'Kukel had vakantie.', 'De wekker was kapot.', 'Het was nog nacht.'], h: ['Waarom loeide de koe?', 'Ze was nog niet gemolken.', 'Ze zocht haar stem.', 'Ze wilde slapen.', 'Ze lustte een snoepje.'], slot: 'Kukel krijgt thee met honing. Morgen kraait hij weer.' },
    { titel: 'De haan van goud', plek: 'molen', tekst: 'Op het dak van de molen staat een nieuwe haan. Hij is van goud en draait met de wind mee. Kukel keek de hele dag omhoog. Hij zegt niets terug, bromde hij. Iedereen vindt hem mooi. Toen liep Kukel weg, met zijn kop omlaag.', m: ['Wat is er nieuw op de molen?', 'een haan van goud', 'een rood dak', 'een vlag', 'een bel'], h: ['Waarom zegt de haan op het dak niets terug?', 'Hij is niet echt.', 'Hij is boos op Kukel.', 'Hij slaapt.', 'Hij is te verlegen.'], slot: 'Lisa zegt: die gouden kan niet kraaien. Kukel zet trots zijn borst vooruit.' }],
    m: [['Een haan zit boven op een dak. Hij legt een ei. Naar welke kant rolt het ei?', 'er is geen ei', 'naar links', 'naar rechts', 'in de goot', 'Een haan legt geen eieren. Dat doet een kip.'], ['Ik maak je elke ochtend wakker, maar ik slaap zelf nooit. Ik sta naast je bed. Wat ben ik?', 'een wekker', 'een haan', 'een kussen', 'een knuffel', 'Een wekker gaat af op de tijd die jij kiest.'], ['Ik kom elke ochtend op, maar ik heb geen bed. Wat ben ik?', 'de zon', 'de haan', 'de bakker', 'de wekker', 'De zon komt op en gaat onder.']],
    h: [['Ik zit één keer in een minuut en twee keer in een moment. In een uur zit ik nooit. Wat ben ik?', 'de letter m', 'de letter e', 'de letter n', 'een seconde', 'Kijk naar de letters: minuut heeft één m, moment heeft er twee.'], ['Ik kom er altijd aan, maar ik ben er nooit. Wat ben ik?', 'morgen', 'gisteren', 'de zomer', 'de trein', 'Is het morgen, dan noem je het vandaag.'], ['Een haan kraait om 6 uur. Daarna kraait hij elk kwartier. Hoe vaak heeft hij gekraaid als het net 7 uur is en hij klaar is?', '5 keer', '4 keer', '3 keer', '6 keer', 'Om 6 uur, kwart over, half, kwart voor en 7 uur. Dat is vijf keer.']] },
  { k: 'ekster', naam: 'Kees', wie: 'Kees de ekster', meet: ['route', 'melk', 'klok'], brieven: [
    { titel: 'De zilveren ring', plek: 'marktkraam', tekst: 'Er zat kaas aan mijn handen. Daarom legde ik mijn ring even op de marktkraam. Nu is de ring weg. De kaas ligt er nog en het brood ook. Alleen wat glimt, is weg. Er ligt een zwarte veer met een blauwe gloed.', m: ['Waarom deed Lisa haar ring af?', 'Er zat kaas aan haar handen.', 'De ring was te klein.', 'Ze wilde hem verkopen.', 'Ze gaf hem aan Kees.'], h: ['Wat is er dan waarschijnlijk ook weg?', 'een blinkende lepel', 'een houten plank', 'een groene doek', 'een stuk brood'], slot: 'Kees zit op een berg glimmende spullen. De ring geeft hij netjes terug.' },
    { titel: 'De feestmuts', plek: 'boom', tekst: 'Kees is vandaag jarig. We deden alsof we dat niet wisten. Zo konden we hem verrassen. Maar Kees snapte dat niet. Hij vloog weg zonder iets te zeggen. De taart staat klaar. Onder de grote boom ligt zijn feestmuts, met een deuk erin.', m: ['Waarom deden ze alsof ze niets wisten?', 'Ze wilden Kees verrassen.', 'Ze waren het vergeten.', 'Ze waren boos op Kees.', 'De taart was op.'], h: ['Wat dacht Kees, denk je?', 'Iedereen is mij vergeten.', 'Wat een mooie taart.', 'Straks word ik verrast.', 'Morgen ben ik jarig.'], slot: 'Kees krijgt het grootste stuk taart. Niemand was hem vergeten.' }],
    m: [['Ik ben klein en van ijzer. Zonder mij blijf je buiten staan. Wat ben ik?', 'een sleutel', 'een lepel', 'een spijker', 'een munt', 'Met een sleutel maak je de deur open.'], ['Kijk in mij en je ziet iemand die je heel goed kent. Wat ben ik?', 'een spiegel', 'een kist', 'een boek', 'een laars', 'In een spiegel zie je jezelf.'], ['Ik heb een rug en heel veel bladen, maar ik ben geen boom. Wat ben ik?', 'een boek', 'een struik', 'een paard', 'een roos', 'De bladen van een boek zitten vast aan de rug.']],
    h: [['Je kunt mij alleen bewaren als je mij aan niemand geeft. Vertel je mij, dan ben ik weg. Wat ben ik?', 'een geheim', 'een grapje', 'een liedje', 'een vraag', 'Vertel je een geheim, dan is het geen geheim meer.'], ['De ring zit in één van drie kistjes. Rood: hier zit de ring. Blauw: hier zit de ring niet. Groen: de ring zit niet in rood. Maar één kistje spreekt de waarheid. Waar zit de ring?', 'in blauw', 'in rood', 'in groen', 'dat kan niet', 'Zit hij in blauw, dan liegen rood en blauw. Alleen groen is dan waar.'], ['Ik ga omhoog en omlaag, maar ik blijf altijd op mijn plek. Wat ben ik?', 'een trap', 'een lift', 'een bal', 'een ekster', 'Een trap loopt omhoog en omlaag, maar hij beweegt niet.']] },
];
const VOLGORDE = { tijs: [0, 3, 6, 1, 7, 2, 4, 5], finn: [7, 2, 5, 4, 0, 6, 3, 1] };
const STOPS = ['Het briefje', 'De route', 'Meten', 'Het raadsel', 'Gevonden?'];

/* ---------- opslag: gevonden (bits) . dag van laatste nieuwe dier . aantal tochten . goede antwoorden . keer per dier . laatste dag ---------- */
const nieuwSp = () => ({ m: 0, dag: 0, keer: 0, g: 0, per: DIEREN.map(() => 0), laatst: 0 });
const spTekst = s => (s.keer || s.g ? [s.m.toString(36), s.dag, s.keer, s.g, s.per.map(n => Math.min(35, n).toString(36)).join(''), s.laatst].join('.') : '');
function leesSp(t) {
  if (!t) return nieuwSp();
  const x = String(t).split('.'), g = i => Math.max(0, Math.floor(+x[i]) || 0);
  return { m: (parseInt(x[0], 36) || 0) & 255, dag: g(1), keer: g(2), g: g(3), per: DIEREN.map((_, i) => parseInt((x[4] || '')[i], 36) || 0), laatst: g(5) };
}
const gevonden = (s, i) => !!(s.m & (1 << i)), aantal = s => DIEREN.filter((_, i) => gevonden(s, i)).length;

/* ---------- tekenen ---------- */
const INKT = '#3d2a17', S = (w, h, inh, alt) => `<svg class="ts-svg" viewBox="0 0 ${w} ${h}" style="max-width:${Math.round(w * 1.25)}px" role="img" aria-label="${alt}">${inh}</svg>`;
const T = (x, y, t, m = 15, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${m}" font-weight="700" fill="${INKT}" ${extra}>${t}</text>`;
const L = (a, b, c, d, w = 2, k = INKT) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${k}" stroke-width="${w}" stroke-linecap="round"/>`;
const poot = (x, y, s = 1, d = 0) => `<g transform="translate(${x} ${y}) rotate(${d}) scale(${s})" fill="#7a4a26"><ellipse cx="0" cy="3" rx="5.4" ry="4.6"/><circle cx="-6" cy="-3" r="2.3"/><circle cx="-2.1" cy="-6" r="2.4"/><circle cx="2.1" cy="-6" r="2.4"/><circle cx="6" cy="-3" r="2.3"/></g>`;
const vak = (x, y) => 'ABCDE'[x] + (y + 1);
function kaart(t, o = {}) {
  const n = t.n, z = 60, r = 26, px = x => r + x * z, py = y => 2 + (n - 1 - y) * z; let s = '';
  for (let x = 0; x < n; x++) { s += T(px(x) + z / 2, n * z + 21, 'ABCDE'[x], 17); for (let y = 0; y < n; y++) s += `<rect x="${px(x)}" y="${py(y)}" width="${z}" height="${z}" fill="${(x + y) % 2 ? '#dff0c8' : '#eef8e0'}" stroke="#8a6b45" stroke-width="1.5"/>`; }
  for (let y = 0; y < n; y++) s += T(12, py(y) + z / 2 + 6, y + 1, 17);
  // mist op de lege vakken; elke stop wordt hij dunner
  if (o.mist) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (!t.dingen.some(d => d.x === x && d.y === y)) s += `<ellipse cx="${px(x) + 30}" cy="${py(y) + 32}" rx="26" ry="17" fill="#fff" opacity="${o.mist}"/><ellipse cx="${px(x) + 20}" cy="${py(y) + 24}" rx="14" ry="10" fill="#fff" opacity="${o.mist}"/>`;
  (o.spoor || []).forEach(([x, y], i, a) => { if (!i) return; const [vx, vy] = a[i - 1], w = Math.atan2(x - vx, y - vy) * 180 / Math.PI; [.35, .7, 1].forEach((d, k) => { if (d === 1 && i < a.length - 1) return; s += poot(px(vx + (x - vx) * d) + 30 + (k % 2 ? 5 : -5), py(vy + (y - vy) * d) + 30, 1, w); }); });
  t.dingen.forEach(d => { s += `<image href="assets/${PLEK[d.k][1]}.webp" x="${px(d.x) + 4}" y="${py(d.y) + 4}" width="${z - 8}" height="${z - 8}"/>`; });
  if (o.start) s += `<rect x="${px(t.start.x) + 2}" y="${py(t.start.y) + 2}" width="${z - 4}" height="${z - 4}" rx="6" fill="none" stroke="#c9631a" stroke-width="4"/>`;
  if (o.goed) s += `<rect x="${px(o.goed[0]) + 2}" y="${py(o.goed[1]) + 2}" width="${z - 4}" height="${z - 4}" rx="6" fill="none" stroke="#3f8a2a" stroke-width="5"/>`;
  if (o.tik) for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) { const d = t.dingen.find(q => q.x === x && q.y === y); s += `<rect class="ts-vak" data-vak="${vak(x, y)}" tabindex="0" role="button" aria-label="vak ${vak(x, y)}${d ? ', ' + PLEK[d.k][0] : ''}" x="${px(x)}" y="${py(y)}" width="${z}" height="${z}" fill="transparent"/>`; }
  let w = r + n * z + 4;
  if (o.roos) { const cx = w + 38, cy = 62; s += `<circle cx="${cx}" cy="${cy}" r="20" fill="#fff3d6" stroke="${INKT}" stroke-width="2"/><polygon points="${cx},${cy - 17} ${cx + 6},${cy} ${cx},${cy + 17} ${cx - 6},${cy}" fill="#c62828"/>` + T(cx, cy - 25, 'N') + T(cx + 29, cy + 5, 'O') + T(cx, cy + 37, 'Z') + T(cx - 29, cy + 5, 'W'); w += 78; }
  return S(w, n * z + 27, s, 'kaart van de boerderij').replace('role="img"', o.tik ? 'role="group"' : 'role="img"');
}

/* ---------- meetopdrachten: { tekst, svg, ant (getal) + eenheid, of keuze } ---------- */
const kies4 = (goed, fout) => ({ goed: String(goed), keuzes: schud([String(goed), ...[...new Set(fout.map(String))].filter(f => f !== String(goed)).slice(0, 3)]) });
const klokTijd = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(m % 60).padStart(2, '0')} uur`;
const klokWoord = m => { const u = (Math.floor(m / 60) + 11) % 12 + 1, v = u % 12 + 1, k = m % 60; return k === 0 ? `${u} uur` : k === 15 ? `kwart over ${u}` : k === 30 ? `half ${v}` : `kwart voor ${v}`; };
const MEET = {
  afdruk(d, niv) {
    const mm = niv < 2 ? 0 : niv < 4 ? 5 : R(1, 9), van = R(1, 3), len = R(3, 5) * 10 + mm, z = 34, x = c => 14 + c * z, a = x(van), b = x(van + len / 10); let s = '';
    s += `<rect x="4" y="66" width="${z * 10 + 20}" height="50" rx="5" fill="#ffe39a" stroke="${INKT}" stroke-width="2"/>`;
    for (let i = 0; i <= 100; i++) if (niv >= 2 || i % 10 === 0) s += L(x(i / 10), 67, x(i / 10), i % 10 ? (i % 5 ? 75 : 81) : 88, i % 10 ? 1 : 2);
    for (let i = 0; i <= 10; i++) s += T(x(i), 106, i, 15);
    const m = (a + b) / 2, h = b - a; s += `<g fill="#7a4a26"><ellipse cx="${a + h * .36}" cy="34" rx="${h * .36}" ry="20"/>${[12, 26, 42, 56].map((y, i) => `<ellipse cx="${b - (i % 3 ? h * .11 : h * .2)}" cy="${y}" rx="${h * .11}" ry="6.5"/>`).join('')}</g>` + `<g stroke-dasharray="4 4">${L(a, 8, a, 66, 1.5, '#c9631a')}${L(b, 8, b, 66, 1.5, '#c9631a')}</g>`;
    const cm = niv < 2;
    return { tekst: `In de modder staat een afdruk. Lisa legt haar liniaal eronder. Let op: de afdruk begint niet bij 0. Hoe lang is de afdruk?`, svg: S(z * 10 + 28, 120, s, 'een pootafdruk boven een liniaal'), ant: cm ? len / 10 : len, eenheid: cm ? 'cm' : 'mm', hint: `Kijk waar de afdruk begint en waar hij stopt. Tel alleen het stuk ertussen.${cm ? '' : ' Elk klein streepje is 1 mm.'}`, uitleg: `De afdruk loopt van ${van} tot ${String((van * 10 + len) / 10).replace('.', ',')}. Dat is ${cm ? len / 10 + ' cm' : len + ' mm'}.` };
  },
  mand(d, niv) {
    const st = niv < 2 ? 1 : .2, max = niv < 2 ? 20 : 5, groot = niv < 2 ? 5 : 1, w = niv < 2 ? K([6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18]) : K([1.2, 1.4, 1.6, 1.8, 2.2, 2.4, 2.6, 2.8, 3.2, 3.4, 3.6, 3.8]), P = (v, r) => { const h = (-130 + 260 * v / max) * Math.PI / 180; return [110 + r * Math.sin(h), 104 - r * Math.cos(h)]; }; let s = `<circle cx="110" cy="104" r="96" fill="#fff" stroke="${INKT}" stroke-width="4"/>`;
    for (let i = 0; i <= Math.round(max / st); i++) { const v = i * st, g = Math.abs(v / groot - Math.round(v / groot)) < 1e-6, [a, b] = P(v, 90), [c, e] = P(v, g ? 74 : 81); s += L(a, b, c, e, g ? 3 : 1.6); if (g) { const [p, q] = P(v, 59); s += T(p, q + 6, Math.round(v), 17); } }
    const [a, b] = P(w, 70); s += L(110, 104, a, b, 4, '#c62828') + `<circle cx="110" cy="104" r="7" fill="#c62828"/>` + T(110, 158, 'kg', 18);
    const g = Math.round(w * 1000), svg = S(220, 204, s, 'een weegschaal met een wijzer');
    if (niv < 2) return { tekst: `Lisa zet de mand met voer van ${d.naam} op de weegschaal. Hoeveel weegt de mand?`, svg, ant: w, eenheid: 'kg', hint: 'Zoek het getal vlak voor de wijzer. Elk streepje verder is 1 kg erbij.', uitleg: `De wijzer staat op ${w} kg.` };
    if (niv < 4) return { tekst: `Lisa zet de mand met voer van ${d.naam} op de weegschaal. Hoeveel gram weegt de mand?`, svg, ant: g, eenheid: 'gram', hint: 'Tussen twee getallen zitten 5 stukjes. Elk stukje is 200 gram.', uitleg: `De wijzer staat op ${String(w).replace('.', ',')} kg. Dat is ${g} gram.` };
    return { tekst: `Gisteren woog de mand met voer precies 5 kg. ${d.naam} heeft er stiekem van gegeten. Hoeveel gram is er op?`, svg, ant: 5000 - g, eenheid: 'gram', hint: `Lees eerst af wat de mand nu weegt. Elk klein stukje is 200 gram. Reken dan uit wat er van 5000 gram weg is.`, uitleg: `De mand weegt nog ${g} gram. 5000 − ${g} = ${5000 - g}.` };
  },
  klok(d, niv) {
    const stap = niv < 2 ? 15 : 5, nu = R(8 * 60 / stap, 11 * 60 / stap) * stap, oud = niv < 2 ? K([15, 30, 45]) : niv < 4 ? K([20, 25, 35, 40, 50]) : K([65, 75, 80, 95, 110]), w = nu - oud, f = niv < 2 ? klokWoord : klokTijd, h = m => m * Math.PI / 180, P = (g, r) => [100 + r * Math.sin(h(g)), 100 - r * Math.cos(h(g))]; let s = `<circle cx="100" cy="100" r="94" fill="#fff" stroke="${INKT}" stroke-width="4"/>`;
    for (let i = 0; i < 60; i++) { const [a, b] = P(i * 6, 90), [c, e] = P(i * 6, i % 5 ? 86 : 81); s += L(a, b, c, e, i % 5 ? 1 : 2.5); }
    for (let i = 1; i <= 12; i++) { const [a, b] = P(i * 30, 68); s += T(a, b + 6, i, 18); }
    const [a, b] = P(nu / 2, 42), [c, e] = P(nu % 60 * 6, 74); s += L(100, 100, a, b, 7) + L(100, 100, c, e, 4) + '<circle cx="100" cy="100" r="6" fill="#c62828"/>';
    const duur = niv < 2 ? { 15: 'een kwartier', 30: 'een half uur', 45: 'drie kwartier' }[oud] : `${oud} minuten`;
    return { tekst: `Het is ochtend en de klok wijst aan hoe laat het nu is. Het spoor is ${duur} oud. Hoe laat liep ${d.naam} hier?`, svg: S(200, 200, s, 'een klok met wijzers'), keuze: kies4(f(w), schud([f(nu + oud), f(w - stap), f(w + stap), f(w + 60)])), hint: `Lees eerst de klok. Tel dan ${duur} terug, niet vooruit.`, uitleg: `Het is nu ${f(nu)}. ${hoofd(duur)} terug is ${f(w)}.` };
  },
  melk(d, niv) {
    const st = niv < 2 ? 100 : 50, voor = R(niv < 2 ? 6 : 13, niv < 2 ? 10 : 19) * st, op = R(2, niv < 2 ? 5 : 11) * st + 0, na = voor - op, wat = { koe: 'water', kikker: 'vijverwater', eend: 'water', ekster: 'limonade' }[d.k] || 'water';
    const kan = (x, v, t) => { const y = q => 170 - q * .14; let s = `<rect x="${x}" y="${y(v)}" width="80" height="${170 - y(v)}" fill="#8fd0f2"/><path d="M${x} 22V170H${x + 80}V22" fill="none" stroke="${INKT}" stroke-width="4"/>`; for (let q = 0; q <= 1000; q += st) { const g = q % (niv < 2 ? 200 : niv < 4 ? 200 : 500) === 0; if (q) { s += L(x + 2, y(q), x + (g ? 26 : 14), y(q), g ? 2.5 : 1.5); if (g) s += `<text x="${x - 6}" y="${y(q) + 5}" text-anchor="end" font-size="13" font-weight="700" fill="${INKT}">${q}</text>`; } } return s + T(x + 40, 192, t, 15); };
    return { tekst: `${d.naam} had dorst. Links zie je hoeveel ${wat} er eerst in de kan zat. Rechts zie je wat er nu nog in zit. Hoeveel milliliter is er op?`, svg: S(290, 200, kan(48, voor, 'eerst') + kan(190, na, 'nu'), 'twee maatkannen met streepjes'), ant: op, eenheid: 'ml', hint: `Lees beide kannen af. Elk streepje is ${st} ml. Trek ze dan van elkaar af.`, uitleg: `Eerst ${voor} ml, nu ${na} ml. ${voor} − ${na} = ${op}.` };
  },
  stap(d, niv) {
    const n = niv < 2 ? R(4, 6) : R(6, 9), p = niv < 2 ? K([10, 20, 5]) : niv < 4 ? K([25, 30, 40, 50]) : K([35, 45, 60, 75]), z = 330 / (n - 1); let s = '';
    for (let i = 0; i < n; i++) s += poot(20 + i * z, 60 + (i % 2 ? 8 : -8), 1.5, 90);
    s += L(20, 26, 20 + z, 26, 2, '#c9631a') + L(20, 20, 20, 32, 2, '#c9631a') + L(20 + z, 20, 20 + z, 32, 2, '#c9631a') + `<text x="${20 + z / 2}" y="15" text-anchor="middle" font-size="14" font-weight="700" fill="#a84d0f">${p} cm</text>`;
    s += L(20, 96, 350, 96) + L(20, 90, 20, 102) + L(350, 90, 350, 102) + T(185, 118, '?', 18);
    return { tekst: `Van de ene afdruk naar de volgende is het steeds ${p} cm. Hoe ver is het van de eerste tot de laatste afdruk?`, svg: S(370, 124, s, `${n} pootafdrukken op een rij`), ant: (n - 1) * p, eenheid: 'cm', hint: 'Tel niet de afdrukken, maar de stukken ertussen.', uitleg: `Tussen ${n} afdrukken zitten ${n - 1} stukken. ${n - 1} × ${p} = ${(n - 1) * p} cm.` };
  },
  route(d, niv) {
    const p = niv < 2 ? K([2, 5, 10]) : niv < 4 ? K([20, 25, 50]) : K([15, 75, 125, 150]), z = 34; let x = R(0, 1), y = R(0, 3), pt = [[x, y]], n = 0;
    for (let i = 0; i < (niv < 2 ? 3 : 5); i++) { if (i % 2 === 0) { const s = R(1, i ? 2 : 3); x += s; n += s; } else { const ny = K([0, 1, 2, 3].filter(q => q !== y)); n += Math.abs(ny - y); y = ny; } pt.push([x, y]); }
    let s = `<rect x="2" y="2" width="${z * 9}" height="${z * 4}" fill="#eef8e0"/>`; for (let i = 0; i <= 9; i++) s += L(2 + i * z, 2, 2 + i * z, 2 + z * 4, 1, '#a9c68a'); for (let i = 0; i <= 4; i++) s += L(2, 2 + i * z, 2 + z * 9, 2 + i * z, 1, '#a9c68a');
    const X = q => 2 + (q[0] + 0) * z, Y = q => 2 + (q[1] + .5) * z; // lijn loopt over de rasterlijnen
    s += `<polyline points="${pt.map(q => `${X(q)},${2 + q[1] * z + z / 2 - z / 2}`).join(' ')}" fill="none" stroke="#c9631a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    const a = pt[0], b = pt[pt.length - 1]; s += `<circle cx="${X(a)}" cy="${2 + a[1] * z}" r="7" fill="#fff" stroke="#c9631a" stroke-width="4"/>` + `<circle cx="${X(b)}" cy="${2 + b[1] * z}" r="8" fill="#c9631a"/>`;
    s += `<line x1="2" y1="${z * 4 + 16}" x2="${2 + z}" y2="${z * 4 + 16}" stroke="${INKT}" stroke-width="3"/>` + `<text x="${z + 12}" y="${z * 4 + 21}" font-size="15" font-weight="700" fill="${INKT}">= ${p} meter</text>`;
    return { tekst: `Op dit stukje kaart staat de oranje route van ${d.naam}. Eén hokje lang is in het echt ${p} meter. Hoeveel meter is de route?`, svg: S(z * 9 + 14, z * 4 + 28, `<g transform="translate(6 6)">${s}</g>`, 'een route op ruitjespapier').replace(`0 0 ${z * 9 + 14} ${z * 4 + 28}`, `0 0 ${z * 9 + 16} ${z * 4 + 36}`), ant: n * p, eenheid: 'meter', hint: 'Volg de lijn met je vinger. Tel elke zijde van een hokje.', uitleg: `De route is ${n} hokjes lang. ${n} × ${p} = ${n * p} meter.` };
  },
};

/* ---------- één tocht maken ---------- */
const RI = [['noorden', 'omhoog', 0, 1], ['oosten', 'naar rechts', 1, 0], ['zuiden', 'omlaag', 0, -1], ['westen', 'naar links', -1, 0]], SCHEEF = [['noordoosten', 1, 1], ['zuidoosten', 1, -1], ['zuidwesten', -1, -1], ['noordwesten', -1, 1]];
function maakRoute(t, niv) {
  for (let keer = 0; keer < 400; keer++) {
    let { x, y } = t.start; const pad = [[x, y]], zin = []; let vorig = -1;
    const n = niv < 4 ? 2 : 3, sch = niv >= 4 ? R(0, 2) : -1;
    for (let i = 0; i < n; i++) {
      if (i === sch) { const [w, a, b] = K(SCHEEF); x += a; y += b; zin.push(`1 vak schuin naar het ${w}`); pad.push([x, y]); vorig = -1; continue; }
      let q; do q = R(0, 3); while (vorig >= 0 && q % 2 === vorig % 2); vorig = q; const s = R(1, 2), r = RI[q];
      for (let k = 0; k < s; k++) { x += r[2]; y += r[3]; pad.push([x, y]); } zin.push(`${s} ${s === 1 ? 'vak' : 'vakken'} ${niv < 2 ? r[1] : 'naar het ' + r[0]}`);
    }
    if (pad.some(([a, b]) => a < 0 || b < 0 || a >= t.n || b >= t.n) || t.dingen.some(d => d.x === x && d.y === y)) continue;
    return { pad, zin, doel: vak(x, y) };
  }
  return null; // soms staat alles in de weg: dan een nieuwe kaart
}
function maakClues(t, niv, d) {
  const w = niv < 2, lijst = [], doel = t.doel, n = t.n;
  for (let i = 1; i < n; i++) { const kol = [...'ABCDE'].slice(0, n), en = l => l.length === 1 ? l[0] : l.slice(0, -1).join(', ') + ' of ' + l[l.length - 1];
    lijst.push([`${d.naam} zit in kolom ${en(kol.slice(0, i))}.`, p => p.x < i], [`${d.naam} zit in kolom ${en(kol.slice(i))}.`, p => p.x >= i]);
    const rij = Array.from({ length: n }, (_, k) => k + 1); lijst.push([`${d.naam} zit in rij ${en(rij.slice(0, i))}.`, p => p.y < i], [`${d.naam} zit in rij ${en(rij.slice(i))}.`, p => p.y >= i]); }
  t.dingen.forEach(q => { const N = PLEK[q.k][0]; if (q !== t.start) lijst.push([`${d.naam} zit niet bij ${N}.`, p => p !== q]);
    if (q === doel) return;
    lijst.push([w ? `${d.naam} zit hoger op de kaart dan ${N}.` : `${d.naam} zit noordelijker dan ${N}.`, p => p.y > q.y], [w ? `${d.naam} zit lager op de kaart dan ${N}.` : `${d.naam} zit zuidelijker dan ${N}.`, p => p.y < q.y], [w ? `${d.naam} zit meer naar links dan ${N}.` : `${d.naam} zit westelijker dan ${N}.`, p => p.x < q.x], [w ? `${d.naam} zit meer naar rechts dan ${N}.` : `${d.naam} zit oostelijker dan ${N}.`, p => p.x > q.x]); });
  const waar = lijst.filter(c => c[1](doel)), alle = t.dingen.filter(q => q !== t.start);
  for (let poging = 0; poging < 3000; poging++) {
    const k = schud(waar).slice(0, 4); let over = alle, ok = true;
    k.forEach((c, i) => { const nieuw = over.filter(c[1]); if (nieuw.length === over.length || (i < 3 && nieuw.length < 2)) ok = false; over = nieuw; });
    if (ok && over.length === 1 && k.filter(c => /niet bij/.test(c[0])).length <= 2) return k;
  }
  return null;
}
function maakTocht(i, niv, per) {
  const d = DIEREN[i], brief = d.brieven[per % 2], n = niv.kaart < 2 ? 4 : 5;
  for (;;) {
    const plek = schud(Array.from({ length: n * n }, (_, k) => [k % n, Math.floor(k / n)])), namen = [brief.plek, ...schud(Object.keys(PLEK).filter(k => k !== brief.plek)).slice(0, 6)];
    const t = { i, n, dingen: namen.map((k, j) => ({ k, x: plek[j][0], y: plek[j][1] })) }; t.start = t.dingen[0]; t.doel = t.dingen[R(1, 6)];
    t.clues = maakClues(t, niv.kaart, d); if (!t.clues) continue;
    t.brief = brief; t.route = maakRoute(t, niv.kaart); if (!t.route) continue; t.meet = MEET[d.meet[per % d.meet.length]](d, niv.meten);
    const zwaar = niv.lezen >= 3, eigen = zwaar ? d.h : d.m; t.raadsel = eigen[per % eigen.length]; t.vraag = zwaar ? brief.h : brief.m; t.niv = niv;
    return t;
  }
}

/* ---------- het scherm ---------- */
let C = null, B = null; // B = de tocht van nu: { t, stop, poging, goed, uit, speler }
const $ = s => C.body.querySelector(s), sp = () => C.sp();
const volgende = () => VOLGORDE[C.speler()] .find(i => !gevonden(sp(), i));
const lees = tekst => (C.voorlees() ? '<button class="knop knop-klein knop-licht voorlees" id="ts-voor">&#128264; Lees voor</button>' : '');
const koppel = tekst => { const b = $('#ts-voor'); if (b) b.addEventListener('click', () => C.spreek(tekst)); };
const status = () => { document.getElementById('oefen-status').innerHTML = STOPS.map((_, k) => `<span class="stip ${k < B.stop ? 'goed' : k === B.stop ? 'nu' : ''}"></span>`).join(''); };
function boek() {
  if (B && B.speler !== C.speler()) B = null;
  C.klaarSessie(); C.openOefen('Het spoor in de mist'); document.getElementById('oefen-status').innerHTML = `<span class="klein boek-teller">${aantal(sp())} van de 8 dieren gevonden</span>`;
  const s = sp(), v = volgende(), mag = s.dag !== C.dag();
  const kop = B ? `<p>Je bent midden in een tocht: <b>${B.t.brief.titel}</b>.</p><button class="knop knop-groen" id="ts-verder">Ga verder zoeken</button>`
    : v === undefined ? '<p><b>Je hebt alle dieren gevonden.</b> Tik op een dier om het nog een keer te zoeken. De route en de vragen zijn dan anders.</p>'
      : mag ? '<p>Er ligt een nieuw briefje van Lisa. Een dier is verdwenen in de mist. Lees het briefje en volg de pootafdrukken.</p><button class="knop knop-oranje" id="ts-nieuw">Start de speurtocht</button>'
        : `<p>De mist hangt nog over het volgende spoor. <b>Morgen ligt er een nieuw briefje.</b> Je mag vandaag wel een gevonden dier nog een keer zoeken.</p>`;
  C.body.innerHTML = `<div class="ts"><div class="ts-start">${kop}</div><h3>Mijn speurboek</h3><div class="ts-boek">${DIEREN.map((d, i) => (gevonden(s, i) ? `<button class="ts-dier" data-dier="${i}" ${B ? 'disabled' : ''}><img src="assets/sf_${d.k}.webp" alt=""><b>${d.naam}</b><span>${B ? 'gevonden' : 'zoek nog eens'}</span></button>` : `<div class="ts-dier dicht"><img src="assets/sf_${d.k}.webp" alt=""><b>?</b><span>nog in de mist</span></div>`)).join('')}</div></div>`;
  if ($('#ts-verder')) $('#ts-verder').addEventListener('click', toon);
  if ($('#ts-nieuw')) $('#ts-nieuw').addEventListener('click', () => begin(v));
  C.body.querySelectorAll('button[data-dier]').forEach(b => b.addEventListener('click', () => begin(+b.dataset.dier)));
}
function begin(i) { B = { t: maakTocht(i, C.niveaus(), sp().per[i]), stop: 0, poging: 0, goed: 0, speler: C.speler() }; toon(); }
const cluesHTML = () => `<div class="ts-clues"><b>Speurboekje</b>${B.stop ? `<ol>${B.t.clues.slice(0, B.stop).map(c => `<li>${c[0]}</li>`).join('')}</ol>` : '<p>Na elke stop krijg je een aanwijzing.</p>'}</div>`;
function toon() {
  C.startSessie(); C.openOefen(B.t.brief.titel); status(); B.klaar = false; B.poging = 0;
  [stopBrief, stopRoute, stopMeet, stopRaadsel, stopVind][B.stop](); const e = C.body.closest('.oefen-doos'); if (e) e.scrollTop = 0; C.body.scrollTop = 0;
}
function scherm(inhoud, stem, opz = {}) {
  C.body.innerHTML = `<div class="ts"><p class="ts-stop">Stop ${B.stop + 1} van 5: ${STOPS[B.stop]}</p>${lees()}${inhoud}<p class="terugkoppeling" id="ts-terug" aria-live="polite"></p><div id="ts-na"></div>${opz.zonderClues ? '' : cluesHTML()}</div>`; koppel(stem);
}
function keuzes(goed, lijst, hint, uitleg) {
  const lang = lijst.some(k => k.length > 16);
  B.antwoord = goed;
  return { html: `<div class="keuze-knoppen ${lang ? 'keuze-lang' : ''}">${lijst.map(k => `<button class="keuze-knop" data-k="${k}">${k}</button>`).join('')}</div>`, koppel: () => C.body.querySelectorAll('.keuze-knop').forEach(b => b.addEventListener('click', () => {
    if (B.klaar || b.disabled) return; const ok = b.dataset.k === goed; b.classList.add(ok ? 'goed' : 'fout'); if (!ok) b.disabled = true;
    oordeel(ok, hint, uitleg, () => C.body.querySelectorAll('.keuze-knop').forEach(k => { if (k.dataset.k === goed) k.classList.add('goed'); }));
  })) };
}
function oordeel(ok, hint, uitleg, laatZien) {
  const t = $('#ts-terug'); if (B.klaar) return;
  if (!ok && B.poging === 0) { B.poging = 1; C.geluid.bijna(); t.className = 'terugkoppeling bijna'; t.innerHTML = `Nog niet. ${hint}`; t.scrollIntoView({ block: 'nearest' }); return; }
  B.klaar = true; const e = ok ? (B.poging ? 1 : 2) : 0;
  if (ok) { C.geluid.goed(); if (!B.poging) { B.goed++; sp().g++; } C.beloon(e, 1); } else { C.geluid.bijna(); laatZien(); }
  t.className = 'terugkoppeling ' + (ok ? 'goed' : 'uitleg'); t.innerHTML = `${ok ? `<b>Goed gespeurd.</b> +${e} energie. ` : ''}${uitleg}`;
  if (B.stop === 4) { B.uitslag = ok; $('#ts-na').innerHTML = `<button class="knop knop-groen" id="ts-door">Kijk in de mist</button>`; $('#ts-door').addEventListener('click', slot); }
  else { const c = B.t.clues[B.stop][0]; $('#ts-na').innerHTML = `<div class="ts-nieuweclue"><b>Nieuwe aanwijzing</b><p>${c}</p></div><button class="knop knop-groen" id="ts-door">Volg het spoor</button>`; B.stop++; B.wacht = true; $('#ts-door').addEventListener('click', toon); const cl = C.body.querySelector('.ts-clues'); if (cl) cl.hidden = true; }
  C.bewaar(); $('#ts-na').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const D = () => DIEREN[B.t.i];
function stopBrief() {
  const b = B.t.brief, [vraag, goed, ...fout] = B.t.vraag, k = keuzes(goed, schud([goed, ...fout]), 'Lees het briefje nog een keer. Het antwoord zit in wat er gebeurde.', `Lees maar terug: ${goed[0].toLowerCase() === goed[0] ? 'het is ' + goed + '.' : goed}`);
  scherm(`<div class="ts-brief"><img src="assets/lisa_kop.webp" alt=""><div><p>Lieve speurder,</p><p>${b.tekst}</p><p>Help je zoeken? Groetjes, Lisa</p></div></div><p class="vraag-tekst">${vraag}</p>${k.html}`, `Lieve speurder. ${b.tekst} Vraag: ${vraag} ${[goed, ...fout].sort().join('. ')}`); k.koppel();
}
function tikKaart(o, klik) { C.body.querySelectorAll('.ts-vak').forEach(v => { const doe = () => { if (!B.klaar) klik(v.dataset.vak, v); }; v.addEventListener('click', doe); v.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doe(); } }); }); }
const xy = v => ['ABCDE'.indexOf(v[0]), +v[1] - 1];
function stopRoute() {
  const t = B.t, r = t.route, roos = t.niv.kaart >= 2, st = PLEK[t.start.k][0], tekst = `Begin bij ${st}. Ga ${r.zin.length === 2 ? r.zin.join(' en dan ') : `${r.zin[0]}, dan ${r.zin[1]} en dan ${r.zin[2]}`}. Tik op het vak waar je uitkomt.`; B.antwoord = r.doel;
  scherm(`<p class="vraag-tekst">${tekst}</p><div class="ts-kaart">${kaart(t, { mist: .75, start: 1, roos, tik: 1 })}</div>`, tekst);
  const af = () => { $('.ts-kaart').innerHTML = kaart(t, { mist: .35, start: 1, roos, spoor: r.pad, goed: xy(r.doel) }); };
  tikKaart(t, v => { const ok = v === r.doel; if (ok) af(); oordeel(ok, `Begin in het vak met de oranje rand. Het eerste vak ernaast is stap 1.${roos ? ' Kijk op de roos waar de N staat.' : ''}`, `Hier zijn pootafdrukken, in vak ${r.doel}.`, af); });
}
function stopMeet() {
  const m = B.t.meet;
  if (m.keuze) { const k = keuzes(m.keuze.goed, m.keuze.keuzes, m.hint, m.uitleg); scherm(`<p class="vraag-tekst">${m.tekst}</p><div class="ts-meet">${m.svg}</div>${k.html}`, `${m.tekst} ${m.keuze.keuzes.join('. ')}`); k.koppel(); return; }
  B.antwoord = String(m.ant); B.invoer = '';
  scherm(`<p class="vraag-tekst">${m.tekst}</p><div class="ts-meet">${m.svg}</div><p class="ts-invoer"><output id="ts-in">&nbsp;</output> ${m.eenheid}</p><div class="ts-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(c => `<button data-c="${c}">${c}</button>`).join('')}<button data-c="weg" class="ts-wis">wis</button></div>`, m.tekst);
  C.body.querySelectorAll('.ts-pad button').forEach(b => b.addEventListener('click', () => toets(b.dataset.c)));
}
function toets(c) {
  if (!B || B.klaar || B.stop !== 2 || B.t.meet.keuze || B.even) return; const uit = $('#ts-in'), m = B.t.meet; if (!uit) return;
  B.invoer = c === 'weg' ? B.invoer.slice(0, -1) : (B.invoer + c).slice(0, B.antwoord.length); uit.textContent = B.invoer || '\u00a0';
  if (B.invoer.length < B.antwoord.length) return;
  B.even = true; const deze = B; setTimeout(() => { deze.even = false; if (B !== deze || !$('#ts-in') || !C.open()) return; const ok = B.invoer === B.antwoord; oordeel(ok, m.hint, m.uitleg, () => { uit.textContent = B.antwoord; }); if (!B.klaar) { B.invoer = ''; uit.textContent = '\u00a0'; } }, 350);
}
document.addEventListener('keydown', e => { if (!C || !B || !C.open() || !$('.ts-pad')) return; if (/^\d$/.test(e.key)) toets(e.key); else if (e.key === 'Backspace') { e.preventDefault(); toets('weg'); } });
function stopRaadsel() {
  const [r, goed, ...rest] = B.t.raadsel, uit = rest[3], opt = schud([goed, ...rest.slice(0, 3)]), k = keuzes(goed, opt, 'Lees het raadsel nog eens, woord voor woord. Er zit een grapje in.', `Het antwoord is: <b>${goed}</b>. ${uit}`);
  scherm(`<div class="ts-raadsel"><img src="assets/sf_${D().k === 'ekster' ? 'kat' : 'ekster'}.webp" alt=""><div><p class="ts-zegt">${D().k === 'ekster' ? 'Kat Tijger' : 'Kees de ekster'} houdt je tegen: los dit op, dan mag je verder.</p><p class="vraag-tekst">${r}</p></div></div>${k.html}`, `${r} ${opt.join('. ')}`); k.koppel();
}
function stopVind() {
  const t = B.t, doel = vak(t.doel.x, t.doel.y), roos = t.niv.kaart >= 2, tekst = 'Er is iemand vlakbij. Welke plek past bij alle vier de aanwijzingen? Tik op die plek.'; B.antwoord = doel;
  scherm(`<p class="vraag-tekst">${tekst}</p><div class="ts-vind">${cluesHTML()}<div class="ts-kaart">${kaart(t, { mist: .25, roos, tik: 1 })}</div></div>`, `${tekst} ${t.clues.map(c => c[0]).join(' ')}`, { zonderClues: 1 });
  const af = () => { $('.ts-kaart').innerHTML = kaart(t, { roos, goed: xy(doel) }); };
  tikKaart(t, v => {
    const [x, y] = xy(v), d = t.dingen.find(q => q.x === x && q.y === y), ok = v === doel, mis = d && t.clues.find(c => !c[1](d)); if (ok) af();
    if (!d) { const h = $('#ts-terug'); h.className = 'terugkoppeling bijna'; h.textContent = 'Daar is alleen gras. Kies een plek met een plaatje.'; return; }
    oordeel(ok, d === t.start ? 'Daar begon het spoor. Daar heeft Lisa al gekeken.' : `Deze aanwijzing past er niet bij: ${mis ? mis[0] : ''}`, `Er beweegt iets bij ${PLEK[t.doel.k][0]}.`, af);
  });
}
function slot() {
  const s = sp(), i = B.t.i, d = D(), eerste = !gevonden(s, i), brief = B.t.brief, goed = B.goed;
  s.m |= 1 << i; s.keer++; s.per[i] = s.per[i] >= 35 ? 30 : s.per[i] + 1; s.laatst = C.dag(); if (eerste) s.dag = C.dag();
  const bonus = eerste ? 5 : 2; B = null; C.beloon(bonus, 0); C.geluid.kist(); C.bewaar(); C.klaarSessie();
  document.getElementById('oefen-status').innerHTML = `<span class="klein boek-teller">${aantal(s)} van de 8 dieren gevonden</span>`;
  C.body.innerHTML = `<div class="ts ts-slot"><div class="ts-podium"><img src="assets/sf_${d.k}.webp" alt="${d.wie}"><i></i><i></i><i></i></div><h3>Je hebt ${d.wie} gevonden</h3>${lees()}<p class="vraag-tekst">${brief.slot}</p><p>${goed} van de 5 in één keer goed. +${bonus} energie voor het vinden.</p><button class="knop knop-groen" id="ts-boek">Naar mijn speurboek</button></div>`;
  koppel(`Je hebt ${d.wie} gevonden. ${brief.slot}`); $('#ts-boek').addEventListener('click', boek);
}
function kaartje(s, dag, speler, wacht) {
  const n = aantal(s), bezig = B && B.speler === speler, nieuw = n < 8 && s.dag !== dag;
  return { roept: nieuw || !!bezig, html: `<svg class="ts-plaat" viewBox="0 0 128 84" aria-hidden="true"><defs><clipPath id="ts-c"><rect width="128" height="84" rx="8"/></clipPath></defs><g clip-path="url(#ts-c)"><rect width="128" height="84" fill="#bfe3f2"/><path d="M0 40Q34 22 68 38T128 32V84H0Z" fill="#8fc968"/><image href="assets/bh_boom.webp" x="70" y="6" width="54" height="54"/><g>${[[18, 74, 40], [34, 64, 50], [51, 60, 70], [68, 56, 60]].map(p => poot(p[0], p[1], .95, p[2])).join('')}</g><g fill="#fff" opacity=".78"><ellipse cx="100" cy="58" rx="40" ry="11"/><ellipse cx="22" cy="42" rx="32" ry="8"/><ellipse cx="80" cy="76" rx="36" ry="7"/></g></g></svg><span class="bh-tekst"><span class="plek-naam">Het spoor in de mist</span><span class="geb-stand">${wacht ? 'Open na je dagmissie' : bezig ? 'Ga verder zoeken' : nieuw ? 'Er is een dier verdwenen' : n < 8 ? `${n} van 8 dieren, morgen een nieuw spoor` : 'Alle dieren gevonden'}</span></span>` };
}
function ouderTekst(tekst, naam, datum) {
  const s = leesSp(tekst), uit = '<p class="klein">Elke tocht duurt ongeveer vijf minuten: een briefje lezen, een route op de kaart, iets meten, een raadsel en met aanwijzingen het dier vinden. Er is één nieuw dier per dag. Een gevonden dier mag hij altijd opnieuw zoeken. De moeilijkheid volgt zijn niveaus bij lezen, meten en meetkunde, maar de tocht verandert die niveaus niet. De tijd telt mee als oefentijd.</p>';
  if (!s.keer) return `<p>${naam} heeft nog geen dier gevonden. Tik onder de gebouwen op Het spoor in de mist om te beginnen.</p>${uit}`;
  return `<p><b>${aantal(s)} van de 8</b> dieren gevonden: ${DIEREN.filter((_, i) => gevonden(s, i)).map(d => d.wie).join(', ')}.</p><p>${naam} liep <b>${s.keer} ${s.keer === 1 ? 'tocht' : 'tochten'}</b>, de laatste op ${datum(s.laatst)}. Daarbij waren <b>${s.g} antwoorden</b> in één keer goed. Die tellen mee als goede antwoorden.</p>${uit}`;
}
window.MV_TOCHT = { nieuwSp, leesSp, spTekst, kaartje, ouderTekst, open: ctx => { C = ctx; boek(); }, toestand: () => B && { stop: B.stop, klaar: B.klaar, antwoord: B.antwoord, dier: B.t.i }, test: { DIEREN, MEET, maakTocht, vak } };
})();

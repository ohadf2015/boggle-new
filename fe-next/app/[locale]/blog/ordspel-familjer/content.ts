// Swedish-first article — Ohad Fisher persona
// Native Swedish. Cultural tone: understatement, mysigt, lugn. No hyperbole.
// Non-SV locales fall back + noindex.

export type LocaleContent = {
  title: string;
  heading?: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  playDaily: string;
  startPracticing: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  sv: {
    title: 'Ordspel för Familjer: Hur Vi Hittade Något Att Göra Tillsammans Som Faktiskt Funkar',
    heading: 'Ordspel för familjen: så spelar ni tillsammans i alla åldrar',
    subtitle: 'En enkel sorts spel som kan samla hela familjen, från sexåringen till mormor, och hur ni provar det en vanlig söndag.',
    category: 'Familj',
    readTime: '9 minuters läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Jag bygger LexiClash, ett ordspel som också finns på svenska, och skriver här om ord och spel.',
    sections: [
      {
        content: `Föreställ dig en söndagsmorgon. Kaffet är klart. Nioåringen sitter vid bordet med en telefon, sexåringen vill ha uppmärksamhet, och någon säger det som nästan alla föräldrar säger förr eller senare: "Vi borde hitta på något tillsammans."

Det är lättare sagt än gjort. Många brädspel är för svåra för den yngsta eller tar för lång tid. En promenad kräver att alla vill gå ut samtidigt. Att laga mat ihop är trevligt tills två personer vill hålla i samma visp.

Ett dagligt ordpussel är ett ganska anspråkslöst alternativ. Det tar några minuter, det går att göra vid frukosten, och alla kan leta efter ord på samma bräde oavsett ålder.

Den här artikeln går igenom varför formen passar familjer, hur man anpassar den till olika åldrar, vad man bör se upp med och hur ni kan prova. Familjen i exemplen är påhittad, men situationerna känner du säkert igen. Och för tydlighetens skull: jag bygger själv ett ordspel, så läs med det i bakhuvudet.`,
      },
      {
        title: 'Samarbete eller tävling?',
        content: `De klassiska ordspelen, som Scrabble och Boggle, är tävlingar. Någon vinner och någon förlorar. Det är roligt när spelarna är ungefär jämnbra, men svårare en lördagskväll då farmor är 78 och kusinen är fem.

Då fungerar det ofta bättre att samarbeta, eller att spela bredvid varandra. Alla letar på samma bräde och ropar ut det de hittar. Ingen behöver räkna poäng. Det påminner mer om att lägga pussel än om att spela match.

Det dagliga pusslet passar bra för det här. Alla får samma uppgift, den tar slut, och man kan jämföra efteråt utan att någon har slagit någon annan. Den som ändå vill tävla kan göra det mot gårdagen.

Man kan kalla det lagom. Det är en liten stund som inte kräver planering, inte har några regler att bråka om och inte tar hela kvällen.

Det betyder inte att tävling är fel. Vissa familjer älskar det. Men om spelkvällarna brukar sluta med sura miner är det värt att prova ett spel där ni sitter på samma sida.`,
      },
      {
        title: 'Så anpassar ni pusslet till olika åldrar',
        content: `Samma pussel kan fungera för flera åldrar, om alla inte förväntas göra samma sak.

En sexåring som precis börjat läsa kan leta efter korta ord: JA, NEJ, OST, SOL. Låt barnet peka och säga bokstäverna högt. Om det är för svårt räcker det att hitta "sin" bokstav på brädet.

En nioåring kan få leta efter längre ord, eller efter ord inom ett tema, till exempel djur eller mat. Är ni osäkra på om ett ord finns kan barnet få uppdraget att slå upp det. Att vara den som avgör är ofta roligare än att få svaret.

En tonåring kan vara svårare att locka. Prova att be om hjälp med det längsta ordet i stället för att bjuda in till "familjemys".

Vuxna har den svåraste uppgiften: att vänta. Ser du ett ord på åtta bokstäver direkt, håll tyst en stund. Ge en ledtråd i stället, som "det finns något långt som börjar på S".

Det här är inget läsprogram och behöver inte vara det. Men barnet får titta på bokstäver, säga ord högt och fråga vad de betyder, och det händer utan att någon har sagt ordet läxa.`,
      },
      {
        title: 'Spela med mormor på distans',
        content: `Ett dagligt ordpussel har en egenskap som brädspel saknar: det är likadant för alla, var de än befinner sig.

Säg att mormor bor i Göteborg och ni i Umeå. Ni öppnar samma pussel, ringer upp på video och letar tillsammans. Hon sitter vid sitt köksbord och ni vid ert. Ingen behöver flytta pjäser åt den andra eller hålla upp kort framför kameran.

Det går också utan att ringa samtidigt. Mormor löser pusslet på morgonen och skickar sitt längsta ord i familjechatten. Barnen försöker slå det efter skolan. Om ni skickar orden får den som inte har spelat än vänta med att läsa, så kom överens om en tid.

Äldre har ofta ett stort ordförråd, och i ett ordspel får de användning för det. Barnen får höra ord som inte används så ofta längre, och någon får anledning att berätta vad de betyder. Själva pusslet är en ganska liten del. Det ger mest ett skäl att höras av, och något att prata om när man gör det.

Om videosamtal krånglar går det lika bra med en vanlig telefon på högtalare.`,
      },
      {
        title: 'Vad du bör undvika',
        content: `Alla ordspel passar inte för familjen, även om de ser snälla ut. Här är några saker att titta efter.

Energisystem. En del appar låter dig spela några rundor och ber dig sedan vänta eller betala för att fortsätta. Med barn vid bordet blir det snabbt en diskussion om pengar. Välj något annat.

Notiser. "Maja vann en runda! Är du redo att svara?" Det är gjort för att locka dig tillbaka. Stäng av notiserna direkt, så spelar ni när ni själva vill.

Varsin skärm. Sitter alla med varsin telefon blir det lätt tyst runt bordet, även om ni spelar samma spel. Vill ni prata med varandra är en gemensam skärm bättre: en surfplatta i mitten eller spelet på teven.

Annonser och köp. Kolla vad som visas mellan rundorna och om det går att köpa saker med ett tryck. Sätt lösenord på köp i telefonen innan barnen får låna den.

En enkel tumregel: tänk dig att den minst teknikvana i familjen ska vara med. Om det krävs konto, lösenord och fem rutor att klicka bort innan man får börja är det fel spel för just det här.`,
      },
      {
        title: 'Ett dagligt pussel i vardagen',
        content: `Det dagliga pusslet är tidsbegränsat av sig självt. Ett pussel, samma för alla, klart på några minuter. När det är löst är det slut för dagen.

Det är praktiskt med barn, för slutet är redan bestämt. Ingen förälder behöver säga "bara en runda till" och sedan ta tillbaka det.

Här är några sätt att få in det i veckan:

På vardagar kan pusslet ligga framme vid frukosten. Den som är klar med gröten letar ord, och den som inte hinner hoppar över.
På helgen kan ni göra det ordentligt, tillsammans, med kaffe och kanske med mormor i telefonen.
På trötta kvällar låter ni bli. Det kommer ett nytt i morgon.

Det är det sista som gör att vanan håller. Om ett missat pussel känns som ett misslyckande blir det snart en plikt till, och sådana har familjer redan gott om. Visar spelet hur många dagar i rad ni har spelat kan ni se det som en rolig siffra och inget mer.`,
      },
      {
        title: 'Klarar spelet svenska?',
        content: `Ett ordspel på svenska ska klara svenska. Det första att titta på är å, ä och ö. De är egna bokstäver i alfabetet, och "har", "hår" och "här" är tre olika ord. Ett spel som gör om å till a är gjort för ett annat språk.

För barn som lär sig alfabetet spelar det extra stor roll. De har precis fått veta att det finns 29 bokstäver, och då bör spelet hålla med.

Titta också på ordlistan. Svenska Akademiens ordlista, SAOL, är den som många svenskar vänder sig till när de är oense om ett ord. Ett spel behöver inte följa den exakt, men vanliga ord ska fungera. Svenskan bygger dessutom nya ord genom att sätta ihop gamla, och ingen lista får med alla sammansättningar. Räkna med att något rimligt ord nekas ibland.

Vill du göra ett snabbt test, prova några helt vanliga ord med prickar och ringar: lättja, vänskap, knöl, båt, trädgård. Kolla sedan några böjningar, som "hästarna" eller "sprungit". Nekas flera av dem är ordlistan för tunn.

Och när ni är oense om ett ord: låt någon slå upp det. Det är halva nöjet.`,
      },
      {
        title: 'Att börja, helt enkelt',
        content: `Börja en söndagsmorgon. Det behöver inte vara krångligare än så.

Öppna en app eller en webbsida med ett dagligt ordpussel på svenska. Sätt er vid samma bord och lägg en surfplatta i mitten, eller skriv av bokstäverna på ett papper. Låt den yngsta börja. Sluta när pusslet är löst, eller när någon har tröttnat.

Om någon tycker att det är tråkigt är det helt i sin ordning. Tvinga ingen. Den som sitter bredvid och äter smörgås ropar ofta ut ett ord ändå.

Prova tre eller fyra söndagar innan ni bestämmer er. Första gången går mest åt till att förstå hur det fungerar. Därefter märker ni om någon frågar efter det. Det är den bästa signalen ni kan få.

Fungerar det inte har ni förlorat några minuter, och då kan ni prova något annat. Fungerar det har ni en liten stund i veckan då alla tittar åt samma håll. Det löser inte särskilt många problem, men det är en trevlig start på en söndag.`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    playDaily: 'Prova dagens ord',
    startPracticing: 'Spela tillsammans',
  },
};

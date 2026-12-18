/* Quizrondje kerstquiz: gedeelde logica voor host en deelnemer.
   - Alle vragen en de antwoordcontrole.
   - verbind(): echte Socket.IO-server als die er is, anders een demo zonder server.
   Socket-events en speciale codes zijn ongewijzigd:
   volgende-vraag (index, {index, subfase} of -101 t/m -107, 64 = overzicht ronde 8), toon-eindstand, enz. */
(function () {
  'use strict';

  var TIJD = 45, TIJD_GEHEUGEN = 80; // seconden per vraag
  var KIJK = 30, WACHT = 5;          // geheugenvragen: 30 s kijken, 5 s niets, daarna 45 s antwoorden
  var TIJD_VOLGORDE_GEHEUGEN = 80;   // ronde 7 vraag 3 & 4: 25 s onthouden + 5 s wachten + 50 s invullen
  var KIJK_VOLGORDE_GEHEUGEN = 25;
  var TIJD_EMOJI_GEHEUGEN = 80;     // ronde 7 vraag 7 & 8: 25 s onthouden + 5 s wachten + 50 s selecteren
  var KIJK_EMOJI_GEHEUGEN = 25;
  var OVERZICHT = 40;                // seconden dat het antwoordoverzicht blijft staan
  var SNEL = /[?&]snel\b/.test(location.search); // alleen voor testen: alles loopt versneld

  /* Vragen: gegenereerd uit origineel-v3/host.html (vragenData) en deelnemer.html (type). Niet met de hand wijzigen. */
  var V = /*VRAGEN*/[
    {"r":1,"type":"keuze","vraag":"De versierde kerstboom staat tegenwoordig in bijna elke woonkamer. Maar in welk land begon die traditie?","opties":["A) Engeland","B) Duitsland","C) Zweden","D) Nederland"],"juist":"B) Duitsland","beeld":"elementen/ronde_1/ronde1_vraag1_visueel_voorbeeld.jpg"},
    {"r":1,"type":"keuze","vraag":"In 'A Christmas Carol' van Charles Dickens krijgt de gierige Scrooge op kerstavond bezoek. Hoeveel geesten komen er in totaal langs?","opties":["A) 2","B) 3","C) 4","D) 5"],"juist":"C) 4","beeld":"elementen/ronde_1/ronde1_vraag2_visueel_voorbeeld.jpg"},
    {"r":1,"type":"keuze","vraag":"De felrode kerstster is dé plant van december. Uit welk land komt hij oorspronkelijk?","opties":["A) Mexico","B) Zuid-Afrika","C) India","D) Spanje"],"juist":"A) Mexico","beeld":"elementen/ronde_1/ronde1_vraag3_visueel_voorbeeld.jpg"},
    {"r":1,"type":"tekst","vraag":"De Kerstman is op en top Amerikaans, maar zijn naam heeft hij niet van zichzelf. ‘Santa Claus’ is een verbastering van een Nederlands woord, dat kolonisten ooit meenamen naar Nieuw-Amsterdam. Welk woord?","opties":[],"juist":"Sinterklaas","beeld":"elementen/ronde_1/ronde1_vraag4_visueel_voorbeeld.jpg"},
    {"r":1,"type":"getal","vraag":"Ze staan op kersttruien, inpakpapier en etalageruiten, maar hoeveel armen heeft een echte sneeuwvlok?","opties":[],"juist":"6","beeld":"elementen/ronde_1/ronde1_vraag5_visueel_voorbeeld.jpg"},
    {"r":1,"type":"tekst","vraag":"De kerstman heeft het druk in december, maar in welke provincie worden de meeste kerstkaarten per inwoner ontvangen?","opties":[],"juist":"Drenthe","beeld":"elementen/ronde_1/ronde1_vraag6_visueel_voorbeeld.jpg"},
    {"r":1,"type":"keuze","vraag":"Glanzende kerstballen in alle kleuren horen er helemaal bij, maar ze bestaan nog niet zo lang. Klopt het dat er vroeger appels in de kerstboom hingen in plaats van kerstballen?","opties":["Waar","Niet waar"],"juist":"Waar","beeld":"elementen/ronde_1/ronde1_vraag7_visueel_voorbeeld.jpg"},
    {"r":1,"type":"keuze","vraag":"‘Merry Xmas’ zie je op kaarten, truien en etalages. Klopt het dat de afkorting ‘Xmas’ is bedacht door reclamemakers in de 20e eeuw?","opties":["Waar","Niet waar"],"juist":"Niet waar","beeld":"elementen/ronde_1/ronde1_vraag8_visueel_voorbeeld.jpg"},
    {"r":2,"type":"keuze","vraag":"Het album 'Merry Christmas' uit 1994 is het bestverkochte kerstalbum aller tijden met meer dan 15 miljoen verkochte exemplaren. Van wie is het?","opties":["A) Whitney Houston","B) Christina Aguilera","C) Celine Dion","D) Mariah Carey"],"juist":"D) Mariah Carey","beeld":"elementen/ronde_2/ronde2_vraag1_visueel_voorbeeld.png"},
    {"r":2,"type":"keuze","vraag":"Paul McCartney bracht dit kerstlied uit in 1979. Het wordt tot op de dag van vandaag elk jaar miljoenen keren gestreamd. Welk nummer?","opties":["A) Last Christmas","B) Wonderful Christmastime","C) Feliz Navidad","D) Happy Xmas (War is over)"],"juist":"B) Wonderful Christmastime","beeld":"elementen/ronde_2/ronde2_vraag2_visueel_voorbeeld.jpg"},
    {"r":2,"type":"tekst","vraag":"Welk volgend woord hoort er in het vorige audiofragment?","opties":[],"juist":"mistletoe","beeld":"elementen/ronde_2/ronde2_vraag3_visueel_voorbeeld.jpg","audio":"elementen/ronde_2/ronde2_vraag3_audio_all_i_want_for_christmas_is_you.mp3","context":"Luister goed naar het volgende nummer en maak de songtekst af door het ontbrekende woord in te vullen. Zorg dat het geluid aanstaat."},
    {"r":2,"type":"tekst","vraag":"Welk volgend woord hoort er in het vorige audiofragment?","opties":[],"juist":"begun","beeld":"elementen/ronde_2/ronde2_vraag4_visueel_voorbeeld.jpg","audio":"elementen/ronde_2/ronde2_vraag4_audio_jingle_bell_rock.mp3","context":"Luister goed naar het volgende nummer en maak de songtekst af door het ontbrekende woord in te vullen. Zorg dat het geluid aanstaat."},
    {"r":2,"type":"keuze","vraag":"Wat is de titel van het volgende nummer dat vertaald is in het Nederlands?","opties":["A) It's the Most Wonderful Time of the Year","B) Rockin' Around the Christmas Tree","C) Feliz Navidad","D) Winter Wonderland"],"juist":"A) It's the Most Wonderful Time of the Year","couplet":"Er zijn feestjes om mensen te ontvangen\nMarshmallows om te roosteren\nEn kerstliedjes zingen in de sneeuw\nEr zullen enge spookverhalen zijn\nEn sprookjes over de glorie van\nKerstmissen lang, lang geleden"},
    {"r":2,"type":"keuze","vraag":"Wat is de titel van het volgende nummer dat vertaald is in het Nederlands?","opties":["A) Last Christmas","B) Santa Claus is coming to town","C) Frosty the Snowman","D) Jingle Bells"],"juist":"B) Santa Claus is coming to town","couplet":"Hij ziet je wanneer je slaapt\nHij weet wanneer je wakker bent\nHij weet of je slecht bent of goed\nDus wees goed in vredesnaam\n\nOh, je kan beter uitkijken\nJe kan beter niet huilen\nJe kan beter niet pruilen\nIk vertel je waarom"},
    {"r":2,"type":"volgorde","vraag":"Zet deze kersthits in de juiste chronologische volgorde:","opties":["A) Elvis Presley – Blue Christmas","B) Brenda Lee – Rockin’ Around the Christmas Tree","C) Wham! – Last Christmas","D) Mariah Carey – All I Want for Christmas Is You"],"juist":"A (1957) → B (1958) → C (1984) → D (1994)","beeld":"elementen/ronde_2/ronde2_vraag7_visueel_voorbeeld.png","volg":"ABCD"},
    {"r":2,"type":"volgorde","vraag":"Zet deze kersthits in de juiste chronologische volgorde:","opties":["A) Sia – Santa’s Coming for Us","B) Britney Spears – My Only Wish (This Year)","C) Justin Bieber – Mistletoe","D) Kelly Clarkson – Underneath the Tree"],"juist":"B (2000) → C (2011) → D (2013) → A (2017)","beeld":"elementen/ronde_2/ronde2_vraag8_visueel_voorbeeld.png","volg":"BCDA"},
    {"r":3,"type":"tekst","vraag":"Welk kerstobject zie je op deze close-up foto?","opties":[],"juist":"Piek","beeld":"elementen/ronde_3/ronde3_vraag1_visueel_voorbeeld.jpg","antwBeeld":"elementen/ronde_3/ronde3_antwoord1_visueel_voorbeeld.jpg"},
    {"r":3,"type":"tekst","vraag":"Welk kerstobject zie je op deze close-up foto?","opties":[],"juist":"Peperkoekmannetje","beeld":"elementen/ronde_3/ronde3_vraag2_visueel_voorbeeld.jpg","antwBeeld":"elementen/ronde_3/ronde3_antwoord2_visueel_voorbeeld.jpg"},
    {"r":3,"type":"tekst","vraag":"Welke celebrity zie je in de volgende kerstoufit? Vul voor- en achternaam in.","opties":[],"juist":"Emma Watson","beeld":"elementen/ronde_3/ronde3_vraag3_visueel_voorbeeld.jpg"},
    {"r":3,"type":"tekst","vraag":"Welke celebrity zie je in de volgende kerstoufit? Vul voor- en achternaam in.","opties":[],"juist":"John Legend","beeld":"elementen/ronde_3/ronde3_vraag4_visueel_voorbeeld.jpg"},
    {"r":3,"type":"keuze","vraag":"Glühwein is een warme wijn die vooral vlak voor kerst op Midden-Europese kerstmarkten wordt gedronken. Welk ingrediënt hoort hier niet traditioneel in?","opties":["A) Kaneel","B) Rode wijn","C) Kruidnagel","D) Rum"],"juist":"D) Rum","beeld":"elementen/ronde_3/ronde3_vraag5_visueel_voorbeeld.jpg"},
    {"r":3,"type":"keuze","vraag":"Kerststol is een traditioneel Nederlands kerstbrood dat vaak tijdens de feestdagen wordt gegeten. Welk ingrediënt hoort hier niet traditioneel in?","opties":["A) Marsepein","B) Amandelspijs","C) Sukade","D) Roomboter"],"juist":"A) Marsepein","beeld":"elementen/ronde_3/ronde3_vraag6_visueel_voorbeeld.jpg"},
    {"r":3,"type":"getal","vraag":"Hoeveel kerstmanbaarden zie je op deze foto? Je mag er 15 vanaf zitten.","opties":[],"juist":"141","beeld":"elementen/ronde_3/ronde3_vraag7_visueel_voorbeeld.jpg"},
    {"r":3,"type":"getal","vraag":"Hoeveel volgroeide kerstbomen zie je op deze foto? Je mag er 15 vanaf zitten.","opties":[],"juist":"103","beeld":"elementen/ronde_3/ronde3_vraag8_visueel_voorbeeld.jpg"},
    {"r":4,"type":"keuze","vraag":"Wat gebeurt er in het vervolg van het vorige fragment uit de kerstfilm A Christmas Carol?","opties":["A) Scrooge begint samen met Mrs. Dilber te zingen.","B) Scrooge begint boos tegen Mrs. Dilber te schreeuwen.","C) Scrooge begint samen met Mrs. Dilber te dansen.","D) Scrooge loopt boos weg."],"juist":"C) Scrooge begint samen met Mrs. Dilber te dansen.","video":"elementen/ronde_4/ronde4_vraag1_video_a_christmas_carol.mov","videoAntw":"elementen/ronde_4/ronde4_antwoord1_video_a_christmas_carol.mov","context":"Zorg ervoor dat het geluid aan staat en bekijk het volgende fragment."},
    {"r":4,"type":"keuze","vraag":"Wat gebeurt er in het vervolg van het vorige fragment uit de kerstfilm Home Alone?","opties":["A) Harry krijgt een zware zak over zijn hoofd.","B) Harry wordt geraakt door een vallende verfemmer.","C) Harry krijgt een lading veren in zijn gezicht.","D) Harry krijgt een emmer lijm over zich heen."],"juist":"C) Harry krijgt een lading veren in zijn gezicht.","video":"elementen/ronde_4/ronde4_vraag2_video_home_alone.mov","videoAntw":"elementen/ronde_4/ronde4_antwoord2_video_home_alone.mov","context":"Zorg ervoor dat het geluid aan staat en bekijk het volgende fragment."},
    {"r":4,"type":"volgorde","vraag":"Zet deze kerstfilms in de juiste chronologische volgorde:","opties":["A) The Nightmare Before Christmas","B) Home Alone","C) Love Actually","D) Jingle All the Way"],"juist":"B (1990) → A (1993) → D (1996) → C (2003)","beeld":"elementen/ronde_4/ronde4_vraag3_visueel_voorbeeld.png","volg":"BADC"},
    {"r":4,"type":"volgorde","vraag":"Zet deze kerstfilms in de juiste chronologische volgorde:","opties":["A) Arthur Christmas","B) Last Christmas","C) 8-Bit Christmas","D) Family Switch"],"juist":"A (2011) → B (2019) → C (2021) → D (2023)","beeld":"elementen/ronde_4/ronde4_vraag4_visueel_voorbeeld.png","volg":"ABCD"},
    {"r":4,"type":"keuze","vraag":"Uit welke kerstfilm komt de scène die jullie zojuist gezien hebben?","opties":["A) A Christmas Story","B) Home Alone 2","C) The Santa Clause","D) Christmas with the Kranks"],"juist":"C) The Santa Clause","video":"elementen/ronde_4/ronde4_vraag5_video_the_santa_clause.mov","context":"Zorg ervoor dat het geluid aan staat en bekijk de volgende scène."},
    {"r":4,"type":"keuze","vraag":"Uit welke kerstfilm komt de scène die jullie zojuist gezien hebben?","opties":["A) Red One","B) Falling for Christmas","C) Candy Cane Lane","D) Hot Frosty"],"juist":"A) Red One","video":"elementen/ronde_4/ronde4_vraag6_video_red_one.mov","context":"Zorg ervoor dat het geluid aan staat en bekijk de volgende scène."},
    {"r":4,"type":"keuze","vraag":"Van welke kerstfilm is dit het hoofdpersonage?","opties":["A) The Nightmare Before Christmas","B) Arthur Christmas","C) The Santa Clause","D) How the Grinch Stole Christmas"],"juist":"D) How the Grinch Stole Christmas","beeld":"elementen/ronde_4/ronde4_vraag7_visueel_voorbeeld.jpg"},
    {"r":4,"type":"keuze","vraag":"Van welke kerstfilm is dit het hoofdpersonage?","opties":["A) The Christmas Chronicles","B) Jingle Jangle: A Christmas Journey","C) The Nutcracker and the Four Realms","D) A Boy Called Christmas"],"juist":"B) Jingle Jangle: A Christmas Journey","beeld":"elementen/ronde_4/ronde4_vraag8_visueel_voorbeeld.jpg"},
    {"r":5,"type":"tekst","vraag":"Welk kerstlied wordt hier uitgebeeld?","opties":[],"juist":"Stille Nacht","emo":"🤫 🌙"},
    {"r":5,"type":"tekst","vraag":"Welke kerstfilm zoeken we?","opties":[],"juist":"The Polar Express","emo":"🚂 ❄️ 🎅 🔔"},
    {"r":5,"type":"keuze","vraag":"Welke letter hoort hier niet tussen te staan?","opties":["S","A","O","K","R","A"],"juist":"O) Met de overige letters kan het woord 'kaars' gevormd worden.","kort":"O. De rest vormt het woord ‘kaars’."},
    {"r":5,"type":"keuze","vraag":"Welke letter hoort hier niet tussen te staan?","opties":["G","A","L","I","N","E","R","S"],"juist":"A) Met de overige letters kan het woord 'slinger' gevormd worden.","kort":"A. De rest vormt het woord ‘slinger’."},
    {"r":5,"type":"tekst","vraag":"Deze afbeelding beeldt een kerstwoord heel letterlijk uit. Welk woord zoeken we?","opties":[],"juist":"Kerstballen","beeld":"elementen/ronde_5/ronde5_vraag5_visueel_voorbeeld.jpg"},
    {"r":5,"type":"tekst","vraag":"Deze afbeelding beeldt een kerstwoord heel letterlijk uit. Welk woord zoeken we?","opties":[],"juist":"Rendieren","beeld":"elementen/ronde_5/ronde5_vraag6_visueel_voorbeeld.jpg"},
    {"r":5,"type":"groepen","vraag":"Verdeel de 9 woorden in 3 groepjes van 3 die bij elkaar horen.","opties":["BLITZEN","STILLE NACHT","HERBERG","VIXEN","STAL","LAST CHRISTMAS","DASHER","JINGLE BELLS","STER"],"juist":"Rendieren van de Kerstman: Blitzen – Vixen – Dasher\nKlassieke Kerstverhaal: Stal – Herberg – Ster\nKerstliedjes: Jingle Bells – Stille Nacht – Last Christmas","groepen":[["BLITZEN","VIXEN","DASHER"],["STAL","HERBERG","STER"],["JINGLE BELLS","STILLE NACHT","LAST CHRISTMAS"]],"kort":"Blitzen, Vixen, Dasher · Stal, Herberg, Ster · Jingle Bells, Stille Nacht, Last Christmas"},
    {"r":5,"type":"groepen","vraag":"Verdeel de 9 woorden in 3 groepjes van 3 die bij elkaar horen.","opties":["HOME ALONE","GOUD","ELF","GRINCH","WIEROOK","SCROOGE","THE POLAR EXPRESS","JACK FROST","MIRRE"],"juist":"Iconische kerstfilms: Home Alone – Elf – The Polar Express\nMopperkonten van Kerst: Grinch – Scrooge – Jack Frost\nDe drie geschenken van de Wijzen uit het Oosten: Goud – Wierook – Mirre","groepen":[["HOME ALONE","ELF","THE POLAR EXPRESS"],["GRINCH","SCROOGE","JACK FROST"],["GOUD","WIEROOK","MIRRE"]],"kort":"Home Alone, Elf, The Polar Express · Grinch, Scrooge, Jack Frost · Goud, Wierook, Mirre"},
    {"r":6,"type":"keuze","vraag":"Welke locatie zie je hier versierd voor Kerst?","opties":["A) Wenen, Oostenrijk","B) Neurenberg, Duitsland","C) Praag, Tsjechië","D) Straatsburg, Frankrijk"],"juist":"B) Neurenberg, Duitsland (De Christkindlesmarkt)","beeld":"elementen/ronde_6/ronde6_vraag1_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"Welke locatie zie je hier versierd voor Kerst?","opties":["A) Grote Markt, Antwerpen","B) Trafalgar Square, Londen","C) Rockeffeler Center, New York City","D) Federation Square, Melbourne"],"juist":"C) Rockefeller Center, New York City (De Rockefeller Center Christmas Tree)","beeld":"elementen/ronde_6/ronde6_vraag2_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"In welk land is het een traditie om op kerstavond samen bij KFC te eten? De vraag naar gefrituurde kip is daar zo groot dat mensen weken van tevoren reserveren.","opties":["A) Japan","B) China","C) Zuid-Korea","D) Singapore"],"juist":"A) Japan","beeld":"elementen/ronde_6/ronde6_vraag3_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"In welk land geven mensen elkaar op kerstavond traditioneel boeken cadeau, om vervolgens samen de hele avond te lezen onder een deken met chocolademelk? De traditie heet Jolabokaflod ('Kerstboekenoverstroming').","opties":["A) Noorwegen","B) Nieuw-Zeeland","C) Groenland","D) Ijsland"],"juist":"D) IJsland","beeld":"elementen/ronde_6/ronde6_vraag4_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"Uit welk land komt de typische kerstlekkernij panettone?","opties":["A) Zwitserland","B) Italië","C) Frankrijk","D) Spanje"],"juist":"B) Italië","beeld":"elementen/ronde_6/ronde6_vraag5_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"Uit welk land is de typische kerstlekkernij stollen afkomstig?","opties":["A) Oostenrijk","B) Duitsland","C) Zwitserland","D) België"],"juist":"B) Duitsland","beeld":"elementen/ronde_6/ronde6_vraag6_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"In welk land vieren veel orthodoxe christenen Kerstmis traditioneel op 7 januari in plaats van 25 december?","opties":["A) Griekenland","B) Rusland","C) Italië","D) Portugal"],"juist":"B) Rusland","beeld":"elementen/ronde_6/ronde6_vraag7_visueel_voorbeeld.jpg"},
    {"r":6,"type":"keuze","vraag":"In welk van deze landen valt Kerstmis midden in de zomer?","opties":["A) Canada","B) Mexico","C) Australië","D) Japan"],"juist":"C) Australië","beeld":"elementen/ronde_6/ronde6_vraag8_visueel_voorbeeld.jpg"},
    {"r":7,"type":"tekst","vraag":"Welk overeenkomstig woord kan voor deze 3 woorden worden geplaatst?","opties":["boom","stol","krans"],"juist":"Kerst"},
    {"r":7,"type":"tekst","vraag":"Welk overeenkomstig woord kan voor deze 3 woorden worden geplaatst?","opties":["pop","vlok","bal"],"juist":"Sneeuw"},
    {"r":7,"type":"boodschappen","vraag":"Onthoud de volgorde van het volgende boodschappenlijstje. Je kan hier 2 punten verdienen!","opties":[],"juist":"1. Stokbrood, 2. Roomboter, 3. Champignons, 4. Champagne, 5. Gourmetvlees, 6. Aardappelen, 7. Glühwein, 8. Brie","lijst":["Stokbrood","Roomboter","Champignons","Champagne","Gourmetvlees","Aardappelen","Glühwein","Brie"],"schud":["Champagne","Gourmetvlees","Brie","Aardappelen","Stokbrood","Glühwein","Roomboter","Champignons"],"kort":"Stokbrood, Roomboter, Champignons, Champagne, Gourmetvlees, Aardappelen, Glühwein, Brie","vraag2":"Zet de boodschappen terug in de juiste volgorde"},
    {"r":7,"type":"boodschappen","vraag":"Onthoud de volgorde van het volgende boodschappenlijstje. Je kan hier 2 punten verdienen!","opties":[],"juist":"1. Kerststol, 2. Rollade, 3. Zalm, 4. Bladerdeeg, 5. Wijn, 6. Satésaus, 7. Krieltjes, 8. Komkommer","lijst":["Kerststol","Rollade","Zalm","Bladerdeeg","Wijn","Satésaus","Krieltjes","Komkommer"],"schud":["Bladerdeeg","Satésaus","Komkommer","Wijn","Rollade","Krieltjes","Kerststol","Zalm"],"kort":"Kerststol, Rollade, Zalm, Bladerdeeg, Wijn, Satésaus, Krieltjes, Komkommer","vraag2":"Zet de boodschappen terug in de juiste volgorde"},
    {"r":7,"type":"anagram","vraag":"Zet de letters in de goede volgorde zodat het juiste woord ontstaat:","opties":[],"juist":"Maretak","letters":["K","R","A","M","E","T","A"]},
    {"r":7,"type":"anagram","vraag":"Zet de letters in de goede volgorde zodat het juiste woord ontstaat:","opties":[],"juist":"Arrenslee","letters":["R","E","S","E","N","A","L","E","R"]},
    {"r":7,"type":"emoticons_geheugen","vraag":"Onthoud goed welke 12 kerstemoticons je hieronder ziet!","opties":[],"juist":"🌟 🍷 🛷 🎶","em12":["🎄","⛄","🦌","🎁","🔔","🧦","🕯️","🍪","⭐","🎅","❄️","🎀"],"em16":["🎄","🌟","⛄","🍷","🦌","🎁","🔔","🧦","🛷","🕯️","🍪","⭐","🎅","❄️","🎀","🎶"],"nieuw":["🌟","🍷","🛷","🎶"],"vraag2":"Welke 4 emoticons hierbij zijn gekomen? Je kan hier 2 punten verdienen!"},
    {"r":7,"type":"emoticons_geheugen","vraag":"Onthoud goed welke 12 kerstemoticons je hieronder ziet!","opties":[],"juist":"🥂 🧣 👼 🎺","em12":["🎅","🍪","🎀","🎄","⭐","🧦","⛄","🕯️","❄️","🔔","🦌","🎁"],"em16":["🎅","🍪","🎀","🥂","🎄","🧣","⭐","🧦","⛄","🕯️","❄️","👼","🔔","🎺","🦌","🎁"],"nieuw":["🥂","🧣","👼","🎺"],"vraag2":"Welke 4 emoticons hierbij zijn gekomen? Je kan hier 2 punten verdienen!"},
    {"r":8,"type":"getal","vraag":"Elk jaar in december stromen de tuincentra en kraampjes vol met kerstbomen. Maar hoeveel kerstbomen worden er jaarlijks ongeveer verkocht in Nederland? Je mag er 150.000 vanaf zitten.","opties":[],"juist":"2.500.000","beeld":"elementen/ronde_8/ronde8_vraag1_visueel_voorbeeld.jpg"},
    {"r":8,"type":"getal","vraag":"Hoeveel geeft de gemiddelde Nederlander uit aan kerstcadeaus? Je mag er € 25 naast zitten!","opties":[],"juist":"€325","beeld":"elementen/ronde_8/ronde8_vraag2_visueel_voorbeeld.jpg"},
    {"r":8,"type":"volgorde","vraag":"Zet deze kerstmijlpalen in de juiste chronologische volgorde:","opties":["A) Rudolph het roodneuzige rendier wordt bedacht door een warenhuismedewerker in Chicago.","B) In een gedicht verschijnen voor het eerst rendieren met namen die een slee trekken.","C) Coca-Cola lanceert een reclamecampagne met de vrolijke Kerstman in een rood pak.","D) Louis Prang begint in Amerika als eerste met de massaproductie van kerstkaarten."],"juist":"B (1823) -> D (1875) -> C (1931) -> A (1939)","beeld":"elementen/ronde_8/ronde8_vraag3_visueel_voorbeeld.jpg","volg":"BDCA","kort":"B (1823) -> D (1875) -> C (1931) -> A (1939)"},
    {"r":8,"type":"volgorde","vraag":"Zet deze kerstmijlpalen in de juiste chronologische volgorde:","opties":["A) Edward Johnson hangt voor het eerst elektrische lampjes in een kerstboom.","B) De eerste commerciële kerstkaart wordt gedrukt door Sir Henry Cole in Engeland.","C) De eerste kunstkerstbomen worden commercieel verkocht.","D) De adventskrans wordt uitgevonden door theoloog Johann Wichern in Hamburg."],"juist":"D (1839) → B (1843) → A (1882) → C (1930)","beeld":"elementen/ronde_8/ronde8_vraag4_visueel_voorbeeld.jpg","volg":"DBAC","kort":"D (1839) → B (1843) → A (1882) → C (1930)"},
    {"r":8,"type":"keuze","vraag":"Nederland staat bekend als handelsland. Maar klopt het dat Nederland op China na de grootste exporteur van kerstdecoratie ter wereld is?","opties":["Waar","Niet waar"],"juist":"Waar","beeld":"elementen/ronde_8/ronde8_vraag5_visueel_voorbeeld.jpg"},
    {"r":8,"type":"keuze","vraag":"Nederlanders ruilen hun eigen huiskamer rond Kerst graag in voor het buitenland. Oostenrijk klinkt als de ultieme kersthotspot, maar klopt het dat dit land ook écht onze nummer één bestemming is?","opties":["Waar","Niet waar"],"juist":"Niet waar","beeld":"elementen/ronde_8/ronde8_vraag6_visueel_voorbeeld.jpg"},
    {"r":8,"type":"getal","vraag":"Kerst is verreweg het populairste decemberfeest in Nederland. Maar hoeveel procent van de Nederlandse bevolking viert Kerst eigenlijk? Je mag er 5% vanaf zitten.","opties":[],"juist":"85%","beeld":"elementen/ronde_8/ronde8_vraag7_visueel_voorbeeld.jpg"},
    {"r":8,"type":"getal","vraag":"De een vindt het pure kerstmagie, de ander een absolute kerstmisdaad. Hoeveel procent van de Nederlanders heeft de boom al staan vóór Sinterklaas? Je mag er 5% vanaf zitten.","opties":[],"juist":"25%","beeld":"elementen/ronde_8/ronde8_vraag8_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Vin Diesel + De Grinch","B) Vin Diesel + Shrek","C) Dwayne Johnson + Shrek","D) Dwayne Johnson + De Grinch"],"juist":"D) Dwayne Johnson + De Grinch","beeld":"elementen/ronde_9/ronde9_vraag1_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Chantal Janzen + Anna","B) Wendy van Dijk + Elsa","C) Chantal Janzen + Elsa","D) Wendy van Dijk + Anna"],"juist":"C) Chantal Janzen + Elsa","beeld":"elementen/ronde_9/ronde9_vraag2_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Micky van de Ven + Richie Rich","B) Gareth Bale + Kevin McCallister","C) Micky van de Ven + Kevin McCallister","D) Gareth Bale + Richie Rich"],"juist":"C) Micky van de Ven + Kevin McCallister","beeld":"elementen/ronde_9/ronde9_vraag3_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) René van der Gijp + Harry","B) René van der Gijp + Marv","C) Rob Kamphues + Marv","D) Rob Kamphues + Harry"],"juist":"B) René van der Gijp + Marv","beeld":"elementen/ronde_9/ronde9_vraag4_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Wiz Khalifa + Kerstkabouter","B) Snoop Dogg + Kerstkabouter","C) Snoop Dogg + Kerstelf","D) Wiz Khalifa + Kerstelf"],"juist":"C) Snoop Dogg + Kerstelf","beeld":"elementen/ronde_9/ronde9_vraag5_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Dua Lipa + Sally","B) Dua Lipa + Emily","C) Kendall Jenner + Emily","D) Kendall Jenner + Sally"],"juist":"A) Dua Lipa + Sally","beeld":"elementen/ronde_9/ronde9_vraag6_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Erling Haaland + Kerstgnoom","B) Erling Haaland + Kerstman","C) Kevin de Bruyne + Kerstman","D) Kevin de Bruyne + Kerstgnoom"],"juist":"D) Kevin de Bruyne + Kerstgnoom","beeld":"elementen/ronde_9/ronde9_vraag7_visueel_voorbeeld.jpg"},
    {"r":9,"type":"keuze","vraag":"Welke beroemdheden zijn hier samengevoegd?","opties":["A) Cillian Murphy + Jack Skellington","B) Tom Holland + Jack Skellington","C) Cillian Murphy + Beetlejuice","D) Tom Holland + Beetlejuice"],"juist":"A) Cillian Murphy + Jack Skellington","beeld":"elementen/ronde_9/ronde9_vraag8_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"Hulst en maretak zijn typische winterplanten met een eigen symboliek. Waar hangt men traditiegetrouw een maretak (ook wel mistletoe genoemd) op?","opties":["A) Boven een deuropening","B) In de schoorsteen","C) Onder de kersttafel","D) Aan de voordeurbel"],"juist":"A) Boven een deuropening","beeld":"elementen/ronde_10/ronde10_vraag1_visueel_voorbeeld.jpg"},
    {"r":10,"type":"getal","vraag":"Op hoeveel graden noorderbreedte ligt de geografische Noordpool?","opties":[],"juist":"90","beeld":"elementen/ronde_10/ronde10_vraag2_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"In welk jaar werd het beroemde kerstlied Stille Nacht (Stille Nacht, heilige Nacht) voor het eerst uitgevoerd in Oostenrijk?","opties":["A) 1718","B) 1818","C) 1888","D) 1918"],"juist":"B) 1818","beeld":"elementen/ronde_10/ronde10_vraag3_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"In het Verenigd Koninkrijk is tweede kerstdag bekend als Boxing Day. Waar komt die naam oorspronkelijk vandaan?","opties":["A) Van traditionele bokswedstrijden op tweede kerstdag.","B) Van het uitdelen van cadeautjes of geld in dozen aan personeel en armen.","C) Van het opbergen van de kerstversiering in dozen.","D) Van het versturen van kerstpakketten per post."],"juist":"B) Van het uitdelen van cadeautjes of geld in dozen aan personeel en armen.","beeld":"elementen/ronde_10/ronde10_vraag4_visueel_voorbeeld.jpg"},
    {"r":10,"type":"tekst","vraag":"In welk stripuniversum woont Oom Dagobert (Scrooge McDuck), wiens naam een knipoog is naar Ebenezer Scrooge uit A Christmas Carol?","opties":[],"juist":"Duckstad","beeld":"elementen/ronde_10/ronde10_vraag5_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"Welk hemels figuur verschijnt in het kerstverhaal aan de herders in het veld om het grote nieuws te brengen?","opties":["A) Een aartsengel","B) Een engel des Heren","C) Een cherubijn","D) Een profeet"],"juist":"B) Een engel des Heren","beeld":"elementen/ronde_10/ronde10_vraag6_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"Supermarkten draaien in de dagen voor Kerst overuren. Op welke dag is het in Nederland meestal het allerdrukst met de kerstboodschappen?","opties":["A) 21 december","B) 22 december","C) 23 december","D) 24 december"],"juist":"C) 23 december","beeld":"elementen/ronde_10/ronde10_vraag7_visueel_voorbeeld.jpg"},
    {"r":10,"type":"keuze","vraag":"Elk jaar worden er indrukwekkende kerstbomen opgezet over de hele wereld. Maar in december 2025 brak een 150 jaar oude boom op een Engels landgoed het Guinness World Record als hoogste levende versierde kerstboom ter wereld. Hoe hoog was deze boom?","opties":["A) 44,7 meter","B) 64,6 meter","C) 53,4 meter","D) 71,2 meter"],"juist":"A) 44,7 meter","beeld":"elementen/ronde_10/ronde10_vraag8_visueel_voorbeeld.jpg"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n🎁 + 🎁 = 16\n🎁 + 🔔 + 🔔 = 14\n🎁 + 🎁 + 🔔 = ?","opties":[],"juist":"19"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n🎄 + 🎄 = 18\n🎄 + 🎁 + 🎁 = 21\n🎄 + 🎄 - 🎁 = ?","opties":[],"juist":"12"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n❄️ + ❄️ + ❄️ = 12\n❄️ + 🔔 + 🔔 = 18\n🔔 + ⭐ + ⭐ = 13\n❄️ + 🔔 × ⭐ = ?","opties":[],"juist":"25"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n⛄ + ⛄ = 16\n⛄ + 🎁 + 🎁 = 18\n🎁 + 🎄 + 🎄 = 17\n(⛄ + 🎁) × 🎄 = ?","opties":[],"juist":"78"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n🔔 + 🔔 + 🎁 = 15\n🎁 + ⭐ + ⭐ = 17\n🔔 + ⭐ = 9\n🔔 × ⭐ + 🎁 = ?","opties":[],"juist":"27"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n⭐ + ⭐ + ⭐ = 18\n⭐ + 🎁 + 🎁 = 14\n🎁 + 🔔 + 🔔 = 8\n⭐ × 🎁 - 🔔 = ?","opties":[],"juist":"22"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n🎄 + 🔔 = 13\n🔔 + ⭐ = 8\n🎄 + ⭐ = 11\n🎄 + 🔔 × ⭐ = ?","opties":[],"juist":"23"},
    {"r":11,"type":"getal","vraag":"Wat is de uitkomst van deze kerstrebus?\n\n❄️ + ⛄ = 15\n⛄ + 🎄 = 12\n❄️ + 🎄 + 🎄 = 12\n(⛄ - ❄️) × 🎄 + ❄️ = ?","opties":[],"juist":"15"},
    {"r":12,"type":"keuze","vraag":"In de film Love Actually speelt een verouderde rockster een foute kerstsingle om weer bovenaan de hitlijsten te komen. Hoe heet dat fictieve nummer?","opties":["A) Christmas Is All Around","B) December Magic","C) Winter Nights","D) Snowflake Song"],"juist":"A) Christmas Is All Around","beeld":"elementen/ronde_12/ronde12_vraag1_visueel_voorbeeld.jpg"},
    {"r":12,"type":"keuze","vraag":"Welk land schenkt al sinds 1947 bijna elk jaar een grote kerstboom aan de stad Londen als dank voor de Britse steun tijdens de Tweede Wereldoorlog?","opties":["A) Zweden","B) Noorwegen","C) Denemarken","D) Finland"],"juist":"B) Noorwegen","beeld":"elementen/ronde_12/ronde12_vraag2_visueel_voorbeeld.jpg"},
    {"r":12,"type":"tekst","vraag":"Welke kleur heeft de beroemde kerstman in de klassieke Coca-Cola reclames uit de jaren dertig (geschilderd door Haddon Sundblom)?","opties":[],"juist":"Rood","beeld":"elementen/ronde_12/ronde12_vraag3_visueel_voorbeeld.jpg"},
    {"r":12,"type":"keuze","vraag":"In welk land is het een bekende kersttraditie om op 24 december om 15:00 uur massaal naar een speciaal Disney kerstprogramma (Kalle Anka och hans vänner önskar God Jul) op televisie te kijken?","opties":["A) Zweden","B) Denemarken","C) Finland","D) Noorwegen"],"juist":"A) Zweden","beeld":"elementen/ronde_12/ronde12_vraag4_visueel_voorbeeld.jpg"},
    {"r":12,"type":"getal","vraag":"Hoeveel rendieren trekken volgens het klassieke gedicht A Visit from St. Nicholas ('Twas the Night Before Christmas) oorspronkelijk de slee van de Kerstman (dus zónder Rudolph)?","opties":[],"juist":"8","beeld":"elementen/ronde_12/ronde12_vraag5_visueel_voorbeeld.jpg"},
    {"r":12,"type":"tekst","vraag":"In welke maand begint elk jaar de winter in Nederland?","opties":[],"juist":"December","beeld":"elementen/ronde_12/ronde12_vraag6_visueel_voorbeeld.jpg"},
    {"r":12,"type":"keuze","vraag":"Wat is de naam van het beroemde ballet waarin een meisje op kerstavond een houten pop cadeau krijgt die tot leven komt en vecht tegen de Muizenkoning?","opties":["A) De Schone Slaapster","B) Het Zwanenmeer","C) De Notenkraker","D) Raymonda"],"juist":"C) De Notenkraker","beeld":"elementen/ronde_12/ronde12_vraag7_visueel_voorbeeld.jpg"},
    {"r":12,"type":"getal","vraag":"Hoeveel dagen duurt de periode tussen Eerste kerstdag en Driekoningen als je beide dagen meetelt?","opties":[],"juist":"13","beeld":"elementen/ronde_12/ronde12_vraag8_visueel_voorbeeld.jpg"}
  ]/*EINDE*/;

  var NAMEN = {
    1: 'Kennisronde',
    2: 'Muziekronde',
    3: 'Beeldronde',
    4: 'Filmronde',
    5: 'Puzzelronde',
    6: 'Wereldwijde Ronde',
    7: 'Spelronde',
    8: 'Schattingsronde',
    9: 'Beroemdhedenronde',
    10: 'Kennisronde',
    11: 'Kerstrebusronde',
    12: 'Kennisronde'
  };
  var ALLE_RONDES = [null];
  V.forEach(function (v, i) {
    var r = ALLE_RONDES[v.r] || (ALLE_RONDES[v.r] = { nr: v.r, van: i, tot: i, naam: NAMEN[v.r] || '' });
    r.tot = i; v.nr = i - r.van + 1;
  });
  ALLE_RONDES.forEach(function (r) { if (r) r.aantal = r.tot - r.van + 1; });

  var actieveRondes = 8;
  var RONDES = ALLE_RONDES.slice(0, actieveRondes + 1);
  var LAATSTE = actieveRondes;
  var actieveVragen = V.filter(function (v) { return v.r <= actieveRondes; });

  function stelRondesIn(aantalRondes) {
    var n = Number(aantalRondes);
    if (n !== 8 && n !== 10 && n !== 12) n = 8;
    actieveRondes = n;
    RONDES = ALLE_RONDES.slice(0, actieveRondes + 1);
    LAATSTE = actieveRondes;
    actieveVragen = V.filter(function (v) { return v.r <= actieveRondes; });
    window.QR.RONDES = RONDES;
    window.QR.LAATSTE = LAATSTE;
    window.QR.V = actieveVragen;
  }

  var MISTLETOE_VARIANTEN = [
    'mistletoe',
    'mistleto',
    'misteltoe',
    'mistle tow',
    'mistletoh',
    'mistletoee',
    'misteltoh',
    'misteltow',
    'mistletoew',
    'misteltoew',
    'mistelto'
  ];

  var SINTERKLAAS_VARIANTEN = [
    'sinterklaas',
    'sint-nicolaas',
    'sint nicolaas',
    'sint nikolaas',
    'sint-nikolaas'
  ];

  var PEPERKOEK_VARIANTEN = [
    'peperkoekman',
    'peperkoekmannetje',
    'peperkoek man',
    'peperkoek mannetje',
    'gingerbread',
    'ginger bread',
    'gingerbread men',
    'gingerbread man',
    'ginger bread men',
    'ginger bread man',
    'peper koek',
    'peperkoek'
  ];

  function peperkoekGoed(gegeven) {
    var schoon = String(gegeven || '').trim().toLowerCase().replace(/^[.]+|[.]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!schoon) return false;
    return PEPERKOEK_VARIANTEN.some(function (o) {
      return schoon === o || spelfout(schoon, o);
    });
  }

  function sinterklaasGoed(gegeven) {
    var schoon = String(gegeven || '').trim().toLowerCase().replace(/^[.]+|[.]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!schoon) return false;
    return SINTERKLAAS_VARIANTEN.some(function (v) {
      return schoon === v || spelfout(schoon, v);
    });
  }

  function mistletoeGoed(gegeven) {
    var schoon = String(gegeven || '').trim().toLowerCase().replace(/^[.]+|[.]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!schoon) return false;
    var zonderSpatie = schoon.replace(/\s+/g, '');
    if (MISTLETOE_VARIANTEN.some(function (v) { return schoon === v || zonderSpatie === v.replace(/\s+/g, ''); })) {
      return true;
    }
    return spelfout(schoon, 'mistletoe');
  }

  function isGeheugen(i) { return i === 50 || i === 51 || i === 54 || i === 55; }
  function isVolgordeGeheugen(i) { return i === 50 || i === 51; }
  function isEmojiGeheugen(i) { return i === 54 || i === 55; }
  function tijd(i) {
    if (isVolgordeGeheugen(i)) return TIJD_VOLGORDE_GEHEUGEN;
    if (isEmojiGeheugen(i)) return TIJD_EMOJI_GEHEUGEN;
    return isGeheugen(i) ? TIJD_GEHEUGEN : TIJD;
  }
  function geheugenWeergave(i, overSec, totSec) {
    var kijkDuur = isVolgordeGeheugen(i) ? KIJK_VOLGORDE_GEHEUGEN : (isEmojiGeheugen(i) ? KIJK_EMOJI_GEHEUGEN : KIJK);
    var tot = (typeof totSec === 'number' && totSec > 0) ? totSec : tijd(i);
    var w = Math.max(0, tot - Math.max(0, overSec));
    if (w < kijkDuur) return { sec: kijkDuur - w, max: kijkDuur, fase: 1 };
    if (w < kijkDuur + WACHT) return { sec: kijkDuur + WACHT - w, max: WACHT, fase: 2 };
    return { sec: Math.max(0, overSec), max: Math.max(tot - kijkDuur - WACHT, 1), fase: 3 };
  }
  function heeftFragment(v) { return !!(v && (v.video || v.audio)); }
  function startVorm(i) { return heeftFragment(actieveVragen[i]) ? { index: i, subfase: 'fragment' } : i; }
  function lees(p) { return (p && typeof p === 'object') ? { i: p.index, sub: p.subfase || null } : { i: p, sub: null }; }
  function overzichtRonde(i) { if (i <= -101 && i >= -100 - (LAATSTE - 1)) return -i - 100; if (i >= actieveVragen.length) return LAATSTE; return 0; }

  function spelfout(gegeven, juist) {
    var a = String(gegeven || '').trim().toLowerCase().replace(/^[.]+|[.]+$/g, '').trim();
    var b = String(juist || '').trim().toLowerCase().replace(/^[.]+|[.]+$/g, '').trim();
    if (a === b) return true;
    var rij = [], i, j;
    for (j = 0; j <= b.length; j++) { rij[j] = []; rij[j][0] = j; }
    for (i = 0; i <= a.length; i++) rij[0][i] = i;
    for (j = 1; j <= b.length; j++) for (i = 1; i <= a.length; i++) {
      rij[j][i] = Math.min(rij[j][i - 1] + 1, rij[j - 1][i] + 1, rij[j - 1][i - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return rij[b.length][a.length] <= 2;
  }
  function groepenGoed(antw, verwacht) {
    if (!antw) return false;
    var g = String(antw).toLowerCase().split('|').map(function (x) {
      return x.split(',').map(function (w) { return w.trim(); }).filter(Boolean).sort().join(',');
    }).filter(Boolean).sort();
    var v = verwacht.map(function (x) { return x.map(function (w) { return w.toLowerCase().trim(); }).sort().join(','); }).sort();
    return g.length === 3 && g.every(function (val, n) { return val === v[n]; });
  }
  function emojiGoed(antw, verwacht) {
    if (!antw) return false;
    var g = String(antw).split(',').map(function (e) { return e.trim(); }).filter(Boolean);
    if (g.length !== verwacht.length) return false;
    return verwacht.every(function (e) { return g.indexOf(e) > -1; });
  }
  function emojiJuistAantal(antw, verwacht) {
    if (!antw) return 0;
    var g = String(antw).split(',').map(function (e) { return e.trim(); }).filter(Boolean);
    return verwacht.filter(function (e) { return g.indexOf(e) > -1; }).length;
  }
  function emojiPunten(antw, verwacht) {
    var goedAantal = emojiJuistAantal(antw, verwacht);
    if (goedAantal >= 4) return 2;
    if (goedAantal >= 3) return 1;
    return 0;
  }
  function volgordeJuistAantal(antw, verwachtLijst) {
    if (!antw || !Array.isArray(verwachtLijst) || !verwachtLijst.length) return 0;
    var gegeven = String(antw).split(',').map(function (t) { return t.trim().toLowerCase(); }).filter(Boolean);
    if (gegeven.length !== verwachtLijst.length) return 0;
    var opJuistePlek = 0;
    for (var n = 0; n < verwachtLijst.length; n++) {
      if (gegeven[n] === String(verwachtLijst[n]).trim().toLowerCase()) opJuistePlek++;
    }
    return opJuistePlek;
  }
  function volgordeGeheugenPunten(antw, verwachtLijst) {
    var opJuistePlek = volgordeJuistAantal(antw, verwachtLijst);
    if (opJuistePlek === 8) return 2;
    if (opJuistePlek >= 6) return 1;
    return 0;
  }
  function begint(a, s) { return a.indexOf(s) === 0; }
  function bevat(a, s) { return a.indexOf(s) > -1; }
  function letters(a) { return a.replace(/[^a-z]/gi, '').toLowerCase(); }
  function tussen(a, patroon, min, max) { var n = parseFloat(a.replace(patroon, '').replace(',', '.')); return !isNaN(n) && n >= min && n <= max; }

  function vraagPunten(index, antw) {
    if (!antw) return 0;
    if (index === 50) return volgordeGeheugenPunten(antw, actieveVragen[50] && actieveVragen[50].lijst);
    if (index === 51) return volgordeGeheugenPunten(antw, actieveVragen[51] && actieveVragen[51].lijst);
    if (index === 54) return emojiPunten(antw, ['🌟', '🍷', '🛷', '🎶']);
    if (index === 55) return emojiPunten(antw, ['🥂', '🧣', '👼', '🎺']);
    return isJuist(index, antw) ? 1 : 0;
  }

  function isJuist(index, antw) {
    if (!antw) return false;
    var a = String(antw).trim().toLowerCase();
    switch (index) {
      case 0: return begint(a, 'b') || bevat(a, 'duitsland');
      case 1: return begint(a, 'c') || a === '4';
      case 2: return begint(a, 'a') || bevat(a, 'mexico');
      case 3: return sinterklaasGoed(a);
      case 4: return a === '6' || bevat(a, 'zes');
      case 5: return spelfout(a, 'Drenthe');
      case 6: return bevat(a, 'waar') && !bevat(a, 'niet');
      case 7: return bevat(a, 'niet waar');

      case 8: return begint(a, 'd') || bevat(a, 'mariah carey');
      case 9: return begint(a, 'b') || bevat(a, 'wonderful christmastime');
      case 10: return mistletoeGoed(a);
      case 11: return spelfout(a, 'begun');
      case 12: return begint(a, 'a') || bevat(a, 'most wonderful time');
      case 13: return begint(a, 'b') || bevat(a, 'santa claus is coming');
      case 14: return letters(a) === 'abcd';
      case 15: return letters(a) === 'bcda';

      case 16: return spelfout(a, 'piek') || spelfout(a, 'kerstpiek') || bevat(a, 'piek');
      case 17: return peperkoekGoed(a);
      case 18: return spelfout(a, 'Emma Watson');
      case 19: return spelfout(a, 'John Legend');
      case 20: return begint(a, 'd') || bevat(a, 'rum');
      case 21: return begint(a, 'a') || bevat(a, 'marsepein');
      case 22: return tussen(a, /[^0-9.,-]/g, 141 - 15, 141 + 15);
      case 23: return tussen(a, /[^0-9.,-]/g, 103 - 15, 103 + 15);

      case 24: return begint(a, 'c') || bevat(a, 'dansen');
      case 25: return begint(a, 'c') || bevat(a, 'veren');
      case 26: return letters(a) === 'badc';
      case 27: return letters(a) === 'abcd';
      case 28: return begint(a, 'c') || bevat(a, 'santa clause');
      case 29: return begint(a, 'a') || bevat(a, 'red one');
      case 30: return begint(a, 'd') || bevat(a, 'grinch');
      case 31: return begint(a, 'b') || bevat(a, 'jingle jangle');

      case 32: return spelfout(a, 'Stille Nacht') || spelfout(a, 'silent night') || a === 'silent night';
      case 33: return spelfout(a, 'The Polar Express') || spelfout(a, 'Polar Express') || spelfout(a, 'De Polar Express');
      case 34: return begint(a, 'o') || bevat(a, 'kaars');
      case 35: return begint(a, 'a') || bevat(a, 'slinger');
      case 36: return spelfout(a, 'kerstballen') || spelfout(a, 'kerstbal');
      case 37: return spelfout(a, 'rendieren') || spelfout(a, 'rendier');
      case 38: return groepenGoed(a, [['blitzen', 'vixen', 'dasher'], ['stal', 'herberg', 'ster'], ['jingle bells', 'stille nacht', 'last christmas']]);
      case 39: return groepenGoed(a, [['home alone', 'elf', 'the polar express'], ['grinch', 'scrooge', 'jack frost'], ['goud', 'wierook', 'mirre']]);

      case 40: return begint(a, 'b') || bevat(a, 'neurenberg');
      case 41: return begint(a, 'c') || bevat(a, 'rockefeller') || bevat(a, 'new york');
      case 42: return begint(a, 'a') || bevat(a, 'japan');
      case 43: return begint(a, 'd') || bevat(a, 'ijsland');
      case 44: return begint(a, 'b') || bevat(a, 'italië') || bevat(a, 'italie');
      case 45: return begint(a, 'b') || bevat(a, 'duitsland');
      case 46: return begint(a, 'b') || bevat(a, 'rusland');
      case 47: return begint(a, 'c') || bevat(a, 'australië') || bevat(a, 'australie');

      case 48: return spelfout(a, 'kerst');
      case 49: return spelfout(a, 'sneeuw');
      case 50: return volgordeGeheugenPunten(antw, actieveVragen[50] && actieveVragen[50].lijst) >= 1;
      case 51: return volgordeGeheugenPunten(antw, actieveVragen[51] && actieveVragen[51].lijst) >= 1;
      case 52: return a.replace(/\s+/g, '') === 'maretak';
      case 53: return a.replace(/\s+/g, '') === 'arrenslee';
      case 54: return emojiPunten(antw, ['🌟', '🍷', '🛷', '🎶']) >= 1;
      case 55: return emojiPunten(antw, ['🥂', '🧣', '👼', '🎺']) >= 1;

      case 56: var n1 = parseFloat(a.replace(/[^0-9.]/g, '')); if (n1 < 100) n1 = n1 * 1000000; return !isNaN(n1) && n1 >= 2350000 && n1 <= 2650000;
      case 57: return tussen(a, /[^0-9.,]/g, 300, 350);
      case 58: return letters(a) === 'bdca';
      case 59: return letters(a) === 'dbac';
      case 60: return bevat(a, 'waar') && !bevat(a, 'niet');
      case 61: return bevat(a, 'niet waar');
      case 62: return tussen(a, /[^0-9.,]/g, 80, 90);
      case 63: return tussen(a, /[^0-9.,]/g, 20, 30);

      case 64: return begint(a, 'd') || (bevat(a, 'dwayne johnson') && bevat(a, 'grinch'));
      case 65: return begint(a, 'c') || (bevat(a, 'chantal janzen') && bevat(a, 'elsa'));
      case 66: return begint(a, 'c') || (bevat(a, 'micky van de ven') && bevat(a, 'kevin'));
      case 67: return begint(a, 'b') || (bevat(a, 'rené van der gijp') || bevat(a, 'rene van der gijp')) && bevat(a, 'marv');
      case 68: return begint(a, 'c') || (bevat(a, 'snoop dogg') && bevat(a, 'elf'));
      case 69: return begint(a, 'a') || (bevat(a, 'dua lipa') && bevat(a, 'sally'));
      case 70: return begint(a, 'd') || (bevat(a, 'kevin de bruyne') && bevat(a, 'kerstgnoom'));
      case 71: return begint(a, 'a') || (bevat(a, 'cillian murphy') && bevat(a, 'jack skellington'));

      case 72: return begint(a, 'a') || bevat(a, 'deuropening');
      case 73: return tussen(a, /[^0-9.,-]/g, 90, 90);
      case 74: return begint(a, 'b') || bevat(a, '1818');
      case 75: return begint(a, 'b') || bevat(a, 'dozen');
      case 76: return spelfout(a, 'Duckstad') || spelfout(a, 'Donald Duck');
      case 77: return begint(a, 'b') || bevat(a, 'engel des heren');
      case 78: return begint(a, 'c') || bevat(a, '23 december') || a === '23';
      case 79: return begint(a, 'a') || bevat(a, '44,7') || bevat(a, '44.7');

      case 80: return a === '19';
      case 81: return a === '12';
      case 82: return a === '25';
      case 83: return a === '78';
      case 84: return a === '27';
      case 85: return a === '22';
      case 86: return a === '23';
      case 87: return a === '15';

      case 88: return begint(a, 'a') || bevat(a, 'christmas is all around');
      case 89: return begint(a, 'b') || bevat(a, 'noorwegen');
      case 90: return spelfout(a, 'Rood');
      case 91: return begint(a, 'a') || bevat(a, 'zweden');
      case 92: return a === '8' || bevat(a, 'acht');
      case 93: return spelfout(a, 'December');
      case 94: return begint(a, 'c') || bevat(a, 'notenkraker');
      case 95: return a === '13' || bevat(a, 'dertien');
    }
    return false;
  }

  function punten(antw, van, tot) { var p = 0; antw = antw || {}; for (var i = van; i <= tot; i++) p += vraagPunten(i, antw[i]); return p; }
  function ranglijst(namen, alle, tot) {
    var sc = namen.map(function (n) { return { naam: n, p: punten(alle[n], 0, tot) }; })
      .sort(function (a, b) { return b.p - a.p || a.naam.localeCompare(b.naam); });
    var plaats = 0, vorige = null;
    sc.forEach(function (s, i) { if (s.p !== vorige) { plaats = i + 1; vorige = s.p; } s.plaats = plaats; });
    return sc;
  }

  function kaal(optie) { return String(optie).replace(/^[A-D]\)\s*/, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pijlen(s) { return String(s).replace(/\s*->\s*/g, ' → '); }
  function juistTekst(v) { return v.kort || pijlen(kaal(v.juist)); }
  function antwoordTekst(v, a) {
    if (a === undefined || a === null || a === '') return '';
    if (v.type === 'volgorde') return pijlen(a);
    if (v.type === 'groepen') return String(a).split('|').map(function (g) { return g.trim(); }).join(' · ');
    if (v.type === 'keuze') return kaal(a);
    return String(a);
  }

  function optieStijl(vraag, i) {
    if (vraag.opties.length === 2) return i === 0 ? { k: 'b', teken: 'vink' } : { k: 'a', teken: 'kruis' };
    return { k: 'abcd'[i % 4], teken: 'ABCD'[i % 4] };
  }
  var ICOON = {
    vink: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>',
    kruis: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pijl: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    telefoon: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/></svg>',
    klok: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    speel: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    geluid: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
    oog: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    op: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    neer: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    wis: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>',
    info: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11v6"/><circle cx="12" cy="7.2" r=".6" fill="currentColor"/></svg>'
  };
  function teken(t) { return ICOON[t] || esc(t); }

  function voorbeeld(i, goed) {
    var v = actieveVragen[i];
    switch (v.type) {
      case 'keuze':
        if (goed) return v.opties.filter(function (o) { return isJuist(i, o); })[0];
        var fout = v.opties.filter(function (o) { return !isJuist(i, o); });
        return fout[Math.floor(Math.random() * fout.length)];
      case 'tekst': return goed ? v.juist : 'Weet ik niet';
      case 'getal': return goed ? String(v.juist).replace(/[^0-9]/g, '') : '7';
      case 'volgorde': return (goed ? v.volg : 'DCBA').split('').join(' -> ');
      case 'groepen': return goed ? v.groepen.map(function (g) { return g.join(', '); }).join(' | ')
        : [v.opties.slice(0, 3), v.opties.slice(3, 6), v.opties.slice(6, 9)].map(function (g) { return g.join(', '); }).join(' | ');
      case 'boodschappen': return (goed ? v.lijst : v.schud).join(', ');
      case 'anagram': return goed ? v.juist.toUpperCase() : v.letters.join('');
      case 'emoticons_geheugen': return (goed ? v.nieuw : v.em16.slice(0, 4)).join(', ');
    }
    return '';
  }

  function maakServer(zendUit) {
    var s = { idx: -1, eind: false, podiumOnthuld: false, tussenstandRonde: null, pauze: false, over: null, totaal: null, namen: [], antw: {} };
    function status() {
      return {
        huidigeVraagIndex: s.idx,
        toonEindstand: s.eind,
        podiumOnthuld: s.podiumOnthuld,
        tussenstandRonde: s.tussenstandRonde,
        pauze: s.pauze,
        over: s.over,
        totaal: s.totaal,
        actieveDeelnemers: s.namen.slice(),
        alleAntwoorden: s.antw
      };
    }
    var sv = {
      s: s, status: status,
      handel: function (ev, d) {
        if (ev === 'hallo') zendUit('update-status', status());
        else if (ev === 'registreer-deelnemer') {
          if (d && s.namen.indexOf(d) === -1) s.namen.push(d);
          zendUit('update-deelnemers', s.namen.slice());
          zendUit('update-status', status());
        }
        else if (ev === 'verwijder-deelnemer') {
          if (d) {
            s.namen = s.namen.filter(function (n) { return n !== d; });
            delete s.antw[d];
          }
          zendUit('update-deelnemers', s.namen.slice());
          zendUit('update-status', status());
        }
        else if (ev === 'volgende-vraag') {
          s.idx = d; s.eind = false; s.podiumOnthuld = false; s.tussenstandRonde = null; s.pauze = false; s.over = null; s.totaal = null;
          zendUit('zet-vraag', d);
          zendUit('update-status', status());
        }
        else if (ev === 'toon-tussenstand') {
          s.tussenstandRonde = d; s.eind = false; s.podiumOnthuld = false; s.pauze = false;
          zendUit('toon-tussenstand', d);
          zendUit('update-status', status());
        }
        else if (ev === 'sync-tijd') {
          if (d && typeof d === 'object') {
            if (typeof d.pauze === 'boolean') s.pauze = d.pauze;
            if (typeof d.over === 'number') s.over = d.over;
            if (typeof d.totaal === 'number') s.totaal = d.totaal;
          }
          zendUit('sync-tijd', d);
        }
        else if (ev === 'sla-antwoord op') {
          (s.antw[d.naam] = s.antw[d.naam] || {})[d.vraagIndex] = d.antwoord;
          var aantal = s.namen.filter(function (n) { return s.antw[n] && s.antw[n][d.vraagIndex] !== undefined; }).length;
          zendUit('update-ingezonden', { vraagIndex: d.vraagIndex, aantal: aantal, totaal: s.namen.length, alleAntwoorden: s.antw });
        }
        else if (ev === 'toon-eindstand') {
          s.eind = true; s.podiumOnthuld = false; s.tussenstandRonde = null; s.idx = 999; s.pauze = false;
          zendUit('update-status', status());
        }
        else if (ev === 'podium-onthuld') {
          s.eind = true; s.podiumOnthuld = true;
          zendUit('podium-onthuld');
          zendUit('update-status', status());
        }
        else if (ev === 'reset-quiz') {
          s.idx = -1; s.eind = false; s.podiumOnthuld = false; s.tussenstandRonde = null; s.pauze = false; s.over = null; s.totaal = null; s.namen = []; s.antw = {};
          zendUit('quiz-gereset');
        }
      }
    };
    return sv;
  }

  function autopiloot(sv) {
    var t = null, basis = sv.handel;
    function soloVorm(i) { return heeftFragment(actieveVragen[i]) ? { index: i, subfase: 'vraag' } : i; }
    function na(ms) { clearTimeout(t); t = setTimeout(volgende, SNEL ? Math.min(ms, 900) : ms); }
    function volgende() {
      var i = lees(sv.s.idx).i, r = overzichtRonde(i);
      if (r === LAATSTE) {
        basis('toon-eindstand');
        setTimeout(function () { basis('podium-onthuld'); }, SNEL ? 900 : 12000);
        return;
      }
      if (r) { basis('volgende-vraag', soloVorm(RONDES[r + 1].van)); return plan(); }
      var ronde = RONDES[actieveVragen[i].r];
      if (i < ronde.tot) basis('volgende-vraag', soloVorm(i + 1));
      else basis('volgende-vraag', ronde.nr === LAATSTE ? actieveVragen.length : -(100 + ronde.nr));
      plan();
    }
    function plan() { var i = lees(sv.s.idx).i; if (i >= 0 && i < actieveVragen.length) na((tijd(i) + 2) * 1000); else if (overzichtRonde(i)) na(12000); }
    sv.handel = function (ev, d) {
      basis(ev, d);
      if (ev === 'registreer-deelnemer' && sv.s.idx === -1) { clearTimeout(t); t = setTimeout(function () { basis('volgende-vraag', 0); plan(); }, 3000); }
      if (ev === 'sla-antwoord op') na(2200);
      if (ev === 'reset-quiz') clearTimeout(t);
    };
  }

  function demoSocket(rol, kamer) {
    var luisteraars = {}, bc = null, server = null, gekoppeld = false, solo = false;
    var kanaal = 'quizrondje-demo' + (kamer ? '-' + kamer : '');
    try { bc = new BroadcastChannel(kanaal); } catch (e) { bc = null; }
    function lokaal(ev, d) { setTimeout(function () { (luisteraars[ev] || []).forEach(function (f) { f(d); }); }, 0); }
    function zendUit(ev, d) { lokaal(ev, d); if (bc && rol === 'host') bc.postMessage({ t: 'ev', ev: ev, d: d }); }
    function wordSolo() { solo = true; server = maakServer(zendUit); autopiloot(server); lokaal('update-status', server.status()); }

    if (rol === 'host') {
      server = maakServer(zendUit);
      if (bc) bc.onmessage = function (m) { if (m.data && m.data.t === 'emit') server.handel(m.data.ev, m.data.d); };
      lokaal('update-status', server.status());
    } else if (bc) {
      bc.onmessage = function (m) { if (m.data && m.data.t === 'ev' && !solo) { gekoppeld = true; lokaal(m.data.ev, m.data.d); } };
      bc.postMessage({ t: 'emit', ev: 'hallo' });
      setTimeout(function () { if (!gekoppeld) wordSolo(); }, 700);
    } else { wordSolo(); }

    return {
      on: function (ev, f) { (luisteraars[ev] = luisteraars[ev] || []).push(f); },
      emit: function (ev, d) {
        if (server) server.handel(ev, d);
        else if (bc) bc.postMessage({ t: 'emit', ev: ev, d: d });
      }
    };
  }

  function verbind(rol) {
    var dwing = /[?&]demo\b/.test(location.search);
    var params = new URLSearchParams(location.search);
    var kamer = (params.get('kamer') || '').trim().toUpperCase();
    if (window.io && !dwing) {
      return {
        socket: window.io({ query: { kamer: kamer, rol: rol || 'deelnemer' } }),
        demo: false,
        kamer: kamer
      };
    }
    return { socket: demoSocket(rol, kamer), demo: true, kamer: kamer };
  }

  window.QR = {
    V: actieveVragen, RONDES: RONDES, LAATSTE: LAATSTE, TIJD: TIJD, KIJK: KIJK, WACHT: WACHT, OVERZICHT: OVERZICHT, SNEL: SNEL,
    stelRondesIn: stelRondesIn,
    tijd: tijd, geheugenWeergave: geheugenWeergave, isGeheugen: isGeheugen, heeftFragment: heeftFragment, startVorm: startVorm, lees: lees, overzichtRonde: overzichtRonde,
    isJuist: isJuist, punten: punten, ranglijst: ranglijst, voorbeeld: voorbeeld,
    volgordeJuistAantal: volgordeJuistAantal, emojiJuistAantal: emojiJuistAantal,
    kaal: kaal, esc: esc, juistTekst: juistTekst, antwoordTekst: antwoordTekst, optieStijl: optieStijl, teken: teken, ICOON: ICOON, verbind: verbind
  };
})();

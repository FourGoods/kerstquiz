(function (root) {
  'use strict';

  var TIJD = 45;
  var KIJK = 15;
  var WACHT = 5;
  var SNEL = /[?&]snel/.test(location.search);

  var OPTIE_KLEUR = ['a', 'b', 'c', 'd'];
  var OPTIE_LETTER = ['A', 'B', 'C', 'D'];
  var OPTIE_ICOON = ['triangle', 'diamond', 'circle', 'square'];

  var ICOON = {
    triangle: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4L21 19H3z"/></svg>',
    diamond: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L20.5 12L12 21L3.5 12z"/></svg>',
    circle: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>',
    square: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
    pijl: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    vink: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5"/></svg>',
    kruis: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    klok: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    telefoon: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    oog: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    geluid: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
    speel: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5l13 6.5-13 6.5z"/></svg>',
    wis: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14l-4-4 4-4"/><path d="M5 10h10a4 4 0 0 1 0 8h-3"/></svg>',
    op: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    neer: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    info: '<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10.5v6"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/></svg>'
  };

  function teken(t) {
    if (t.length === 1) return t;
    return ICOON[t] || t;
  }

  function optieStijl(v, n) {
    var k = OPTIE_KLEUR[n % 4];
    if (v.tekens === 'letters') return { k: k, teken: OPTIE_LETTER[n % 4] };
    return { k: k, teken: OPTIE_ICOON[n % 4] };
  }

  var RONDE_NAMEN = {
    1: 'Kerstklassiekers',
    2: 'Gezellig fout & herkenbaar',
    3: 'Ingezoomd & onherkenbaar',
    4: 'Film- & tv-momenten',
    5: 'Raad de kersthit',
    6: 'Kerstsferen & tradities',
    7: 'Kerstgeheugen',
    8: 'De grote kerstfinale'
  };

  var DUBBELE_GEHEUGEN = [50, 51, 54, 55];

  var ALLE_VRAGEN = [
    // RONDE 1
    {
      r: 1, nr: 1, type: 'keuze', tekens: 'letters',
      vraag: 'In welk jaar werd het allereerste kerstkaartje verstuurd door Sir Henry Cole?',
      opties: ['1821', '1843', '1867', '1889'],
      juist: '1843'
    },
    {
      r: 1, nr: 2, type: 'tekst',
      vraag: 'Hoe heet het beroemde kerstverhaal van Charles Dickens uit 1843 waarin Ebenezer Scrooge wordt bezocht door drie geesten?',
      opties: [],
      juist: 'A Christmas Carol'
    },
    {
      r: 1, nr: 3, type: 'keuze', tekens: 'letters',
      vraag: 'Welke kleur heeft de neus van Rudolph, het bekendste rendier van de kerstman?',
      opties: ['Goud', 'Rood', 'Roze', 'Oranje'],
      juist: 'Rood'
    },
    {
      r: 1, nr: 4, type: 'keuze', tekens: 'letters',
      vraag: 'In welk land is het een bekende traditie om met kerst een augurk in de kerstboom te verstoppen?',
      opties: ['Oostenrijk', 'Duitsland', 'Zweden', 'België'],
      juist: 'Duitsland'
    },
    {
      r: 1, nr: 5, type: 'tekst',
      vraag: 'Welke beroemde engel kondigt volgens het kerstverhaal de geboorte van Jezus aan aan de herders?',
      opties: [],
      juist: 'Gabriël'
    },
    {
      r: 1, nr: 6, type: 'keuze', tekens: 'letters',
      vraag: 'Wat is de traditionele naam voor de Engelse kerstcake vol gedroogd fruit, kruiden en vaak een laagje marsepein?',
      opties: ['Yule Log', 'Christmas Pudding', 'Fruitcake', 'Christmas Cake'],
      juist: 'Christmas Cake'
    },
    {
      r: 1, nr: 7, type: 'keuze', tekens: 'letters',
      vraag: 'Welke drie geschenken brachten de drie wijzen uit het oosten mee volgens de traditie?',
      opties: [
        'Goud, zilver en mirre',
        'Goud, wierook en mirre',
        'Wierook, kaneel en goud',
        'Goud, parels en wierook'
      ],
      juist: 'Goud, wierook en mirre'
    },
    {
      r: 1, nr: 8, type: 'keuze', tekens: 'letters',
      vraag: 'Wat betekent het woord ‘Noël’ dat rond kerst veel op kaarten en versiering staat?',
      opties: ['Vrede op aarde', 'Geboorte', 'Winterlicht', 'Feestdag'],
      juist: 'Geboorte'
    },

    // RONDE 2
    {
      r: 2, nr: 1, type: 'keuze', tekens: 'letters',
      vraag: 'Welk dier staat symbool voor de bekende kersttrui met een rood neusje die in de wintermaanden opduikt?',
      opties: ['Een ijsbeer', 'Een rendier', 'Een pinguïn', 'Een sneeuwuil'],
      juist: 'Een rendier'
    },
    {
      r: 2, nr: 2, type: 'tekst',
      vraag: 'Hoe heet de groene, harige spelbreker uit Dr. Seuss’ verhaal die een hekel heeft aan kerst?',
      opties: [],
      juist: 'De Grinch'
    },
    {
      r: 2, nr: 3, type: 'keuze', tekens: 'letters',
      vraag: 'Wat hangen mensen met de feestdagen vaak op boven een deuropening voor een kus?',
      opties: ['Een hulsttak', 'Een maretak', 'Een dennenappel', 'Een kerstster'],
      juist: 'Een maretak'
    },
    {
      r: 2, nr: 4, type: 'tekst',
      vraag: 'Maak de bekende kerstzin af: ‘All I Want for Christmas Is…’',
      opties: [],
      juist: 'You'
    },
    {
      r: 2, nr: 5, type: 'keuze', tekens: 'letters',
      vraag: 'Wat wordt er in Nederland en België vaak op tafel gezet als feestelijk hoofdgerecht met kerst?',
      opties: ['Gourmetstel', 'Frites met stoofvlees', 'Haring met uitjes', 'Erwtensoep'],
      juist: 'Gourmetstel'
    },
    {
      r: 2, nr: 6, type: 'tekst',
      vraag: 'Welke gezellige drank wordt in de winter warm geserveerd met vaak kaneel, kruidnagel en sinaasappel?',
      opties: [],
      juist: 'Glühwein'
    },
    {
      r: 2, nr: 7, type: 'keuze', tekens: 'letters',
      vraag: 'Welke van deze is een echte klassieke kerstfilm?',
      opties: ['The Holiday', 'Notting Hill', 'Mamma Mia!', 'Four Weddings and a Funeral'],
      juist: 'The Holiday'
    },
    {
      r: 2, nr: 8, type: 'tekst',
      vraag: 'Hoe heet het populaire kerstnummer van Wham! uit 1984?',
      opties: [],
      juist: 'Last Christmas'
    },

    // RONDE 3
    {
      r: 3, nr: 1, type: 'tekst',
      vraag: 'Wat zie je op deze ingezoomde kerstfoto?',
      beeld: 'elementen/ronde3/vraag1_zoom.jpg',
      antwBeeld: 'elementen/ronde3/vraag1_antwoord.jpg',
      opties: [],
      juist: 'Een kerstbal'
    },
    {
      r: 3, nr: 2, type: 'keuze', tekens: 'letters',
      vraag: 'Wat herken je hier van dichtbij?',
      beeld: 'elementen/ronde3/vraag2_zoom.jpg',
      antwBeeld: 'elementen/ronde3/vraag2_antwoord.jpg',
      opties: ['Een kaars', 'Een kerstkrans', 'Een peperkoekhuisje', 'Een kerstsok'],
      juist: 'Een peperkoekhuisje'
    },
    {
      r: 3, nr: 3, type: 'keuze', tekens: 'letters',
      vraag: 'Welk voorwerp is hier sterk vergroot weergegeven?',
      beeld: 'elementen/ronde3/vraag3_zoom.jpg',
      opties: ['Een sneeuwvlok', 'Een dennenappel', 'Een kerstster', 'Een kerstbel'],
      juist: 'Een sneeuwvlok'
    },
    {
      r: 3, nr: 4, type: 'tekst',
      vraag: 'Wat is dit detail van een kerstklassieker?',
      beeld: 'elementen/ronde3/vraag4_zoom.jpg',
      opties: [],
      juist: 'Een kerstmuts'
    },
    {
      r: 3, nr: 5, type: 'keuze', tekens: 'letters',
      vraag: 'Wat zie je hier in close-up?',
      beeld: 'elementen/ronde3/vraag5_zoom.jpg',
      opties: ['Een kerstboompiek', 'Een cadeau onder de boom', 'Een kaneelstokje', 'Een lichtjesslinger'],
      juist: 'Een kerstboompiek'
    },
    {
      r: 3, nr: 6, type: 'tekst',
      vraag: 'Welk winters detail is hier afgebeeld?',
      beeld: 'elementen/ronde3/vraag6_zoom.jpg',
      opties: [],
      juist: 'Hulst'
    },
    {
      r: 3, nr: 7, type: 'keuze', tekens: 'letters',
      vraag: 'Waar kijk je hier tegenaan?',
      beeld: 'elementen/ronde3/vraag7_zoom.jpg',
      opties: ['Een kerststal', 'Een sneeuwpop', 'Een adventskrans', 'Een kerstboom'],
      juist: 'Een sneeuwpop'
    },
    {
      r: 3, nr: 8, type: 'tekst',
      vraag: 'Wat is dit ingezoomde beeld?',
      beeld: 'elementen/ronde3/vraag8_zoom.jpg',
      opties: [],
      juist: 'Een cadeaulint'
    },

    // RONDE 4
    {
      r: 4, nr: 1, type: 'keuze', tekens: 'letters',
      vraag: 'Uit welke beroemde kerstfilm komt dit fragment?',
      video: 'elementen/ronde4/vraag1_fragment.mp4',
      videoAntw: 'elementen/ronde4/vraag1_antwoord.mp4',
      context: 'Kijk en luister goed naar het filmfragment.',
      opties: ['A Christmas Carol', 'Elf', 'Home Alone', 'The Polar Express'],
      juist: 'A Christmas Carol'
    },
    {
      r: 4, nr: 2, type: 'tekst',
      vraag: 'Hoe heet de jongen die per ongeluk alleen thuisblijft in dit bekende kerstfragment?',
      video: 'elementen/ronde4/vraag2_fragment.mp4',
      videoAntw: 'elementen/ronde4/vraag2_antwoord.mp4',
      context: 'Bekijk het fragment en let goed op de hoofdpersoon.',
      opties: [],
      juist: 'Kevin McCallister'
    },
    {
      r: 4, nr: 3, type: 'keuze', tekens: 'letters',
      vraag: 'Waar speelt dit bekende kerstfilmfragment zich af?',
      video: 'elementen/ronde4/vraag3_fragment.mp4',
      context: 'Let op de omgeving en sfeer in het fragment.',
      opties: ['In New York', 'In Londen', 'In Lapland', 'In Parijs'],
      juist: 'In New York'
    },
    {
      r: 4, nr: 4, type: 'tekst',
      vraag: 'Welke kerstfilm herken je aan dit fragment?',
      video: 'elementen/ronde4/vraag4_fragment.mp4',
      context: 'Kijk aandachtig naar het beeld en geluid.',
      opties: [],
      juist: 'Love Actually'
    },
    {
      r: 4, nr: 5, type: 'keuze', tekens: 'letters',
      vraag: 'Welk personage staat centraal in dit fragment?',
      video: 'elementen/ronde4/vraag5_fragment.mp4',
      context: 'Let goed op wie er in beeld komt.',
      opties: ['Buddy de elf', 'De kerstman', 'Ebenezer Scrooge', 'Frosty de sneeuwpop'],
      juist: 'Buddy de elf'
    },
    {
      r: 4, nr: 6, type: 'tekst',
      vraag: 'Wat gebeurt er opvallends in dit kerstfragment?',
      video: 'elementen/ronde4/vraag6_fragment.mp4',
      context: 'Kijk goed naar wat er in het fragment gebeurt.',
      opties: [],
      juist: 'De trein rijdt door de sneeuw'
    },
    {
      r: 4, nr: 7, type: 'keuze', tekens: 'letters',
      vraag: 'Welke film hoort bij dit bekende moment?',
      video: 'elementen/ronde4/vraag7_fragment.mp4',
      context: 'Herken je dit fragment uit een bekende film?',
      opties: ['The Holiday', 'Arthur Christmas', 'Miracle on 34th Street', 'The Grinch'],
      juist: 'Arthur Christmas'
    },
    {
      r: 4, nr: 8, type: 'tekst',
      vraag: 'Hoe heet de film waarin dit fragment voorkomt?',
      video: 'elementen/ronde4/vraag8_fragment.mp4',
      context: 'Luister en kijk goed naar het fragment.',
      opties: [],
      juist: 'Home Alone 2'
    },

    // RONDE 5
    {
      r: 5, nr: 1, type: 'tekst',
      vraag: 'Welk woord ontbreekt in dit kerstliedje?',
      audio: 'elementen/ronde5/vraag1.mp3',
      context: 'Luister naar het fragment en vul het ontbrekende woord in.',
      opties: ['Silent night, holy ____'],
      juist: 'night'
    },
    {
      r: 5, nr: 2, type: 'keuze', tekens: 'letters',
      vraag: 'Welke artiest of groep zingt dit kerstnummer?',
      audio: 'elementen/ronde5/vraag2.mp3',
      context: 'Luister goed naar de stem en de muziek.',
      opties: ['Mariah Carey', 'Wham!', 'Chris Rea', 'Brenda Lee'],
      juist: 'Chris Rea'
    },
    {
      r: 5, nr: 3, type: 'tekst',
      vraag: 'Hoe heet dit vrolijke kerstliedje?',
      audio: 'elementen/ronde5/vraag3.mp3',
      context: 'Luister naar het korte muziekfragment.',
      opties: [],
      juist: 'Jingle Bells'
    },
    {
      r: 5, nr: 4, type: 'keuze', tekens: 'letters',
      vraag: 'Welk woord hoort op de open plek in de songtekst?',
      audio: 'elementen/ronde5/vraag4.mp3',
      context: 'Luister goed naar het gezongen stukje.',
      opties: ['Sneeuw', 'Sterren', 'Klokken', 'Kaarsen'],
      juist: 'Klokken'
    },
    {
      r: 5, nr: 5, type: 'tekst',
      vraag: 'Wie zingt dit bekende kerstlied?',
      audio: 'elementen/ronde5/vraag5.mp3',
      context: 'Let op de stijl en de stem in het fragment.',
      opties: [],
      juist: 'Brenda Lee'
    },
    {
      r: 5, nr: 6, type: 'keuze', tekens: 'letters',
      vraag: 'Wat is de titel van dit nummer?',
      audio: 'elementen/ronde5/vraag6.mp3',
      context: 'Luister naar de melodie en de zang.',
      opties: ['Driving Home for Christmas', 'Rockin’ Around the Christmas Tree', 'Merry Christmas Everyone', 'Blue Christmas'],
      juist: 'Merry Christmas Everyone'
    },
    {
      r: 5, nr: 7, type: 'tekst',
      vraag: 'Welk woord ontbreekt in dit refrein?',
      audio: 'elementen/ronde5/vraag7.mp3',
      context: 'Luister goed naar de tekst in het fragment.',
      opties: ['Feliz ____, próspero año y felicidad'],
      juist: 'Navidad'
    },
    {
      r: 5, nr: 8, type: 'keuze', tekens: 'letters',
      vraag: 'Welk kerstlied hoor je hier?',
      audio: 'elementen/ronde5/vraag8.mp3',
      context: 'Luister naar het fragment.',
      opties: ['O Come, All Ye Faithful', 'We Wish You a Merry Christmas', 'Deck the Halls', 'Hark! The Herald Angels Sing'],
      juist: 'Deck the Halls'
    },

    // RONDE 6
    {
      r: 6, nr: 1, type: 'keuze', tekens: 'letters',
      vraag: 'Wat is een ‘buche de Noël’ dat rond kerst vaak op tafel staat?',
      opties: ['Een kerstboomstronk-gebak', 'Een soort glühwein', 'Een kerstlied', 'Een rendierslee'],
      juist: 'Een kerstboomstronk-gebak'
    },
    {
      r: 6, nr: 2, type: 'tekst',
      vraag: 'In welke maand valt Eerste en Tweede Kerstdag?',
      opties: [],
      juist: 'December'
    },
    {
      r: 6, nr: 3, type: 'keuze', tekens: 'letters',
      vraag: 'Welke plant wordt rond kerst vaak in een rode pot cadeau gegeven en heeft groene bladeren en felle schutbladeren?',
      opties: ['Kerstster', 'Hulst', 'Lavendel', 'Amaryllis'],
      juist: 'Kerstster'
    },
    {
      r: 6, nr: 4, type: 'keuze', tekens: 'letters',
      vraag: 'Wat is een ‘kerststol’ van oorsprong?',
      opties: ['Een rijkgevuld zoet brood met spijs', 'Een hartige taart met wild', 'Een koekje met gember', 'Een warm drankje met room'],
      juist: 'Een rijkgevuld zoet brood met spijs'
    },
    {
      r: 6, nr: 5, type: 'tekst',
      vraag: 'Hoe noem je de traditie waarbij je met een groep een naam trekt en een cadeautje koopt?',
      opties: [],
      juist: 'Lootjes trekken'
    },
    {
      r: 6, nr: 6, type: 'keuze', tekens: 'letters',
      vraag: 'Welke datum is Kerstavond?',
      opties: ['23 december', '24 december', '25 december', '26 december'],
      juist: '24 december'
    },
    {
      r: 6, nr: 7, type: 'keuze', tekens: 'letters',
      vraag: 'Wat hangt er traditioneel boven of aan de kerstboom als stralend middelpunt?',
      opties: ['Een ster of piek', 'Een bel', 'Een muts', 'Een strik'],
      juist: 'Een ster of piek'
    },
    {
      r: 6, nr: 8, type: 'tekst',
      vraag: 'Welk winters fenomeen zorgt ervoor dat je soms een ‘witte kerst’ hebt?',
      opties: [],
      juist: 'Sneeuw'
    },

    // RONDE 7: KERSGEHEUGEN (indexen 48..55; 50, 51, 54, 55 tellen maximaal 2 punten)
    {
      r: 7, nr: 1, type: 'boodschappen',
      vraag: 'Onthoud deze 8 kerstboodschappen in de juiste volgorde (1 t/m 8).',
      vraag2: 'Zet de boodschappen in de juiste volgorde van 1 t/m 8.',
      lijst: ['Kaneelstokjes', 'Kerststol', 'Mandarijnen', 'Gourmetvlees', 'Chocolademelk', 'Kerstballen', 'Pepernoten', 'Slagroom'],
      schud: ['Chocolademelk', 'Kerststol', 'Slagroom', 'Kaneelstokjes', 'Pepernoten', 'Mandarijnen', 'Kerstballen', 'Gourmetvlees'],
      juist: 'Kaneelstokjes, Kerststol, Mandarijnen, Gourmetvlees, Chocolademelk, Kerstballen, Pepernoten, Slagroom'
    },
    {
      r: 7, nr: 2, type: 'boodschappen',
      vraag: 'Onthoud dit kerstlijstje van 1 t/m 8 goed.',
      vraag2: 'Welke volgorde van 1 t/m 8 hoort bij dit lijstje?',
      lijst: ['Kerstkrans', 'Kruidnagel', 'Sinaasappels', 'Cadeaulint', 'Kaarsen', 'Adventskalender', 'Kastanjes', 'Glühwein'],
      schud: ['Cadeaulint', 'Glühwein', 'Kerstkrans', 'Adventskalender', 'Kruidnagel', 'Kastanjes', 'Sinaasappels', 'Kaarsen'],
      juist: 'Kerstkrans, Kruidnagel, Sinaasappels, Cadeaulint, Kaarsen, Adventskalender, Kastanjes, Glühwein'
    },
    {
      r: 7, nr: 3, type: 'emoticons_geheugen',
      vraag: 'Kijk goed naar deze 12 kerst-emoticons.',
      vraag2: 'Welke 4 emoticons zijn er nieuw bijgekomen?',
      em12: ['🎄', '🎅', '🤶', '🦌', '⛄', '❄️', '🎁', '🔔', '🕯️', '⭐', '🍪', '🍷'],
      em16: ['🎄', '🎅', '🤶', '🦌', '⛄', '❄️', '🎁', '🔔', '🕯️', '⭐', '🍪', '🍷', '🧦', '🎶', '🔥', '🧸'],
      juist: '🧦, 🎶, 🔥, 🧸'
    },
    {
      r: 7, nr: 4, type: 'emoticons_geheugen',
      vraag: 'Onthoud deze 12 winterse emoticons.',
      vraag2: 'Tik de 4 nieuwe emoticons aan.',
      em12: ['❄️', '☃️', '🏔️', '🧤', '🧣', '🎿', '🛷', '🔥', '☕', '🌙', '✨', '🌲'],
      em16: ['❄️', '☃️', '🏔️', '🧤', '🧣', '🎿', '🛷', '🔥', '☕', '🌙', '✨', '🌲', '🦉', '🦊', '🥧', '🎇'],
      juist: '🦉, 🦊, 🥧, 🎇'
    },
    {
      r: 7, nr: 5, type: 'boodschappen',
      vraag: 'Onthoud deze 8 items van 1 t/m 8.',
      vraag2: 'Zet deze 8 items op volgorde van 1 t/m 8.',
      lijst: ['Dennetakken', 'Kerstkaart', 'Sterretjes', 'Amandelspijs', 'Warme choco', 'Kerstmuts', 'Lichtjes', 'Hulstblad'],
      schud: ['Lichtjes', 'Dennetakken', 'Warme choco', 'Kerstkaart', 'Hulstblad', 'Sterretjes', 'Kerstmuts', 'Amandelspijs'],
      juist: 'Dennetakken, Kerstkaart, Sterretjes, Amandelspijs, Warme choco, Kerstmuts, Lichtjes, Hulstblad'
    },
    {
      r: 7, nr: 6, type: 'boodschappen',
      vraag: 'Onthoud deze volgorde van 1 t/m 8.',
      vraag2: 'Welke volgorde van 1 t/m 8 stond er op het scherm?',
      lijst: ['Kerstboom', 'Rendier', 'Sneeuwpop', 'Cadeau', 'Kerstbel', 'Kerstster', 'Kaars', 'Kerstsok'],
      schud: ['Kerstbel', 'Kerstboom', 'Kerstsok', 'Rendier', 'Kaars', 'Sneeuwpop', 'Kerstster', 'Cadeau'],
      juist: 'Kerstboom, Rendier, Sneeuwpop, Cadeau, Kerstbel, Kerstster, Kaars, Kerstsok'
    },
    {
      r: 7, nr: 7, type: 'emoticons_geheugen',
      vraag: 'Kijk goed naar deze 12 emoticons.',
      vraag2: 'Welke 4 emoticons zijn nieuw?',
      em12: ['🎁', '🎄', '🔔', '⛄', '❄️', '⭐', '🎅', '🕯️', '🍪', '🦌', '🍷', '🎶'],
      em16: ['🎁', '🎄', '🔔', '⛄', '❄️', '⭐', '🎅', '🕯️', '🍪', '🦌', '🍷', '🎶', '👑', '🎻', '🥨', '🌟'],
      juist: '👑, 🎻, 🥨, 🌟'
    },
    {
      r: 7, nr: 8, type: 'emoticons_geheugen',
      vraag: 'Onthoud deze 12 kerst-emoticons.',
      vraag2: 'Tik de 4 nieuwe emoticons aan.',
      em12: ['🎅', '🎄', '🎁', '❄️', '⛄', '🔔', '🕯️', '⭐', '🦌', '🍪', '🍷', '🧦'],
      em16: ['🎅', '🎄', '🎁', '❄️', '⛄', '🔔', '🕯️', '⭐', '🦌', '🍪', '🍷', '🧦', '🛷', '🧸', '🎶', '🌟'],
      juist: '🛷, 🧸, 🎶, 🌟'
    },

    // RONDE 8: DE GROTE KERSTFINALE
    {
      r: 8, nr: 1, type: 'groepen',
      vraag: 'Maak 3 groepjes van 3 woorden die bij elkaar horen.',
      opties: ['Rudolph', 'Blitzen', 'Comet', 'Glühwein', 'Chocolademelk', 'Kerststol', 'Kerstbal', 'Piek', 'Slinger'],
      juist: 'Rudolph, Blitzen, Comet | Glühwein, Chocolademelk, Kerststol | Kerstbal, Piek, Slinger'
    },
    {
      r: 8, nr: 2, type: 'anagram',
      vraag: 'Welk kerstwoord vorm je met deze letters?',
      letters: ['S', 'N', 'E', 'E', 'U', 'W', 'P', 'O', 'P'],
      juist: 'SNEEUWPOP'
    },
    {
      r: 8, nr: 3, type: 'volgorde',
      vraag: 'Zet deze kerstmomenten op chronologische volgorde (van vroeg naar laat op een dag).',
      opties: ['Wakker worden op Eerste Kerstdag', 'Kerstavond vieren', 'Kerstontbijt eten', 'Kerstbrunch of -diner'],
      juist: 'B -> C -> A -> D'
    },
    {
      r: 8, nr: 4, type: 'keuze', tekens: 'letters',
      vraag: 'Welke letter hoort er niet bij in dit winterse rijtje?',
      opties: ['K', 'E', 'R', 'S', 'T', 'Z', 'B', 'O', 'O', 'M'],
      juist: 'Z'
    },
    {
      r: 8, nr: 5, type: 'groepen',
      vraag: 'Verdeel deze 9 begrippen in 3 groepjes van 3.',
      opties: ['Maria', 'Jozef', 'Herders', 'Sneeuwvlok', 'IJzel', 'Vorst', 'Maretak', 'Hulst', 'Kerstster'],
      juist: 'Maria, Jozef, Herders | Sneeuwvlok, IJzel, Vorst | Maretak, Hulst, Kerstster'
    },
    {
      r: 8, nr: 6, type: 'anagram',
      vraag: 'Welk kerstwoord zit er verstopt in deze letters?',
      letters: ['K', 'E', 'R', 'S', 'T', 'B', 'A', 'L', 'L', 'E', 'N'],
      juist: 'KERSTBALLEN'
    },
    {
      r: 8, nr: 7, type: 'volgorde',
      vraag: 'Zet deze gebeurtenissen in de volgorde waarin ze in het jaar komen.',
      opties: ['Oudejaarsavond', 'Kerstavond', 'Sinterklaasavond', 'Nieuwjaarsdag'],
      juist: 'C -> B -> A -> D'
    },
    {
      r: 8, nr: 8, type: 'keuze', tekens: 'letters',
      vraag: 'Welke letter valt buiten de boot bij de letters van K-E-R-S-T-M-A-N?',
      opties: ['K', 'E', 'R', 'S', 'T', 'M', 'A', 'N', 'X'],
      juist: 'X'
    }
  ];

  var V = ALLE_VRAGEN.slice();
  var RONDES = {};
  var LAATSTE = 8;

  function herbouwRondes() {
    RONDES = {};
    var maxR = 0;
    V.forEach(function (v, i) {
      if (!RONDES[v.r]) {
        RONDES[v.r] = { nr: v.r, naam: RONDE_NAMEN[v.r] || ('Ronde ' + v.r), van: i, tot: i, aantal: 0 };
      }
      RONDES[v.r].tot = i;
      RONDES[v.r].aantal += 1;
      if (v.r > maxR) maxR = v.r;
    });
    LAATSTE = maxR;
  }

  function stelRondesIn(aantal) {
    if (aantal === 8) {
      V = ALLE_VRAGEN.slice();
    } else if (aantal === 10) {
      V = ALLE_VRAGEN.slice(0, 80);
    } else if (aantal === 12) {
      V = ALLE_VRAGEN.slice(0, 96);
    } else {
      V = ALLE_VRAGEN.slice();
    }
    herbouwRondes();
    return V;
  }

  herbouwRondes();

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function kaal(o) {
    return String(o == null ? '' : o);
  }

  function heeftFragment(v) {
    return !!(v && (v.video || v.audio));
  }

  function isGeheugen(i) {
    var v = V[i];
    return !!(v && (v.type === 'boodschappen' || v.type === 'emoticons_geheugen'));
  }

  function tijd(i) {
    var v = V[i];
    if (!v) return TIJD;
    if (isGeheugen(i)) {
      var kijkDuur = (i === 50 || i === 51 || i === 54 || i === 55) ? 25 : KIJK;
      return kijkDuur + WACHT + 35;
    }
    if (v.type === 'groepen' || v.type === 'volgorde') return 55;
    if (v.type === 'anagram') return 50;
    return TIJD;
  }

  function geheugenWeergave(i, over, nuMax) {
    var v = V[i];
    var maxT = (typeof nuMax === 'number' && nuMax > 0) ? nuMax : tijd(i);
    var verstreken = Math.max(0, maxT - Math.max(0, over));
    var kijkDuur = (i === 50 || i === 51 || i === 54 || i === 55) ? 25 : KIJK;
    if (verstreken < kijkDuur) {
      return { fase: 1, sec: Math.max(0, kijkDuur - verstreken), max: kijkDuur };
    }
    if (verstreken < kijkDuur + WACHT) {
      return { fase: 2, sec: Math.max(0, kijkDuur + WACHT - verstreken), max: WACHT };
    }
    var antwDuur = Math.max(1, maxT - kijkDuur - WACHT);
    return { fase: 3, sec: Math.max(0, over), max: antwDuur };
  }

  function startVorm(i) {
    var v = V[i];
    if (!v) return i;
    if (heeftFragment(v)) return { index: i, subfase: 'fragment' };
    return i;
  }

  function lees(raw) {
    if (raw && typeof raw === 'object') {
      return { i: raw.index, sub: raw.subfase || null };
    }
    return { i: raw, sub: null };
  }

  function overzichtRonde(i) {
    if (typeof i === 'number' && i <= -101 && i >= -112) {
      var r = Math.abs(i) - 100;
      if (RONDES[r]) return r;
    }
    return null;
  }

  function juistTekst(v) {
    if (!v) return '';
    return v.juist;
  }

  function antwoordTekst(v, a) {
    if (a === undefined || a === null) return '';
    if (Array.isArray(a)) return a.join(', ');
    return String(a);
  }

  function normaliseer(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .replace(/[^\w\sàáâãäåçèéêëìíîïñòóôõöùúûüýÿ]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isJuist(i, a) {
    if (a === undefined || a === null || a === '') return false;
    var v = V[i];
    if (!v) return false;
    var antw = antwoordTekst(v, a);
    var juist = juistTekst(v);
    if (v.type === 'groepen') {
      var doelGroepen = juist.split('|').map(function (g) {
        return g.split(',').map(function (x) { return normaliseer(x); }).sort().join(',');
      }).sort().join('||');
      var gegevenGroepen = antw.split('|').map(function (g) {
        return g.split(',').map(function (x) { return normaliseer(x); }).sort().join(',');
      }).sort().join('||');
      return doelGroepen === gegevenGroepen;
    }
    if (v.type === 'emoticons_geheugen') {
      var doelEm = juist.split(',').map(function (x) { return x.trim(); }).filter(Boolean).sort().join(',');
      var gegevenEm = antw.split(',').map(function (x) { return x.trim(); }).filter(Boolean).sort().join(',');
      return doelEm === gegevenEm;
    }
    return normaliseer(antw) === normaliseer(juist);
  }

  function punten(antwMap, vanIdx, totIdx) {
    if (!antwMap) return 0;
    var start = Math.max(0, vanIdx || 0);
    var einde = Math.min(V.length - 1, totIdx);
    var totaalPunten = 0;
    for (var i = start; i <= einde; i++) {
      var v = V[i];
      var a = antwMap[i];
      if (a === undefined || a === null || a === '') continue;
      if (DUBBELE_GEHEUGEN.indexOf(i) > -1) {
        if (isJuist(i, a)) {
          totaalPunten += 2;
        } else if (v.type === 'boodschappen') {
          var gegeven = antwoordTekst(v, a).split(',').map(function (x) { return normaliseer(x); });
          var juistLijst = v.lijst.map(function (x) { return normaliseer(x); });
          var opPlek = 0;
          for (var k = 0; k < Math.min(gegeven.length, juistLijst.length); k++) {
            if (gegeven[k] === juistLijst[k]) opPlek++;
          }
          if (opPlek >= 4) totaalPunten += 1;
        } else if (v.type === 'emoticons_geheugen') {
          var doelSet = v.juist.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
          var gegSet = antwoordTekst(v, a).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
          var treffers = 0;
          gegSet.forEach(function (item) {
            if (doelSet.indexOf(item) > -1) treffers++;
          });
          if (treffers >= 2) totaalPunten += 1;
        }
      } else if (isJuist(i, a)) {
        totaalPunten += 1;
      }
    }
    return totaalPunten;
  }

  function ranglijst(spelers, alleAntwoorden, totIdx) {
    var lijst = (spelers || []).map(function (naam) {
      return {
        naam: naam,
        p: punten(alleAntwoorden && alleAntwoorden[naam], 0, totIdx),
        plaats: 1
      };
    });
    lijst.sort(function (a, b) {
      if (b.p !== a.p) return b.p - a.p;
      return a.naam.localeCompare(b.naam, 'nl');
    });
    var plaats = 1;
    for (var i = 0; i < lijst.length; i++) {
      if (i > 0 && lijst[i].p < lijst[i - 1].p) plaats = i + 1;
      lijst[i].plaats = plaats;
    }
    return lijst;
  }

  function voorbeeld(i, goed) {
    var v = V[i];
    if (!v) return '';
    if (goed) {
      if (v.type === 'volgorde') return 'A -> B -> C -> D';
      return v.juist;
    }
    if (v.opties && v.opties.length) {
      var foutOptie = v.opties.filter(function (o) { return normaliseer(o) !== normaliseer(v.juist); })[0];
      if (foutOptie) return foutOptie;
    }
    return 'Geen idee';
  }

  function verbind(rol) {
    var params = new URLSearchParams(location.search);
    var demo = params.has('demo') || location.protocol === 'file:';
    var kamer = params.get('kamer') || '';

    if (demo || typeof root.io !== 'function') {
      var listeners = {};
      var fakeSocket = {
        on: function (ev, fn) {
          if (!listeners[ev]) listeners[ev] = [];
          listeners[ev].push(fn);
        },
        emit: function () {}
      };
      return { socket: fakeSocket, demo: true, kamer: kamer };
    }

    var socket = root.io(kamer ? { query: { kamer: kamer, rol: rol } } : undefined);
    return { socket: socket, demo: false, kamer: kamer };
  }

  root.QR = {
    TIJD: TIJD,
    KIJK: KIJK,
    WACHT: WACHT,
    SNEL: SNEL,
    ICOON: ICOON,
    teken: teken,
    optieStijl: optieStijl,
    kaal: kaal,
    esc: esc,
    heeftFragment: heeftFragment,
    isGeheugen: isGeheugen,
    tijd: tijd,
    geheugenWeergave: geheugenWeergave,
    startVorm: startVorm,
    lees: lees,
    overzichtRonde: overzichtRonde,
    juistTekst: juistTekst,
    antwoordTekst: antwoordTekst,
    isJuist: isJuist,
    punten: punten,
    ranglijst: ranglijst,
    voorbeeld: voorbeeld,
    stelRondesIn: stelRondesIn,
    verbind: verbind,
    get V() { return V; },
    get RONDES() { return RONDES; },
    get LAATSTE() { return LAATSTE; }
  };
})(window);

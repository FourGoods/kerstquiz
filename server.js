const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const UUR_MS = 60 * 60 * 1000;
const DAG_MS = 24 * UUR_MS;
const GELDIG_NA_AANKOOP_MS = 30 * DAG_MS;
const SPEELDUUR_NA_OPENEN_MS = 48 * UUR_MS;
const GELDIGE_RONDES = [8, 10, 12];

// Gebruik KAMERS_BESTAND (bijv. op Render Persistent Disk) of standaard ./data/kamers.json
const KAMERS_BESTAND = process.env.KAMERS_BESTAND || path.join(__dirname, 'data', 'kamers.json');

const kamers = new Map();

function normaliseerRondes(waarde) {
  const n = Number(waarde);
  return GELDIGE_RONDES.includes(n) ? n : 8;
}

function maakKamer({ code, rondes = 8, maxSpelers = 25, gekochtOp = Date.now() }) {
  const gekochtTs = Number(gekochtOp) || Date.now();
  return {
    code: String(code).trim().toUpperCase(),
    rondes: normaliseerRondes(rondes),
    maxSpelers: Number(maxSpelers) || 25,
    gekochtOp: gekochtTs,
    geldigTot: gekochtTs + GELDIG_NA_AANKOOP_MS,
    gestartOp: null,
    speelbaarTot: null,
    actieveDeelnemers: [],
    huidigeVraagIndex: -1,
    toonEindstand: false,
    podiumOnthuld: false,
    tussenstandRonde: null,
    quizAntwoorden: {},
    ingediendeAntwoordenPerVraag: {},
    vraagPauze: false,
    vraagOver: null,
    vraagTotaal: null
  };
}

function laadKamers() {
  try {
    if (!fs.existsSync(KAMERS_BESTAND)) return;
    const raw = fs.readFileSync(KAMERS_BESTAND, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    Object.values(parsed).forEach((k) => {
      if (k && k.code) {
        const basis = maakKamer({
          code: k.code,
          rondes: k.rondes,
          maxSpelers: k.maxSpelers,
          gekochtOp: k.gekochtOp
        });
        kamers.set(basis.code, {
          ...basis,
          ...k,
          code: basis.code,
          rondes: normaliseerRondes(k.rondes !== undefined ? k.rondes : basis.rondes),
          podiumOnthuld: Boolean(k.podiumOnthuld)
        });
      }
    });
  } catch (err) {
    console.error('Fout bij laden van kamers:', err.message);
  }
}

let bewaarTimer = null;
function bewaarKamersNu() {
  try {
    fs.mkdirSync(path.dirname(KAMERS_BESTAND), { recursive: true });
    const obj = {};
    for (const [code, kamer] of kamers.entries()) {
      obj[code] = kamer;
    }
    const tijdelijk = `${KAMERS_BESTAND}.tmp`;
    fs.writeFileSync(tijdelijk, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tijdelijk, KAMERS_BESTAND);
  } catch (err) {
    console.error('Fout bij opslaan van kamers:', err.message);
  }
}

function planOpslag() {
  if (bewaarTimer) clearTimeout(bewaarTimer);
  bewaarTimer = setTimeout(() => {
    bewaarTimer = null;
    bewaarKamersNu();
  }, 150);
}

laadKamers();
if (!kamers.has('TEST2026')) {
  kamers.set('TEST2026', maakKamer({ code: 'TEST2026', rondes: 8, maxSpelers: 25 }));
  bewaarKamersNu();
}

function beoordeelKamer(kamer) {
  const nu = Date.now();
  if (!kamer) {
    return { ok: false, reden: 'ongeldig', melding: 'Deze quizlink is ongeldig of niet gevonden.' };
  }
  if (nu > kamer.geldigTot) {
    return {
      ok: false,
      reden: 'verlopen_30d',
      melding: 'Deze quizlink is verlopen. De geldigheid van 30 dagen na aankoop is voorbij.'
    };
  }
  if (kamer.speelbaarTot !== null && nu > kamer.speelbaarTot) {
    return {
      ok: false,
      reden: 'verlopen_48u',
      melding: 'De speeltijd van 48 uur na het starten van de quiz is verstreken.'
    };
  }
  return { ok: true, kamer };
}

function start48UursKlokIndienNodig(kamer) {
  if (kamer.gestartOp === null) {
    const nu = Date.now();
    kamer.gestartOp = nu;
    kamer.speelbaarTot = nu + SPEELDUUR_NA_OPENEN_MS;
    planOpslag();
  }
}

function huidigeStatusPayload(kamer) {
  return {
    kamerCode: kamer.code,
    rondes: normaliseerRondes(kamer.rondes),
    maxSpelers: kamer.maxSpelers,
    gekochtOp: kamer.gekochtOp,
    geldigTot: kamer.geldigTot,
    gestartOp: kamer.gestartOp,
    speelbaarTot: kamer.speelbaarTot,
    huidigeVraagIndex: kamer.huidigeVraagIndex,
    toonEindstand: kamer.toonEindstand,
    podiumOnthuld: kamer.podiumOnthuld,
    tussenstandRonde: kamer.tussenstandRonde,
    actieveDeelnemers: kamer.actieveDeelnemers,
    alleAntwoorden: kamer.quizAntwoorden,
    pauze: kamer.vraagPauze,
    over: kamer.vraagOver,
    totaal: kamer.vraagTotaal
  };
}

function broadcastTimerStatus(kamer) {
  io.to(kamer.code).emit('sync-tijd', {
    vraagIndex: kamer.huidigeVraagIndex,
    pauze: kamer.vraagPauze,
    over: kamer.vraagOver,
    totaal: kamer.vraagTotaal
  });
}

// Endpoint voor WooCommerce (bij voltooide bestelling)
app.post('/api/kamers', (req, res) => {
  const secret = req.headers['x-quiz-secret'];
  if (!process.env.QUIZ_API_SECRET || secret !== process.env.QUIZ_API_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  const { code, rondes, maxSpelers, gekochtOp } = req.body || {};
  if (!code) {
    return res.status(400).json({ ok: false, error: 'code is verplicht' });
  }
  const kamer = maakKamer({ code, rondes, maxSpelers, gekochtOp });
  kamers.set(kamer.code, kamer);
  bewaarKamersNu();

  return res.json({
    ok: true,
    code: kamer.code,
    rondes: kamer.rondes,
    maxSpelers: kamer.maxSpelers,
    geldigTot: kamer.geldigTot,
    hostUrl: `https://kerstquiz.onrender.com/host.html?kamer=${encodeURIComponent(kamer.code)}`
  });
});

io.on('connection', (socket) => {
  const kamerCode = String(socket.handshake.query.kamer || '').trim().toUpperCase();

  const check = beoordeelKamer(kamers.get(kamerCode));
  if (!check.ok) {
    socket.emit('kamer-fout', { reden: check.reden, melding: check.melding });
    socket.disconnect(true);
    return;
  }

  const kamer = check.kamer;
  socket.join(kamer.code);

  let gekoppeldeNaam = null;
  socket.emit('update-status', huidigeStatusPayload(kamer));

  socket.on('registreer-deelnemer', (naam) => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }

    const schoon = String(naam || '').trim().replace(/\s+/g, ' ');
    if (!schoon) return;

    if (gekoppeldeNaam && gekoppeldeNaam !== schoon) {
      kamer.actieveDeelnemers = kamer.actieveDeelnemers.filter((n) => n !== gekoppeldeNaam);
      delete kamer.quizAntwoorden[gekoppeldeNaam];
      Object.keys(kamer.ingediendeAntwoordenPerVraag).forEach((vIdx) => {
        kamer.ingediendeAntwoordenPerVraag[vIdx] = kamer.ingediendeAntwoordenPerVraag[vIdx].filter(
          (n) => n !== gekoppeldeNaam
        );
      });
    }

    const isNieuw = !kamer.actieveDeelnemers.includes(schoon);
    if (isNieuw && kamer.actieveDeelnemers.length >= kamer.maxSpelers) {
      socket.emit('kamer-vol', {
        maxSpelers: kamer.maxSpelers,
        melding: `Deze groep zit vol (maximaal ${kamer.maxSpelers} deelnemers).`
      });
      return;
    }

    gekoppeldeNaam = schoon;
    if (isNieuw) {
      kamer.actieveDeelnemers.push(schoon);
    }

    planOpslag();
    io.to(kamer.code).emit('update-deelnemers', kamer.actieveDeelnemers);
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));
  });

  socket.on('verwijder-deelnemer', (oudeNaam) => {
    if (!oudeNaam) return;
    kamer.actieveDeelnemers = kamer.actieveDeelnemers.filter((n) => n !== oudeNaam);
    delete kamer.quizAntwoorden[oudeNaam];
    Object.keys(kamer.ingediendeAntwoordenPerVraag).forEach((vIdx) => {
      kamer.ingediendeAntwoordenPerVraag[vIdx] = kamer.ingediendeAntwoordenPerVraag[vIdx].filter(
        (n) => n !== oudeNaam
      );
    });
    if (gekoppeldeNaam === oudeNaam) {
      gekoppeldeNaam = null;
    }
    planOpslag();
    io.to(kamer.code).emit('update-deelnemers', kamer.actieveDeelnemers);
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));
  });

  socket.on('volgende-vraag', (nieuweIndex) => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    start48UursKlokIndienNodig(kamer);

    kamer.huidigeVraagIndex = nieuweIndex;
    kamer.toonEindstand = typeof nieuweIndex === 'number' && nieuweIndex >= 56;
    kamer.podiumOnthuld = false;
    kamer.tussenstandRonde = null;
    kamer.vraagPauze = false;
    kamer.vraagOver = null;
    kamer.vraagTotaal = null;

    kamer.ingediendeAntwoordenPerVraag[kamer.huidigeVraagIndex] = [];

    planOpslag();
    io.to(kamer.code).emit('zet-vraag', kamer.huidigeVraagIndex);
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));

    io.to(kamer.code).emit('update-ingezonden', {
      vraagIndex: kamer.huidigeVraagIndex,
      aantal: 0,
      totaal: kamer.actieveDeelnemers.length,
      alleAntwoorden: kamer.quizAntwoorden
    });
  });

  socket.on('toon-tussenstand', (rondeNr) => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    kamer.toonEindstand = false;
    kamer.podiumOnthuld = false;
    kamer.tussenstandRonde = rondeNr;
    kamer.vraagPauze = false;
    planOpslag();
    io.to(kamer.code).emit('toon-tussenstand', rondeNr);
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));
  });

  socket.on('sync-tijd', (data) => {
    if (!data || typeof data !== 'object') return;
    if (typeof data.pauze === 'boolean') kamer.vraagPauze = data.pauze;
    if (typeof data.over === 'number') kamer.vraagOver = data.over;
    if (typeof data.totaal === 'number') kamer.vraagTotaal = data.totaal;
    broadcastTimerStatus(kamer);
  });

  socket.on('toon-eindstand', () => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    kamer.toonEindstand = true;
    kamer.podiumOnthuld = false;
    kamer.tussenstandRonde = null;
    kamer.huidigeVraagIndex = 56;
    kamer.vraagPauze = false;
    kamer.vraagOver = null;
    kamer.vraagTotaal = null;
    planOpslag();
    io.to(kamer.code).emit('zet-vraag', 56);
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));
  });

  socket.on('podium-onthuld', () => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    kamer.podiumOnthuld = true;
    planOpslag();
    io.to(kamer.code).emit('podium-onthuld');
    io.to(kamer.code).emit('update-status', huidigeStatusPayload(kamer));
  });

  socket.on('sla-antwoord op', ({ naam, vraagIndex, antwoord }) => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    if (!kamer.quizAntwoorden[naam]) kamer.quizAntwoorden[naam] = {};
    kamer.quizAntwoorden[naam][vraagIndex] = antwoord;

    if (!kamer.ingediendeAntwoordenPerVraag[vraagIndex]) {
      kamer.ingediendeAntwoordenPerVraag[vraagIndex] = [];
    }
    if (!kamer.ingediendeAntwoordenPerVraag[vraagIndex].includes(naam)) {
      kamer.ingediendeAntwoordenPerVraag[vraagIndex].push(naam);
    }

    planOpslag();
    io.to(kamer.code).emit('update-ingezonden', {
      vraagIndex,
      aantal: kamer.ingediendeAntwoordenPerVraag[vraagIndex].length,
      totaal: kamer.actieveDeelnemers.length,
      alleAntwoorden: kamer.quizAntwoorden
    });
  });

  socket.on('reset-quiz', () => {
    const toegang = beoordeelKamer(kamer);
    if (!toegang.ok) {
      socket.emit('kamer-fout', { reden: toegang.reden, melding: toegang.melding });
      return;
    }
    // gekochtOp, geldigTot, gestartOp en speelbaarTot blijven bewust staan
    kamer.huidigeVraagIndex = -1;
    kamer.toonEindstand = false;
    kamer.podiumOnthuld = false;
    kamer.tussenstandRonde = null;
    kamer.actieveDeelnemers = [];
    kamer.quizAntwoorden = {};
    kamer.ingediendeAntwoordenPerVraag = {};
    kamer.vraagPauze = false;
    kamer.vraagOver = null;
    kamer.vraagTotaal = null;
    gekoppeldeNaam = null;
    bewaarKamersNu();
    io.to(kamer.code).emit('quiz-gereset');
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server draait op http://localhost:${PORT}`);
});

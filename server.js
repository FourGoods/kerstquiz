const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname)));

let actieveDeelnemers = [];
let huidigeVraagIndex = -1;
let toonEindstand = false;
let tussenstandRonde = null;
let quizAntwoorden = {};
let ingediendeAntwoordenPerVraag = {};
let vraagPauze = false;
let vraagOver = null;
let vraagTotaal = null;

function huidigeStatusPayload() {
    return {
        huidigeVraagIndex,
        toonEindstand,
        tussenstandRonde,
        actieveDeelnemers,
        alleAntwoorden: quizAntwoorden,
        pauze: vraagPauze,
        over: vraagOver,
        totaal: vraagTotaal
    };
}

function broadcastTimerStatus() {
    io.emit('sync-tijd', {
        vraagIndex: huidigeVraagIndex,
        pauze: vraagPauze,
        over: vraagOver,
        totaal: vraagTotaal
    });
}

io.on('connection', (socket) => {
    let gekoppeldeNaam = null;

    socket.emit('update-status', huidigeStatusPayload());

    socket.on('registreer-deelnemer', (naam) => {
        if (!naam) return;

        if (gekoppeldeNaam && gekoppeldeNaam !== naam) {
            actieveDeelnemers = actieveDeelnemers.filter((n) => n !== gekoppeldeNaam);
            delete quizAntwoorden[gekoppeldeNaam];
            Object.keys(ingediendeAntwoordenPerVraag).forEach((vIdx) => {
                ingediendeAntwoordenPerVraag[vIdx] = ingediendeAntwoordenPerVraag[vIdx].filter(
                    (n) => n !== gekoppeldeNaam
                );
            });
        }

        gekoppeldeNaam = naam;
        if (!actieveDeelnemers.includes(naam)) {
            actieveDeelnemers.push(naam);
        }

        io.emit('update-deelnemers', actieveDeelnemers);
        io.emit('update-status', huidigeStatusPayload());
    });

    socket.on('verwijder-deelnemer', (oudeNaam) => {
        if (!oudeNaam) return;
        actieveDeelnemers = actieveDeelnemers.filter((n) => n !== oudeNaam);
        delete quizAntwoorden[oudeNaam];
        Object.keys(ingediendeAntwoordenPerVraag).forEach((vIdx) => {
            ingediendeAntwoordenPerVraag[vIdx] = ingediendeAntwoordenPerVraag[vIdx].filter(
                (n) => n !== oudeNaam
            );
        });
        if (gekoppeldeNaam === oudeNaam) {
            gekoppeldeNaam = null;
        }
        io.emit('update-deelnemers', actieveDeelnemers);
        io.emit('update-status', huidigeStatusPayload());
    });

    socket.on('volgende-vraag', (nieuweIndex) => {
        huidigeVraagIndex = nieuweIndex;
        toonEindstand = false;
        tussenstandRonde = null;
        vraagPauze = false;
        vraagOver = null;
        vraagTotaal = null;

        ingediendeAntwoordenPerVraag[huidigeVraagIndex] = [];

        io.emit('zet-vraag', huidigeVraagIndex);
        io.emit('update-status', huidigeStatusPayload());

        io.emit('update-ingezonden', {
            vraagIndex: huidigeVraagIndex,
            aantal: 0,
            totaal: actieveDeelnemers.length,
            alleAntwoorden: quizAntwoorden
        });
    });

    socket.on('toon-tussenstand', (rondeNr) => {
        toonEindstand = false;
        tussenstandRonde = rondeNr;
        vraagPauze = false;
        io.emit('toon-tussenstand', rondeNr);
        io.emit('update-status', huidigeStatusPayload());
    });

    socket.on('sync-tijd', (data) => {
        if (!data || typeof data !== 'object') return;
        if (typeof data.pauze === 'boolean') vraagPauze = data.pauze;
        if (typeof data.over === 'number') vraagOver = data.over;
        if (typeof data.totaal === 'number') vraagTotaal = data.totaal;
        broadcastTimerStatus();
    });

    socket.on('toon-eindstand', () => {
        toonEindstand = true;
        tussenstandRonde = null;
        huidigeVraagIndex = 999;
        vraagPauze = false;
        vraagOver = null;
        vraagTotaal = null;
        io.emit('update-status', huidigeStatusPayload());
    });

    socket.on('sla-antwoord op', ({ naam, vraagIndex, antwoord }) => {
        if (!quizAntwoorden[naam]) quizAntwoorden[naam] = {};
        quizAntwoorden[naam][vraagIndex] = antwoord;

        if (!ingediendeAntwoordenPerVraag[vraagIndex]) {
            ingediendeAntwoordenPerVraag[vraagIndex] = [];
        }
        if (!ingediendeAntwoordenPerVraag[vraagIndex].includes(naam)) {
            ingediendeAntwoordenPerVraag[vraagIndex].push(naam);
        }

        io.emit('update-ingezonden', {
            vraagIndex,
            aantal: ingediendeAntwoordenPerVraag[vraagIndex].length,
            totaal: actieveDeelnemers.length,
            alleAntwoorden: quizAntwoorden
        });
    });

    socket.on('reset-quiz', () => {
        huidigeVraagIndex = -1;
        toonEindstand = false;
        tussenstandRonde = null;
        actieveDeelnemers = [];
        quizAntwoorden = {};
        ingediendeAntwoordenPerVraag = {};
        vraagPauze = false;
        vraagOver = null;
        vraagTotaal = null;
        gekoppeldeNaam = null;
        io.emit('quiz-gereset');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server draait op http://localhost:${PORT}`);
});

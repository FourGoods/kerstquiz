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
let quizAntwoorden = {};
let ingediendeAntwoordenPerVraag = {};
let vraagPauze = false;
let vraagOver = null;
let vraagTotaal = null;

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

    socket.emit('update-status', {
        huidigeVraagIndex,
        toonEindstand,
        actieveDeelnemers,
        alleAntwoorden: quizAntwoorden,
        pauze: vraagPauze,
        over: vraagOver,
        totaal: vraagTotaal
    });

    socket.on('registreer-deelnemer', (naam) => {
        if (!naam) return;

        // Als deze socket al eerder met een andere naam was geregistreerd, haal de oude naam weg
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
        io.emit('update-status', {
            huidigeVraagIndex,
            toonEindstand,
            actieveDeelnemers,
            alleAntwoorden: quizAntwoorden,
            pauze: vraagPauze,
            over: vraagOver,
            totaal: vraagTotaal
        });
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
        io.emit('update-status', {
            huidigeVraagIndex,
            toonEindstand,
            actieveDeelnemers,
            alleAntwoorden: quizAntwoorden,
            pauze: vraagPauze,
            over: vraagOver,
            totaal: vraagTotaal
        });
    });

    socket.on('volgende-vraag', (nieuweIndex) => {
        huidigeVraagIndex = nieuweIndex;
        toonEindstand = false;
        vraagPauze = false;
        vraagOver = null;
        vraagTotaal = null;

        // Zorg dat de inzendingen voor deze specifieke nieuwe vraag gegarandeerd leeg zijn!
        ingediendeAntwoordenPerVraag[huidigeVraagIndex] = [];

        io.emit('zet-vraag', huidigeVraagIndex);
        io.emit('update-status', {
            huidigeVraagIndex,
            toonEindstand,
            actieveDeelnemers,
            alleAntwoorden: quizAntwoorden,
            pauze: vraagPauze,
            over: vraagOver,
            totaal: vraagTotaal
        });

        // Stuur direct een schone 0-telling naar de host
        io.emit('update-ingezonden', {
            vraagIndex: huidigeVraagIndex,
            aantal: 0,
            totaal: actieveDeelnemers.length,
            alleAntwoorden: quizAntwoorden
        });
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
        huidigeVraagIndex = 999;
        vraagPauze = false;
        vraagOver = null;
        vraagTotaal = null;
        io.emit('update-status', {
            huidigeVraagIndex,
            toonEindstand,
            actieveDeelnemers,
            alleAntwoorden: quizAntwoorden,
            pauze: vraagPauze,
            over: vraagOver,
            totaal: vraagTotaal
        });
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

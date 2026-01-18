const express = require('express');
const app = express();
const router = express.Router();
const { collections } = require('./db');
const utils = require('./utils');

// ============================================================= 
// GET /matches/:id 
// Retrieve a single match by ID and format it for the client 
// =============================================================
router.get('/:id', async (req, res) => {
    try {
        const matchRaw = await utils.getById("matches", req.params.id);
        if (!matchRaw) {
            const err = new Error("Match not found");
            err.status = 404;
            err.type = "NOT_FOUND";
            return next(err);
        }

        // Retrieve related data for client formatting
        const home = await utils.getById("teams", matchRaw.teams[0].teamId);
        const away = await utils.getById("teams", matchRaw.teams[1].teamId);
        let winnerTeam = null;

        // Determine winner team name
        if (matchRaw.winnerTeamId === null) {
            winnerTeam = null;
        } else if (home.id === matchRaw.winnerTeamId) {
            winnerTeam = home.name;
        } else {
            winnerTeam = away.name;
        }


        const field = await utils.getById("fields", matchRaw.fieldId);
        const tournament = await utils.getById("tournaments", matchRaw.tournamentId);
        // Build formatted match object for the client
        const match =
        {
            id: matchRaw.id,
            date: matchRaw.date,
            played: matchRaw.played,
            home: home.name,
            pointsH: utils.formatPoints(matchRaw.teams[0].points),
            away: away.name,
            pointsA: utils.formatPoints(matchRaw.teams[1].points),
            winnerTeam: winnerTeam,
            sport: matchRaw.sport,
            field: field.name,
            tournament: tournament.name,
            rawPointsH: matchRaw.teams[0].points,
            rawPointsA: matchRaw.teams[1].points
        }

        res.json(match);
    } catch (error) {
        console.error('Errore durante la query:', error);
        res.status(500).json({ error: 'Errore interno del server' });
    }
});


// ============================================================= 
// PUT /matches/:id/results 
// Update match results and standings 
// =============================================================
router.put('/:id/results', async (req, res) => {
    try {
        const matchId = parseInt(req.params.id);
        const newData = req.body;

        const match = await collections.matches.findOne({ id: matchId });
        if (!match) {
            const err = new Error("Match not found");
            err.status = 404;
            return next(err);
        }
        // Check the match is alredy been played 
        const now = new Date();
        const matchDate = new Date(match.date);
        if (now < matchDate) {
            const err = new Error("The match hasn't been played yet");
            err.status = 400;
            err.type = "DATE_ERROR";
            return next(err);
        }

        const tournament = await collections.tournaments.findOne({ name: newData.tournament, sport: newData.sport });
        const field = await collections.fields.findOne({ name: newData.field, sport: newData.sport });
        const home = await collections.teams.findOne({ name: newData.home, tournamentId: tournament.id });
        const away = await collections.teams.findOne({ name: newData.away, tournamentId: tournament.id });



        // Converti pointsH in array di numeri
        const pointsH = [];
        for (let i = 0; i < newData.pointsH.length; i++) {
            pointsH.push(Number(newData.pointsH[i]));
        }

        // Converti pointsA in array di numeri
        const pointsA = [];
        for (let i = 0; i < newData.pointsA.length; i++) {
            pointsA.push(Number(newData.pointsA[i]));
        }

        // Calcolo totale punti
        let totalHome = 0;
        for (let i = 0; i < pointsH.length; i++) {
            totalHome += pointsH[i];
        }

        let totalAway = 0;
        for (let i = 0; i < pointsA.length; i++) {
            totalAway += pointsA[i];
        }

        // Determina il winner
        let winnerTeamId = null;
        if (totalHome > totalAway) {
            winnerTeamId = home.id;
        } else if (totalAway > totalHome) {
            winnerTeamId = away.id;
        } else {
            winnerTeamId = null; // pareggio
        }



        // Update match
        const matchData = {
            id: matchId,
            date: match.date,
            played: true,
            teams: [
                { teamId: home.id, points: pointsH },
                { teamId: away.id, points: pointsA }
            ],
            winnerTeamId: winnerTeamId,
            sport: newData.sport,
            fieldId: field.id,
            tournamentId: tournament.id
        }

        const result = await collections.matches.updateOne(
            { id: matchId },
            { $set: matchData }
        );

        // Update standings
        const stand = await utils.updateStandings(tournament.id, matchId);
        res.json({
            message: 'Punti MATCHES e STANDINDGS aggiornati con successo',
            results: result
        });

        console.log(JSON.stringify(stand));

    } catch (err) {
        err.status = 500;
        err.type = "SERVER_ERROR";
        err.message = "Failed to update match results";
        next(err);
    }

});

module.exports = router;



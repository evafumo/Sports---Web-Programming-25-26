const { connectDB } = require("./db");

async function seedDatabase() {
  const db = await connectDB();

  // USERS
  await db.collection("users").drop().catch(() => { });
  await db.collection("users").insertMany([
    { id: 1, name: "Mario", surname: "Rossi", username: "mario", password: "1234" }
  ]);

  // FIELDS
  await db.collection("fields").drop().catch(() => { });
  await db.collection("fields").insertMany([
    { id: 1, name: "Campo Test", sport: "Football", address: "via Roma", openTime: "08:00", closeTime: "22:00", slot_min: 60 },
    { id: 2, name: "Palestra A", sport: "Volleyball", address: "via Verdi", openTime: "09:00", closeTime: "22:00", slot_min: 90 },
    { id: 3, name: "Campo Centrale", sport: "Basket", address: "via Manzoni", openTime: "08:00", closeTime: "20:00", slot_min: 120 },
    { id: 4, name: "Campo Palla", sport: "Football", address: "via Mazzini", openTime: "09:00", closeTime: "20:00", slot_min: 60 },
  ]);

  // RULES 
  await db.collection("rules").drop().catch(() => { });
  await db.collection("rules").insertMany([
    //qui volendo puoi aggiungere anche regole match per concistency dati 
    { id: 1, sport: "football", name: "A", rules: { win: 3, draw: 1, loss: 0 } },
    { id: 2, sport: "volleyball", name: "B", rules: { win: 2, draw: 0, loss: 0 } },
    { id: 3, sport: "basket", name: "B", rules: { win: 2, draw: 0, loss: 0 } },
  ]);

  // TOURNAMENTS
  await db.collection("tournaments").drop().catch(() => { });
  await db.collection("tournaments").insertMany([
    {
      id: 1,
      name: "TestCup",
      sport: "Football",
      date: "2025-06-10",
      maxTeams: 4,
      creatorId: 1,
      points_rules: { win: 3, draw: 1, loss: 0 },
      match_min: 60,
      status: "completed"
    },
    {
      id: 2,
      name: "VolleyCup",
      sport: "Volleyball",
      date: "2025-07-01",
      maxTeams: 4,
      creatorId: 1,
      points_rules: { win: 3, loss: 0 },
      match_min: 90,
      status: "completed"
    },
    {
      id: 3,
      name: "BasketCup",
      sport: "Basket",
      date: "2025-08-01",
      maxTeams: 4,
      creatorId: 1,
      points_rules: { win: 1, loss: 0 },
      match_min: 120,
      status: "completed"
    }
  ]);

  // TEAMS
  await db.collection("teams").drop().catch(() => { });
  await db.collection("teams").insertMany([
    // FOOTBALL
    { id: 1, tournamentId: 1, players: ["a", "b", "c"], name: "Lupi" },
    { id: 2, tournamentId: 1, players: ["d", "e", "f"], name: "Tigri" },
    { id: 3, tournamentId: 1, players: ["g", "h", "i"], name: "Falchi" },
    { id: 4, tournamentId: 1, players: ["l", "m", "n"], name: "Orsi" },

    // VOLLEY
    { id: 5, tournamentId: 2, players: ["aa", "bb", "cc"], name: "Spikers" },
    { id: 6, tournamentId: 2, players: ["dd", "ee", "ff"], name: "Jumpers" },
    { id: 7, tournamentId: 2, players: ["gg", "hh", "ii"], name: "Blockers" },
    { id: 8, tournamentId: 2, players: ["ll", "mm", "nn"], name: "Aces" },

    // BASKET
    { id: 9, tournamentId: 3, players: ["Player A"], name: "Player A" },
    { id: 10, tournamentId: 3, players: ["Player B"], name: "Player B" },
    { id: 11, tournamentId: 3, players: ["Player C"], name: "Player C" },
    { id: 12, tournamentId: 3, players: ["Player D"], name: "Player D" }
  ]);

  //PLAYERS
  await db.collection("players").drop().catch(() => { });
  await db.collection("players").insertMany([
    { id: 1, name: "a", teamId: 1, teamName: "Lupi", number: 3, age: 23, height: 180, matchesPlayed: 10 },
    { id: 2, name: "b", teamId: 1, teamName: "Lupi", number: 4, age: 25, height: 183, matchesPlayed: 10 },
    { id: 3, name: "c", teamId: 1, teamName: "Lupi", number: 7, age: 19, height: 175, matchesPlayed: 8 }
  ]);

  // MATCHES
  await db.collection("matches").drop().catch(() => { });
  await db.collection("matches").insertMany([
    // FOOTBALL
    {
      id: 1,
      date: "2025-06-11",
      played: true,
      teams: [
        { teamId: 1, points: [2] },
        { teamId: 2, points: [1] }
      ],
      winnerTeamId: 1,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },
    {
      id: 2,
      date: "2025-06-12",
      played: true,
      teams: [
        { teamId: 3, points: [3] },
        { teamId: 4, points: [0] }
      ],
      winnerTeamId: 3,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },
    {
      id: 3,
      date: "2025-06-13",
      played: false,
      teams: [
        { teamId: 1, points: [0] },
        { teamId: 3, points: [0] }
      ],
      winnerTeamId: null,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },
    {
      id: 4,
      date: "2025-06-14",
      played: false,
      teams: [
        { teamId: 2, points: [0] },
        { teamId: 4, points: [0] }
      ],
      winnerTeamId: null,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },
    {
      id: 5,
      date: "2025-06-15",
      played: false,
      teams: [
        { teamId: 1, points: [0] },
        { teamId: 4, points: [0] }
      ],
      winnerTeamId: null,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },
    {
      id: 6,
      date: "2025-06-16",
      played: false,
      teams: [
        { teamId: 2, points: [0] },
        { teamId: 3, points: [0] }
      ],
      winnerTeamId: null,
      sport: "Football",
      fieldId: 1,
      tournamentId: 1
    },

    // VOLLEY
    {
      id: 7,
      date: "2025-07-02",
      played: true,
      teams: [
        { teamId: 5, points: [25, 22, 15] },
        { teamId: 6, points: [20, 25, 12] }
      ],
      winnerTeamId: 5,
      sport: "Volleyball",
      fieldId: 2,
      tournamentId: 2
    },
    {
      id: 8,
      date: "2025-07-03",
      played: false,
      teams: [
        { teamId: 7, points: [0] },
        { teamId: 8, points: [0] }
      ],
      winnerTeamId: null,
      sport: "Volleyball",
      fieldId: 2,
      tournamentId: 2
    },

    // BASKET
    {
      id: 9,
      date: "2025-08-02",
      played: true,
      teams: [
        { teamId: 9, points: [78] },
        { teamId: 10, points: [65] }
      ],
      winnerTeamId: 9,
      sport: "Basket",
      fieldId: 3,
      tournamentId: 3
    },
    {
      id: 10,
      date: "2025-08-03",
      played: true,
      teams: [
        { teamId: 11, points: [82] },
        { teamId: 12, points: [74] }
      ],
      winnerTeamId: 11,
      sport: "Basket",
      fieldId: 3,
      tournamentId: 3
    }
  ]);

  // STANDINGS
  await db.collection("standings").drop().catch(() => { });
  await db.collection("standings").insertMany([
    // FOOTBALL
    {
      id: 1,
      teamId: 1,
      tournamentId: 1,
      points: 3,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      draw: 0,
      scored: 2,
      conced: 1,
      difference: 1,
      last_update: "2025-06-11T12:00:00+01:00"
    },
    {
      id: 2,
      teamId: 2,
      tournamentId: 1,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      draw: 0,
      scored: 1,
      conced: 2,
      difference: -1,
      last_update: "2025-06-11T12:00:00+01:00"
    },
    {
      id: 3,
      teamId: 3,
      tournamentId: 1,
      points: 3,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      draw: 0,
      scored: 3,
      conced: 0,
      difference: 3,
      last_update: "2025-06-12T12:00:00+01:00"
    },
    {
      id: 4,
      teamId: 4,
      tournamentId: 1,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      draw: 0,
      scored: 0,
      conced: 3,
      difference: -3,
      last_update: "2025-06-12T12:00:00+01:00"
    },

    // VOLLEY
    {
      id: 5,
      teamId: 5,
      tournamentId: 2,
      points: 3,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      scored: 62,
      conced: 57,
      difference: 5,
      last_update: "2025-07-02T12:00:00+01:00"
    },
    {
      id: 6,
      teamId: 6,
      tournamentId: 2,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      scored: 57,
      conced: 62,
      difference: -5,
      last_update: "2025-07-02T12:00:00+01:00"
    },
    {
      id: 7,
      teamId: 7,
      tournamentId: 2,
      points: 3,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      scored: 50,
      conced: 37,
      difference: 13,
      last_update: "2025-07-03T12:00:00+01:00"
    },
    {
      id: 8,
      teamId: 8,
      tournamentId: 2,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      scored: 37,
      conced: 50,
      difference: -13,
      last_update: "2025-07-03T12:00:00+01:00"
    },

    // BASKET
    {
      id: 9,
      teamId: 9,
      tournamentId: 3,
      points: 1,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      scored: 78,
      conced: 65,
      difference: 13,
      last_update: "2025-08-02T12:00:00+01:00"
    },
    {
      id: 10,
      teamId: 10,
      tournamentId: 3,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      scored: 65,
      conced: 78,
      difference: -13,
      last_update: "2025-08-02T12:00:00+01:00"
    },
    {
      id: 11,
      teamId: 11,
      tournamentId: 3,
      points: 1,
      matchesPlayed: 1,
      win: 1,
      loss: 0,
      scored: 82,
      conced: 74,
      difference: 8,
      last_update: "2025-08-03T12:00:00+01:00"
    },
    {
      id: 12,
      teamId: 12,
      tournamentId: 3,
      points: 0,
      matchesPlayed: 1,
      win: 0,
      loss: 1,
      scored: 74,
      conced: 82,
      difference: -8,
      last_update: "2025-08-03T12:00:00+01:00"
    }
  ]);

  // BOOKINGS
  await db.collection("bookings").drop().catch(() => { });
  await db.collection("bookings").insertMany([
    // FOOTBALL
    {
      id: 1,
      userId: 1,
      fieldId: 1,
      date: "2025-06-11",
      startTime: "2025-06-11T10:00:00+01:00",
      endTime: "2025-06-11T11:00:00+01:00",
      tournamentId: 1,
      matchId: 1
    },
    {
      id: 2,
      userId: 1,
      fieldId: 1,
      date: "2025-06-12",
      startTime: "2025-06-12T10:00:00+01:00",
      endTime: "2025-06-12T11:00:00+01:00",
      tournamentId: 1,
      matchId: 2
    },
    {
      id: 3,
      userId: 1,
      fieldId: 1,
      date: "2025-06-13",
      startTime: "2025-06-13T10:00:00+01:00",
      endTime: "2025-06-13T11:00:00+01:00",
      tournamentId: 1,
      matchId: 3
    },
    {
      id: 4,
      userId: 1,
      fieldId: 1,
      date: "2025-06-14",
      startTime: "2025-06-14T10:00:00+01:00",
      endTime: "2025-06-14T11:00:00+01:00",
      tournamentId: 1,
      matchId: 4
    },
    {
      id: 5,
      userId: 1,
      fieldId: 1,
      date: "2025-06-15",
      startTime: "2025-06-15T10:00:00+01:00",
      endTime: "2025-06-15T11:00:00+01:00",
      tournamentId: 1,
      matchId: 5
    },
    {
      id: 6,
      userId: 1,
      fieldId: 1,
      date: "2025-06-16",
      startTime: "2025-06-16T10:00:00+01:00",
      endTime: "2025-06-16T11:00:00+01:00",
      tournamentId: 1,
      matchId: 6
    },

    // VOLLEY
    {
      id: 7,
      userId: 1,
      fieldId: 2,
      date: "2025-07-02",
      startTime: "2025-07-02T10:00:00+01:00",
      endTime: "2025-07-02T11:30:00+01:00",
      tournamentId: 2,
      matchId: 7
    },
    {
      id: 8,
      userId: 1,
      fieldId: 2,
      date: "2025-07-03",
      startTime: "2025-07-03T10:00:00+01:00",
      endTime: "2025-07-03T11:30:00+01:00",
      tournamentId: 2,
      matchId: 8
    },

    // BASKET
    {
      id: 9,
      userId: 1,
      fieldId: 3,
      date: "2025-08-02",
      startTime: "2025-08-02T10:00:00+01:00",
      endTime: "2025-08-02T12:00:00+01:00",
      tournamentId: 3,
      matchId: 9
    },
    {
      id: 10,
      userId: 1,
      fieldId: 3,
      date: "2025-08-03",
      startTime: "2025-08-03T10:00:00+01:00",
      endTime: "2025-08-03T12:00:00+01:00",
      tournamentId: 3,
      matchId: 10
    }
  ]);

  // COUNTERS
  await db.collection("counters").drop().catch(() => { });
  await db.collection("counters").insertMany([
    { name: "tournaments", seq: 3 },
    { name: "teams", seq: 12 },
    { name: "matches", seq: 10 },
    { name: "bookings", seq: 10 },
    { name: "standings", seq: 12 },
    { name: "rules", seq: 3 },
    { name: "fields", seq: 4 },
    { name: "players", seq: 3 }
  ]);

}
module.exports = seedDatabase;
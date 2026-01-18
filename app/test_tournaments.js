const jwt = require("jsonwebtoken");
const BASE = "http://localhost:3000";



//Registro un nuovo utente
async function testSignUp() {
    console.log("\n--- Test: Signup nuovo utente ---");
  
    const res = await fetch(`${BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Luca",
        surname: "Bizzarri",
        username: "luca",
        password: "12345"
      })
    });
  
    if (res.status !== 200) {
        throw new Error("ERRORE: User NON registrato");
      }
    
      console.log("OK: User registrato correttamente");
  }

 // Login con il nuovo utente 
  async function testSignin() {
    console.log("\n--- Test: Signin ---");
  
    const res = await fetch(`${BASE}/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "luca",
        password: "12345"
      })
    });
  
    const data = await res.json();
  
    if (res.status !== 200 || !data.token) {
      throw new Error("ERRORE: Signin fallito o token mancante");
    }
  
    console.log("OK: Login riuscito");
  
    return data.token;
  } 



//Inserisco un nuovo torneo
//Token mancante
async function testMissingToken() {
    console.log("\n--- Test: Token mancante ---");
  
    const res = await fetch(`${BASE}/tournaments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });
  
    if (res.status !== 401) {
      throw new Error("ERRORE: Token mancante NON ha restituito 401");
    }
  
    console.log("OK: Token mancante rilevato correttamente");
  }
//Campi mancanti
async function testMissingFields(token) {
    console.log("\n--- Test: Campi mancanti ---");
  
    const res = await fetch(`${BASE}/tournaments`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Coppa Italia"
        // mancano sport, date, maxTeams, rulesId, match_min
      })
    });
  
    if (res.status !== 400) {
      throw new Error("ERRORE: Campi mancanti NON ha restituito 400");
    }
  
    console.log("OK: Errore campi mancanti rilevato correttamente");
  }

//Inserimento corretto
async function testCreateTournament(token) {
    console.log("\n--- Test: Creazione torneo corretta ---");
  
    const res = await fetch(`${BASE}/tournaments`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Super League",
        sport: "football",
        date: "2026-05-10",
        maxTeams: 4,
        rulesId: 1,
        match_min: 30
      })
    });
  
    const data = await res.json();
  
    if (res.status !== 200 || !data.id) {
      throw new Error("ERRORE: Creazione torneo fallita");
    }
  
    console.log("OK: Torneo creato con ID:", data.id);
    return data.id;
  }
//Inserico le squadre
async function testInsertTeams(tournamentId) {
    console.log("\n--- Test: Inserimento squadre ---");
  
    const res = await fetch(`${BASE}/teams`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tournamentId,
        teams: [
          { name: "Milan", players: "A,B,C,D" },
          { name: "Inter", players: "E,F,G,H" },
          { name: "Juventus", players: "I,L,M,N"},
          { name: "Napoli", players:"O,P,Q,R"}
        ]
      })
    });
  
    const data = await res.json();
  
    if (res.status !== 200) {
      throw new Error("ERRORE: Inserimento squadre fallito");
    }

    console.log("OK: Squadre inserite:", data.teams.length);
  }

//Squadra duplicata
async function testDuplicateTeam(tournamentId) {
    console.log("\n--- Test: Squadra duplicata ---");
  
    const res = await fetch(`${BASE}/teams`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tournamentId,
        teams: [
         { name: "Milan", players:"A,B,C,D" } // già inserita
        ]
      })
    });
  
    if (res.status !== 400) {
      throw new Error("ERRORE: Squadra duplicata NON ha restituito 400");
    }
  
    console.log("OK: Squadra duplicata rilevata correttamente");
  }
  

//===========================
// TEST PRENOTAZIONE MATCHES
//===========================
//Genero i matches in automatico
async function testGenerateMatches(token,tournamentId){
    console.log("\n--- Test: Prenoto tutti i matches per il torneo ---");

    const res = await fetch(`${BASE}/tournaments/${tournamentId}/matches/generate`, {
        method: "POST",
        headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json" },

    });
    const data = await res.json(); 
    if (res.status !== 200 || !Array.isArray(data)) { 
        throw new Error("ERRORE: Generazione matches fallita"); 
        }
     console.log("OK: Matches generati:", data.length); 
}

//===============
// TEST PUT 
//===============

//Modifica con successo
async function testModifyTournament(tournamentId){
  console.log("\n--- Test: Modifica torneo ---");

  const res = await fetch(`${BASE}/tournaments/${tournamentId}`,{
    method: 'PUT',
    headers: {
    'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: "Luna",
      sport: "football",
      date: "2026-01-30",
      maxTeams: 4,
      rulesId: 1,
      match_min: 45
    })
  });
  if (res.status !== 200) {
    throw new Error("ERRORE: La modifica del torneo NON ha restituito 200");
  }

  console.log("OK: Torneo modificato correttamente");
}


//=============================
//TEST DELETE Torneo
//=============================

//Utente non autorizzato
async function testUnauthorizedUserDelete() {
    console.log("\n--- Test: Utente NON creatore ---");
  
    // Token di un utente NON creatore
    const token = jwt.sign({ id: 999, username: "fakeuser" }, "fantaghiro", {
      expiresIn: "1h"
    });
  
    const res = await fetch(`${BASE}/tournaments/1`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
  
    if (res.status !== 403) {
      throw new Error("ERRORE: Utente non creatore NON ha restituito 403");
    }
  
    console.log("OK → Utente non autorizzato rilevato correttamente");
  }

//Eliminazione corretta
async function testDeleteSuccess(token, tournamentId) {
    console.log("\n--- Test: Eliminazione torneo corretta ---");
  
    const res = await fetch(`${BASE}/tournaments/${tournamentId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
  
    if (res.status !== 200) {
      throw new Error("ERRORE: Eliminazione torneo NON ha restituito 200");
    }
  
    console.log("OK: Torneo eliminato correttamente");
  }
  

// ===============================
// ESECUZIONE COMPLETA
// ===============================
async function runTests() {
  try {
    // Creo un token valido per i test
    const token = jwt.sign({ id: 2, username: "luca" }, "fantaghiro", {
      expiresIn: "1h"
    });

    console.log("\n INSERISCO UTENTE");
    await testSignUp();
    await testSignin();

    console.log("\n TEST ADD TORNEO");
    await testMissingToken();
    await testMissingFields(token);
    const tournamentId = await testCreateTournament(token);

    console.log("\n TEST SQUADRE");
    await testInsertTeams(tournamentId);
    await testDuplicateTeam(tournamentId);

    console.log("\n TEST MATCHES GENERALE");
    await testGenerateMatches(token,tournamentId);

    console.log(" TEST MODIFICA TORNEO");
    await testModifyTournament(tournamentId);

    console.log("\n TEST DELETE");
    await  testUnauthorizedUserDelete();
    await  testDeleteSuccess(token, tournamentId); 

    console.log("\n TUTTI I TEST SUPERATI!");
  } catch (err) {
    console.error("\n TEST FALLITO:", err.message);
  }
}

runTests();

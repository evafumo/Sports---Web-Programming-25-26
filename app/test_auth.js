

const jwt = require("jsonwebtoken");

// Sign Up - Campi mancanti
async function testSignupMissingFields() {
  console.log("\n--- Test: Signup con campi mancanti ---");

  const res = await fetch("http://localhost:3000/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Marco",
      // surname mancante
      username: "marco123",
      password: "12345"
    })
  });

  if (res.status !== 400) {
    throw new Error("ERRORE: Signup con campi mancanti NON ha restituito 400");
  }

  console.log("OK: Errore campi mancanti rilevato correttamente");
}

//Sign Up - Utente già presente

async function testSignupDuplicateUser() {
  console.log("\n--- Test: Signup utente già registrato ---");

 
  await fetch("http://localhost:3000/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Sara",
      surname: "Verdi",
      username: "sarav",
      password: "abc"
    })
  });

  
  const res = await fetch("http://localhost:3000/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Sara",
      surname: "Verdi",
      username: "sarav",
      password: "abc"
    })
  });

  if (res.status !== 400) {
    throw new Error("ERRORE: Signup duplicato NON ha restituito 400");
  }

  console.log("OK: Utente duplicato rilevato correttamente");
}

// Sign In 
async function testSignin() {
  console.log("\n--- Test: Signin ---");

  const res = await fetch("http://localhost:3000/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "sarav",
      password: "abc"
    })
  });

  const data = await res.json();

  if (res.status !== 200 || !data.token) {
    throw new Error("ERRORE: Signin fallito o token mancante");
  }

  console.log("OK: Login riuscito, token ricevuto");

  return data.token;
}

//Sign In - Password sbagliata
async function testWrongPassword() {
  console.log("\n--- Test: Password errata ---");

  const res = await fetch("http://localhost:3000/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "sarav",
      password: "password_sbagliata"
    })
  });

  if (res.status !== 404) {
    throw new Error("ERRORE: Password errata NON ha restituito 404");
  }

  console.log("OK: Password errata rilevata correttamente");
}

//Sign in - Token mancante
async function testTokenMissing() {
  console.log("\n--- Test: Token mancante ---");

  const res = await fetch("http://localhost:3000/whoami", {
    method: "GET"
    // nessun header Authorization
  });

  if (res.status !== 401) {
    throw new Error("ERRORE: Token mancante NON ha restituito 401");
  }

  console.log("OK: Token mancante rilevato correttamente");
}

//Sign In - Token Sbagliato
async function testMalformedToken() {
  console.log("\n--- Test: Token malformato ---");

  const res = await fetch("http://localhost:3000/whoami", {
    method: "GET",
    headers: {
      "Authorization": "Bearer NON_UN_TOKEN_VALIDO"
    }
  });

  if (res.status !== 401) {
    throw new Error("ERRORE: Token malformato NON ha restituito 401");
  }

  console.log("OK: Token malformato rilevato correttamente");
}

//Sign in - Token Scaduto
async function testExpiredToken() {
  console.log("\n--- Test: Token scaduto ---");

  const expiredToken = jwt.sign(
    { id: 1, username: "expired" },
    "fantaghiro",
    { expiresIn: "-10s" }
  );

  const res = await fetch("http://localhost:3000/whoami", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${expiredToken}`
    }
  });

  if (res.status !== 401) {
    throw new Error("ERRORE: Token scaduto NON ha restituito 401");
  }

  console.log("OK: Token scaduto rilevato correttamente");
}

async function testProfileWithValidToken(token) {
  console.log("\n--- Test: Accesso con token valido ---");

  const res = await fetch("http://localhost:3000/whoami", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });

  if (res.status !== 200) {
    throw new Error("ERRORE: Accesso fallito con token valido");
  }

  console.log("OK: Accesso riuscito");
}

async function runTests() {
  try {
    await testSignupMissingFields();
    await testSignupDuplicateUser();
    await testWrongPassword();
    await testTokenMissing();
    await testMalformedToken();
    const token = await testSignin();
    await testProfileWithValidToken(token);
    await testExpiredToken();

    console.log("\n TUTTI I TEST SUPERATI!");
  } catch (err) {
    console.error("\n TEST FALLITO:", err.message);
  }
}

runTests();

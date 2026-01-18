

const TournamentsPage = {
  template: `
<div class="page-container">

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

   <!-- POPUP DI CONFERMA --> 
     <div v-if="confirmPopup.visible" class="popup-overlay"> 
       <div class="popup-box"> 
        <h3>Confirm Delete</h3> 
            <p>Are you sure you want to delete this tournament?</p> 
            <div class="popup-buttons"> 
              <button class="cancel" @click="confirmPopup.visible = false">Cancel</button> 
              <button class="confirm" @click="confirmDelete">Delete</button> 
            </div> 
       </div> 
     </div> 

  <h2>Tournaments</h2>

  <!-- ACTION BUTTONS -->
<!-- ACTION BUTTONS -->
<div class="section" style="display:flex; gap:10px; justify-content:center;">
  <button @click="openNewTournament">New Tournament</button>
  <button @click="openYourTournaments">Your Tournaments</button>
</div>

  <!-- NEW TOURNAMENT FORM -->
  <div class="section" v-if="newTournament">
    <div class="form-box">

      <h3>Create a New Tournament</h3>

      <form @submit.prevent="insertAll">

        <div class="row">
          <label>Name</label>
          <input v-model="name" placeholder="Tournament name" />
        </div>

        <div class="row">
          <label>Number of Teams</label>
          <input v-model="maxTeams" placeholder="e.g. 8" />
        </div>

        <div class="row">
          <label>Match Duration (minutes)</label>
          <input v-model="match_min" placeholder="e.g. 40" />
        </div>

        <div class="row">
          <label>Start Date</label>
          <input type="date" v-model="date" :min="today" />
        </div>

        <div class="row">
          <label>Sport</label>
          <select v-model="sport">
            <option value="Basket">Basket</option>
            <option value="Football">Football</option>
            <option value="Volleyball">Volleyball</option>
          </select>

          <!-- RULES -->
          <label v-if="sport === 'Basket'">Rules</label>
          <select v-if="sport === 'Basket'" v-model="rules">
            <option disabled value="">Select rules</option>
            <option value="3">Basket rules</option>
          </select>

          <label v-if="sport === 'Football'">Rules</label>
          <select v-if="sport === 'Football'" v-model="rules">
            <option disabled value="">Select rules</option>
            <option value="1">Football rules</option>
          </select>

          <label v-if="sport === 'Volleyball'">Rules</label>
          <select v-if="sport === 'Volleyball'" v-model="rules">
            <option disabled value="">Select rules</option>
            <option value="2">Volleyball rules</option>
          </select>
        </div>

        <!-- TEAMS -->
        <h3 v-if="maxTeams" style="margin-top:20px;">Teams</h3>

        <div 
          v-for="(team, index) in teams" 
          :key="index" 
          class="form-box" 
          style="padding:15px;"
        >
          <label>Team {{ index + 1 }}</label>
          <input v-model="team.name" placeholder="Team name" />

          <label>Players</label>
          <input v-model="team.players" placeholder="Comma separated players" />
        </div>

        <button type="submit">Create Tournament</button>
      </form>

      <button @click="generateMatches">⚙ Generate Matches</button>

    </div>
  </div>

  <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

  <!-- TOURNAMENTS TABLE -->
  <div class="section" v-if="showYourTournaments">
    <h3>Your Tournaments</h3>

    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Sport</th>
          <th>Date</th>
          <th>Matches</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="t in tournaments" :key="t.id">
          <td>{{ t.name }}</td>
          <td>{{ t.sport }}</td>
          <td>{{ t.date }}</td>
          <td>
            <button @click="listMatches(t.id)">Matches</button>
          </td>
          <td>
            <button class="delete" @click="openConfirm(t.id)">Delete</button>
            <button @click="findTournamentID(t.id)">Modify</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

 <!-- MATCHES TABLE --> 
 <div class="section" v-if="matches.length > 0"> 
  <h3>Matches</h3> 
   <table class="matches-table">
    <thead> 
      <tr> 
        <th>Date</th> 
        <th>Played</th> 
        <th></th> 
      </tr> 
    </thead> 
    <tbody>
      <tr v-for="match in matches" :key="match.id"> 
        <td>{{ match.date }}</td> 
        <td>{{ match.played }}</td> 
        <td> 
          <button @click="$router.push('/matches/' + match.id)"> See more </button> 
        </td> 
      </tr> 
    </tbody> 
  </table> 
</div>

  <!-- MODIFY TOURNAMENT -->
  <div class="section" v-if="modify">
    <div class="form-box">

      <h3>Modify Tournament</h3>

      <form @submit.prevent="modifyTournament">

        <label>Name</label>
        <input v-model="selectedTournament.name" />

        <label>Sport</label>
        <select v-model="selectedTournament.sport">
          <option value="Basket">Basket</option>
          <option value="Football">Football</option>
          <option value="Volleyball">Volleyball</option>
        </select>

        <label>Match Duration</label>
        <input v-model="selectedTournament.match_min" />

        <label>Date</label>
        <input type="date" v-model="selectedTournament.date" />

        <!-- RULES -->
        <label v-if="selectedTournament.sport === 'Basket'">Rules</label>
        <select v-if="selectedTournament.sport === 'Basket'" v-model="selectedTournament.rules">
          <option value="3">Basket rules</option>
        </select>

        <label v-if="selectedTournament.sport === 'Football'">Rules</label>
        <select v-if="selectedTournament.sport === 'Football'" v-model="selectedTournament.rules">
          <option value="1">Football rules</option>
        </select>

        <label v-if="selectedTournament.sport === 'Volleyball'">Rules</label>
        <select v-if="selectedTournament.sport === 'Volleyball'" v-model="selectedTournament.rules">
          <option value="2">Volleyball rules</option>
        </select>

        <button type="submit">Save Changes</button>
      </form>

    </div>
  </div>

</div>
`,

  data() {
    return {
      newTournament: false,
      showYourTournaments: false,
      createdTournamentId: '',
      name: '',
      sport: '',
      date: '',
      maxTeams: '',
      rules: '',
      match_min: '',
      insertedTournament: null,
      result: '',
      tournaments: [],
      modify: false,
      selectedTournament: null,
      matches: [],
      showMatches: false,
      teams: [],
      toast: { visible: false, message: "", type: "success" },
      confirmPopup: { visible: false, tournamentId: null },
      errorMessage:''
    };
  },

  watch: {
    // Automatically regenerate the team list when maxTeams changes
    maxTeams(newVal) {
      const n = Number(newVal);
      this.teams = [];   // reset

      for (let i = 0; i < n; i++) {
        this.teams.push({
          name: "",
          players: ""
        });
      }
    }
  },

  computed: {
    // Today's date in YYYY-MM-DD format
    today() {
      return new Date().toISOString().split("T")[0]
    }
  },

  methods: {

    showToast(message, type) {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.visible = true;
      setTimeout(() => this.toast.visible = false, 2500);
    },

    openConfirm(id) { 
      this.confirmPopup.visible = true; 
      this.confirmPopup.tournamentId = id; 
    },
    
    confirmDelete() {
       this.deleteTournament(this.confirmPopup.tournamentId); 
       this.confirmPopup.visible = false; 
    },

    // Create a new tournament with teams
    async insertTournament() {
      try {
        const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
        if (!regex.test(this.name)) { 
          this.errorMessage = "Insert only letters, numbers and spaces."; 
          return; 
        } 
        const token = localStorage.getItem('token');
        const response = await fetch('/tournaments', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: this.name,
            sport: this.sport,
            date: dateToString(new Date(this.date)),
            maxTeams: this.maxTeams,
            rulesId: this.rules,
            match_min: this.match_min
          })
        });

        console.log("CLIENT → POST /tournaments BODY:", {
          name: this.name,
          sport: this.sport,
          date: this.date,
          maxTeams: this.maxTeams,
          rulesId: this.rules,
          match_min: this.match_min
        });
        
        
        console.log("CLIENT token:", token);


        const data = await response.json();
        this.createdTournamentId = data.id;

        if (response.ok) {
          this.result = data;
          this.showToast("Tournament created successfully!", "success");
        } else {
          this.showToast(data.message || "Failed to create tournament", "error");
        }

      } catch (err) {
        console.error("Fetch error:", err);
        this.showToast("Network error while creating tournament", "error");
      }

    },

    // Insert teams for the created tournament
    async insertTeams() {
      try {
         const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ',\-]*$/; 
         for (const team of this.teams) {
           if (!regex.test(team.name)) { 
            this.errorMessage = "Team names: only letters, numbers, spaces, comma and - are allowed."; 
            return; } 
           if (!regex.test(team.players)) { 
            this.errorMessage = "Players: only letters, numbers, spaces, comma and - are allowed.";
             return; } 
          }

        const res = await fetch("/teams/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tournamentId: this.createdTournamentId,
            teams: this.teams
          })
        });

        console.log("CLIENT → POST /teams BODY:", {
          tournamentId: this.createdTournamentId,
          teams: this.teams
        });
        
        const data = await res.json();
        if (!res.ok) {
          this.showToast(data.message || "Failed to insert teams", "error");
        }
      } catch (err) {
        console.error("Error inserting teams:", err);
        this.showToast("Network error while inserting teams", "error");
      }
    },

    // Insert tournament + teams together
    async insertAll() {
      try {
        await this.insertTournament();
        await this.insertTeams();
        this.showToast("Tournament and teams inserted successfully", "success");
        // Aggiorna la lista tornei await
         this.creatorTournaments();  
         this.showYourTournaments = true;
      } catch (err) {
        console.error("Error during tournament creation:", err);
        this.showToast("Unexpected error while creating tournament", "error");
      }
    },

    openNewTournament() {
      this.newTournament = true;
      this.showYourTournaments = false;
      this.modify = false;
      this.matches = [];
    },
    
    openYourTournaments() {
      this.showYourTournaments = true;
      this.newTournament = false;
      this.modify = false;
      this.matches = [];
      this.creatorTournaments(); // aggiorna la lista automaticamente
    },
    
    // Generate matches for the created tournament
    async generateMatches() {
      try {
        const res = await fetch(`/tournaments/${this.createdTournamentId}/matches/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        const data = await res.json();
        if (res.ok) {
          this.matches = data;
          this.newTournament = false;
          this.showToast("Matches booked successfully!", "success");
        } else {
          this.showToast(data.message || "Failed to generate matches", "error");
        }
      } catch (err) {
        console.error("Error generating matches:", err);
        this.showToast("Network error while generating matches", "error");
      }
    },

    // Load tournaments created by the logged-in user
    async creatorTournaments() {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/tournaments/mine`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        });
        const data = await res.json();
        if (res.ok) {
          this.tournaments = data;
        }
      } catch (err) {
        console.error("Error loading tournaments:", err);
        this.showToast("Network error while loading tournaments", "error");
      }

    },

    // Delete a tournament
    async deleteTournament(id) {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/tournaments/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        });

        const data = await res.json();
        if (res.ok) {
          this.tournaments = this.tournaments.filter(t => t.id !== id);
          this.showToast("Tournament deleted successfully!", "success");
        } else {
          this.showToast("Failed to delete tournament", "error");
        }
      } catch (err) {
        console.error("Error deleting tournament:", err);
      }

    },

    // Load tournament details for modification
    async findTournamentID(id) {
      try {
        const res = await fetch(`/tournaments/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        const data = await res.json();
        if (res.ok) {
          this.selectedTournament = data;
          this.modify = true;
        } else {
          this.showToast("Failed to load tournament", "error");
        }
      } catch (err) {
        console.error("Error loading tournament:", err);
      }
    },

    // Modify an existing tournament
    async modifyTournament() {
      try {
        const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
        if (!regex.test(this.selectedTournament.name)) { 
          this.errorMessage = "Insert only letters, numbers and spaces."; return; 
        } 
        const res = await fetch(`/tournaments/${this.selectedTournament.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: this.selectedTournament.name,
            sport: this.selectedTournament.sport,
            date: dateToString(new Date(this.selectedTournament.date)),
            maxTeams: this.selectedTournament.maxTeams,
            rulesId: this.selectedTournament.rules,
            match_min: this.selectedTournament.match_min
          })
        });

        const data = await res.json();


        if (res.ok) {
          this.result = data;
          this.showToast("Tournament updated successfully!", "success");
          this.newTournament = false;

        } else {
          this.showToast("Failed to update tournament", "error");
        }
      } catch (err) {
        console.error("Error updating tournament:", err);
      }

    },

    // List matches for a tournament
    async listMatches(id) {
      try {
        const res = await fetch(`/tournaments/${id}/matches`, {
          method: 'GET',
          headers: {
            'Content_Type': 'application-json'
          }
        });
        const data = await res.json();

        if (res.ok) {
          this.matches = data;
          this.showMatches = true;
        } else {
          this.showToast("Failed to load matches", "error");
        }
      } catch (err) {
        console.error("Error loading matches:", err);
      }
    }


  }

};








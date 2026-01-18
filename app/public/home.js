const HomePage = {
  template: `
<div class="page-container">

  <h1>Sportsss</h1>

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

 <!-- Authentication buttons -->
<div class="section top-buttons">

  <!-- SINISTRA -->
  <div class="left-buttons">
    <button v-if="!isLoggedIn" @click="$router.push('/signin')">Sign In</button>
    <button v-if="!isLoggedIn" @click="$router.push('/signup')">Sign Up</button>

    <button v-if="isLoggedIn" @click="$router.push('/whoami')">Profile</button>
    <button v-if="isLoggedIn" class="delete" @click="logout">Logout</button>
  </div>

  <!-- DESTRA -->
  <div class="right-buttons">
    <button @click="$router.push('/users')">Users</button>
    <button @click="$router.push('/teams')">Teams</button>
    <button v-if="isLoggedIn" @click="$router.push('/tournaments')">Manage Tournaments</button>
  </div>

</div>

  <!-- Tournament search -->
  <div class="section">
    <form class="form-box" @submit.prevent="searchTournaments">
      <input v-model="qTournaments" placeholder="Search tournaments..." />
      <select v-model="selectedSport">
        <option value="All">All sports</option>
        <option value="Basket">Basket</option>
        <option value="Football">Football</option>
        <option value="Volleyball">Volleyball</option>
      </select>
      <select v-model="status">
        <option value="all">Any status</option>
        <option value="ongoing">Ongoing</option>
        <option value="completed">Closed</option>
      </select>
      <button type="submit">Search</button>
    </form>
  </div>

  <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

  <!-- Tournament table -->
  <div class="section" v-if="tournaments.length > 0">
    <h2>Available Tournaments</h2>

    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Sport</th>
          <th>Date</th>
          <th>Standings</th>
          <th>Matches</th>
        </tr>
      </thead>

      <tbody>

        <!-- LOOP TORNEI -->
        <template v-for="tournament in tournaments" :key="tournament.id">

          <!-- RIGA PRINCIPALE -->
          <tr 
            v-show="!selectedTournamentId || selectedTournamentId === tournament.id"
          >
            <td>
              <button class="link-btn" @click="toggleDetails(tournament.id)">
                {{ tournament.name }}
              </button>
            </td>
            <td>{{ tournament.sport }}</td>
            <td>{{ tournament.date }}</td>
            <td>
              <button @click="toggleStandings(tournament.id)">Standings</button>
            </td>
            <td>
              <button @click="toggleMatches(tournament.id)">Matches</button>
            </td>
          </tr>

          <!-- DETTAGLI TORNEO -->
          <tr 
            v-if="expandedDetails && selectedTournamentId === tournament.id"
            class="sub-row"
          >
            <td colspan="5">
              <table class="inner-table">
                <thead>
                  <tr>
                    <th>Sport</th>
                    <th>Date</th>
                    <th>Teams</th>
                    <th>Match Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{{ selectedTournament.sport }}</td>
                    <td>{{ selectedTournament.date }}</td>
                    <td>{{ selectedTournament.maxTeams }}</td>
                    <td>{{ selectedTournament.match_min }}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <!-- STANDINGS -->
          <tr 
            v-if="expandedStandings && selectedTournamentId === tournament.id" 
            class="sub-row"
          >
            <td colspan="5">
              <table class="inner-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>Matches Played</th>
                    <th>Points</th>
                    <th>Win</th>
                    <th>Loss</th>
                    <th>Draw</th>
                    <th>Scored</th>
                    <th>Conceded</th>
                    <th>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="(standing, index) in standings" 
                    :key="standing.id"
                    :class="{ leader: index === 0 }"
                  >
                    <td>
                      <button class="link-btn" @click="$router.push('/teams/' + standing.teamId)">
                        {{ standing.teamName }}
                      </button>
                    </td>
                    <td>{{ standing.matchesPlayed }}</td>
                    <td>{{ standing.points }}</td>
                    <td>{{ standing.win }}</td>
                    <td>{{ standing.loss }}</td>
                    <td>{{ standing.draw }}</td>
                    <td>{{ standing.scored }}</td>
                    <td>{{ standing.conced }}</td>
                    <td>{{ standing.difference }}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

           <!-- MATCHES -->
          <tr 
            v-if="expandedMatches && selectedTournamentId === tournament.id" 
            class="sub-row"
          >
            <td colspan="5">
              <table class="inner-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Home Team</th>
                    <th>Away Team</th>
                    <th>Winner</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="(match, index) in matches" 
                    :key="match.id"
                    class="clickable-row"
                    @click="$router.push('/matches/' + match.id)"
                  >
                    <td>{{ match.date }}</td>
                    <td>{{ match.home }}</td>
                    <td>{{ match.away}}</td>
                    <td>{{ match.winner}}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

        </template>

      </tbody>
    </table>
  </div>

  <!-- Booking section -->
  <div class="section booking">
    <h3>Book a Field</h3>
    <button @click="$router.push('/fields')">Go to Fields</button>
  </div>

</div>


    `,
  data() {
    return {
      qTournaments: '',
      tournaments: [],
      standings: [],
      matches:[],
      errorMessage:'',
      selectedTournament: null,
      selectedSport:"All",
      status:"all",
      show: false,
      selectedTournamentId: null,
      expandedDetails: false,
      expandedStandings: false,
      expandedMatches: false,
      toast: { visible: false, message: "", type: "success" }
    }
  },


  computed: {
    isLoggedIn() {  
      return !!localStorage.getItem('token');
    }
  },

  methods: {
    // Toasts management 
    showToast(message, type = "success") {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.visible = true;
      setTimeout(() => (this.toast.visible = false), 2500);
    },


    // Logout user
    logout() {
      localStorage.removeItem('token');
      this.$router.push('/');
      location.reload();
    },


    // Search tournaments
    async searchTournaments() {
      try {
        const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
        if (!regex.test(this.qTournaments)) { 
          this.errorMessage = "Insert only letters, numbers and spaces."; return; 
        }  

        const params = new URLSearchParams(); if (this.qTournaments) params.append("q", this.qTournaments); 
        if (this.selectedSport !== "All") params.append("sport", this.selectedSport); 
        if(this.status !== "all") params.append("status",this.status);
        const res = await fetch(`/tournaments?${params.toString()}`,{
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
       
        if (!res.ok) {
          this.showToast("Failed to search tournaments","error");
          return;
        }
        this.tournaments = await res.json();
      } catch (err) {
        console.error("Search error:", err);
        this.showToast("Network error while searching tournaments","error");
      }
    },

    // Load tournament details 
    async toggleDetails(id) {
      if (this.expandedDetails && this.selectedTournamentId === id) {
        this.expandedDetails = false;
        this.selectedTournamentId = null;
        return;
      }
    
      this.expandedMatches = false;
      this.expandedStandings = false;
      this.selectedTournamentId = id;
    
      try {
        const res = await fetch(`/tournaments/${id}`);
        this.selectedTournament = await res.json();
        this.expandedDetails = true;
      } catch (err) {
        this.showToast("Failed to load tournament details", "error");
      }
    },
    
    
    async toggleStandings(id) {
      if (this.expandedStandings && this.selectedTournamentId === id) {
        this.expandedStandings = false;
        this.selectedTournamentId = null;
        return;
      }
    
      this.expandedDetails = false;
      this.expandedMatches = false;
      this.expandedStandings = true;
      this.selectedTournamentId = id;
    
      try {
        const res = await fetch(`/tournaments/${id}/standings`);
        this.standings = await res.json();
      } catch (err) {
        this.showToast("Failed to load standings", "error");
      }
    },
    
    async toggleMatches(id) {
      if (this.expandedMatches && this.selectedTournamentId === id) {
        this.expandedMatches = false;
        this.selectedTournamentId = null;
        return;
      }
    
      this.expandedDetails = false;
      this.expandedStandings = false;
      this.expandedMatches = true;
      this.selectedTournamentId = id;
    
      try {
        const res = await fetch(`/tournaments/${id}/matches`);
        this.matches = await res.json();
      } catch (err) {
        this.showToast("Failed to load matches", "error");
      }
    }


  }
};



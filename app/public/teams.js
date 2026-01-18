const TeamsPage = {
    template: `
<div class="page-container">
    
    <!-- TOAST -->
    <div v-if="toast.visible" :class="['toast', toast.type]">
      {{ toast.message }}
    </div>
    
     <!-- Teams search -->
     <div class="section">
        <form class="form-box" @submit.prevent="searchTeams">
        <input v-model="qTeams" placeholder="Search teams..." />
        <button type="submit">Search</button>
        </form>
     </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

  <table class="styled-table" v-if="teams.length>0">
  <thead>
    <tr>
      <th>Name</th>
      <th>Sport</th>
      <th>Players</th>
      <th>Standings</th>
      <th>Roster</th>
    </tr>
  </thead>

  <tbody>
    <tr v-for="team in teams" :key="team.id" v-show="!selectedTeam || selectedTeam === team.id">
      <td>{{ team.name }}</td>
      <td>{{ team.sport }}</td>
      <td>{{ team.players.length }}</td>

      <!-- Toggle standings -->
      <td>
        <button class="link-btn" @click="toggleStandings(team)">
          Standings
        </button>
      </td>

      <!-- Toggle roster -->
      <td>
        <button class="link-btn" @click="toggleRoster(team)">
          Roster
        </button>
      </td>
    </tr>

    <!-- STANDINGS TABLE -->
    <tr v-if="expandedStandings" class="sub-row">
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
           <tr v-for="(standing, index) in standings" :key="standing.id" :class="{ leader: index === 0 }">
            <td>{{ standing.teamName }}</td>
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

    <!-- ROSTER TABLE -->
    <tr v-if="expandedRoster" class="sub-row">
      <td colspan="5">
        <table class="inner-table">
          <thead>
            <tr>
              <th>Player</th>
              <th>Number</th>
              <th>Age</th>
              <th>Height</th>
              <th>Matches Played</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in roster" :key="p.id">
              <td>{{ p.name }}</td>
              <td>{{ p.number}}</td>
              <td>{{ p.age }}</td>
              <td>{{ p.height }}</td>
              <td>{{ p.matchesPlayed }}</td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>

  </tbody>
</table>



</div>
   `,

   data() {
    return {
      qTeams: '',
      errorMessage:'',
      selectedTeam:null,
      expandedStandings: false, 
      expandedRoster: false,
      teams:[],
      standings:[],
      roster:[],
      toast: { visible: false, message: "", type: "success" }
    }
  },

  methods:{
    showToast(message, type = "success") {
        this.toast.message = message;
        this.toast.type = type;
        this.toast.visible = true;
        setTimeout(() => (this.toast.visible = false), 2500);
      },
    
    // Search teams
    async searchTeams() {
        try {
          const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
          if (!regex.test(this.qTeams)) { 
            this.errorMessage = "Insert only letters, numbers and spaces."; return; 
          }  
  
          const params = new URLSearchParams(); 
          if (this.qTeams) {
             params.append("q", this.qTeams); 
            }        
          const res = await fetch(`/teams?${params.toString()}`,{
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            }
          });
         
          if (!res.ok) {
            this.showToast("Failed to search teams","error");
            return;
          }
          this.teams = await res.json();
        } catch (err) {
          console.error("Search error:", err);
          this.showToast("Network error while searching teams","error");
        }
      },


      async toggleStandings(team) {
        // Close toggles
        if (this.expandedStandings && this.selectedTeam === team.id){
          this.expandedStandings = false;
          this.selectedTeam = null;
          return;
        }
      
        // Open toggle
        this.expandedRoster = false;
        this.expandedStandings = true; 
        this.selectedTeam = team.id;
      
        try {
          const res = await fetch(`/tournaments/${team.tournamentId}/standings`, {
              method: 'GET',
              headers: {
                  'Content-Type': 'application/json'
              }
          });
          const data = await res.json();
          this.standings = data;
        } catch (err) {
          console.error("Error loading standings:", err);
          this.showToast("Failed to load standings", "error");
        }
      },
      
      async toggleRoster(team) {
        // Close toggle
        if (this.expandedRoster && this.selectedTeam === team.id) {
          this.expandedRoster = false;
          this.selectedTeam= null;
          return;
        }
      
        // Open toggle
        this.expandedStandings = false; 
        this.expandedRoster = true; 
        this.selectedTeam = team.id;
      
        try {
          const res = await fetch(`/teams/${team.id}/roster`,{
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
          });
          const data = await res.json();
          this.roster = data;
        } catch (err) {
          console.error("Error loading roster:", err);
          this.showToast("Failed to load roster", "error");
        }
      }

    }      
}
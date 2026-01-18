const MatchesPage = {
    template: `
<div class="page-container">

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

  <h2>Match Details</h2>

  <!-- Match info -->
  <div class="section">
    <table class="styled-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Field</th>
          <th>Tournament</th>
          <th>Sport</th>
          <th>Home Team</th>
          <th>Visitor Team</th>
          <th>Points HT</th>
          <th>Points VT</th>
          <th>Winner</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ match.date }}</td>
          <td>{{ match.field }}</td>
          <td>{{ match.tournament }}</td>
          <td>{{ match.sport }}</td>
          <td :class="{ highlight: match.winnerTeam === match.home }"> {{ match.home }} </td>
          <td :class="{ highlight: match.winnerTeam === match.away }"> {{ match.away }} </td>
          <td>{{ match.pointsH }}</td>
          <td>{{ match.pointsA }}</td>
          <td class="highlight"> {{ match.winnerTeam }} </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Insert results -->
  <div class="section">
    <button v-if="canInsertResults(match)" @click="results = true">Insert Results</button>
  </div>

  <!-- Results form -->
  <div class="section" v-if="results">
    <form class="form-box" @submit.prevent="insertResults">

      <!-- Football / Basketball -->
      <div v-if="sport === 'Football' || sport === 'Basket'">
        <label>Home Team Points</label>
        <input v-model="match.rawPointsH[0]" />

        <label>Visitor Team Points</label>
        <input v-model="match.rawPointsA[0]" />
      </div>

      <!-- Volleyball -->
      <div v-else-if="sport === 'Volleyball'">
        <div class="set-box" v-for="(set, index) in match.rawPointsH" :key="index">
          <label>Set {{ index + 1 }} - Home</label>
          <input type="number" v-model="match.rawPointsH[index]" />

          <label>Set {{ index + 1 }} - Away</label>
          <input type="number" v-model="match.rawPointsA[index]" />
        </div>
       <button type="button" @click="addSet">+ Add Set</button> 
      </div>

      <button type="submit">Save Results</button>
    </form>
  </div>

</div>

      `,

    data() {
        return {
            match: '',
            sport: '',
            results: false,
            played: false,
            stand: '',
            toast: { visible: false, message: "", type: "success" }
        };
    },

    mounted() {
        this.infoMatch()
    },


    methods: {
        showToast(message, type) {
          this.toast.message = message;
          this.toast.type = type;
          this.toast.visible = true;
          setTimeout(() => this.toast.visible = false, 2500);
        },

        canInsertResults(match) {
          if (!match) return false;
        
          const now = new Date();
          const matchDate = new Date(match.date);
          return now > matchDate && !this.played;
        },
        
        
        // Load match details
        async infoMatch() {
            try {
                const matchId = this.$route.params.id;
                const res = await fetch(`/matches/${matchId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                const data = await res.json();
                if (res.ok) {
                    this.match = data;
                    this.played = data.played;
                    this.sport = data.sport;
                } else {
                    this.showToast("Failed to load match information","error");
                }
            } catch (err) {
                console.error("Fetch error:", err);
            }

        },

        // Raw data to add sets
        addSet() {
          this.match.rawPointsH.push(0);
          this.match.rawPointsA.push(0);
        },
        
        // Submit match results
        async insertResults() {
            try {
                const res = await fetch(`/matches/${this.match.id}/results`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        id: this.match.id,
                        date: this.match.date,
                        played: true,
                        home: this.match.home,
                        away: this.match.away,
                        sport: this.match.sport,
                        field: this.match.field,
                        tournament: this.match.tournament,
                        pointsH: this.match.rawPointsH,
                        pointsA: this.match.rawPointsA

                    })
                });
                const data = await res.json();
                if (res.ok) {
                    this.showToast("Match results updated successfully!","success")
                    this.results = false;
                    this.played = true;
                    this.infoMatch();
                } else {
                    this.showToast("Failed to update match results","error");
                }
            } catch (err) {
                console.error("Fetch error:", err);
                this.showToast("Network error while submitting results","error");
            }
        }
    }



}
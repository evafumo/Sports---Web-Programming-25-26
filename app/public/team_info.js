const TeamInfo = {
     template:`
  <div class="page-container">

  <h2>Team Details</h2>

  <!-- Team details table -->
  <div class="section" v-if="team">
    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Tournament</th>
          <th>Formation</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ team.name }}</td>
          <td>{{ team.tournament }}</td>
          <td>{{ team.players.join(', ') }}</td>
        </tr>
      </tbody>
    </table>
  </div>

</div>

      `,
      data() {
        return {
            team:'',
            error:'',
            message:''
        };
      },

      mounted() {
        this.infoTeam()
      },  
      
      methods:{
        // Load team information from API
        async infoTeam(){
            try {
                const teamId = this.$route.params.id;  
                const res = await fetch(`/teams/${teamId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type':'application/json'
                    }
                });
                const data = await res.json();
                
                if (!res.ok) { 
                    this.error = data.error || "Failed to load team information"; 
                    return; } 

                this.team = data; 
                this.error = ''; 
            } catch (err) { 
                console.error("Fetch error:", err); 
                this.error = "Network error while loading team information"; }
    
        }
    }     

}
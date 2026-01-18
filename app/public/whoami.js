const Whoami = {
  template: `
  <div class="page-container">

  <h2>Your Profile</h2>

  <!-- User information -->
  <div class="section" v-if="user">
    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Surname</th>
          <th>Username</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ user.name }}</td>
          <td>{{ user.surname }}</td>
          <td>{{ user.username }}</td>
        </tr>
      </tbody>
    </table>
  </div>

</div>

  
      `,

  data() {
    return {
      user: null,
      message: '',
      error: ''
    }
  },

  mounted() {
    this.loadUserInfo();
  },

  methods: {
    // Fetch authenticated user information
    async loadUserInfo() {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/whoami`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        });
        const data = await res.json();
        if (res.ok) {
          this.user = data;
          this.message = "Informations retrieved";
          this.error = "";
        } else {
          this.error = "Failed to load user information";
        }
      } catch (err) {
        console.error("Error fetching user info:", err);
        this.error = "Network or server error while loading user information";
      }
    }
  }

}
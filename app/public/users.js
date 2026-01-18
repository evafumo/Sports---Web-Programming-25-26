const UsersPage = {
    template: `
      <div class="page-container">
     
        <!-- TOAST -->
        <div v-if="toast.visible" :class="['toast', toast.type]">
            {{ toast.message }}
        </div>

        <h2>Users</h2>
  
        <form class="form-box" @submit..prevent="searchUsers">
          <input v-model="q" placeholder="Search users..." />
          <button type="submit">Search</button>
        </form>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
        
        <div v-for="user in users" :key="user.id" class="section">

            <h3>
                <button class="link-btn" @click="toggleUser(user)">
                    {{ user.name }}
                </button>
            </h3>

            <div v-if="user.expanded">
                <h4>Tournaments created</h4>
                <ul>
                    <li v-for="t in user.tournaments" :key="t.id">
                        {{ t.name }} ({{ t.sport }})
                    </li>
                </ul>
            </div>

        </div>

      </div>
    `,
  
    data() {
      return {
        q: "",
        errorMessage:"",
        users: [],
        tournaments:[],
        toast: { visible: false, message: "", type: "success" },
      };
    },
  
    methods: 
    {

      showToast(message, type) {
            this.toast.message = message;
            this.toast.type = type;
            this.toast.visible = true;
            setTimeout(() => this.toast.visible = false, 2500);
      },
      
      async searchUsers() {
        const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
        if (!regex.test(this.q)) { 
          this.errorMessage = "Insert only letters, numbers and spaces."; return; 
        }  
        const res = await fetch(`/users?q=${encodeURIComponent(this.q)}`);
        this.users = await res.json();

      },

      async toggleUser(user) {
        // Se è già aperto, chiudi
        if (user.expanded) {
          user.expanded = false;
          return;
        }
      
        // Se è chiuso → apri e carica i tornei
        user.expanded = true;
      
        try {
          const res = await fetch(`/tournaments?creatorId=${user.id}`);
          const data = await res.json();
          user.tournaments = data;
        } catch (err) {
          console.error("Error loading tournaments:", err);
          this.showToast("Failed to load tournaments", "error");
        }
      }
      
    },

  };
  
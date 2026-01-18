const SignUpPage = {
  template: `
<div class="page-container">

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

  <h2>Sign Up</h2>

  <!-- Sign up form -->
  <div class="section">
    <form class="form-box" @submit.prevent="register">

      <label>Name</label>
      <input v-model="name" placeholder="Name" />

      <label>Surname</label>
      <input v-model="surname" placeholder="Surname" />

      <label>Username</label>
      <input v-model="username" placeholder="Username" />

      <label>Password</label>
      <input v-model="password" type="password" placeholder="Password" />

      <button type="submit">Join Us</button>
    </form>
  </div>

</div>

    `,
  data() {
    return {
      name: "",
      surname: "",
      username: "",
      password: "",
      result: "",
      toast: { visible: false, message: "", type: "success" }
    };
  },
  methods: {
    
    showToast(message, type) {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.visible = true;
      setTimeout(() => this.toast.visible = false, 2500);
    },

    // Register a new user
    async register() {
      try {
        const response = await fetch('/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: this.name,
            surname: this.surname,
            username: this.username,
            password: this.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          this.result = data;
          this.showToast("Registration successful!","success");

          // Redirect after signup 
          this.$router.push('/signin');
        } else {
          this.showToast(data.error || "Registration failed","error");   
        }
      } catch (err) {
        console.error("Fetch error:", err);
        this.showToast("Network error while trying to register","error");
       
      }
    }
  }
};

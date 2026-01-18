const SignInPage = {
  template: `
 <div class="page-container">

  <h2>Sign In</h2>

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

  <!-- Login form -->
  <div class="section">
    <form class="form-box" @submit.prevent="login">

      <label>Username</label>
      <input v-model="username" placeholder="Username" />

      <label>Password</label>
      <input v-model="password" type="password" placeholder="Password" />

      <button type="submit">Sign In</button>
    </form>
  </div>

</div>

    `,

  data() {
    return {
      username: '',
      password: '',
      result: null,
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

    // Perform login request
    async login() {
      try {
        const response = await fetch('/auth/signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: this.username,
            password: this.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          // Save token
          localStorage.setItem("token", data.token);

          this.result = data;
          this.showToast(data.message||"Login successuful!","success");
          
          // Redirect to home
          this.$router.push('/')
        } else {
          // Backend error message
          this.showToast(data.message||"Login Failed","error");
        }
      } catch (err) {
        console.error("Fetch error:", err);
      }
    }
  }
};

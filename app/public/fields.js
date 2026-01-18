const FieldsPage = {
  template: `
<div class="page-container">

  <!-- TOAST -->
  <div v-if="toast.visible" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>

  <h2>Fields</h2>

  <!-- Search fields -->
  <div class="section">
    <form class="form-box" @submit.prevent="searchFields">
      <input v-model="qFields" placeholder="Search fields..." />
      <select v-model="selectedSport">
         <option value="all">All sports</option>
         <option value="Basket">Basket</option>
         <option value="Football">Football</option>
         <option value="Volleyball">Volleyball</option>
      </select>
      <button type="submit">Search</button>
    </form>
  </div>
  
  <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>




  <!-- Fields table -->
  <div class="section" v-if="fields.length > 0">
    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Sport</th>
          <th>Book</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="field in fields" :key="field.id">
          <td>
            <button class="link-btn" @click="findFieldID(field.id)">
              {{ field.name }}
            </button>
          </td>
          <td>{{ field.sport }}</td>
          <td>
            <button @click="openSlots(field)">Check Slots</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Select date -->
  <div class="section" v-if="prenotazione">
    <form class="form-box" @submit.prevent="searchSlot">
      <input type="date" v-model="date" :min="today"/>
      <button type="submit">Choose Date</button>
    </form>
  </div>

  <!-- Available slots -->
  <div class="section" v-if="slots.length > 0 && !booked">
    <h3>Available slots for {{ selectedField ? selectedField.name : '' }} on {{ date }}</h3>

    <div class="slots-grid">
      <div 
        v-for="slot in slots" 
        :key="slot.startTime + '-' + slot.endTime"
        class="slot-card"
        :class="{ selected: slotSelected && slotSelected.startTime === slot.startTime }"
        @click="selectSlot(slot)"
      >
        <div class="slot-time">
          <strong>{{ slot.startTime }}</strong> – {{ slot.endTime }}
        </div>
        <div class="slot-action">
          <span v-if="slotSelected && slotSelected.startTime === slot.startTime">Selected</span>
          <span v-else>Click to select</span>
        </div>
      </div>
    </div>

    <div v-if="slotSelected" class="slot-summary">
      <p>You selected: <strong>{{ slotSelected.startTime }} - {{ slotSelected.endTime }}</strong></p>
      <button @click="info(slotSelected)">Continue</button>
    </div>
  </div>

  <!-- Ask if booking is for a match -->
  <div class="section" v-if="booked">
    <h3>Book this slot for a match?</h3>

    <div class="radio-box">
      <label><input type="radio" value="yes" v-model="answer" /> Yes</label>
      <label><input type="radio" value="no" v-model="answer" /> No</label>
    </div>

    <button @click="handleAnswer">Confirm</button>
  </div>

  <!-- Match booking form -->
  <div class="section" v-if="answer === true">
    <form class="form-box" @submit.prevent="bookSlot(slotSelected)">
      <label>Tournament Name</label>
      <input v-model="tournamentName" />

      <label>Home Team</label>
      <input v-model="homeTeam" />

      <label>Visitor Team</label>
      <input v-model="visitTeam" />

      <button type="submit">Add Match</button>
    </form>
  </div>

  <!-- Field details -->
  <div class="section" v-if="infoField">
    <h2>{{ infoField.name }}</h2>

    <table class="styled-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Sport</th>
          <th>Address</th>
          <th>Open</th>
          <th>Close</th>
          <th>Slot Duration</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ infoField.name }}</td>
          <td>{{ infoField.sport }}</td>
          <td>{{ infoField.address }}</td>
          <td>{{ infoField.openTime }}</td>
          <td>{{ infoField.closeTime }}</td>
          <td>{{ infoField.slot_min }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <button @click="$router.push('/fields/bookings')" class="go-bookings-btn">
    Check Your Bookings
  </button>

</div>
`,

  data() {
    return {
      qFields: '',
      selectedField: null,
      fields: [],
      infoField: null,
      prenotazione: false,
      date: '',
      slots: [],
      slotSelected: null,
      booked: false,
      answer: null,
      errorMessage:'',
      tournamentName: null,
      homeTeam: null,
      visitTeam: null,
      selectedSport:"all",
      toast: { visible: false, message: "", type: "success" }
    };
  },
  
  computed: {
    // Today's date in YYYY-MM-DD format
    today() {
      return new Date().toISOString().split("T")[0]
    }
  },

  methods: {
    showToast(message, type){
      this.toast.message = message; 
      this.toast.type = type; 
      this.toast.visible = true; 
      setTimeout(() => this.toast.visible = false, 2500); 
    },

    async searchFields() {
      try {

        const regex = /^[a-zA-Z0-9 àèéìòùÀÈÉÌÒÙ'\-]*$/;
        if (!regex.test(this.qFields)) { 
          this.errorMessage = "Insert only letters, numbers and spaces."; return; 
        } 

        const params = new URLSearchParams(); if (this.qFields) params.append("q", this.qFields); 
        if (this.selectedSport !== "all") params.append("sport", this.selectedSport); 
        const res = await fetch(`/fields?${params.toString()}`,{
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const data = await res.json();
        if (!res.ok) return this.showToast(data.message || "Failed to search fields", "error");
        this.fields = data;
        this.showToast("Fields retrieved", "success");
      } catch {
        this.showToast("Network error while searching fields", "error");
      }
    },

    async findFieldID(id) {
      try {
        const res = await fetch(`/fields/${id}`);
        const data = await res.json();
        if (!res.ok) return this.showToast(data.message || "Failed to load field details", "error");
        this.infoField = data;
        this.showToast("Field information loaded", "success");
      } catch {
        this.showToast("Network error while loading field details", "error");
      }
    },

    openSlots(field) {
      this.selectedField = field;
      this.prenotazione = true;
      this.slots = [];
      this.slotSelected = null;
      this.booked = false;
    },

    selectSlot(slot) {
      this.slotSelected = slot;
      this.showToast("Slot selected", "success");
    },

    info(slot) {
      this.slotSelected = slot;
      this.booked = true;
    },

    handleAnswer() {
      if (this.answer === "yes") {
        this.answer = true;
      } else {
        this.bookSlot(this.slotSelected);
      }
    },

    async searchSlot() {
      try {
        const res = await fetch(`/fields/${this.selectedField.id}/slots?date=${this.date}`);
        const data = await res.json();
        if (!res.ok) return this.showToast(data.message || "Failed to retrieve slots", "error");

        this.slots = data.slots || [];

        if (this.slots.length === 0) {
          this.showToast("No available slots for this date", "error");
        } else {
          this.showToast("Slots available", "success");
        }
      } catch {
        this.showToast("Network error while retrieving slots", "error");
      }
    },

    async bookSlot(slot) {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/fields/${this.selectedField.id}/bookings`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fieldId: this.selectedField.id,
            date: this.date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            tournamentName: this.tournamentName,
            homeTeam: this.homeTeam,
            visitTeam: this.visitTeam
          })
        });

        const data = await res.json();
        if (!res.ok) return this.showToast(data.message || "Booking failed", "error");

        this.slots = this.slots.filter(
          s => !(s.startTime === slot.startTime && s.endTime === slot.endTime)
        );

        this.showToast("Slot booked successfully!", "success");
        this.$router.push('/');

      } catch {
        this.showToast("Network error while booking slot", "error");
      }
    }
  }
}

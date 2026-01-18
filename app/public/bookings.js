const BookingsPage = {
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
            <p>Are you sure you want to delete this booking?</p> 
            <div class="popup-buttons"> 
              <button class="cancel" @click="confirmPopup.visible = false">Cancel</button> 
              <button class="confirm" @click="confirmDelete">Delete</button> 
            </div> 
       </div> 
     </div> 

    <h2>Your Bookings</h2>

    <table class="styled-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Time</th>
          <th>Home Team</th>
          <th>Away Team</th>
          <th>Field</th>
          <th>Actions</th>
        </tr>
      </thead>

      <!-- Tournament groups (each inside a card) -->
      <tbody 
        v-for="(group, tournamentName) in groupedTournamentBookings" 
        :key="tournamentName"
        class="tournament-card"
      >
        <tr class="group-header">
          <td colspan="8">{{ tournamentName }}</td>
        </tr>

        <tr v-for="b in group" :key="b.id">
          <td>{{ b.date }}</td>
          <td>{{ b.startTime }} - {{ b.endTime }}</td>
          <td>{{ b.homeTeam }}</td>
          <td>{{ b.awayTeam }}</td>
          <td>{{ b.fieldName }}</td>
          <td>
            <button v-if="canDelete(b)" class="delete" @click="openConfirm(b.id)">Delete</button>
          </td>
        </tr>
      </tbody>

      <!-- Free Bookings -->
      <tbody v-if="freeBookings.length > 0" class="tournament-card">
        <tr class="group-header">
          <td colspan="8">Free Bookings</td>
        </tr>

        <tr v-for="b in freeBookings" :key="b.id">
          <td>{{ b.date }}</td>
          <td>{{ b.startTime }} - {{ b.endTime }}</td>
          <td>-</td>
          <td>-</td>
          <td>{{ b.fieldName }}</td>
          <td>
            <button v-if="canDelete(b)" class="delete" @click="openConfirm(b.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="tournamentBookings.length === 0 && freeBookings.length === 0">
      No bookings found.
    </p>

  </div>
  `,

    data() {
      return {
        toast: { visible: false, message: "", type: "success" },
        confirmPopup: { visible: false, bookingId: null },
        tournamentBookings: [],
        freeBookings: []
      };
    },
  
    mounted() {
      this.loadBookings();
    },

    computed: {
      groupedTournamentBookings() {
        const groups = {};
        this.tournamentBookings.forEach(b => {
          if (!groups[b.tournamentName]) {
            groups[b.tournamentName] = [];
          }
          groups[b.tournamentName].push(b);
        });
        return groups;
      }
    },
  
    methods: {
      showToast(message, type = "success") {
        this.toast.message = message;
        this.toast.type = type;
        this.toast.visible = true;
        setTimeout(() => (this.toast.visible = false), 2500);
      },
      openConfirm(id) { 
        this.confirmPopup.visible = true; 
        this.confirmPopup.bookingId = id; 
      },
      
      confirmDelete() {
         this.deleteBooking(this.confirmPopup.bookingId); 
         this.confirmPopup.visible = false; 
      },
  
      async loadBookings() {
        try {
          const token = localStorage.getItem('token');
          const res = await fetch(`/fields/bookings/user`, {
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          });
  
          const data = await res.json();
          console.log(data);
  
          this.tournamentBookings = data.tournamentBookings;
          this.freeBookings = data.freeBookings;
  
        } catch (err) {
          this.showToast("Error loading bookings", "error");
        }
      },

      canDelete(booking) {
        const bookingDate = new Date(booking.date);
        const now = new Date();
        bookingDate.setDate(bookingDate.getDate() - 1);
      
        return now <= bookingDate;
      },
      
      async deleteBooking(bookingId) {
        try {
          const token = localStorage.getItem('token');  
          const res = await fetch(`/fields/bookings/${bookingId}`, {
            method: "DELETE",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          });
  
          const data = await res.json();
          this.showToast(data.message || "Booking deleted", "success");
          this.loadBookings();
  
        } catch (err) {
          this.showToast("Error deleting booking", "error");
        }
      }
    }
  };
  
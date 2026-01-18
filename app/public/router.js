const { createRouter, createWebHashHistory } = VueRouter;


// Application routes: each path loads a specific Vue component
const routes = [
  { path: '/', component: HomePage },
  { path: '/signin', component: SignInPage },
  { path: '/signup', component: SignUpPage },
  { path: '/fields', component: FieldsPage },
  { path: '/users', component: UsersPage },
  { path: '/tournaments', component: TournamentsPage },
  { path: '/fields/bookings', component: BookingsPage },
  { path: '/teams', component: TeamsPage },
  { path: '/matches/:id', component: MatchesPage }, //dynamic ID
  { path: '/teams/:id', component: TeamInfo },  //dynamic ID
  { path: '/whoami', component: Whoami }
];

// Create the router instance using hash-based navigation (# in URL)
const router = createRouter({
  history: createWebHashHistory(),
  routes
});


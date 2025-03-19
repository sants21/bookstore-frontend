<!--<template>-->
<!--  <v-container>-->
<!--    <h2>Home</h2>-->
<!--    <ul>-->
<!--      <li>-->
<!--        <router-link to="/">Go to Home</router-link>-->
<!--      </li>-->
<!--      <li>-->
<!--        <router-link to="/about">Go to About</router-link>-->
<!--      </li>-->
<!--      &lt;!&ndash; Only show the admin dashboard link if the user is an admin &ndash;&gt;-->
<!--      <li v-if="isAdmin">-->
<!--        <router-link to="/admin">Go to Admin Dashboard</router-link>-->
<!--      </li>-->
<!--      <li>-->
<!--        <router-link to="/login">Go to Login</router-link>-->
<!--      </li>-->
<!--    </ul>-->

<!--    &lt;!&ndash; Logout Button (Only shown when logged in) &ndash;&gt;-->
<!--    <v-btn v-if="isLoggedIn" color="red" @click="logout">Logout</v-btn>-->
<!--  </v-container>-->
<!--</template>-->
<template>
  <nav class="navbar">
    <NavBar />
  </nav>
</template>

<script>
import axios from "axios";
import { mapState, mapActions } from "vuex";
import NavBar from "../components/NavBar.vue";

export default {
  name: "Home",

  components: { NavBar },
  computed: {
    ...mapState(["isLoggedIn", "role"]),
    isAdmin() {
      return this.role === "admin"; // Check if the logged-in user is an admin
    },
  },

  methods: {
    ...mapActions(["clearUser"]),

    async logout() {
      try {
        await axios.get("/api/logout");
        this.clearUser();
        this.$router.push("/login");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    },
  },
};
</script>

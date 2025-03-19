<template>
  <nav class="navbar">
    <router-link to="/">Home</router-link>
    <router-link to="/about">About</router-link>
    <router-link v-if="!isLoggedIn" to="/login">Login</router-link>
    <button v-if="isLoggedIn" @click="logout">Logout</button>
    <router-link v-if="isAdmin" to="/admin/dashboard"
      >Admin Dashboard</router-link
    >
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  gap: 20px;
  padding: 10px;
  background: #333;
}
.navbar a,
.navbar button {
  color: white;
  text-decoration: none;
  padding: 5px 10px;
  background: transparent;
  border: none;
  cursor: pointer;
}
.navbar a:hover,
.navbar button:hover {
  background: #555;
}
</style>

<script>
import axios from "axios";
import { mapState, mapActions } from "vuex";

export default {
  name: "NavbarComponent",
  computed: {
    ...mapState(["isLoggedIn", "role"]),
    isAdmin() {
      return this.role === "admin";
    },
  },
  methods: {
    ...mapActions(["clearUser"]),
    async logout() {
      try {
        await axios.get("/api/logout"); // Clear the session on the server
        this.clearUser(); // Clear the user state in Vuex
        this.$router.push("/login"); // Redirect to the login page
      } catch (error) {
        console.error("Logout failed:", error);
      }
    },
  },
};
</script>

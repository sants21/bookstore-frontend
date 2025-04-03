<template>
  <v-app-bar color="primary" dense dark app>
    <!-- ✅ Brand Logo -->
    <v-toolbar-title>
      <router-link to="/" class="brand-logo">📚 MyBookStore</router-link>
    </v-toolbar-title>

    <!-- ✅ Navigation Links -->
    <v-spacer />
    <v-btn v-if="!isLoggedIn" to="/login" text>Login</v-btn>
    <v-btn to="/about" text>About</v-btn>

    <v-btn v-if="isLoggedIn" to="/profile" text>Profile</v-btn>
    <v-btn v-if="isAdmin" to="/admin/dashboard" text>Admin Dashboard</v-btn>
    <v-btn v-if="isLoggedIn" to="/my-orders" text>My Orders</v-btn>

    <!-- ✅ Cart Icon with Badge (for users) -->
    <v-btn v-if="isLoggedIn" to="/cart" icon>
      <v-badge
        color="red"
        v-if="cartItemCount > 0"
        :content="cartItemCount"
        overlap
      >
        <v-icon>mdi-cart</v-icon>
      </v-badge>
      <v-icon v-else>mdi-cart-outline</v-icon>
    </v-btn>

    <!-- ✅ Logout Button (Separated) -->
    <v-divider vertical class="mx-2" />
    <v-btn v-if="isLoggedIn" color="red" @click="logout">
      <v-icon left>mdi-logout</v-icon>
      Logout
    </v-btn>
  </v-app-bar>
</template>

<style scoped>
.brand-logo {
  font-size: 20px;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.v-btn {
  text-transform: none;
}

.v-divider {
  background-color: white;
  opacity: 0.5;
}
</style>

<script>
import axios from "axios";
import { mapState, mapActions } from "vuex";

export default {
  name: "NavbarComponent",
  computed: {
    ...mapState(["isLoggedIn", "role", "cartItemCount"]),
    isAdmin() {
      return this.role === "admin";
    },
    isUser() {
      return this.role === "user";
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
  mounted() {
    this.$store.dispatch("fetchCartItemCount");
  },
};
</script>

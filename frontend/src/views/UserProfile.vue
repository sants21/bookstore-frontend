<template>
  <v-container class="mt-5">
    <v-card>
      <v-card-title> User Profile </v-card-title>
      <v-card-text>
        <v-form>
          <v-text-field
            label="Username"
            v-model="user.username"
            disabled
          ></v-text-field>

          <v-text-field
            label="Address"
            v-model="user.address"
            placeholder="Enter your address"
          ></v-text-field>

          <v-btn color="primary" @click="updateProfile">Save Changes</v-btn>

          <v-divider class="my-4"></v-divider>

          <v-btn text color="red" @click="forgotPassword">
            Forgot Password?
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "UserProfile",
  data() {
    return {
      user: {
        username: "",
        address: "",
      },
    };
  },
  computed: {
    ...mapState(["username"]),
  },
  mounted() {
    this.user.username = this.username; // from Vuex
    // Optional: Load address from backend if needed
  },
  methods: {
    updateProfile() {
      // Call backend to update address
      console.log("Profile updated!", this.user);
      // axios.post('/api/update-profile', this.user)
    },
    forgotPassword() {
      alert("Password recovery link sent to your email (dummy message)");
    },
  },
};
</script>

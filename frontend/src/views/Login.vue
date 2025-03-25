<template>
  <v-container class="d-flex align-center justify-center fill-height">
    <v-card class="pa-6 rounded-lg elevation-6" width="400">
      <v-card-title class="text-center text-h5 font-weight-bold">
        Login
      </v-card-title>

      <v-divider class="mb-4"></v-divider>

      <v-form ref="form" @submit.prevent="submit">
        <v-text-field
          v-model="username"
          :rules="usernameRules"
          label="Username"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-account"
          required
        ></v-text-field>

        <v-text-field
          type="password"
          v-model="password"
          :rules="passwordRules"
          label="Password"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-lock"
          required
        ></v-text-field>

        <v-btn color="success" block class="mt-4" type="submit"> Login </v-btn>

        <v-btn color="error" block class="mt-2" @click="reset"> Reset </v-btn>

        <v-divider class="my-4"></v-divider>

        <v-btn
          color="primary"
          block
          variant="tonal"
          @click="() => router.push({ name: 'Signup' })"
        >
          Register
        </v-btn>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { useStore } from "vuex";

const form = ref();
const username = ref("");
const password = ref("");
const usernameRules = ref([(v) => !!v || "Username is required"]);
const passwordRules = ref([(v) => !!v || "Password is required"]);

const router = useRouter();
const store = useStore();

async function submit() {
  const { valid } = await form.value.validate();
  if (valid) {
    try {
      const formData = new FormData();
      formData.append("username", username.value);
      formData.append("password", password.value);

      let response = await axios.post("/api/login", formData);

      if (response.data.success) {
        // Store user data in Vuex after successful login
        store.dispatch("setLoggedInUser", response.data);

        // Check the user's role and redirect accordingly
        if (response.data.role === "admin") {
          router.push({ name: "AdminDashboard" }); // Redirect to admin dashboard
        } else {
          router.push({ name: "Home" }); // Redirect to home
        }
      } else {
        alert("Login failed: Invalid credentials");
      }
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed: An error occurred");
    }
  } else {
    alert("Form is invalid");
  }
}

function reset() {
  form.value.reset();
}
</script>

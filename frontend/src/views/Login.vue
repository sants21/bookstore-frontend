<template>
  <v-app>
    <!-- Global Navbar -->
    <NavBar />

    <!-- Main Content -->
    <v-main>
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

            <v-btn color="success" block class="mt-4" type="submit">
              Login
            </v-btn>

            <v-btn color="error" block class="mt-2" @click="reset">
              Reset
            </v-btn>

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

        <!-- Snackbar Notification -->
        <v-snackbar
          v-model="snackbar"
          :timeout="3000"
          location="bottom right"
          min-width="300"
          elevation="24"
          rounded="pill"
        >
          <div class="d-flex align-center">
            <v-icon color="success" class="mr-2">mdi-check-circle</v-icon>
            {{ snackbarMessage }}
          </div>
          <template v-slot:actions>
            <v-btn
              icon
              variant="text"
              color="white"
              @click="snackbar = false"
              size="small"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </template>
        </v-snackbar>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { useStore } from "vuex";
import NavBar from "../components/NavBar.vue";

const form = ref();
const username = ref("");
const password = ref("");
const usernameRules = ref([(v) => !!v || "Username is required"]);
const passwordRules = ref([(v) => !!v || "Password is required"]);

const router = useRouter();
const store = useStore();

// Snackbar State
const snackbar = ref(false);
const snackbarMessage = ref("");
const snackbarColor = ref("");

// Show Snackbar Notification
function showSnackbar(message, color = "error") {
  snackbarMessage.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
}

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

        // Show success message
        showSnackbar("Login successful! Redirecting...", "success");

        // Redirect based on role
        setTimeout(() => {
          if (response.data.role === "admin") {
            router.push({ name: "AdminDashboard" });
          } else {
            router.push({ name: "Home" });
          }
        }, 1500);
      } else {
        showSnackbar("Invalid username or password", "error");
      }
    } catch (error) {
      console.error("Login failed:", error);
      showSnackbar("An error occurred while logging in", "error");
    }
  } else {
    showSnackbar("Please fill in all fields", "warning");
  }
}

function reset() {
  form.value.reset();
}
</script>

<template>
  <v-app>
    <!-- Global Navbar -->
    <NavBar />

    <!-- Main Content -->
    <v-main>
      <v-container
        class="d-flex align-center justify-center fill-height gradient-bg"
      >
        <v-card class="pa-6 rounded-lg elevation-8 bordered-card" width="420">
          <v-card-title
            class="text-center text-h5 font-weight-bold text-primary"
          >
            Create an Account
          </v-card-title>

          <v-divider class="mb-4"></v-divider>

          <v-form ref="form" @submit.prevent="submit">
            <!-- Username Field -->
            <v-text-field
              v-model="username"
              :rules="usernameRules"
              label="Username"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-account"
              color="indigo"
              required
            ></v-text-field>

            <!-- Password Field -->
            <v-text-field
              type="password"
              v-model="password"
              :rules="passwordRules"
              label="Password"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-lock"
              color="indigo"
              required
            ></v-text-field>

            <!-- Sign Up Button -->
            <v-btn color="indigo-darken-2" block class="mt-4" type="submit">
              Sign Up
            </v-btn>

            <!-- Reset Button -->
            <v-btn color="red-darken-2" block class="mt-2" @click="reset">
              Reset
            </v-btn>

            <v-divider class="my-4"></v-divider>

            <!-- Login Redirect Button -->
            <v-btn
              color="deep-purple-accent-2"
              block
              variant="tonal"
              @click="() => router.push({ name: 'Login' })"
            >
              Already have an account? Login
            </v-btn>
          </v-form>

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
        </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import NavBar from "../components/NavBar.vue";

// Refs for form data and validation
const form = ref();
const username = ref("");
const password = ref("");
const router = useRouter();

// Validation rules
const usernameRules = ref([(v) => !!v || "Username is required"]);
const passwordRules = ref([(v) => !!v || "Password is required"]);

// Snackbar state
const snackbar = ref(false);
const snackbarMessage = ref("");
const snackbarColor = ref("");

// Submit function
async function submit() {
  const { valid } = await form.value.validate();

  if (valid) {
    try {
      // Form data to send to the backend
      const formData = new FormData();
      formData.append("username", username.value);
      formData.append("password", password.value);

      let response = await axios.post("/api/signup", formData);

      if (response.data.success) {
        showSnackbar(response.data.message, "success");
        setTimeout(() => {
          router.push({ name: "Login" });
        }, 1500);
      } else {
        showSnackbar(response.data.message, "error");
      }
    } catch (error) {
      console.error("Signup error:", error);
      showSnackbar("An error occurred. Please try again.", "error");
    }
  } else {
    showSnackbar(
      "Form is invalid. Please fill in all required fields.",
      "warning"
    );
  }
}

// Reset form
function reset() {
  username.value = "";
  password.value = "";
  form.value.reset();
}

// Show snackbar with dynamic message and color
function showSnackbar(message, color) {
  snackbarMessage.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
}
</script>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

// Refs for form data and validation
const form = ref();
const username = ref("");
const password = ref("");
const router = useRouter();

// Validation rules
const usernameRules = ref([(v) => !!v || "Username is required"]);
const passwordRules = ref([(v) => !!v || "Password is required"]);

// Snackbar state
const snackbar = ref({
  show: false,
  text: "",
  color: "",
});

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
        router.push({ name: "Login" });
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
  snackbar.value.text = message;
  snackbar.value.color = color;
  snackbar.value.show = true;
}
</script>

<template>
  <!-- Snackbar for notifications -->
  <v-snackbar v-model="snackbar.show" :timeout="3000" :color="snackbar.color">
    {{ snackbar.text }}
  </v-snackbar>

  <v-container>
    <v-sheet class="mx-auto" width="300">
      <v-form ref="form">
        <!-- Username field -->
        <v-text-field
          v-model="username"
          :rules="usernameRules"
          label="Username"
          required
        ></v-text-field>

        <!-- Password field -->
        <v-text-field
          type="password"
          v-model="password"
          :rules="passwordRules"
          label="Password"
          required
        ></v-text-field>

        <!-- Action buttons -->
        <div class="d-flex flex-column">
          <!-- Sign Up button -->
          <v-btn class="mt-4" color="success" block @click="submit">
            Sign Up
          </v-btn>

          <!-- Reset button -->
          <v-btn class="mt-4" color="error" block @click="reset"> Reset</v-btn>
        </div>

        <!-- Redirect to Login page -->
        <div class="d-flex flex-column">
          <v-btn
            class="mt-4"
            color="primary"
            block
            @click="() => router.push({ name: 'Login' })"
          >
            Login
          </v-btn>
        </div>
      </v-form>
    </v-sheet>
  </v-container>
</template>

<style scoped></style>

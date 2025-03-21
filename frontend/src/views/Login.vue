<template>
  <v-container>
    <v-sheet class="mx-auto" width="300">
      <v-form ref="form" @submit.prevent="submit">
        <v-text-field
          v-model="username"
          :rules="usernameRules"
          label="Username"
          required
        ></v-text-field>

        <v-text-field
          type="password"
          v-model="password"
          :rules="passwordRules"
          label="Password"
          required
        ></v-text-field>

        <div class="d-flex flex-column">
          <v-btn class="mt-4" color="success" block type="submit">
            Login
          </v-btn>

          <v-btn class="mt-4" color="error" block @click="reset"> Reset </v-btn>
        </div>
        <div class="d-flex flex-column">
          <v-btn
            class="mt-4"
            color="primary"
            block
            @click="() => router.push({ name: 'Signup' })"
          >
            Register
          </v-btn>
        </div>
      </v-form>
    </v-sheet>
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

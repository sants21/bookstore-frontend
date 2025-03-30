<template>
  <v-container class="profile-container">
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card class="profile-card" elevation="10">
          <v-card-title class="text-center text-h5 font-weight-bold">
            <v-icon size="28" color="primary" class="mr-2">mdi-account</v-icon>
            Your Profile
          </v-card-title>

          <!-- Profile Avatar -->
          <v-row justify="center">
            <v-avatar size="100" class="mt-4">
              <v-img
                src="https://via.placeholder.com/100"
                alt="User Avatar"
              ></v-img>
            </v-avatar>
          </v-row>

          <v-card-subtitle class="text-center text-grey-darken-1">
            Update your details below
          </v-card-subtitle>

          <v-card-text>
            <v-form @submit.prevent="submitChanges">
              <!-- Username -->
              <v-text-field
                v-model="newUsername"
                label="Username"
                variant="outlined"
                color="primary"
                prepend-inner-icon="mdi-account"
                :rules="[rules.required]"
                class="mb-3"
              />

              <!-- Address -->
              <v-text-field
                v-model="newAddress"
                label="Address"
                variant="outlined"
                color="primary"
                prepend-inner-icon="mdi-map-marker"
                :rules="[rules.required]"
                class="mb-3"
              />

              <!-- Password -->
              <v-text-field
                v-model="newPassword"
                label="New Password"
                type="password"
                variant="outlined"
                color="primary"
                prepend-inner-icon="mdi-lock"
                :rules="[rules.password]"
                class="mb-3"
              />

              <!-- Confirm Password -->
              <v-text-field
                v-model="confirmNewPassword"
                label="Confirm Password"
                type="password"
                variant="outlined"
                color="primary"
                prepend-inner-icon="mdi-lock-check"
                :rules="[rules.confirmPassword]"
                class="mb-3"
              />

              <v-btn type="submit" color="primary" block class="mt-4">
                <v-icon left>mdi-content-save</v-icon>
                Save Changes
              </v-btn>
            </v-form>
          </v-card-text>

          <!-- Status Message -->
          <v-alert v-if="message" type="info" class="mx-4 mb-4">
            {{ message }}
          </v-alert>

          <!-- Back to Home Button -->
          <v-card-actions class="justify-center mb-4">
            <v-btn color="secondary" @click="goHome" variant="tonal">
              <v-icon left>mdi-home</v-icon>
              Back to Home
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();

// User data refs
const userInfo = ref({ username: "", address: "" });
const newUsername = ref("");
const newAddress = ref("");
const newPassword = ref("");
const confirmNewPassword = ref("");
const message = ref("");

// Validation rules
const rules = {
  required: (value) => !!value || "This field is required.",
  password: (value) =>
    (value && value.length >= 6) || "Password must be at least 6 characters.",
  confirmPassword: (value) =>
    value === newPassword.value || "Passwords do not match!",
};

// Fetch user info from backend
const fetchUserInfo = async () => {
  try {
    const response = await axios.get("/api/user/profile");
    userInfo.value = response.data;
    newUsername.value = userInfo.value.username;
    newAddress.value = userInfo.value.address;
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
};

// Navigate back to the home page
const goHome = () => {
  router.push({ name: "Home" });
};

// Update user details
const submitChanges = async () => {
  message.value = "";

  // Update username if changed
  if (newUsername.value && newUsername.value !== userInfo.value.username) {
    try {
      const response = await axios.put("/api/user/update-username", {
        newUsername: newUsername.value,
      });
      message.value += "\n" + response.data.message;
      userInfo.value.username = newUsername.value;
    } catch (error) {
      message.value +=
        "\n" + (error.response?.data.message || "Error updating username");
    }
  }

  // Update address if changed
  if (newAddress.value && newAddress.value !== userInfo.value.address) {
    try {
      const response = await axios.put("/api/user/update-address", {
        newAddress: newAddress.value,
      });
      message.value += "\n" + response.data.message;
      userInfo.value.address = newAddress.value;
    } catch (error) {
      message.value +=
        "\n" + (error.response?.data.message || "Error updating address");
    }
  }

  // Update password if provided
  if (newPassword.value) {
    if (newPassword.value !== confirmNewPassword.value) {
      message.value += "\nPasswords do not match!";
      return;
    }
    try {
      const response = await axios.put("/api/user/update-password", {
        newPassword: newPassword.value,
      });
      message.value = response.data.message;
      newPassword.value = "";
      confirmNewPassword.value = "";
    } catch (error) {
      console.error("Error updating password:", error.response?.data);
      message.value = error.response?.data.message || "Error updating password";
    }
  }
};

// Fetch user info when component mounts
onMounted(fetchUserInfo);
</script>

<style scoped>
.profile-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh; /* Make it full-page centered */
  background-color: #f4f4f9; /* Light grey background */
}
.profile-card {
  padding: 20px;
  border-radius: 12px;
  background: white;
}
</style>

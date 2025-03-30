<template>
  <v-container class="mt-4">
    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Update Profile</v-card-title>
          <v-card-subtitle v-if="message" class="text-center">
            <v-alert type="info" :value="true">{{ message }}</v-alert>
          </v-card-subtitle>

          <v-form @submit.prevent="submitChanges">
            <!-- Username -->
            <v-text-field
              v-model="newUsername"
              label="Username"
              :rules="[rules.required]"
              outlined
            />

            <!-- Address -->
            <v-text-field
              v-model="newAddress"
              label="Address"
              :rules="[rules.required]"
              outlined
            />

            <!-- Password -->
            <v-text-field
              v-model="newPassword"
              label="New Password"
              type="password"
              :rules="[rules.password]"
              outlined
            />

            <!-- Confirm Password -->
            <v-text-field
              v-model="confirmNewPassword"
              label="Confirm Password"
              type="password"
              :rules="[rules.confirmPassword]"
              outlined
            />

            <v-btn type="submit" color="primary" class="mt-3"
              >Save Changes</v-btn
            >
          </v-form>
        </v-card>

        <!-- Back to Home Button -->
        <div class="text-center mt-4">
          <v-btn color="secondary" @click="goHome" variant="flat">
            <v-icon left>mdi-home</v-icon>
            Back to Home
          </v-btn>
        </div>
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
.v-container {
  max-width: 600px;
  margin: auto;
}
.v-card {
  padding: 20px;
}
</style>

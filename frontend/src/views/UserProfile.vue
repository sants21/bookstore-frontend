<template>
  <div>
    <!-- ✅ Global Navbar -->
    <NavbarComponent />

    <v-container class="profile-container">
      <v-row justify="center">
        <v-col cols="12" md="8" lg="6">
          <v-card class="profile-card" elevation="10">
            <v-card-title class="text-center text-h5 font-weight-bold">
              <v-icon size="28" color="primary" class="mr-2"
                >mdi-account</v-icon
              >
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
              <!-- Username -->
              <v-row align="center">
                <v-col cols="9">
                  <v-text-field
                    v-model="newUsername"
                    label="Username"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-account"
                    :rules="[rules.required]"
                  />
                </v-col>
                <v-col cols="3" class="d-flex justify-end">
                  <v-btn color="primary" @click="updateUsername" icon>
                    <v-icon>mdi-content-save</v-icon>
                  </v-btn>
                </v-col>
              </v-row>

              <v-divider class="my-3"></v-divider>

              <!-- Address -->
              <v-row align="center">
                <v-col cols="9">
                  <v-text-field
                    v-model="newAddress"
                    label="Address"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-map-marker"
                    :rules="[rules.required]"
                  />
                </v-col>
                <v-col cols="3" class="d-flex justify-end">
                  <v-btn color="primary" @click="updateAddress" icon>
                    <v-icon>mdi-content-save</v-icon>
                  </v-btn>
                </v-col>
              </v-row>

              <v-divider class="my-3"></v-divider>

              <!-- Change Password -->
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="newPassword"
                    label="New Password"
                    type="password"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-lock"
                    :rules="[rules.password]"
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model="confirmNewPassword"
                    label="Confirm Password"
                    type="password"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-lock-check"
                    :rules="[rules.confirmPassword]"
                  />
                </v-col>
                <v-col cols="12" class="text-right">
                  <v-btn color="primary" @click="updatePassword">
                    <v-icon left>mdi-lock-reset</v-icon> Change Password
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>

            <!-- Snackbar Notification -->
            <v-snackbar v-model="snackbar" :timeout="3000" color="green">
              {{ snackbarMessage }}
              <template v-slot:actions>
                <v-btn text @click="snackbar = false"> Close </v-btn>
              </template>
            </v-snackbar>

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
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import NavbarComponent from "@/components/NavBar.vue";

const router = useRouter();

// User data refs
const userInfo = ref({ username: "", address: "" });
const newUsername = ref("");
const newAddress = ref("");
const newPassword = ref("");
const confirmNewPassword = ref("");

// Snackbar
const snackbar = ref(false);
const snackbarMessage = ref("");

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

// Show snackbar
const showSnackbar = (message) => {
  snackbarMessage.value = message;
  snackbar.value = true;
};

// Update username
const updateUsername = async () => {
  if (!newUsername.value || newUsername.value === userInfo.value.username)
    return;

  try {
    const response = await axios.put("/api/user/update-username", {
      newUsername: newUsername.value,
    });
    showSnackbar(response.data.message);
    userInfo.value.username = newUsername.value;
  } catch (error) {
    showSnackbar(error.response?.data.message || "Error updating username");
  }
};

// Update address
const updateAddress = async () => {
  if (!newAddress.value || newAddress.value === userInfo.value.address) return;

  try {
    const response = await axios.put("/api/user/update-address", {
      newAddress: newAddress.value,
    });
    showSnackbar(response.data.message);
    userInfo.value.address = newAddress.value;
  } catch (error) {
    showSnackbar(error.response?.data.message || "Error updating address");
  }
};

// Update password
const updatePassword = async () => {
  if (!newPassword.value || newPassword.value !== confirmNewPassword.value) {
    showSnackbar("Passwords do not match!");
    return;
  }

  try {
    const response = await axios.put("/api/user/update-password", {
      newPassword: newPassword.value,
    });
    showSnackbar(response.data.message);
    newPassword.value = "";
    confirmNewPassword.value = "";
  } catch (error) {
    showSnackbar(error.response?.data.message || "Error updating password");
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

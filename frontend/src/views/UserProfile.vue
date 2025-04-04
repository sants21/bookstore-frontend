<template>
  <div class="profile-page">
    <!-- Global Navbar -->
    <NavbarComponent />

    <v-container class="profile-container">
      <v-row justify="center">
        <v-col cols="12" md="8" lg="6">
          <v-card class="profile-card" elevation="12" rounded="xl">
            <!-- Profile Header with Gradient Background -->
            <v-card-title class="profile-header text-white">
              <v-icon size="32" class="mr-3">mdi-account-circle</v-icon>
              <span class="text-h4 font-weight-medium">Profile Settings</span>
            </v-card-title>

            <!-- Profile Content -->
            <v-card-text class="pa-6">
              <!-- Avatar Section - Simplified -->
              <div class="text-center mb-6">
                <v-avatar size="120" color="primary">
                  <v-icon size="64" color="white">mdi-account</v-icon>
                </v-avatar>
                <div class="text-subtitle-1 mt-3 text-medium-emphasis">
                  Update your personal information
                </div>
              </div>

              <!-- Username Section -->
              <v-card variant="outlined" rounded="lg" class="mb-4">
                <v-card-text>
                  <div class="d-flex align-center">
                    <v-icon color="primary" class="mr-3">mdi-account</v-icon>
                    <div class="text-subtitle-1 font-weight-medium">
                      Username
                    </div>
                    <v-spacer></v-spacer>
                    <v-btn
                      color="primary"
                      variant="text"
                      @click="updateUsername"
                      :disabled="
                        !newUsername || newUsername === userInfo.username
                      "
                      class="text-capitalize"
                    >
                      Save
                    </v-btn>
                  </div>
                  <v-text-field
                    v-model="newUsername"
                    variant="underlined"
                    color="primary"
                    class="mt-2"
                    :rules="[rules.required]"
                    hide-details="auto"
                  />
                </v-card-text>
              </v-card>

              <!-- Address Section -->
              <v-card variant="outlined" rounded="lg" class="mb-4">
                <v-card-text>
                  <div class="d-flex align-center">
                    <v-icon color="primary" class="mr-3"
                      >mdi-home-map-marker</v-icon
                    >
                    <div class="text-subtitle-1 font-weight-medium">
                      Address
                    </div>
                    <v-spacer></v-spacer>
                    <v-btn
                      color="primary"
                      variant="text"
                      @click="updateAddress"
                      :disabled="!newAddress || newAddress === userInfo.address"
                      class="text-capitalize"
                    >
                      Save
                    </v-btn>
                  </div>
                  <v-text-field
                    v-model="newAddress"
                    variant="underlined"
                    color="primary"
                    class="mt-2"
                    :rules="[rules.required]"
                    hide-details="auto"
                  />
                </v-card-text>
              </v-card>

              <!-- Password Section -->
              <v-card variant="outlined" rounded="lg">
                <v-card-text>
                  <div class="d-flex align-center mb-2">
                    <v-icon color="primary" class="mr-3">mdi-lock</v-icon>
                    <div class="text-subtitle-1 font-weight-medium">
                      Change Password
                    </div>
                  </div>

                  <v-text-field
                    v-model="newPassword"
                    label="New Password"
                    type="password"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-key"
                    :rules="[rules.password]"
                    class="mb-3"
                    hide-details="auto"
                  />

                  <v-text-field
                    v-model="confirmNewPassword"
                    label="Confirm Password"
                    type="password"
                    variant="outlined"
                    color="primary"
                    prepend-inner-icon="mdi-key-change"
                    :rules="[rules.confirmPassword]"
                    hide-details="auto"
                  />

                  <div class="text-right mt-3">
                    <v-btn
                      color="primary"
                      @click="updatePassword"
                      :disabled="
                        !newPassword || newPassword !== confirmNewPassword
                      "
                      class="text-capitalize"
                    >
                      <v-icon left>mdi-lock-reset</v-icon>
                      Update Password
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>
            </v-card-text>

            <!-- Footer Actions -->
            <v-card-actions class="px-6 pb-6 justify-center">
              <v-btn
                color="secondary"
                @click="goHome"
                variant="outlined"
                size="large"
                class="text-capitalize"
              >
                <v-icon left>mdi-arrow-left</v-icon>
                Back to Home
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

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
  </div>
  <Footer />
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import NavbarComponent from "@/components/NavBar.vue";
import Footer from "@/components/Footer.vue";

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
  // password: (value) =>
  //   (value && value.length >= 8) || "Password must be at least 8 characters.",
  confirmPassword: (value) =>
    value === newPassword.value || "Passwords don't match",
};

// Fetch user info from backend
const fetchUserInfo = async () => {
  try {
    const { data } = await axios.get("/api/user/profile");
    userInfo.value = data;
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
    await axios.put("/api/user/update-username", {
      newUsername: newUsername.value,
    });
    showSnackbar("Username updated successfully! Please log in again.");
    setTimeout(() => {
      router.push({ name: "Login" });
    }, 1500);

    // userInfo.value.username = newUsername.value;
  } catch (error) {
    showSnackbar(error.response?.data.message || "Error updating username");
  }
};

// Update address
const updateAddress = async () => {
  if (!newAddress.value || newAddress.value === userInfo.value.address) return;

  try {
    await axios.put("/api/user/update-address", {
      newAddress: newAddress.value,
    });
    showSnackbar("Address updated successfully!");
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
    await axios.put("/api/user/update-password", {
      newPassword: newPassword.value,
    });
    showSnackbar("Password updated successfully! Please log in again.");
    newPassword.value = "";
    confirmNewPassword.value = "";
    setTimeout(() => {
      router.push({ name: "Login" });
    }, 1500);
  } catch (error) {
    showSnackbar(error.response?.data.message || "Error updating password");
  }
};

// Fetch user info when component mounts
onMounted(fetchUserInfo);
</script>

<style scoped>
.profile-page {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  min-height: 100vh;
}

.profile-container {
  padding-top: 80px;
  padding-bottom: 40px;
}

.profile-card {
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

.profile-header {
  background: linear-gradient(135deg, #3a7bd5 0%, #00d2ff 100%);
  padding: 24px;
  display: flex;
  align-items: center;
}
</style>

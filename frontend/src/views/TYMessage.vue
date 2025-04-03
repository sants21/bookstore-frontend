<template>
  <v-container class="fill-height" fluid>
    <div ref="confetti" class="confetti-container"></div>

    <v-row align="center" justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card class="pa-8 text-center">
          <h1 class="text-h3 mb-6">Thank You for Your Purchase!</h1>

          <v-alert type="success" class="mb-6">
            Your order has been confirmed. You'll be redirected to the home page
            in {{ countdown }} seconds.
          </v-alert>

          <v-img
            src="https://cdn.pixabay.com/photo/2017/08/06/22/09/books-2596809_960_720.jpg"
            max-height="200"
            contain
            class="mb-6"
          ></v-img>

          <h2 class="text-h4 mb-4">Thank you for shopping with MyBookStore!</h2>
          <p class="text-body-1 mb-6">
            We've sent a confirmation email with your order details.
          </p>

          <v-btn color="primary" @click="redirectToHome" x-large>
            Return Home Now
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import confetti from "canvas-confetti";

export default {
  data() {
    return {
      countdown: 10,
      countdownInterval: null,
    };
  },
  mounted() {
    // Start countdown
    this.startCountdown();

    // Trigger confetti after a short delay to allow DOM to render
    setTimeout(this.fireConfetti, 500);
  },
  methods: {
    fireConfetti() {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
      });
    },
    startCountdown() {
      this.countdownInterval = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          this.redirectToHome();
        }
      }, 1000);
    },
    redirectToHome() {
      clearInterval(this.countdownInterval);
      this.$router.push("/");
    },
  },
  beforeUnmount() {
    clearInterval(this.countdownInterval);
  },
};
</script>

<style scoped>
.confetti-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1000;
}

.v-card {
  position: relative;
  z-index: 1;
  padding: 2rem !important;
}

.text-center {
  text-align: center;
}
</style>

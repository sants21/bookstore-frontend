<template>
  <v-container>
    <v-card class="pa-6">
      <h1 class="text-center mb-6">Order Confirmation</h1>

      <v-alert type="success" class="mb-6">
        Thank you for your order! Your order number is #{{ order.id }}.
      </v-alert>

      <!-- Order Summary -->
      <v-card outlined class="mb-6">
        <v-card-title>Order Summary</v-card-title>
        <v-card-text>
          <v-simple-table>
            <template v-slot:default>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.id">
                  <td>
                    <div class="d-flex align-center">
                      <v-img
                        :src="
                          item.book.image || 'https://via.placeholder.com/80'
                        "
                        max-width="80"
                        class="mr-4"
                      ></v-img>
                      <div>
                        <div class="font-weight-bold">
                          {{ item.book.title }}
                        </div>
                        <div class="text-caption">{{ item.book.author }}</div>
                      </div>
                    </div>
                  </td>
                  <td>${{ item.priceAtPurchase.toFixed(2) }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>
                    ${{ (item.priceAtPurchase * item.quantity).toFixed(2) }}
                  </td>
                </tr>
              </tbody>
            </template>
          </v-simple-table>
          <div class="text-right mt-4">
            <h3>Total: ${{ order.totalAmount.toFixed(2) }}</h3>
          </div>
        </v-card-text>
      </v-card>

      <!-- Customer Information -->
      <v-card outlined class="mb-6">
        <v-card-title>Customer Information</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <div><strong>Name:</strong> {{ order.customerName }}</div>
            </v-col>
            <v-col cols="12" md="6">
              <div><strong>Email:</strong> {{ order.customerEmail }}</div>
            </v-col>
            <v-col cols="12" md="6">
              <div><strong>Phone:</strong> {{ order.customerPhone }}</div>
            </v-col>
            <v-col cols="12">
              <div>
                <strong>Shipping Address:</strong> {{ order.shippingAddress }}
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- Shipping Information -->
      <v-card outlined class="mb-6">
        <v-card-title>Shipping Information</v-card-title>
        <v-card-text>
          <div><strong>Method:</strong> {{ order.shippingMethod }}</div>
          <div v-if="order.shippingCost !== undefined">
            <strong>Cost:</strong> ${{ order.shippingCost.toFixed(2) }}
          </div>
        </v-card-text>
      </v-card>

      <!-- Payment Information -->
      <v-card outlined class="mb-6">
        <v-card-title>Payment Information</v-card-title>
        <v-card-text>
          <div><strong>Method:</strong> {{ order.paymentType }}</div>
          <div v-if="paymentDetails">
            <div v-for="(value, key) in paymentDetails" :key="key">
              <strong>{{ key }}:</strong> {{ value }}
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-alert v-if="showError" type="error" class="mb-6">
        {{ errorMessage }}
      </v-alert>
    </v-card>
  </v-container>
  <Footer />
</template>

<script>
import axios from "axios";
import Footer from "@/components/Footer.vue";

export default {
  components: {
    Footer,
  },
  data() {
    return {
      order: {
        items: [],
        shippingCost: 0,
        totalAmount: 0,
        showError: false,
        errorMessage: "Error",
      },
      paymentDetails: null,
    };
  },
  async created() {
    try {
      const orderId = this.$route.params.orderId;
      const response = await axios.get(`/api/checkout/order/${orderId}`, {
        params: {
          username: this.$store.state.username,
        },
      });

      this.order = response.data;

      // Parse payment details
      if (this.order.paymentDetails) {
        try {
          this.paymentDetails = JSON.parse(this.order.paymentDetails);
        } catch (e) {
          // Fallback for older format
          try {
            // Try to fix common formatting issues
            const fixedString = this.order.paymentDetails
              .replace(/=/g, ":")
              .replace(/'/g, '"');
            this.paymentDetails = JSON.parse(fixedString);
          } catch (e2) {
            this.paymentDetails = this.order.paymentDetails;
          }
        }
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      this.showError = true;
      this.errorMessage =
        "Failed to load order details. Please try again later.";
    }
  },
};
</script>

<style scoped>
.v-card {
  margin-bottom: 24px;
}
</style>

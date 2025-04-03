<template>
  <div>
    <v-container>
      <h1 class="text-center mb-6">Your Shopping Cart</h1>

      <!-- Cart Table -->
      <v-card class="mb-6" elevation="2">
        <v-data-table
          :headers="headers"
          :items="cartItems"
          item-value="id"
          class="book-table"
          hide-default-footer
        >
          <template v-slot:item="{ item }">
            <tr>
              <td class="text-left">
                <div class="d-flex align-center">
                  <v-img
                    :src="item.book.image || 'https://via.placeholder.com/80'"
                    max-width="80"
                    class="mr-4"
                  ></v-img>
                  <div>
                    <div class="font-weight-bold">{{ item.book.title }}</div>
                    <div class="text-caption">{{ item.book.author }}</div>
                  </div>
                </div>
              </td>
              <td class="text-center">${{ item.book.price.toFixed(2) }}</td>
              <td class="text-center">
                <div class="d-flex align-center justify-center">
                  <v-btn
                    @click="updateQuantity(item, 'decrease')"
                    color="primary"
                    icon
                    size="small"
                    variant="text"
                  >
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <span class="mx-2">{{ item.quantity }}</span>
                  <v-btn
                    @click="updateQuantity(item, 'increase')"
                    color="primary"
                    icon
                    size="small"
                    variant="text"
                  >
                    <v-icon>mdi-plus</v-icon>
                  </v-btn>
                </div>
              </td>
              <td class="text-center">
                ${{ (item.book.price * item.quantity).toFixed(2) }}
              </td>
              <td class="text-center">
                <v-btn
                  @click="removeFromCart(item)"
                  color="error"
                  icon
                  size="small"
                  variant="text"
                >
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </td>
            </tr>
          </template>

          <template v-slot:bottom>
            <div class="text-right pa-4">
              <div class="text-h6">Total: ${{ totalPrice.toFixed(2) }}</div>
              <v-btn
                color="primary"
                large
                class="mt-4"
                :disabled="cartItems.length === 0"
                @click="goToCheckout"
              >
                Proceed to Checkout
              </v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card>

      <v-alert
        v-if="cartItems.length === 0"
        type="info"
        variant="tonal"
        class="text-center"
      >
        Your cart is empty. Start shopping now!
      </v-alert>

      <!-- Back to Home Button -->
      <div class="text-center mt-6">
        <v-btn color="secondary" @click="goHome" variant="flat">
          <v-icon left>mdi-home</v-icon>
          Back to Home
        </v-btn>
      </div>
    </v-container>
  </div>
  <Footer />
</template>

<script>
import axios from "axios";
import Footer from "@/components/Footer.vue";
import { mapState } from "vuex";

export default {
  components: { Footer },
  data() {
    return {
      headers: [
        { text: "Product", value: "title", sortable: false },
        { text: "Price", value: "price", align: "center", sortable: false },
        {
          text: "Quantity",
          value: "quantity",
          align: "center",
          sortable: false,
        },
        {
          text: "Subtotal",
          value: "subtotal",
          align: "center",
          sortable: false,
        },
        { text: "Actions", value: "actions", align: "center", sortable: false },
      ],
      cartItems: [],
    };
  },
  computed: {
    ...mapState(["isLoggedIn", "username"]),
    totalPrice() {
      return this.cartItems.reduce(
        (total, item) => total + item.book.price * item.quantity,
        0
      );
    },
  },
  methods: {
    async fetchCart() {
      try {
        const response = await axios.get(
          `/api/cart/list?username=${this.username}`
        );
        console.log("Cart items received:", response.data);
        this.cartItems = response.data;
      } catch (error) {
        console.error("Error fetching cart:", error.response);
      }
    },
    async updateQuantity(item, action) {
      try {
        let newQuantity = item.quantity;
        if (action === "increase") newQuantity++;
        if (action === "decrease" && newQuantity > 1) newQuantity--;

        if (newQuantity === 0) {
          await this.removeFromCart(item);
        } else {
          await axios.put(`/api/cart/update`, {
            username: this.username,
            bookId: item.book.id,
            quantity: newQuantity,
          });
          item.quantity = newQuantity;
        }
      } catch (error) {
        console.error("Error updating quantity:", error);
      }
    },
    async removeFromCart(item) {
      try {
        await axios.delete(`/api/cart/remove`, {
          data: {
            // Add data property for DELETE request
            username: this.$store.state.username,
            bookId: item.book.id,
          },
        });
        this.cartItems = this.cartItems.filter(
          (i) => i.book.id !== item.book.id
        );
        this.$store.dispatch("fetchCartItemCount");
      } catch (error) {
        console.error("Error removing from cart:", error);
        alert("Failed to remove item from cart. Please try again.");
      }
    },
    goHome() {
      this.$router.push({ name: "Home" }); // Redirect to Home page
    },
    goToCheckout() {
      this.$router.push({ name: "Checkout" }); // Ensure "Checkout" matches your route name
    },
  },
  mounted() {
    if (this.isLoggedIn) {
      this.fetchCart();
    }
  },
};
</script>

<style scoped>
.book-table {
  margin-top: 20px;
}

.v-data-table :deep(th) {
  font-weight: bold !important;
  background-color: #f5f5f5;
}

.v-data-table :deep(tr:hover) {
  background-color: #f9f9f9 !important;
}

.text-caption {
  color: #666;
}
</style>

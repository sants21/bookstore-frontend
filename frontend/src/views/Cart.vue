<template>
  <div>
    <v-container>
      <h1 class="text-center mb-6">Your Cart</h1>

      <!-- Cart Table -->
      <v-data-table
        :headers="headers"
        :items="cartItems"
        item-value="id"
        class="book-table"
        dense
      >
        <template v-slot:item="{ item }">
          <tr>
            <td>{{ item.book.title }}</td>
            <td>{{ item.book.author }}</td>
            <td>${{ item.book.price }}</td>
            <td>
              <v-btn
                @click="decreaseQuantity(item)"
                color="primary"
                size="small"
                >-</v-btn
              >
              <span>{{ item.quantity }}</span>
              <v-btn
                @click="increaseQuantity(item)"
                color="primary"
                size="small"
                >+</v-btn
              >
            </td>
            <td>${{ item.book.price * item.quantity }}</td>
            <td>
              <v-btn @click="removeFromCart(item)" color="red" size="small"
                >Remove</v-btn
              >
            </td>
          </tr>
        </template>
      </v-data-table>
    </v-container>
  </div>
</template>

<script>
import axios from "axios";
import { mapState } from "vuex";

export default {
  data() {
    return {
      headers: [
        { text: "Book Title", value: "title" },
        { text: "Author", value: "author" },
        { text: "Price", value: "price" },
        { text: "Quantity", value: "quantity" },
        { text: "Total", value: "total" },
        { text: "Actions", value: "actions" },
      ],
      cartItems: [],
    };
  },
  computed: {
    ...mapState(["isLoggedIn", "username"]),
  },
  methods: {
    async fetchCart() {
      try {
        const response = await axios.get(
          `/api/cart/list?username=${this.username}`
        );
        this.cartItems = response.data;
      } catch (error) {
        console.error("Error fetching cart:", error);
      }
    },

    async increaseQuantity(item) {
      await this.updateQuantity(item, item.quantity + 1);
    },

    async decreaseQuantity(item) {
      if (item.quantity === 1) {
        await this.removeFromCart(item);
      } else {
        await this.updateQuantity(item, item.quantity - 1);
      }
    },

    async updateQuantity(item, quantity) {
      try {
        await axios.post(`/api/cart/update`, {
          username: this.username,
          bookId: item.book.id,
          quantity: quantity,
        });
        this.fetchCart();
      } catch (error) {
        console.error("Error updating cart:", error);
      }
    },

    async removeFromCart(item) {
      try {
        await axios.post(`/api/cart/remove`, {
          username: this.username,
          bookId: item.book.id,
        });
        this.fetchCart();
      } catch (error) {
        console.error("Error removing from cart:", error);
      }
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
</style>

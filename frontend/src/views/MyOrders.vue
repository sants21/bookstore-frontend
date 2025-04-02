<template>
  <v-container>
    <h1 class="text-center mb-6">My Order History</h1>

    <v-data-table
      v-if="orders.length"
      :headers="headers"
      :items="orders"
      item-value="id"
      class="elevation-2"
    >
      <template #top>
        <v-toolbar flat>
          <v-toolbar-title>Your Completed Orders</v-toolbar-title>
        </v-toolbar>
      </template>

      <template #item="{ item }">
        <tr>
          <td>{{ item.id }}</td>
          <td>{{ formatDate(item.order_date) }}</td>
          <td>{{ item.customer_name }}</td>
          <td>{{ item.customer_email }}</td>
          <td>{{ parseShippingMethod(item.shipping_method) }}</td>
        </tr>
      </template>
    </v-data-table>

    <v-alert v-else type="info" class="mt-4">
      You have no completed orders yet.
    </v-alert>
  </v-container>
</template>

<script>
import axios from "axios";
import { mapState } from "vuex";

export default {
  data() {
    return {
      orders: [],
      headers: [
        { title: "Order ID", key: "id" },
        { title: "Order Date", key: "order_date" },
        { title: "Customer Name", key: "customer_name" },
        { title: "Customer Email", key: "customer_email" },
        { title: "Shipping Method", key: "shipping_method" },
      ],
    };
  },
  computed: {
    ...mapState(["username"]),
  },
  methods: {
    async fetchOrders() {
      try {
        const response = await axios.get(
          `/user-orders?username=${this.username}`
        );
        this.orders = response.data.filter(
          (order) => order.status === "COMPLETED"
        );
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString();
    },
    parseShippingMethod(shippingMethod) {
      try {
        const parsed = JSON.parse(shippingMethod);
        return parsed.text || "Unknown";
      } catch (e) {
        return shippingMethod || "Unknown";
      }
    },
  },
  mounted() {
    this.fetchOrders();
  },
};
</script>

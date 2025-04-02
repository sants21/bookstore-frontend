<template>
  <v-container>
    <h1 class="title">Order Received</h1>

    <v-data-table
      :headers="headers"
      :items="orders"
      item-value="id"
      class="order-table"
      dense
    >
      <template v-slot:item="{ item }">
        <tr>
          <td>{{ item.id }}</td>
          <td>{{ item.user_id }}</td>
          <td>{{ formatDate(item.orderDate) }}</td>
          <td>{{ item.customerName }}</td>
          <td>${{ item.totalAmount }}</td>
          <td>
            <v-btn @click="toggleDetails(item)" color="primary" size="small">
              {{
                expandedOrders.includes(item.id)
                  ? "Hide Details"
                  : "View Details"
              }}
            </v-btn>
          </td>
        </tr>
        <tr v-if="expandedOrders.includes(item.id)">
          <td colspan="6">
            <v-card class="order-details">
              <v-card-text>
                <p><strong>Email:</strong> {{ item.customerEmail }}</p>
                <p><strong>Phone:</strong> {{ item.customerPhone }}</p>
                <p>
                  <strong>Shipping Address:</strong> {{ item.shippingAddress }}
                </p>
                <p>
                  <strong>Shipping Method:</strong> {{ item.shippingMethod }}
                </p>
                <p><strong>Shipping Cost:</strong> ${{ item.shippingCost }}</p>
                <p><strong>Payment Type:</strong> {{ item.paymentType }}</p>
                <p>
                  <strong>Payment Details:</strong> {{ item.paymentDetails }}
                </p>

                <h3>Order Items:</h3>
                <v-list dense>
                  <v-list-item
                    v-for="orderItem in item.items"
                    :key="orderItem.id"
                  >
                    <v-list-item-content>
                      <p>
                        {{ orderItem.productName }} (x{{ orderItem.quantity }})
                        - ${{ orderItem.price }}
                      </p>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-card-text>
            </v-card>
          </td>
        </tr>
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import axios from "axios";

export default {
  name: "ViewOrders",
  data() {
    return {
      orders: [],
      expandedOrders: [],
      headers: [
        { text: "Order ID", value: "id" },
        { text: "User ID", value: "user_id" },
        { text: "Order Date", value: "orderDate" },
        { text: "Customer Name", value: "customerName" },
        { text: "Total Amount ($)", value: "totalAmount" },
        { text: "Actions", value: "actions", sortable: false },
      ],
    };
  },
  methods: {
    async fetchOrders() {
      try {
        const response = await axios.get("/api/completed-orders"); // Updated API URL
        this.orders = response.data.map((order) => ({
          ...order,
          user_id: order.user.id,
        }));
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    },
    toggleDetails(order) {
      if (this.expandedOrders.includes(order.id)) {
        this.expandedOrders = this.expandedOrders.filter(
          (id) => id !== order.id
        );
      } else {
        this.expandedOrders.push(order.id);
      }
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString(); // Convert to readable format
    },
  },
  mounted() {
    this.fetchOrders();
  },
};
</script>

<style scoped>
.title {
  text-align: center;
  margin-bottom: 20px;
}

.order-table {
  margin-top: 20px;
}

.order-details {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 8px;
}
</style>

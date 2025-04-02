<template>
  <v-container>
    <h1 class="title">Order History</h1>

    <v-progress-circular
      v-if="loading"
      indeterminate
      color="primary"
      class="d-flex mx-auto"
    ></v-progress-circular>

    <v-data-table
      v-else
      :headers="headers"
      :items="orders"
      item-value="id"
      class="order-table"
      dense
    >
      <template v-slot:item="{ item }">
        <tr>
          <td>{{ item.id }}</td>
          <td>{{ item.user.username || "Guest" }}</td>
          <td>{{ formatDate(item.orderDate) }}</td>
          <td>{{ item.status || "N/A" }}</td>
          <td>${{ item.totalAmount.toFixed(2) }}</td>
          <td>
            <v-btn @click="toggleDetails(item)" color="primary" size="small">
              {{ expandedOrders.includes(item.id) ? "Hide" : "View" }}
            </v-btn>
          </td>
        </tr>

        <tr v-if="expandedOrders.includes(item.id)">
          <td colspan="6">
            <v-card class="ma-2 pa-4">
              <div class="details-grid">
                <!-- Customer Info -->
                <div>
                  <h3>Customer Details</h3>
                  <p><strong>Name:</strong> {{ item.customerName }}</p>
                  <p><strong>Email:</strong> {{ item.customerEmail }}</p>
                  <p><strong>Phone:</strong> {{ item.customerPhone }}</p>
                </div>

                <!-- Shipping Info -->
                <div>
                  <h3>Shipping</h3>
                  <p><strong>Address:</strong> {{ item.shippingAddress }}</p>
                  <p><strong>Method:</strong> {{ item.shippingMethod.text }}</p>
                  <p>
                    <strong>Cost:</strong> ${{
                      item.shippingMethod.cost.toFixed(2)
                    }}
                  </p>
                </div>

                <!-- Payment Info -->
                <div>
                  <h3>Payment</h3>
                  <p><strong>Type:</strong> {{ item.paymentType }}</p>
                  <p v-if="paymentMethod(item)">
                    <strong>Method:</strong> {{ paymentMethod(item) }}
                  </p>
                </div>
              </div>

              <!-- Order Items -->
              <v-divider class="my-4"></v-divider>
              <h3>Items ({{ item.items.length }})</h3>
              <v-list density="compact">
                <v-list-item
                  v-for="(orderItem, index) in item.items"
                  :key="index"
                  class="item-row"
                >
                  <template v-slot:prepend>
                    <v-img
                      :src="orderItem.book.imageUrl"
                      width="60"
                      height="90"
                      class="me-4"
                      cover
                    ></v-img>
                  </template>

                  <v-list-item-title>
                    {{ orderItem.book.title }}
                    <span class="text-caption"
                      >(x{{ orderItem.quantity }})</span
                    >
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ orderItem.book.author }}
                  </v-list-item-subtitle>
                  <template v-slot:append>
                    <span class="text-body-2">
                      ${{
                        (
                          orderItem.priceAtPurchase * orderItem.quantity
                        ).toFixed(2)
                      }}
                    </span>
                  </template>
                </v-list-item>
              </v-list>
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
  data() {
    return {
      headers: [
        { text: "Order ID", value: "id" },
        { text: "User", value: "user.username" },
        { text: "Order Date", value: "orderDate" },
        { text: "Status", value: "status" },
        { text: "Total", value: "totalAmount" },
        { text: "Actions", value: "actions" },
      ],
      orders: [],
      expandedOrders: [],
      loading: true,
    };
  },
  async mounted() {
    await this.fetchOrders();
  },
  methods: {
    async fetchOrders() {
      try {
        const response = await axios.get("/api/checkout/all-orders");
        this.orders = response.data.map((order) => ({
          ...order,
          // Parse stringified paymentDetails if needed
          paymentDetails:
            typeof order.paymentDetails === "string"
              ? JSON.parse(order.paymentDetails)
              : order.paymentDetails,
          // Ensure shipping cost is properly set
          shippingCost: order.shippingMethod?.cost || 0,
        }));
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        this.loading = false;
      }
    },

    paymentMethod(order) {
      if (order.paymentType === "credit_card" && order.paymentDetails) {
        return `**** **** **** ${
          order.paymentDetails.cardNumber?.slice(-4) || "****"
        }`;
      }
      return order.paymentDetails?.method || "N/A";
    },

    toggleDetails(order) {
      const index = this.expandedOrders.indexOf(order.id);
      index === -1
        ? this.expandedOrders.push(order.id)
        : this.expandedOrders.splice(index, 1);
    },

    formatDate(dateString) {
      if (!dateString) return "N/A";
      const options = {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      return new Date(dateString).toLocaleDateString(undefined, options);
    },
  },
};
</script>

<style scoped>
.title {
  margin-bottom: 2rem;
  text-align: center;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.item-row {
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.order-table ::v-deep(.v-data-table__td) {
  vertical-align: top;
}
</style>

<template>
  <v-container>
    <div>
      <nav class="navbar">
        <NavBar />
      </nav>
    </div>
    <!-- Back Button at the top -->
    <v-btn
      color="primary"
      class="mb-4"
      @click="$router.push('/admin/dashboard')"
    >
      <v-icon left>mdi-arrow-left</v-icon>
      Back to Dashboard
    </v-btn>
    <h1 class="text-center mb-6">All Orders (Admin View)</h1>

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
      class="elevation-2"
    >
      <template #top>
        <v-toolbar flat>
          <v-toolbar-title>System Orders</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-chip class="ma-2" color="primary">
            Total Orders: {{ orders.length }}
          </v-chip>
        </v-toolbar>
      </template>

      <template #item="{ item }">
        <tr>
          <td>{{ item.id }}</td>
          <td>{{ item.user?.username || "Guest" }}</td>
          <td>{{ formatDate(item.orderDate) }}</td>
          <td>
            <v-chip :color="getStatusColor(item.status)" small>
              {{ item.status || "N/A" }}
            </v-chip>
          </td>
          <td>${{ item.totalAmount?.toFixed(2) || "0.00" }}</td>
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
                  <p>
                    <strong>Method:</strong>
                    {{ parsedShippingMethod(item).text }}
                  </p>
                  <p>
                    <strong>Cost:</strong> ${{
                      parsedShippingMethod(item).cost?.toFixed(2) || "0.00"
                    }}
                  </p>
                </div>

                <!-- Payment Info -->
                <div>
                  <h3>Payment</h3>
                  <p><strong>Type:</strong> {{ item.paymentType }}</p>
                  <p v-if="parsedPaymentDetails(item)">
                    <strong>Details:</strong>
                    {{ formatPaymentDetails(parsedPaymentDetails(item)) }}
                  </p>
                </div>
              </div>

              <!-- Order Items -->
              <v-divider class="my-4"></v-divider>
              <h3>Items ({{ item.items?.length || 0 }})</h3>
              <v-list density="compact" v-if="item.items && item.items.length">
                <v-list-item
                  v-for="(orderItem, index) in item.items"
                  :key="index"
                  class="item-row"
                >
                  <template #prepend>
                    <v-img
                      :src="orderItem.book?.imageUrl || ''"
                      width="60"
                      height="90"
                      class="me-4"
                      cover
                    ></v-img>
                  </template>

                  <v-list-item-title>
                    {{ orderItem.book?.title || "Unknown Book" }}
                    <span class="text-caption"
                      >(x{{ orderItem.quantity }})</span
                    >
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ orderItem.book?.author || "Unknown Author" }}
                  </v-list-item-subtitle>
                  <template #append>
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
              <v-alert v-else type="info" class="mt-2">
                No items found in this order
              </v-alert>
            </v-card>
          </td>
        </tr>
      </template>
    </v-data-table>
  </v-container>
  <Footer />
</template>

<script>
import axios from "axios";
import Footer from "@/components/Footer.vue";
import NavBar from "@/components/NavBar.vue";

export default {
  components: { NavBar, Footer },
  data() {
    return {
      headers: [
        { title: "Order ID", key: "id" },
        { title: "User", key: "user.username" },
        { title: "Order Date", key: "orderDate" },
        { title: "Status", key: "status" },
        { title: "Total", key: "totalAmount" },
        { title: "Actions", key: "actions" },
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
          // Keep shippingMethod as-is, parsing handled in parsedShippingMethod
          shippingMethod: order.shippingMethod,
          paymentDetails:
            typeof order.paymentDetails === "string"
              ? JSON.parse(order.paymentDetails)
              : order.paymentDetails,
        }));
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        this.loading = false;
      }
    },
    toggleDetails(order) {
      const index = this.expandedOrders.indexOf(order.id);
      index === -1
        ? this.expandedOrders.push(order.id)
        : this.expandedOrders.splice(index, 1);
    },
    getStatusColor(status) {
      switch (status) {
        case "COMPLETED":
          return "success";
        case "PENDING":
          return "warning";
        case "CANCELLED":
          return "error";
        case "SHIPPED":
          return "info";
        default:
          return "grey";
      }
    },
    parsedShippingMethod(order) {
      if (!order.shippingMethod) return { text: "Unknown", cost: 0 };

      // Handle both formats:
      // 1. Original format (JSON object with text/value/cost)
      // 2. New format (plain text string with cost)
      if (typeof order.shippingMethod === "string") {
        try {
          // First try to parse as JSON (original format)
          const parsed = JSON.parse(order.shippingMethod);
          if (parsed && typeof parsed === "object") {
            return {
              text:
                parsed.text || parsed.displayText || parsed.name || "Unknown",
              cost: parsed.cost || 0,
            };
          }
        } catch (e) {
          // If not JSON, handle as plain text (new format)
          const costMatch = order.shippingMethod.match(/\$(\d+(\.\d+)?)/);
          const cost = costMatch ? parseFloat(costMatch[1]) : 0;
          return {
            text: order.shippingMethod,
            cost: cost,
          };
        }
      }
      // If it's already an object (direct from API)
      return {
        text:
          order.shippingMethod.text ||
          order.shippingMethod.displayText ||
          order.shippingMethod.name ||
          "Unknown",
        cost: order.shippingMethod.cost || 0,
      };
    },
    parsedPaymentDetails(order) {
      if (!order.paymentDetails) return null;
      return typeof order.paymentDetails === "string"
        ? JSON.parse(order.paymentDetails)
        : order.paymentDetails;
    },
    formatPaymentDetails(paymentDetails) {
      if (!paymentDetails) return "N/A";
      if (paymentDetails.cardNumber) {
        return `**** **** **** ${paymentDetails.cardNumber.slice(-4)}`;
      }
      if (paymentDetails.bank) {
        return `${paymentDetails.bank} (${paymentDetails.accountName})`;
      }
      return paymentDetails.method || JSON.stringify(paymentDetails);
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
.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}
.item-row {
  border-bottom: 1px solid #eee;
}
</style>

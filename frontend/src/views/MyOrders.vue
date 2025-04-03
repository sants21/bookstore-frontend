<template>
  <v-app>
    <!-- Global Navbar -->
    <NavBar />

    <v-main>
      <v-container>
        <h1 class="text-center mb-6">My Order History</h1>

        <template v-if="loading">
          <v-progress-circular
            indeterminate
            color="primary"
            class="d-flex mx-auto"
          ></v-progress-circular>
        </template>
        <template v-else>
          <v-data-table
            v-if="orders.length > 0"
            :headers="headers"
            :items="orders"
            item-value="id"
            class="elevation-2"
          >
            <!-- Your existing data-table content -->
            <template #top>
              <v-toolbar flat>
                <v-toolbar-title>Your Orders</v-toolbar-title>
                <v-spacer></v-spacer>
                <v-chip class="ma-2" color="primary">
                  Total Orders: {{ orders.length }}
                </v-chip>
              </v-toolbar>
            </template>

            <template #item="{ item }">
              <tr>
                <td>{{ item.id }}</td>
                <td>{{ formatDate(item.orderDate) }}</td>
                <td>
                  <v-chip :color="getStatusColor(item.status)" small>
                    {{ item.status }}
                  </v-chip>
                </td>
                <td>${{ item.totalAmount.toFixed(2) }}</td>
                <td>
                  <v-btn
                    @click="toggleDetails(item)"
                    color="primary"
                    size="small"
                  >
                    {{ expandedOrders.includes(item.id) ? "Hide" : "View" }}
                  </v-btn>
                </td>
              </tr>

              <tr v-if="expandedOrders.includes(item.id)">
                <td colspan="5">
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
                        <p>
                          <strong>Address:</strong> {{ item.shippingAddress }}
                        </p>
                        <p>
                          <strong>Method:</strong>
                          {{ parsedShippingMethod(item).text }}
                        </p>
                        <p>
                          <strong>Cost:</strong> ${{
                            parsedShippingMethod(item).cost.toFixed(2)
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
                    <h3>Items ({{ validItems(item).length }})</h3>
                    <v-list density="compact">
                      <v-list-item
                        v-for="(orderItem, index) in validItems(item)"
                        :key="`${item.id}-${orderItem.book?.id || index}`"
                        class="item-row"
                      >
                        <template #prepend>
                          <v-img
                            :src="
                              orderItem.book?.imageUrl ||
                              '/placeholder-book.jpg'
                            "
                            width="60"
                            height="90"
                            class="me-4"
                            cover
                          ></v-img>
                        </template>

                        <v-list-item-title>
                          {{ orderItem.book?.title || "Unknown Book" }}
                          <span class="text-caption"
                            >(x{{ orderItem.quantity || 1 }})</span
                          >
                        </v-list-item-title>
                        <v-list-item-subtitle>
                          {{ orderItem.book?.author || "Unknown Author" }}
                        </v-list-item-subtitle>
                        <template #append>
                          <span class="text-body-2">
                            ${{
                              (
                                (orderItem.priceAtPurchase ||
                                  orderItem.book?.price ||
                                  0) * (orderItem.quantity || 1)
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

          <v-alert v-else type="info" class="mt-4">
            You have no orders yet.
          </v-alert>
        </template>
      </v-container>
    </v-main>
    <Footer />
  </v-app>
</template>

<script>
import axios from "axios";
import { mapState } from "vuex";
import NavBar from "../components/NavBar.vue";
import Footer from "../components/Footer.vue";

export default {
  components: { NavBar, Footer, },
  data() {
    return {
      orders: [],
      loading: false,
      expandedOrders: [],
      headers: [
        { title: "Order ID", key: "id" },
        { title: "Order Date", key: "orderDate" },
        { title: "Status", key: "status" },
        { title: "Total Amount", key: "totalAmount" },
        { title: "Actions", key: "actions" },
      ],
    };
  },
  computed: {
    ...mapState(["username"]),
  },
  methods: {
    async fetchOrders() {
      this.loading = true;
      try {
        const response = await axios.get(
          `/api/checkout/user-orders?username=${this.username}`
        );
        console.log("API Response:", response.data); // Debug log

        this.orders = response.data.map((order) => {
          // Parse items carefully
          let items = [];
          try {
            items = Array.isArray(order.items)
              ? order.items
              : typeof order.items === "string"
              ? JSON.parse(order.items || "[]")
              : [];
          } catch (e) {
            console.error("Error parsing items for order", order.id, e);
          }

          return {
            ...order,
            shippingMethod: order.shippingMethod, // Keep as-is, parsing handled in parsedShippingMethod
            paymentDetails:
              typeof order.paymentDetails === "string"
                ? JSON.parse(order.paymentDetails)
                : order.paymentDetails,
            items: items,
          };
        });
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        this.loading = false;
      }
    },

    validItems(order) {
      return order.items.filter(
        (item) => item && item.book && item.book.id && item.quantity > 0
      );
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
  },
  mounted() {
    this.fetchOrders();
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

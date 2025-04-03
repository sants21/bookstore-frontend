<template>
  <v-container>
    <h1 class="text-center mb-6">Checkout</h1>

    <v-stepper v-model="step" class="elevation-0">
      <v-stepper-header>
        <v-stepper-item
          :value="1"
          :complete="step > 1"
          title="Customer Info"
        ></v-stepper-item>
        <v-divider></v-divider>
        <v-stepper-item
          :value="2"
          :complete="step > 2"
          title="Shipping"
        ></v-stepper-item>
        <v-divider></v-divider>
        <v-stepper-item :value="3" title="Payment"></v-stepper-item>
      </v-stepper-header>

      <v-stepper-window>
        <!-- Step 1: Customer Information -->
        <v-stepper-window-item :value="1">
          <v-card flat class="pa-4 mt-4">
            <h2 class="mb-4">Customer Information</h2>
            <v-form ref="customerForm">
              <v-text-field
                v-model="customerInfo.name"
                label="Full Name"
                outlined
                dense
                :rules="nameRules"
              ></v-text-field>

              <v-text-field
                v-model="customerInfo.email"
                label="Email Address"
                outlined
                dense
                :rules="emailRules"
              ></v-text-field>

              <v-text-field
                v-model="customerInfo.phone"
                label="Phone Number"
                outlined
                dense
                :rules="phoneRules"
              ></v-text-field>

              <v-textarea
                v-model="customerInfo.shippingAddress"
                label="Shipping Address"
                outlined
                dense
                rows="3"
                :rules="addressRules"
              ></v-textarea>

              <div class="d-flex justify-end mt-4">
                <v-btn
                  color="primary"
                  @click="validateStep1"
                  :loading="loading"
                  :disabled="!isStep1Valid"
                >
                  Continue to Shipping
                  <v-icon right>mdi-arrow-right</v-icon>
                </v-btn>
              </div>
            </v-form>
          </v-card>
        </v-stepper-window-item>

        <!-- Step 2: Shipping Method -->
        <v-stepper-window-item :value="2">
          <v-card flat class="pa-4 mt-4">
            <h2 class="mb-4">Shipping Method</h2>
            <v-form ref="shippingForm">
              <v-select
                v-model="selectedShippingMethod"
                :items="shippingOptions"
                label="Select Shipping Method"
                outlined
                dense
                :rules="shippingRules"
              ></v-select>

              <div v-if="selectedShippingMethod" class="text-right mt-2">
                <strong>Shipping Cost: ${{ shippingCost }}</strong>
              </div>

              <div class="d-flex justify-space-between mt-4">
                <v-btn color="secondary" @click="step--">
                  <v-icon left>mdi-arrow-left</v-icon>
                  Back
                </v-btn>
                <v-btn
                  color="primary"
                  @click="validateStep2"
                  :loading="loading"
                  :disabled="!isStep2Valid"
                >
                  Continue to Payment
                  <v-icon right>mdi-arrow-right</v-icon>
                </v-btn>
              </div>
            </v-form>
          </v-card>
        </v-stepper-window-item>

        <!-- Step 3: Payment Method -->
        <v-stepper-window-item :value="3">
          <v-card flat class="pa-4 mt-4">
            <h2 class="mb-4">Payment Method</h2>
            <v-form ref="paymentForm" lazy-validation>
              <v-radio-group
                v-model="paymentType"
                :rules="paymentTypeRules"
                mandatory
              >
                <v-radio
                  label="Bank Transfer"
                  value="bank_transfer"
                  class="mb-2"
                ></v-radio>

                <div v-if="paymentType === 'bank_transfer'" class="ml-8 mb-4">
                  <v-select
                    v-model="bankDetails.bank"
                    :items="thaiBanks"
                    label="Bank"
                    outlined
                    dense
                    :rules="bankRules"
                  ></v-select>

                  <v-text-field
                    v-model="bankDetails.accountNumber"
                    label="Account Number"
                    outlined
                    dense
                    :rules="accountNumberRules"
                  ></v-text-field>

                  <v-text-field
                    v-model="bankDetails.accountName"
                    label="Account Holder Name"
                    outlined
                    dense
                    :rules="accountNameRules"
                  ></v-text-field>
                </div>

                <v-radio
                  label="Credit/Debit Card"
                  value="credit_card"
                  class="mb-2"
                ></v-radio>

                <div v-if="paymentType === 'credit_card'" class="ml-8 mb-4">
                  <v-text-field
                    v-model="cardDetails.number"
                    label="Card Number"
                    outlined
                    dense
                    :rules="cardNumberRules"
                    placeholder="1234 5678 9012 3456"
                  ></v-text-field>

                  <v-row>
                    <v-col cols="6">
                      <v-text-field
                        v-model="cardDetails.expiry"
                        label="Expiry Date"
                        outlined
                        dense
                        :rules="expiryRules"
                        placeholder="MM/YY"
                      ></v-text-field>
                    </v-col>
                    <v-col cols="6">
                      <v-text-field
                        v-model="cardDetails.cvv"
                        label="CVV"
                        outlined
                        dense
                        :rules="cvvRules"
                        type="password"
                        placeholder="123"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                </div>

                <v-radio
                  label="Online Payment"
                  value="online_payment"
                  class="mb-2"
                ></v-radio>

                <div v-if="paymentType === 'online_payment'" class="ml-8 mb-4">
                  <v-select
                    v-model="onlinePayment.provider"
                    :items="onlinePaymentOptions"
                    label="Payment Provider"
                    outlined
                    dense
                    :rules="providerRules"
                  ></v-select>

                  <v-text-field
                    v-model="onlinePayment.username"
                    label="Account Email/Username"
                    outlined
                    dense
                    :rules="paymentAccountRules"
                  ></v-text-field>
                </div>

                <v-radio
                  label="Pay on Delivery"
                  value="cash_on_delivery"
                ></v-radio>
              </v-radio-group>

              <div class="d-flex justify-space-between mt-4">
                <v-btn color="secondary" @click="step--">
                  <v-icon left>mdi-arrow-left</v-icon>
                  Back
                </v-btn>

                <v-btn
                  color="success"
                  @click="submitOrder"
                  :loading="submitting"
                  :disabled="submitting || !isPaymentValid"
                >
                  <v-icon left>mdi-check</v-icon>
                  Confirm & Place Order
                </v-btn>
              </div>
            </v-form>
          </v-card>
        </v-stepper-window-item>
      </v-stepper-window>
    </v-stepper>

    <div class="text-center mt-6">
      <v-btn
        color="secondary"
        @click="$router.push({ name: 'Cart' })"
        variant="outlined"
      >
        <v-icon left>mdi-arrow-left</v-icon>
        Back to Cart
      </v-btn>
    </div>
    <Footer />

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="3000"
      top
    >
      {{ snackbar.message }}
    </v-snackbar>
  </v-container>
</template>

<script>
import axios from "axios";
import Footer from "../components/Footer.vue";

export default {
  components: { Footer },
  data() {
    return {
      step: 1,
      loading: false,
      submitting: false,
      customerInfo: {
        name: "",
        email: "",
        phone: "",
        shippingAddress: "",
      },
      selectedShippingMethod: null,
      shippingOptions: [
        "Standard Shipping (3-5 business days) - $0",
        "Express Shipping (1-2 business days) - $5",
        "Overnight Shipping - $10",
      ],
      paymentType: null,
      bankDetails: {
        bank: "",
        accountNumber: "",
        accountName: "",
      },
      cardDetails: {
        number: "",
        expiry: "",
        cvv: "",
      },
      onlinePayment: {
        provider: "",
        username: "",
      },
      thaiBanks: [
        "Bangkok Bank",
        "Kasikorn Bank",
        "Krung Thai Bank",
        "Siam Commercial Bank",
        "TMBThanachart Bank",
        "UOB Thailand",
        "Government Savings Bank",
        "Krungsri Bank",
        "CIMB Thai Bank",
        "LH Bank",
      ],
      onlinePaymentOptions: [
        "PayPal",
        "TrueMoney",
        "Apple Pay",
        "Stripe",
        "GrabPay",
        "Line Pay",
      ],
      snackbar: {
        show: false,
        message: "",
        color: "error",
      },
      // Validation rules
      nameRules: [
        (v) => !!v || "Name is required",
        (v) => (v && v.length >= 3) || "Name must be at least 3 characters",
      ],
      emailRules: [
        (v) => !!v || "Email is required",
        (v) => /.+@.+\..+/.test(v) || "Email must be valid",
      ],
      phoneRules: [
        (v) => !!v || "Phone is required",
        (v) => /^[0-9]{10,15}$/.test(v) || "Phone must be valid",
      ],
      addressRules: [
        (v) => !!v || "Address is required",
        (v) =>
          (v && v.length >= 10) || "Address must be at least 10 characters",
      ],
      shippingRules: [(v) => !!v || "Shipping method is required"],
      paymentTypeRules: [(v) => !!v || "Payment method is required"],
      bankRules: [(v) => !!v || "Bank is required"],
      accountNumberRules: [
        (v) => !!v || "Account number is required",
        (v) => /^[0-9]{10,15}$/.test(v) || "Account number must be valid",
      ],
      accountNameRules: [(v) => !!v || "Account name is required"],
      cardNumberRules: [
        (v) => !!v || "Card number is required",
        (v) => /^[0-9]{13,19}$/.test(v) || "Card number must be valid",
      ],
      expiryRules: [
        (v) => !!v || "Expiry date is required",
        (v) => /^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(v) || "Format: MM/YY",
      ],
      cvvRules: [
        (v) => !!v || "CVV is required",
        (v) => /^[0-9]{3,4}$/.test(v) || "CVV must be 3-4 digits",
      ],
      providerRules: [(v) => !!v || "Provider is required"],
      paymentAccountRules: [(v) => !!v || "Account is required"],
    };
  },
  computed: {
    isStep1Valid() {
      return (
        this.customerInfo.name &&
        this.customerInfo.name.length >= 3 &&
        /.+@.+\..+/.test(this.customerInfo.email) &&
        /^[0-9]{10,15}$/.test(this.customerInfo.phone) &&
        this.customerInfo.shippingAddress &&
        this.customerInfo.shippingAddress.length >= 10
      );
    },
    isStep2Valid() {
      return !!this.selectedShippingMethod;
    },
    isPaymentValid() {
      if (!this.paymentType) return false;

      if (this.paymentType === "cash_on_delivery") return true;

      if (this.paymentType === "bank_transfer") {
        return (
          this.bankDetails.bank &&
          this.bankDetails.accountNumber &&
          this.bankDetails.accountName &&
          /^[0-9]{10,15}$/.test(this.bankDetails.accountNumber)
        );
      }

      if (this.paymentType === "credit_card") {
        return (
          this.cardDetails.number &&
          this.cardDetails.expiry &&
          this.cardDetails.cvv &&
          /^[0-9]{13,19}$/.test(this.cardDetails.number) &&
          /^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(this.cardDetails.expiry) &&
          /^[0-9]{3,4}$/.test(this.cardDetails.cvv)
        );
      }

      if (this.paymentType === "online_payment") {
        return this.onlinePayment.provider && this.onlinePayment.username;
      }

      return false;
    },
    cartTotal() {
      return this.$store.getters.cartTotal;
    },
    shippingCost() {
      if (!this.selectedShippingMethod) return 0;
      if (this.selectedShippingMethod.includes("$0")) return 0;
      if (this.selectedShippingMethod.includes("$5")) return 5;
      if (this.selectedShippingMethod.includes("$10")) return 10;
      return 0;
    },
    grandTotal() {
      return this.cartTotal + this.shippingCost;
    },
  },
  methods: {
    validateStep1() {
      if (this.$refs.customerForm.validate()) {
        this.loading = true;
        setTimeout(() => {
          this.step++;
          this.loading = false;
        }, 500);
      } else {
        this.showSnackbar(
          "Please complete all customer information fields",
          "error"
        );
      }
    },
    validateStep2() {
      if (this.$refs.shippingForm.validate()) {
        this.loading = true;
        setTimeout(() => {
          this.step++;
          this.loading = false;
        }, 500);
      } else {
        this.showSnackbar("Please select a shipping method", "error");
      }
    },
    async submitOrder() {
      if (!this.$refs.paymentForm.validate()) {
        this.showSnackbar("Please complete all required fields", "error");
        return;
      }

      this.submitting = true;

      try {
        const orderData = {
          username: this.$store.state.username,
          customerInfo: this.customerInfo,
          shippingMethod: this.selectedShippingMethod,
          shippingCost: this.shippingCost,
          paymentType: this.paymentType,
          paymentDetails: this.getPaymentDetails(),
          timestamp: new Date().toISOString(),
        };

        const response = await axios.post("/api/checkout/submit", orderData);

        if (response.data && response.data.id) {
          this.$router.push({
            name: "TYMessage",
            params: { orderId: response.data.id },
          });
        } else {
          throw new Error("Invalid response from server");
        }
      } catch (error) {
        console.error("Checkout error:", error);
        let message = "Checkout failed. Please try again.";
        if (error.response) {
          if (error.response.data) {
            message = error.response.data.message || error.response.data;
          }
          if (error.response.status === 401) {
            message = "Please login to complete your order";
          }
        }
        this.showSnackbar(message, "error");
      } finally {
        this.submitting = false;
      }
    },
    getPaymentDetails() {
      const details = {};
      switch (this.paymentType) {
        case "bank_transfer":
          details.bank = this.bankDetails.bank;
          details.accountNumber = this.bankDetails.accountNumber;
          details.accountName = this.bankDetails.accountName;
          break;
        case "credit_card":
          details.cardNumber = this.cardDetails.number;
          details.expiry = this.cardDetails.expiry;
          details.cardType = this.getCardType(this.cardDetails.number);
          break;
        case "online_payment":
          details.provider = this.onlinePayment.provider;
          details.username = this.onlinePayment.username;
          break;
        case "cash_on_delivery":
          details.method = "Cash on Delivery";
          break;
      }
      return details;
    },
    getCardType(number) {
      if (/^4/.test(number)) return "Visa";
      if (/^5[1-5]/.test(number)) return "Mastercard";
      if (/^3[47]/.test(number)) return "American Express";
      return "Unknown";
    },
    showSnackbar(message, color = "error") {
      this.snackbar.message = message;
      this.snackbar.color = color;
      this.snackbar.show = true;
    },
  },
};
</script>

<style scoped>
.v-stepper {
  background: transparent !important;
}

.v-stepper-header {
  box-shadow: none;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.v-stepper-item {
  flex-direction: column;
}

.v-stepper-item__title {
  font-size: 0.875rem;
  font-weight: 500;
}

.v-stepper-window {
  background: transparent;
}

.v-card {
  border-radius: 8px;
  border: 1px solid #eee;
}
</style>

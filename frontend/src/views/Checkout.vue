<template>
  <v-container>
    <h1 class="text-center mb-6">Checkout</h1>

    <v-stepper v-model="step">
      <v-stepper-header>
        <v-stepper-item :value="1" title="Customer Info" />
        <v-stepper-item :value="2" title="Shipping Method" />
        <v-stepper-item :value="3" title="Payment Method" />
      </v-stepper-header>

      <v-stepper-window>
        <!-- Step 1: Customer Information -->
        <v-stepper-window-item :value="1">
          <v-card flat class="pa-4">
            <h2>Step 1: Customer Information</h2>
            <v-text-field
              v-model="customerInfo.name"
              label="Full Name"
              required
              outlined
            ></v-text-field>
            <v-text-field
              v-model="customerInfo.email"
              label="Email Address"
              required
              outlined
            ></v-text-field>
            <v-text-field
              v-model="customerInfo.phone"
              label="Phone Number"
              required
              outlined
            ></v-text-field>
            <v-textarea
              v-model="customerInfo.shippingAddress"
              label="Shipping Address"
              required
              outlined
              rows="3"
            ></v-textarea>
            <v-btn color="primary" @click="nextStep">Next</v-btn>
          </v-card>
        </v-stepper-window-item>

        <!-- Step 2: Shipping Method -->
        <v-stepper-window-item :value="2">
          <v-card flat class="pa-4">
            <h2>Step 2: Shipping Method</h2>
            <v-select
              v-model="shippingMethod"
              :items="shippingMethods"
              label="Select Shipping Method"
              required
              outlined
            ></v-select>
            <v-btn color="secondary" @click="prevStep">Back</v-btn>
            <v-btn color="primary" @click="nextStep">Next</v-btn>
          </v-card>
        </v-stepper-window-item>

        <!-- Step 3: Payment Method -->
        <v-stepper-window-item :value="3">
          <v-card flat class="pa-4">
            <h2>Step 3: Payment Method</h2>
            <v-radio-group v-model="paymentType">
              <v-radio label="Bank Transfer" value="Bank Transfer"></v-radio>
              <v-radio label="Online Payment" value="Online Payment"></v-radio>
              <v-radio
                label="Credit/Debit Card"
                value="Credit/Debit Card"
              ></v-radio>
              <v-radio label="Pay on Delivery" value="POD"></v-radio>
            </v-radio-group>

            <!-- Bank Transfer Fields -->
            <div v-if="paymentType === 'Bank Transfer'">
              <v-select
                v-model="bank"
                :items="thaiBanks"
                label="Select Bank"
                required
                outlined
              ></v-select>
              <v-text-field
                v-model="bankAccount"
                label="Bank Account Number"
                required
                outlined
              ></v-text-field>
              <v-text-field
                v-model="bankAccountHolder"
                label="Holder's Full Name"
                required
                outlined
              ></v-text-field>
            </div>

            <!-- Online Payment Fields -->
            <div v-if="paymentType === 'Online Payment'">
              <v-select
                v-model="onlinePaymentMethod"
                :items="onlinePaymentOptions"
                label="Select Payment Method"
                required
                outlined
              ></v-select>
              <v-text-field
                v-model="onlinePaymentUsername"
                label="Account Email/Username"
                required
                outlined
              ></v-text-field>
            </div>

            <!-- Credit/Debit Card Fields -->
            <div v-if="paymentType === 'Credit/Debit Card'">
              <v-text-field
                v-model="cardNumber"
                label="Card Number"
                required
                outlined
              ></v-text-field>
              <v-text-field
                v-model="cardExpiration"
                label="Expiration Date (MM/YY)"
                required
                outlined
              ></v-text-field>
              <v-text-field
                v-model="cardCVV"
                label="CVV"
                required
                outlined
              ></v-text-field>
            </div>

            <v-btn color="secondary" @click="prevStep">Back</v-btn>
            <v-btn color="success" @click="submitCheckout"
              >Confirm & Submit</v-btn
            >
          </v-card>
        </v-stepper-window-item>
      </v-stepper-window>
    </v-stepper>

    <v-btn color="error" class="mt-4" @click="goBackToCart">Back to Cart</v-btn>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      step: 1,
      customerInfo: {
        name: "",
        email: "",
        phone: "",
        shippingAddress: "",
      },
      shippingMethod: "",
      paymentType: "",
      bank: "",
      bankAccount: "",
      bankAccountHolder: "",
      onlinePaymentMethod: "",
      onlinePaymentUsername: "",
      cardNumber: "",
      cardExpiration: "",
      cardCVV: "",
      shippingMethods: ["Standard", "Express", "Overnight"],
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
      onlinePaymentOptions: ["PayPal", "TrueMoney", "Apple Pay", "Stripe"],
    };
  },
  methods: {
    nextStep() {
      if (this.step === 1 && this.validateCustomerInfo()) {
        this.step++;
      } else if (this.step === 2 && this.validateShippingMethod()) {
        this.step++;
      }
    },
    prevStep() {
      if (this.step > 1) {
        this.step--;
      }
    },
    submitCheckout() {
      console.log("Checkout Submitted", {
        customerInfo: this.customerInfo,
        shippingMethod: this.shippingMethod,
        paymentType: this.paymentType,
        bankDetails:
          this.paymentType === "Bank Transfer"
            ? {
                bank: this.bank,
                account: this.bankAccount,
                holder: this.bankAccountHolder,
              }
            : null,
        onlinePayment:
          this.paymentType === "Online Payment"
            ? {
                method: this.onlinePaymentMethod,
                username: this.onlinePaymentUsername,
              }
            : null,
        cardDetails:
          this.paymentType === "Credit/Debit Card"
            ? {
                number: this.cardNumber,
                expiration: this.cardExpiration,
                cvv: this.cardCVV,
              }
            : null,
      });
    },
    goBackToCart() {
      this.$router.push("/cart");
    },
    validateCustomerInfo() {
      return (
        this.customerInfo.name &&
        this.customerInfo.email &&
        this.customerInfo.phone &&
        this.customerInfo.shippingAddress
      );
    },
    validateShippingMethod() {
      return this.shippingMethod;
    },
  },
};
</script>

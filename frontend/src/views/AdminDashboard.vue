<template>
  <v-app>
    <NavBar />
    <v-main>
      <v-container class="admin-dashboard">
        <!-- Header Section -->
        <div class="dashboard-header">
          <h1 class="dashboard-title">Admin Dashboard</h1>
          <v-alert v-if="message" :type="messageType" dismissible class="mb-4">
            {{ message }}
          </v-alert>
        </div>

        <!-- Action Bar -->
        <v-card class="action-bar mb-6" elevation="2">
          <v-card-text class="d-flex align-center">
            <v-text-field
              v-model="searchQuery"
              label="Search books..."
              prepend-inner-icon="mdi-magnify"
              outlined
              dense
              hide-details
              class="search-bar"
              @input="searchBooks"
            />

            <div class="action-buttons ml-4">
              <v-btn
                @click="goToAddBook"
                color="primary"
                class="mr-3"
                depressed
              >
                <v-icon left>mdi-plus</v-icon>
                Add Book
              </v-btn>

              <v-btn @click="goToViewOrders" color="secondary" depressed>
                <v-icon left>mdi-clipboard-list</v-icon>
                View Orders
              </v-btn>
            </div>
          </v-card-text>
        </v-card>

        <!-- Books Table -->
        <v-card elevation="2" class="mb-6">
          <v-data-table
            :headers="headers"
            :items="books"
            :items-per-page="10"
            class="book-table"
          >
            <!-- Corrected Price Column -->
            <template v-slot:[`item.price`]="{ item }">
              ${{ item.price.toFixed(2) }}
            </template>

            <!-- Corrected Actions Column -->
            <template v-slot:[`item.actions`]="{ item }">
              <v-btn
                @click.stop="deleteBook(item.id)"
                color="error"
                small
                depressed
              >
                <v-icon small>mdi-delete</v-icon>
                Delete
              </v-btn>
            </template>
          </v-data-table>
        </v-card>

        <!-- Footer Buttons -->
        <v-row class="footer-buttons">
          <v-col cols="6" class="pr-2">
            <v-btn @click="goBack" color="grey lighten-2" block large depressed>
              <v-icon left>mdi-arrow-left</v-icon>
              Back to Home
            </v-btn>
          </v-col>
          <v-col cols="6" class="pl-2">
            <v-btn @click="logout" color="red lighten-2" block large depressed>
              <v-icon left>mdi-logout</v-icon>
              Logout
            </v-btn>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
    <Footer />
  </v-app>
</template>

<script>
import axios from "axios";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import NavBar from "@/components/NavBar.vue";
import Footer from "@/components/Footer.vue";

export default {
  name: "AdminDashboard",
  components: { NavBar, Footer },
  data() {
    return {
      books: [],
      searchQuery: "",
      message: "",
      messageType: "success",
      headers: [
        { text: "Title", value: "title" },
        { text: "Author", value: "author" },
        { text: "Price ($)", value: "price" },
        { text: "Genre", value: "genre" },
        { text: "Description", value: "description" },
        { text: "Actions", value: "actions", sortable: false },
      ],
    };
  },
  setup() {
    const store = useStore();
    const router = useRouter();

    const logout = async () => {
      try {
        await axios.get("/api/logout");
        await store.dispatch("setLoggedInUser", { loggedIn: false });
        router.push("/login");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    };

    const goBack = () => {
      router.push("/"); // Redirect to the home page
    };

    const goToAddBook = () => {
      router.push("/admin/add-book"); // Redirect to AddBook page
    };

    const goToViewOrders = () => {
      router.push("/admin/view-orders"); // Redirect to View Orders page
    };

    return { logout, goBack, goToAddBook, goToViewOrders };
  },
  methods: {
    async fetchBooks() {
      try {
        const response = await axios.get("/api/admin/search", {
          params: { title: this.searchQuery },
        });
        this.books = response.data;
      } catch (error) {
        console.error("Error fetching books:", error);
      }
    },

    async deleteBook(bookId) {
      try {
        const response = await axios.delete(`/api/admin/delete/${bookId}`);
        if (response.data === "Book deleted successfully") {
          this.books = this.books.filter((book) => book.id !== bookId);
          this.message = "Book deleted successfully";
          this.messageType = "success";
        }
      } catch (error) {
        console.error("Error deleting book:", error);
      }
    },

    async searchBooks() {
      await this.fetchBooks();
    },
  },

  mounted() {
    this.fetchBooks();
  },
};
</script>

<style scoped>
.admin-dashboard {
  max-width: 1200px;
  padding-top: 24px;
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-title {
  font-size: 2rem;
  font-weight: 500;
  color: #3f51b5;
  margin-bottom: 16px;
}

.action-bar {
  border-radius: 8px;
  padding: 12px;
}

.search-bar {
  max-width: 400px;
  flex-grow: 1;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.book-table {
  border-radius: 8px;
  overflow: hidden;
}

.footer-buttons {
  margin-top: 24px;
}

/* Responsive adjustments */
@media (max-width: 960px) {
  .action-bar v-card-text {
    flex-direction: column;
  }

  .action-buttons {
    margin-top: 16px;
    width: 100%;
  }

  .search-bar {
    max-width: 100%;
  }
}
</style>

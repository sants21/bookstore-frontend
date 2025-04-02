<template>
  <nav class="navbar">
    <NavBar />
  </nav>
  <v-container>
    <div class="admin">
      <h1 class="title">Admin Dashboard</h1>

      <!-- Display Success or Error Message -->
      <v-alert v-if="message" :type="messageType" dismissible>{{
        message
      }}</v-alert>

      <!-- Search Book -->
      <v-text-field
        v-model="searchQuery"
        label="Search for books by title"
        @input="searchBooks"
        outlined
        dense
        class="search-bar"
      />

      <!-- Add New Book Button -->
      <v-btn @click="goToAddBook" color="primary" class="add-book-btn"
        >Add New Book</v-btn
      >

      <!-- View Orders Button -->
      <v-btn @click="goToViewOrders" color="primary" class="view-orders-btn"
        >View Orders</v-btn
      >

      <!-- Book List -->
      <v-data-table
        :headers="headers"
        :items="books"
        item-value="id"
        class="book-table"
        dense
      >
        <template v-slot:item="{ item }">
          <tr>
            <td>{{ item.title }}</td>
            <td>{{ item.author }}</td>
            <td>${{ item.price }}</td>
            <td>{{ item.genre }}</td>
            <td>{{ item.description }}</td>
            <td>
              <v-btn @click="deleteBook(item.id)" color="red" size="small"
                >Delete</v-btn
              >
            </td>
          </tr>
        </template>
      </v-data-table>

      <!-- Back & Logout Buttons -->
      <v-row class="button-row">
        <v-col cols="6">
          <v-btn @click="goBack" color="grey" class="back-btn" block
            >Back to Home</v-btn
          >
        </v-col>
        <v-col cols="6">
          <v-btn @click="logout" color="red" class="logout-btn" block
            >Logout</v-btn
          >
        </v-col>
      </v-row>
    </div>
  </v-container>
</template>

<script>
import axios from "axios";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import NavBar from "@/components/NavBar.vue";

export default {
  name: "AdminDashboard",
  components: { NavBar },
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
.add-book-btn {
  margin-bottom: 20px;
  display: block;
}

.button-row {
  margin-top: 20px;
}
</style>

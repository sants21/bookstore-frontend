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

      <!-- Book List -->
      <v-list class="book-list">
        <v-list-item-group v-if="books.length">
          <v-list-item v-for="book in books" :key="book.id" class="book-item">
            <v-list-item-content>
              <v-list-item-title>{{ book.title }}</v-list-item-title>
              <v-list-item-subtitle>
                {{ book.author }} - ${{ book.price }}
              </v-list-item-subtitle>
              <v-list-item-subtitle
                >Genre: {{ book.genre }}</v-list-item-subtitle
              >
              <v-list-item-subtitle
                >Description: {{ book.description }}</v-list-item-subtitle
              >
            </v-list-item-content>
            <v-btn @click="deleteBook(book.id)" color="red" class="delete-btn"
              >Delete</v-btn
            >
          </v-list-item>
        </v-list-item-group>
        <v-alert v-else>No books found</v-alert>
      </v-list>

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

    return { logout, goBack, goToAddBook };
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

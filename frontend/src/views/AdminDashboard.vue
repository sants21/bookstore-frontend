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

      <!-- Add Book Form -->
      <v-form @submit.prevent="addBook" class="add-book-form">
        <v-text-field
          v-model="newBook.title"
          label="Book Title"
          required
          outlined
          dense
        />
        <v-text-field
          v-model="newBook.author"
          label="Author"
          required
          outlined
          dense
        />
        <v-text-field
          v-model="newBook.price"
          label="Price"
          required
          type="number"
          outlined
          dense
        />
        <v-text-field
          v-model="newBook.genre"
          label="Genre"
          required
          outlined
          dense
        />
        <v-textarea
          v-model="newBook.description"
          label="Description"
          required
          outlined
          dense
        />
        <v-btn type="submit" color="primary" class="add-btn">Add Book</v-btn>
      </v-form>

      <!-- Book List -->
      <v-list class="book-list">
        <v-list-item-group v-if="books.length">
          <v-list-item v-for="book in books" :key="book.id" class="book-item">
            <v-list-item-content>
              <v-list-item-title>{{ book.title }}</v-list-item-title>
              <v-list-item-subtitle>
                {{ book.author }} - ${{ book.price }}
              </v-list-item-subtitle>
              <v-list-item-subtitle>
                Genre: {{ book.genre }}
              </v-list-item-subtitle>
              <v-list-item-subtitle>
                Description: {{ book.description }}
              </v-list-item-subtitle>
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
      newBook: {
        title: "",
        author: "",
        price: "",
        genre: "",
        description: "",
      },
      searchQuery: "",
      message: "",
      messageType: "success", // 'success' or 'error'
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

    return { logout, goBack };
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

    async addBook() {
      // Check for duplicate book with same title and author
      const duplicateBook = this.books.find(
        (book) =>
          book.title === this.newBook.title &&
          book.author === this.newBook.author
      );

      if (duplicateBook) {
        this.message = "Book already added"; // Set error message
        this.messageType = "error"; // Set message type to error
        return;
      }

      try {
        const response = await axios.post("/api/admin/add", this.newBook);
        if (response.data === "Book added successfully") {
          this.books.push({ ...this.newBook });
          this.newBook = {
            title: "",
            author: "",
            price: "",
            genre: "",
            description: "",
          }; // reset form
          this.message = "Book added successfully"; // Set success message
          this.messageType = "success"; // Set message type to success
        }
      } catch (error) {
        console.error("Error adding book:", error);
      }
    },

    async deleteBook(bookId) {
      try {
        const response = await axios.delete(`/api/admin/delete/${bookId}`);
        if (response.data === "Book deleted successfully") {
          this.books = this.books.filter((book) => book.id !== bookId);
          this.message = "Book deleted successfully"; // Set success message
          this.messageType = "success"; // Set message type to success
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
    this.fetchBooks(); // Initial load of books
  },
};
</script>

<style scoped>
h1.title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 2.5rem;
}

.admin {
  margin-top: 30px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.search-bar {
  margin-bottom: 20px;
}

.add-book-form {
  margin-bottom: 30px;
}

.add-btn {
  margin-top: 20px;
}

.book-list {
  margin-top: 30px;
}

.book-item {
  border-bottom: 1px solid #ddd;
  padding: 15px;
  background-color: #fff;
  margin-bottom: 10px;
  border-radius: 8px;
}

.book-item:hover {
  background-color: #f1f1f1;
}

.delete-btn {
  margin-left: 10px;
}

.button-row {
  margin-top: 20px;
}

.back-btn,
.logout-btn {
  font-size: 16px;
}
</style>

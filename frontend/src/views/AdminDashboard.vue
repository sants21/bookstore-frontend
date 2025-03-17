<template>
  <v-container>
    <div class="admin">
      <h1>This is the Admin dashboard</h1>
    </div>
  </v-container>
</template>
<script>
import axios from "axios";
import { useStore } from "vuex";
import { useRouter } from "vue-router";

export default {
  name: "AdminDashboard",
  data() {
    return {
      books: [],
      newBook: {
        title: "",
        author: "",
        price: "",
      },
    };
  },
  setup() {
    const store = useStore();
    const router = useRouter();

    const logout = async () => {
      await axios.get("/api/logout");
      await store.dispatch("setLoggedInUser", { loggedIn: false });
      router.push("/admin/login");
    };

    return { logout };
  },
  methods: {
    async fetchBooks() {
      try {
        const response = await axios.get("/api/books");
        this.books = response.data;
      } catch (error) {
        console.error("Error fetching books:", error);
      }
    },
    async addBook() {
      try {
        const response = await axios.post("/api/books", this.newBook);
        if (response.data.success) {
          this.books.push(response.data.book);
          this.newBook = { title: "", author: "", price: "" };
        }
      } catch (error) {
        console.error("Error adding book:", error);
      }
    },
    async deleteBook(bookId) {
      try {
        await axios.delete(`/api/books/${bookId}`);
        this.books = this.books.filter((book) => book.id !== bookId);
      } catch (error) {
        console.error("Error deleting book:", error);
      }
    },
  },
  mounted() {
    this.fetchBooks();
  },
};
</script>
<style scoped>
h2 {
  margin-bottom: 20px;
}
</style>

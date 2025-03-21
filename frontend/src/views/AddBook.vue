<template>
  <nav class="navbar">
    <NavBar />
  </nav>
  <v-container>
    <div class="add-book">
      <h1 class="title">Add New Book</h1>

      <!-- Display Success or Error Message -->
      <v-alert v-if="message" :type="messageType" dismissible>{{
        message
      }}</v-alert>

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
        <v-select
          v-model="newBook.genre"
          :items="genres"
          label="Genre"
          required
          outlined
          dense
        ></v-select>
        <v-textarea
          v-model="newBook.description"
          label="Description"
          required
          outlined
          dense
        />
        <v-btn type="submit" color="primary" class="add-btn">Add Book</v-btn>
      </v-form>

      <!-- Back Button -->
      <v-btn @click="goBack" color="grey" class="back-btn" block
        >Back to Dashboard</v-btn
      >
    </div>
  </v-container>
</template>

<script>
import axios from "axios";
import { useRouter } from "vue-router";
import NavBar from "@/components/NavBar.vue";

export default {
  name: "AddBook",
  components: { NavBar },
  data() {
    return {
      newBook: {
        title: "",
        author: "",
        price: "",
        genre: "",
        description: "",
      },
      genres: [
        "Fiction",
        "Non-Fiction",
        "Mystery",
        "Fantasy",
        "Science Fiction",
        "Romance",
        "Thriller",
        "Historical",
        "Biography",
        "Self-Help",
      ],
    };
  },

  setup() {
    const router = useRouter();

    const goBack = () => {
      router.push("/admin/dashboard"); // Redirect to Admin Dashboard
    };

    return { goBack, router };
  },
  methods: {
    async addBook() {
      try {
        const response = await axios.post("/api/admin/add", this.newBook);
        if (response.data === "Book added successfully") {
          this.newBook = {
            title: "",
            author: "",
            price: "",
            genre: "",
            description: "",
          };
          this.message = "Book added successfully";
          this.messageType = "success";

          // ✅ Redirect to Admin Dashboard after 1.5 seconds
          setTimeout(() => {
            this.$router.push("/admin/dashboard");
          }, 1500);
        }
      } catch (error) {
        console.error("Error adding book:", error);
        this.message = "Error adding book";
        this.messageType = "error";
      }
    },
  },
};
</script>

<style scoped>
h1.title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 2.5rem;
}

.add-book {
  margin-top: 30px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.add-book-form {
  margin-bottom: 30px;
}

.add-btn {
  margin-top: 20px;
}

.back-btn {
  margin-top: 20px;
  font-size: 16px;
}
</style>

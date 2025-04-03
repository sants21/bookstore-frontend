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
        />
        <v-textarea
          v-model="newBook.description"
          label="Description"
          required
          outlined
          dense
        />

        <!-- Image Upload Section -->
        <div
          @dragover.prevent
          @drop="handleFileDrop"
          class="image-upload-area"
          style="
            border: 2px dashed #ccc;
            padding: 20px;
            text-align: center;
            margin-bottom: 20px;
          "
        >
          <p v-if="imageUrl">
            Image: <img :src="imageUrl" alt="Book Image" width="100" />
          </p>
          <p v-else>Drag and drop the book image here or click to select</p>
          <input
            type="file"
            @change="handleFileChange"
            accept="image/*"
            style="display: none"
            ref="fileInput"
          />
          <v-btn @click="triggerFileInput" color="primary">Choose Image</v-btn>
        </div>

        <v-btn type="submit" color="primary" class="add-btn">Add Book</v-btn>
      </v-form>

      <!-- Back Button -->
      <v-btn @click="goBack" color="grey" class="back-btn" block
        >Back to Dashboard</v-btn
      >
    </div>
    <Footer />
  </v-container>
</template>

<script>
import axios from "axios";
import NavBar from "@/components/NavBar.vue";
import Footer from "@/components/Footer.vue";

export default {
  name: "AddBook",
  components: { NavBar, Footer },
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
      imageUrl: "", // To store the uploaded image URL
      imageFile: null, // To store the file object
      message: "",
      messageType: "success",
    };
  },
  methods: {
    async addBook() {
      const formData = new FormData();

      // Append all book data as separate fields
      formData.append("title", this.newBook.title);
      formData.append("author", this.newBook.author);
      formData.append("price", this.newBook.price);
      formData.append("genre", this.newBook.genre);
      formData.append("description", this.newBook.description);

      if (this.imageFile) {
        formData.append("file", this.imageFile); // Changed from 'image' to 'file'
      }

      try {
        const response = await axios.post("/api/admin/add", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (response.data === "Book added successfully") {
          this.newBook = {
            title: "",
            author: "",
            price: "",
            genre: "",
            description: "",
          };
          this.imageUrl = "";
          this.imageFile = null;
          this.message = "Book added successfully";
          this.messageType = "success";

          setTimeout(() => {
            this.$router.push("/admin/dashboard");
          }, 1500);
        }
      } catch (error) {
        console.error("Error adding book:", error);
        this.message =
          "Error adding book: " + error.response?.data || error.message;
        this.messageType = "error";
      }
    },
    handleFileDrop(event) {
      const file = event.dataTransfer.files[0];
      this.handleFile(file);
    },
    handleFileChange(event) {
      const file = event.target.files[0];
      this.handleFile(file);
    },
    handleFile(file) {
      this.imageFile = file;
      this.imageUrl = URL.createObjectURL(file);
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    goBack() {
      this.$router.push("/admin/dashboard");
    },
  },
};
</script>

<template>
  <div>
    <nav class="navbar">
      <NavBar />
    </nav>
    <v-container>
      <!--      <h1 class="text-center mb-6 text-h4 font-weight-bold">-->
      <!--        Welcome to Our Book Store-->
      <!--      </h1>-->

      <!--Sliding Banner  -->
      <v-carousel
        cycle
        height="400"
        hide-delimiters
        show-arrows-on-hover
        class="mb-6"
        interval="6000"
      >
        <v-carousel-item
          v-for="(banner, i) in banners"
          :key="i"
          :src="banner.image"
          cover
        ></v-carousel-item>
      </v-carousel>

      <!-- Search Bar -->
      <v-text-field
        v-model="searchQuery"
        label="Search for books by title"
        @input="searchBooks"
        outlined
        dense
        class="search-bar mb-4"
        prepend-inner-icon="mdi-magnify"
        rounded
        clearable
      />

      <!-- Loading State -->
      <v-progress-circular
        v-if="loading"
        indeterminate
        color="primary"
        class="d-flex mx-auto my-5"
        size="50"
      ></v-progress-circular>

      <!-- Enhanced Filter Section -->
      <v-card
        class="pa-4 mb-6"
        elevation="2"
        rounded="lg"
        v-if="!loading && books.length > 0"
      >
        <v-card-title class="text-h6 mb-4">
          <v-icon left color="primary">mdi-filter</v-icon>
          Filter Books
        </v-card-title>

        <v-row class="align-center">
          <!-- Genre Filter -->
          <v-col cols="12" sm="6" md="4">
            <v-card variant="outlined" rounded="lg" class="pa-2">
              <v-card-subtitle class="text-caption">GENRE</v-card-subtitle>
              <v-select
                v-model="selectedGenre"
                :items="availableGenres"
                placeholder="All Genres"
                clearable
                variant="underlined"
                density="comfortable"
                hide-details
                @update:modelValue="applyFilters"
              >
                <template v-slot:prepend-inner>
                  <v-icon color="primary">mdi-book-multiple</v-icon>
                </template>
              </v-select>
            </v-card>
          </v-col>

          <!-- Price Range Filter -->
          <v-col cols="12" sm="6" md="4">
            <v-card variant="outlined" rounded="lg" class="pa-2">
              <v-card-subtitle class="text-caption"
                >PRICE RANGE</v-card-subtitle
              >
              <v-range-slider
                v-model="priceRange"
                :max="maxPrice"
                :min="minPrice"
                :step="1"
                thumb-label="always"
                color="primary"
                track-color="grey-lighten-2"
                hide-details
                class="mt-2 px-2"
                @update:modelValue="applyFilters"
              >
                <template v-slot:thumb-label="{ modelValue }">
                  ${{ modelValue }}
                </template>
              </v-range-slider>
              <div class="d-flex justify-space-between text-caption mt-1 px-2">
                <span>${{ priceRange[0] }}</span>
                <span>${{ priceRange[1] }}</span>
              </div>
            </v-card>
          </v-col>

          <!-- Reset Button -->
          <v-col cols="12" md="4" class="text-center">
            <v-btn
              color="primary"
              variant="tonal"
              rounded="lg"
              @click="resetFilters"
              prepend-icon="mdi-autorenew"
            >
              Reset Filters
            </v-btn>
          </v-col>
        </v-row>
      </v-card>

      <!-- Book Display Section -->
      <v-row v-if="filteredBooks.length > 0 && !loading">
        <v-col
          cols="12"
          sm="6"
          md="4"
          lg="3"
          v-for="book in filteredBooks"
          :key="book.id"
        >
          <v-card class="book-card" elevation="3" rounded="lg" hover>
            <v-img
              :src="book.imageUrl"
              height="220"
              contain
              class="book-image"
            ></v-img>

            <v-card-title class="text-h6 font-weight-medium text-center">
              {{ book.title }}
            </v-card-title>
            <v-card-subtitle class="text-center"
              >By {{ book.author }}</v-card-subtitle
            >

            <v-card-text class="px-4 py-2">
              <div class="my-1 text-body-2">
                <strong>Price:</strong> ${{ book.price }}
              </div>
              <div class="my-1 text-body-2">
                <strong>Genre:</strong> {{ book.genre }}
              </div>
              <div class="book-description text-body-2 text-muted">
                {{ truncateDescription(book.description) }}
              </div>
            </v-card-text>

            <v-card-actions class="justify-center">
              <v-btn
                color="primary"
                variant="outlined"
                @click="openBookDetails(book)"
                >View Details</v-btn
              >
              <v-btn color="success" @click="addToCart(book)"
                >Add to Cart</v-btn
              >
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <!-- Empty State -->
      <v-alert
        v-if="!loading && filteredBooks.length === 0"
        type="info"
        class="mt-4 text-center"
        border="top"
        elevation="2"
      >
        No books found matching your criteria.
      </v-alert>

      <!-- Snackbar Notification -->
      <v-snackbar
        v-model="snackbar"
        :timeout="3000"
        location="bottom right"
        min-width="300"
        elevation="24"
        rounded="pill"
      >
        <div class="d-flex align-center">
          <v-icon color="success" class="mr-2">mdi-check-circle</v-icon>
          {{ snackbarMessage }}
        </div>
        <template v-slot:actions>
          <v-btn
            icon
            variant="text"
            color="white"
            @click="snackbar = false"
            size="small"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </template>
      </v-snackbar>

      <!-- Modal for displaying book details -->
      <v-dialog v-model="dialog" max-width="600px">
        <v-card>
          <v-card-title>
            <span class="headline">{{ selectedBook?.title }}</span>
          </v-card-title>
          <v-card-subtitle>By {{ selectedBook?.author }}</v-card-subtitle>
          <v-card-text>
            <div><strong>Price:</strong> ${{ selectedBook?.price }}</div>
            <div><strong>Genre:</strong> {{ selectedBook?.genre }}</div>
            <div><strong>Description:</strong></div>
            <div>{{ selectedBook?.description }}</div>
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" @click="dialog = false">Close</v-btn>
            <v-btn color="success" @click="addToCart(selectedBook)"
              >Add to Cart</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>
    <!-- Login Prompt Modal -->
    <v-dialog v-model="showLoginPrompt" max-width="500px">
      <v-card>
        <v-card-title class="headline">Login Required</v-card-title>
        <v-card-text>
          You need to log in to add books to the cart. Would you like to log in
          now?
        </v-card-text>
        <v-card-actions>
          <v-btn color="primary" @click="redirectToLogin">Log In</v-btn>
          <v-btn color="grey" @click="showLoginPrompt = false">Cancel</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-footer class="text-center d-flex flex-column ga-2 py-4" color="primary">
      <div class="d-flex ga-3">
        <v-btn
          v-for="icon in icons"
          :key="icon"
          :icon="icon"
          density="comfortable"
          variant="text"
        ></v-btn>
      </div>

      <v-divider class="my-2" thickness="2" width="50"></v-divider>

      <div class="text-caption font-weight-regular opacity-60">
        A simple book store, originated from Salaya, Thailand.
      </div>

      <v-divider></v-divider>

      <div>{{ new Date().getFullYear() }} — <strong>MyBookStore</strong></div>
    </v-footer>
    <!-- Simple Pagination Controls -->
    <div class="text-center mt-4" v-if="totalPages > 1">
      <v-pagination
        v-model="currentPage"
        :length="totalPages"
        :total-visible="7"
      ></v-pagination>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { mapState, mapActions } from "vuex";
import NavBar from "../components/NavBar.vue";

export default {
  name: "Home",
  components: { NavBar },
  data() {
    return {
      searchQuery: "",
      books: [],
      filteredBooks: [],
      loading: true,
      error: null,
      dialog: false,
      selectedBook: null,
      snackbar: false,
      snackbarMessage: "",
      showLoginPrompt: false,

      // Filter-related data
      selectedGenre: null,
      priceRange: [0, 100],
      minPrice: 0,
      maxPrice: 100,
      availableGenres: [],
      banners: [
        { image: require("@/assets/banner1.png") },
        { image: require("@/assets/banner2.png") },
      ],
    };
  },
  computed: {
    ...mapState(["isLoggedIn", "username"]),
  },
  methods: {
    ...mapActions(["clearUser"]),

    async fetchBooks() {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get("/api/admin/search", {
          params: { title: this.searchQuery },
        });

        if (response.data && Array.isArray(response.data)) {
          this.books = response.data;
          this.filteredBooks = [...this.books];
          this.extractGenres();
          this.calculatePriceRange();
        } else {
          throw new Error("Invalid book data format");
        }
      } catch (error) {
        console.error("Error fetching books:", error);
        this.error = "Failed to load books. Please try again later.";
        this.books = [];
        this.filteredBooks = [];
      } finally {
        this.loading = false;
      }
    },

    extractGenres() {
      const genres = new Set();
      this.books.forEach((book) => {
        if (book.genre) {
          genres.add(book.genre);
        }
      });
      this.availableGenres = Array.from(genres).sort();
    },

    calculatePriceRange() {
      if (this.books.length === 0) {
        this.minPrice = 0;
        this.maxPrice = 100;
        return;
      }

      const prices = this.books.map((book) => book.price);
      this.minPrice = Math.floor(Math.min(...prices));
      this.maxPrice = Math.ceil(Math.max(...prices));
      this.priceRange = [this.minPrice, this.maxPrice];
    },

    applyFilters() {
      this.filteredBooks = this.books.filter((book) => {
        // Apply genre filter
        if (this.selectedGenre && book.genre !== this.selectedGenre) {
          return false;
        }

        // Apply price range filter
        if (
          book.price < this.priceRange[0] ||
          book.price > this.priceRange[1]
        ) {
          return false;
        }

        return true;
      });
    },

    resetFilters() {
      this.selectedGenre = null;
      this.priceRange = [this.minPrice, this.maxPrice];
      this.filteredBooks = [...this.books];
    },

    async searchBooks() {
      await this.fetchBooks();
      this.applyFilters();
    },

    truncateDescription(description) {
      return description?.length > 100
        ? `${description.substring(0, 100)}...`
        : description || "";
    },

    async addToCart(book) {
      if (!this.isLoggedIn) {
        this.snackbarMessage = "You need to log in to add books to the cart.";
        this.snackbar = true;
        this.showLoginPrompt = true;
        return;
      }

      try {
        await axios.post("/api/cart/add", {
          username: this.$store.state.username,
          bookId: book.id,
        });
        this.snackbarMessage = "Book added to cart successfully!";
        this.snackbar = true;
        this.$store.dispatch("fetchCartItemCount");
      } catch (error) {
        console.error("Error adding to cart:", error.response);
        this.snackbarMessage = "Failed to add book to cart. Please try again.";
        this.snackbar = true;
      }
    },

    openBookDetails(book) {
      this.selectedBook = book;
      this.dialog = true;
    },
    redirectToLogin() {
      this.$router.push("/login");
      this.showLoginPrompt = false; // Close the modal
    },
  },
  mounted() {
    this.fetchBooks();
  },
};
</script>

<script setup>
const icons = ["mdi-facebook", "mdi-twitter", "mdi-instagram"];
</script>

<style scoped>
.navbar {
  margin-bottom: 20px;
}

.search-bar {
  max-width: 600px;
  margin: 0 auto;
}

.book-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.book-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

.book-image {
  background-color: #f5f5f5;
  padding: 10px;
}

.book-description {
  height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.v-card-subtitle {
  opacity: 0.8;
  font-weight: 500;
}
</style>

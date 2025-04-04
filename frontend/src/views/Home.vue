<template>
  <div>
    <nav class="navbar">
      <NavBar />
    </nav>
    <v-container>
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

      <!-- Search Bar with Integrated Filter Toggle -->
      <div class="search-filter-row">
        <v-text-field
          v-model="searchQuery"
          label="Search books..."
          @input="handleSearchInput"
          @click:clear="handleClearSearch"
          variant="outlined"
          density="comfortable"
          class="search-bar"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
          single-line
          rounded="lg"
        ></v-text-field>

        <v-btn
          color="primary"
          variant="text"
          @click="filterExpanded = !filterExpanded"
          class="filter-toggle ml-2"
          icon
        >
          <v-icon>mdi-filter</v-icon>
          <v-tooltip activator="parent" location="bottom">Filters</v-tooltip>
        </v-btn>
      </div>

      <!-- Compact Filter Panel (appears below search) -->
      <v-slide-y-transition>
        <v-card
          v-if="filterExpanded"
          class="compact-filter-panel mt-2"
          elevation="2"
          rounded="lg"
        >
          <v-card-text class="py-3">
            <v-row dense>
              <!-- Genre Filter -->
              <v-col cols="12" sm="6">
                <v-select
                  v-model="selectedGenre"
                  :items="availableGenres"
                  label="Genre"
                  placeholder="All Genres"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  @update:modelValue="applyFilters"
                >
                  <template #prepend-inner>
                    <v-icon size="small" color="primary"
                      >mdi-book-multiple</v-icon
                    >
                  </template>
                </v-select>
              </v-col>

              <!-- Price Range -->
              <v-col cols="12" sm="6">
                <div class="price-range-container">
                  <div class="text-caption text-medium-emphasis mb-1">
                    Price Range
                  </div>
                  <v-range-slider
                    v-model="priceRange"
                    :max="maxPrice"
                    :min="minPrice"
                    :step="1"
                    thumb-label="always"
                    density="compact"
                    hide-details
                    color="primary"
                    track-color="grey-lighten-2"
                    @update:modelValue="applyFilters"
                  >
                    <template v-slot:thumb-label="{ modelValue }">
                      <span class="text-caption">${{ modelValue }}</span>
                    </template>
                  </v-range-slider>
                </div>
              </v-col>

              <!-- Reset Button -->
              <v-col cols="12" class="text-right">
                <v-btn
                  size="small"
                  variant="text"
                  color="grey-darken-1"
                  @click="resetFilters"
                  prepend-icon="mdi-autorenew"
                  class="text-caption"
                >
                  Reset
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-slide-y-transition>

      <!-- Book Display Section -->
      <v-row v-if="filteredBooks.length > 0 && !loading">
        <v-col
          cols="12"
          sm="6"
          md="4"
          lg="3"
          v-for="book in paginatedBooks"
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

    <!-- Simple Pagination Controls -->
    <div class="text-center mt-4" v-if="totalPages > 1">
      <v-pagination
        v-model="currentPage"
        :length="totalPages"
        :total-visible="7"
      ></v-pagination>
    </div>
    <Footer />
  </div>
</template>

<script>
import axios from "axios";
import { mapState, mapActions } from "vuex";
import NavBar from "../components/NavBar.vue";
import Footer from "../components/Footer.vue";

export default {
  name: "Home",
  components: { NavBar, Footer },
  data() {
    return {
      filterExpanded: false,
      searchQuery: "",
      books: [],
      filteredBooks: [],
      loading: true,
      error: null,
      dialog: false,
      selectedBook: null,
      snackbar: false,
      snackbarMessage: "",
      currentPage: 1,
      itemsPerPage: 16,
      totalBooks: 0,
      showLoginPrompt: false,
      searchDebounce: null,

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
    totalPages() {
      return Math.ceil(this.filteredBooks.length / this.itemsPerPage);
    },
    paginatedBooks() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredBooks.slice(start, end);
    },
  },
  methods: {
    ...mapActions(["clearUser"]),

    async fetchBooks(searchQuery = "") {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get("/api/admin/search", {
          params: { title: searchQuery },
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

    handleSearchInput() {
      // Always reset to page 1 when search query changes
      this.currentPage = 1;

      // Debounce the search to prevent too many API calls
      if (this.searchDebounce) {
        clearTimeout(this.searchDebounce);
      }

      this.searchDebounce = setTimeout(() => {
        this.searchBooks();
      }, 300);
    },

    handleClearSearch() {
      this.currentPage = 1;
      this.searchQuery = "";
      this.searchBooks();
    },

    async searchBooks() {
      // If search query is empty, fetch all books
      if (!this.searchQuery || this.searchQuery.trim() === "") {
        await this.fetchBooks();
      } else {
        // Otherwise perform the search with the query
        await this.fetchBooks(this.searchQuery.trim());
      }
      this.applyFilters();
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
      this.currentPage = 1; // Reset to first page when filters change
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
      this.currentPage = 1; // Reset to first page when filters are reset
      this.selectedGenre = null;
      this.priceRange = [this.minPrice, this.maxPrice];
      this.filteredBooks = [...this.books];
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
  beforeUnmount() {
    // Clean up the debounce timer when component is destroyed
    if (this.searchDebounce) {
      clearTimeout(this.searchDebounce);
    }
  },
};
</script>

<style scoped>
.navbar {
  margin-bottom: 20px;
}

.search-bar {
  max-width: 600px;
  margin-bottom: 24px;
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

.search-filter-row {
  display: flex;
  align-items: center;
  max-width: 800px;
  margin: 0 auto;
}

.filter-toggle {
  height: 40px;
  width: 40px;
}

.compact-filter-panel {
  max-width: 800px;
  margin: 0 auto;
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
}

.price-range-container {
  padding: 0 8px;
}

/* Make the slider more compact */
:deep(.v-slider-thumb__label) {
  transform: scale(0.8) !important;
}

:deep(.v-slider-thumb) {
  width: 16px !important;
  height: 16px !important;
}
</style>

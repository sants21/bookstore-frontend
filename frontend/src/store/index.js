import { createStore } from "vuex";
import axios from "axios";

export default createStore({
  state: {
    isLoggedIn: false,
    isAdmin: false,
    username: null,
    name: null,
    role: "",
    cartItemCount: 0,
  },
  mutations: {
    setIsLoggedIn(state, isLoggedIn) {
      state.isLoggedIn = isLoggedIn;
    },
    setUsername(state, username) {
      state.username = username;
    },
    setName(state, name) {
      state.name = name;
    },
    setRole(state, role) {
      state.role = role;
      state.isAdmin = role === "admin";
    },
    setCartItemCount(state, count) {
      state.cartItemCount = count;
    },
  },

  actions: {
    setLoggedInUser({ commit }, payload) {
      commit("setIsLoggedIn", payload.loggedIn);
      commit("setUsername", payload.username);
      commit("setName", payload.name);
      commit("setRole", payload.role);
    },
    clearUser({ commit }) {
      commit("setIsLoggedIn", false);
      commit("setUsername", null);
      commit("setName", null);
      commit("setRole", "");
    },

    async fetchCartItemCount({ commit, state }) {
      if (!state.isLoggedIn) return;
      try {
        const response = await axios.get("/api/cart/count", {
          params: { username: state.username },
        });
        commit("setCartItemCount", response.data);
      } catch (error) {
        console.error("Error fetching cart item count:", error);
      }
    },
    updateCartItemCount({ commit }, count) {
      commit("setCartItemCount", count);
    },
  },
  modules: {},
});

import { createStore } from "vuex";

export default createStore({
  state: {
    isLoggedIn: false,
    username: null,
    name: null,
    role: "",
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
    },
  },

  actions: {
    setLoggedInUser({ commit }, payload) {
      commit("setIsLoggedIn", payload.isLoggedIn); // might be loggedin if this breaks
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
  },
  modules: {},
});

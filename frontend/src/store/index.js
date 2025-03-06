import { createStore } from "vuex";

export default createStore({
  state: {
    isLoggedIn: false,
    username: null,
    name: null,
    role: "",
  },
  mutations: {},
  actions: {
    setLoggedInUser(state, payload) {
      console.log(payload);
      state.isLoggedIn = payload.loggedIn;
      state.username = payload.username;
      state.name = payload.name;
      state.role = payload.role;
    },
    clearUser(state) {
      state.isLoggedIn = false;
      state.username = null;
      state.name = null;
      state.role = "";
    },
  },
  modules: {},
});

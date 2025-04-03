import { createRouter, createWebHashHistory } from "vue-router";
import Home from "../views/Home.vue";
import store from "@/store";
import axios from "axios";

const routes = [
  {
    path: "/",
    name: "Home",
    component: Home,
  },
  {
    path: "/login",
    name: "Login",
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/Login.vue"),
  },
  {
    path: "/signup",
    name: "Signup",
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/Signup.vue"),
  },
  {
    path: "/admin/dashboard",
    name: "AdminDashboard",
    component: () =>
      import(
        /* webpackChunkName: "adminDashboard" */ "../views/AdminDashboard.vue"
      ),
    meta: { requiresAdmin: true },
  },
  {
    path: "/admin/add-book",
    name: "AddBook",
    component: () =>
      import(/* webpackChunkName: "addBook" */ "../views/AddBook.vue"),
    meta: { requiresAdmin: true },
  },
  {
    path: "/admin/view-orders", // Add this line for View Orders page
    name: "ViewOrders",
    component: () =>
      import(/* webpackChunkName: "viewOrders" */ "../views/ViewOrders.vue"),
    meta: { requiresAdmin: true }, // You can set access control for admin
  },
  {
    path: "/cart", // Added route for cart
    name: "Cart",
    component: () => import(/* webpackChunkName: "cart" */ "../views/Cart.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/profile",
    name: "UserProfile",
    component: () => import("../views/UserProfile.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/checkout",
    name: "Checkout",
    component: () =>
      import(/* webpackChunkName: "checkout" */ "../views/Checkout.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/confirmation",
    name: "Confirmation",
    component: () => import("../views/Confirmation.vue"),
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: "/my-orders", // Added route for cart
    name: "MyOrders",
    component: () =>
      import(/* webpackChunkName: "cart" */ "../views/MyOrders.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/TYMessage",
    name: "TYMessage",
    component: () => import("../views/TYMessage.vue"),
    meta: { requiresAuth: true },
    props: true,
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// Setup beforeEach hoook
router.beforeEach(async (to, from, next) => {
  let response = await axios.get("/api/whoami");
  await store.dispatch("setLoggedInUser", response.data);

  let isLoggedIn = store.state.isLoggedIn;
  let isAdmin = store.state.isAdmin;

  // Don't require login for the homepage or other public routes
  if (to.name === "Home" || to.name === "Login" || to.name === "Signup") {
    next();
    return;
  }

  // If the route requires authentication, check login state
  if (to.meta.requiresAuth && !isLoggedIn) {
    next({ name: "Login" }); // Redirect to login if not logged in
    return;
  }

  // Admin-only routes check
  if (to.meta.requiresAdmin && !isAdmin) {
    next({ name: "Login" }); // Admin-only route
    return;
  }

  next();
});

export default router;

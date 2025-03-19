<template>
  <nav class="navbar">
    <router-link to="/">Home</router-link>
    <router-link to="/about">About</router-link>
    <!--can be profile instead of about -->
    <router-link to="/login">Login</router-link>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  gap: 20px;
  padding: 10px;
  background: #333;
}
.navbar a {
  color: white;
  text-decoration: none;
  padding: 5px 10px;
}
.navbar a:hover {
  background: #555;
}
</style>

<script>
export default {
  name: "NavbarComponent",
};
</script>

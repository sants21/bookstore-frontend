const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,

  devServer: {
    host: "localhost", //frontend hostname or ip
    port: 8080, // frontend port
    https: false, // no ssl
    proxy: {
      "/api": {
        // proxy everything from frontend
        // that is why all api path on backend should begin with /api
        target: "http://localhost:8081",
      },
    },
    headers: {
      // typical header settings
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers":
        "X-Requested-With, content-type, Authorization",
    },
    allowedHosts: "all",
  },
  pluginOptions: {
    vuetify: {
      // https://github.com/vuetifyjs/vuetify-loader/tree/next/packages/vuetify-loader
    },
  },
});

const express = require("express");
const { json } = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const { ApolloServer } = require("apollo-server-express");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("./models/User");

const { typeDefs } = require("./schemas/typeDefs");
const { resolvers } = require("./schemas/resolvers");

const app = express();
const PORT = process.env.PORT || 5001;

// ✅ Middleware
app.use(helmet());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(mongoSanitize());

app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      connectSrc: ["'self'", "http://localhost:5173"],
    },
  })
);

// ✅ MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    startApolloServer(); // Start GraphQL server
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Apollo Server (GraphQL only)
async function startApolloServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: async ({ req, res }) => {
      let token = req.cookies.token;

      // ✅ Also check Authorization header (for Insomnia/Postman/etc.)
      if (!token && req.headers.authorization?.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
      }

      let user = null;
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          user = await User.findById(decoded._id); // Or just `user = decoded` if you're storing everything in token
        } catch (err) {
          console.error("JWT error:", err.message);
        }
      }

      return { user, req, res };
    }
  });

  await server.start();
  server.applyMiddleware({
    app,
    path: "/graphql",
    cors: false,
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 GraphQL endpoint at http://localhost:${PORT}${server.graphqlPath}`);
  });
}

import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from "@apollo/client";

import App from "./App.jsx";
import Homepage from "./pages/homepage.jsx";
import LoginSignup from "./pages/loginSignup.jsx";
import Profile from "./pages/profile.jsx";
import TeamDashboard from "./pages/TeamDashboard";

// Apollo Client configuration
const httpLink = createHttpLink({
  uri: "http://localhost:5001/graphql",
  credentials: "include", // include cookies with requests
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

// React Router configuration
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Homepage /> },
      { path: "login", element: <LoginSignup /> },
      { path: "profile", element: <Profile /> },
      { path: "/team-dashboard", element: <TeamDashboard /> }
      
      // Add additional routes as needed
      // { path: "*", element: <NotFound /> },
    ],
  },
]);

// Render the app
ReactDOM.createRoot(document.getElementById("root")).render(
  <ApolloProvider client={client}>
    <RouterProvider router={router} />
  </ApolloProvider>
);

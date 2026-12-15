# Diamond Sports Manager

Diamond Sports Manager is a full-stack web application designed to streamline baseball and softball team management, game preparation, and lineup organization for coaches and players. Coaches can manage team rosters, maintain player statistics, and create customized game lineups through an interactive interface. Players can view upcoming game assignments, fielding positions, batting orders, teammates, and player statistics.

Built using the MERN stack and GraphQL, Diamond Sports Manager aims to simplify team organization and improve access to game and player information through a user-friendly platform.

**Project Status:** Currently in development.

---

## Features

### Coach Features

- **Team & Roster Management**: Create a team and add, update, or remove players, including their jersey numbers, eligible fielding positions, and statistics.
- **Player Statistics Management**: Maintain batting averages, hits, home runs, and runs batted in (RBIs).
- **Player Account Onboarding**: Generate unique signup codes that allow players to register accounts linked to existing roster profiles.
- **Interactive Lineup Builder**: Assign players to defensive positions using a visual baseball field and configure the batting order through an interactive drag-and-drop interface.
- **Designated Hitter (DH) Support**: Configure designated hitter assignments independently of defensive positions.
- **Bench Management**: Automatically identify players who are not assigned to the lineup or defensive positions.
- **Game Lineup Management**: Create, save, view, edit, and delete lineups associated with specific game dates.

### Player Features

- **Player Registration**: Register an account using a unique signup code provided by a coach, linking the account to an existing player profile and team.
- **Personal Dashboard**: View individual player information, team affiliation, jersey number, eligible positions, and statistics.
- **Game Lineups**: View posted lineups, including upcoming game dates, assigned fielding positions, and batting orders.
- **Team Roster**: Explore teammates' profiles, jersey numbers, eligible positions, and statistics.
- **Roster Sorting**: Sort players by jersey number, batting average, hits, home runs, or RBIs.
- **Responsive Roster Display**: Navigate the team roster through a desktop card grid or a mobile-friendly carousel.

### General Features

- **User Authentication**: Registration, login, and logout functionality for coaches and players.
- **Role-Based Dashboards**: Dedicated interfaces and functionality for each user role.
- **Persistent Data Storage**: Store and retrieve user accounts, teams, player profiles, and game lineups.

---

## Technologies Used

### Frontend

- HTML, CSS, JavaScript
- React and React Router
- Apollo Client for GraphQL operations and client-side caching
- React Beautiful DnD for batting order configuration
- HTML Drag and Drop API for fielding position assignments
- React Select for player position selection

### Backend

- Node.js, Express.js
- Apollo Server and GraphQL for API development
- GraphQL Type JSON for dynamic position assignment data

### Database

- MongoDB for persistent data storage
- Mongoose for schema definitions, data modeling, and document relationships

### Security & Authentication

- JSON Web Tokens (JWT)
- bcrypt for password hashing
- Cookie Parser for processing authentication cookies
- Helmet for HTTP security headers and Content Security Policy
- CORS for cross-origin configuration
- Express Mongo Sanitize for request sanitization
- Node.js Crypto module for signup-code generation
- Dotenv for environment variable management

### Development Tools

- Git and GitHub for version control
- Vite for frontend development and builds
- Nodemon for automatic server restarts
- Concurrently for running the frontend and backend together

---

## Security & Data Integrity

- **Password Hashing**: Passwords are hashed using bcrypt before being stored in the database.
- **JWT Authentication**: Authentication uses signed JWTs and HTTP-only cookies configured with SameSite restrictions and the Secure attribute in production.
- **Role-Based Authorization**: Server-side checks restrict roster and lineup management operations to coaches.
- **Resource-Level Authorization**: Team ownership and player membership checks restrict access to team resources.
- **Signup-Code Protection**: Cryptographically generated signup codes link player accounts to existing roster entries. Codes are restricted to authorized coaches and removed after successful registration.
- **Environment Variables**: Database connection information and JWT signing secrets are configured outside the application source code.

---

## Project Structure

- **client/** - Frontend React application.
  - **public/** - Static images and application assets.
  - **src/**
    - **assets/** - Frontend assets.
    - **components/** - Reusable player management and lineup builder components.
      - **managePlayers.jsx** - Roster and player statistics management.
      - **manageLineups.jsx** - Interactive lineup builder and lineup management.
    - **pages/**
      - **homepage.jsx** - Application landing page.
      - **loginSignup.jsx** - Account registration and login.
      - **profile.jsx** - Coach dashboard.
      - **TeamDashboard.jsx** - Player dashboard, game lineups, and team roster.
    - **utils/** - GraphQL queries and mutations.
    - **App.jsx** - Root application component.
    - **main.jsx** - React entry point, routing, and Apollo Client configuration.
  - **vite.config.js** - Vite configuration.
  - **package.json** - Frontend dependencies and scripts.
- **server/** - Backend Express and GraphQL application.
  - **middleware/** - Authentication middleware.
  - **models/** - Mongoose schemas for users, teams, players, and lineups.
  - **schemas/**
    - **typeDefs.js** - GraphQL schema, queries, mutations, and input types.
    - **resolvers.js** - GraphQL resolvers and application logic.
  - **routes/** - Legacy REST API route files.
  - **index.js** - Server configuration, middleware, authentication context, and database connection.
  - **package.json** - Backend dependencies and scripts.
- **.gitignore** - Files and directories excluded from version control.
- **package.json** - Root dependencies and development scripts.
- **README.md** - Project documentation.

---

## Installation & Setup

### Prerequisites

- Node.js 20 or later (a supported LTS release is recommended)
- npm
- Git
- A local MongoDB instance or MongoDB Atlas database

### Installation

Clone the repository and install dependencies:

```sh
git clone https://github.com/ChelsR29/Diamond-Sports-Manager.git
cd Diamond-Sports-Manager
npm install
npm install --prefix client
npm install --prefix server
```

### Environment Variables

Create a `.env` file inside the `server/` directory with the following configuration:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signing_secret
PORT=5001
NODE_ENV=development
```

Replace the placeholder values with your own database connection string and a strong, randomly generated JWT signing secret. Do not commit your `.env` file or sensitive credentials to version control.

### Running the Application

From the root project directory, run:

```sh
npm run dev
```

- **Frontend**: http://localhost:5173
- **GraphQL API**: http://localhost:5001/graphql

---

## Screenshots

*Application screenshots will be updated as development continues.*

Here's a preview of the application thus far:

### Coach Dashboard

#### Dashboard Overview
![Coach Dashboard](client/src/assets/images/coach-dashboard.png)
*A centralized dashboard for coaches to access team information, manage player rosters, and organize game lineups.*

#### Lineup Management
![Lineup Manager](client/src/assets/images/manage-lineups.png)
*An interactive lineup builder featuring drag-and-drop functionality, fielding position assignments, batting order configuration, designated hitter support, and bench management.*

#### Player Management
![Player Manager](client/src/assets/images/manage-players.png)
*A roster management interface that allows coaches to add, edit, and remove players, manage individual statistics, and facilitate player account registration.*

### Player Dashboard

#### Dashboard Overview
![Player Dashboard](client/src/assets/images/player-dashboard.png)
*A personalized dashboard displaying individual player information, team affiliation, eligible fielding positions, and performance statistics.*

#### Game Lineups
![View Lineups](client/src/assets/images/view-lineups.png)
*An overview of upcoming game lineups, allowing players to view their assigned fielding positions, placement in the batting order, and overall lineup configuration.*

#### Team Roster
![View Team](client/src/assets/images/view-team.png)
*An interactive, sortable team roster displaying teammates, jersey numbers, eligible fielding positions, and individual player statistics.*

---

## Future Development

Potential areas for continued development include:

- Expanded game scheduling and team management functionality.
- Enhanced player statistics and performance visualization.
- Continued improvements to responsive design and accessibility.
- Expanded automated testing, server-side validation, and security controls.
- Preparation for production deployment.

---

## Contact

I'm open to connecting with other developers, collaborating on projects, or exploring new opportunities. Feel free to reach out through any of the following:

- **LinkedIn**: [My LinkedIn](https://www.linkedin.com/in/chelsea-ramdat)
- **GitHub**: [My GitHub](https://github.com/ChelsR29)
const { gql } = require("apollo-server-express");

const typeDefs = gql`
  type User {
    _id: ID!
    username: String!
    role: String!
    teamId: ID
    playerId: ID
    team: Team
  }

  type Team {
    _id: ID!
    name: String!
    coach: User!
    players: [Player!]!
  }

  type Player {
    _id: ID!
    name: String!
    number: String
    position: [String],
    battingAverage: String
    homeruns: Int
    hits: Int
    rbis: Int
    team: Team!
  }

  input PlayerInput {
    name: String!
    number: String
    position: [String!]
    battingAverage: String
    homeruns: Int
    hits: Int
    rbis: Int
    team: ID
  }


  type Lineup {
    _id: ID!
    name: String!
    team: ID!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    _id: ID!
    username: String!
    role: String!
    teamId: ID
  }

  type Query {
    me: User
    teams: [Team!]!
    team(id: ID!): Team
    teamPlayers(teamId: ID!): [Player!]!
    lineups(teamId: ID!): [Lineup!]!
  }

  type Mutation {
    login(username: String!, password: String!): AuthPayload!
    signup(
      username: String!
      password: String!
      role: String!
      teamId: ID
      playerName: String
    ): User!

    logout: Boolean!
    deleteAccount: Boolean!

    createTeam(name: String!): Team!
    addPlayer(teamId: ID!, input: PlayerInput!): Player!
    updatePlayer(id: ID!, input: PlayerInput!): Player
    deletePlayer(id: ID!): Boolean!
    addLineup(teamId: ID!, name: String!): Lineup!
    deleteLineup(id: ID!): Boolean!
  }
`;

module.exports = { typeDefs };


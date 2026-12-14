const { gql } = require("apollo-server-express");

const typeDefs = gql`
  scalar JSON

  type User {
    _id: ID!
    username: String!
    role: String!
    teamId: ID
    playerId: ID
    team: Team
    player: Player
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
    position: [String]
    battingAverage: String
    homeruns: Int
    hits: Int
    rbis: Int
    team: Team!

    # New fields for player account claiming
    user: User
    signupCode: String
    isClaimed: Boolean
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

  type BattingSlot {
    battingOrder: Int
    playerId: ID
    name: String
    battingRole: String
    fieldPosition: String
  }

  input BattingSlotInput {
    battingOrder: Int
    playerId: ID
    name: String
    battingRole: String
    fieldPosition: String
  }

  type Lineup {
    _id: ID!
    team: ID!
    gameDate: String!
    usesDH: Boolean
    battingLineup: [BattingSlot]
    positionAssignments: JSON
  }

  input LineupInput {
    team: ID!
    gameDate: String!
    usesDH: Boolean
    battingLineup: [BattingSlotInput]
    positionAssignments: JSON
  }

  type AuthPayload {
    token: String!
    _id: ID!
    username: String!
    role: String!
    teamId: ID
    playerId: ID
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
      signupCode: String
    ): User!

    logout: Boolean!
    deleteAccount: Boolean!

    createTeam(name: String!): Team!

    addPlayer(teamId: ID!, input: PlayerInput!): Player!
    updatePlayer(id: ID!, input: PlayerInput!): Player
    deletePlayer(id: ID!): Boolean!

    saveLineup(input: LineupInput!): Lineup!
    updateLineup(id: ID!, input: LineupInput!): Lineup!
    deleteLineup(id: ID!): Boolean!
  }
`;

module.exports = { typeDefs };

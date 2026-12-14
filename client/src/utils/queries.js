import { gql } from "@apollo/client";

export const GET_ME = gql`
  query GetMe {
    me {
      _id
      username
      role
      teamId
      team {
        _id
        name
      }
      playerId
    }
  }
`;

export const GET_TEAMS = gql`
  query GetTeams {
    teams {
      _id
      name
    }
  }
`;

export const GET_TEAM_PLAYERS = gql`
  query TeamPlayers($teamId: ID!) {
    teamPlayers(teamId: $teamId) {
      _id
      name
      number
      position
      battingAverage
      homeruns
      hits
      rbis
    }
  }
`;

export const GET_PLAYERS = gql`
  query GetPlayers($teamId: ID!) {
    team(id: $teamId) {
      _id
      name
      players {
        _id
        name
        number
        position
        battingAverage
        homeruns
        hits
        rbis
        signupCode
        isClaimed
      }
    }
  }
`;

export const GET_LINEUPS = gql`
  query GetLineups($teamId: ID!) {
    lineups(teamId: $teamId) {
      _id
      team
      gameDate
      usesDH
      battingLineup {
        battingOrder
        playerId
        name
        battingRole
        fieldPosition
      }
      positionAssignments
    }
  }
`;
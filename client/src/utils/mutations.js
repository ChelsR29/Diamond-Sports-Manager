import { gql } from "@apollo/client";

export const LOGIN = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      _id
      username
      role
      teamId
    }
  }
`;


export const SIGNUP = gql`
  mutation Signup($username: String!, $password: String!, $role: String!, $teamId: ID, $playerName: String) {
    signup(username: $username, password: $password, role: $role, teamId: $teamId, playerName: $playerName) {
      _id
      username
    }
  }
`;

export const CREATE_TEAM = gql`
  mutation CreateTeam($name: String!) {
    createTeam(name: $name) {
      _id
      name
    }
  }
`;

export const ADD_PLAYER = gql`
  mutation AddPlayer($teamId: ID!, $input: PlayerInput!) {
    addPlayer(teamId: $teamId, input: $input) {
      _id
      name
    }
  }
`;

export const UPDATE_PLAYER = gql`
  mutation UpdatePlayer($id: ID!, $input: PlayerInput!) {
    updatePlayer(id: $id, input: $input) {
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

export const DELETE_PLAYER = gql`
  mutation DeletePlayer($id: ID!) {
    deletePlayer(id: $id)
  }
`;

export const ADD_LINEUP = gql`
  mutation AddLineup($teamId: ID!, $name: String!) {
    addLineup(teamId: $teamId, name: $name) {
      _id
      name
      createdAt
    }
  }
`;

export const DELETE_LINEUP = gql`
  mutation DeleteLineup($id: ID!) {
    deleteLineup(id: $id)
  }
`;


export const LOGOUT = gql`
  mutation {
    logout
  }
`;

export const DELETE_ACCOUNT = gql`
  mutation {
    deleteAccount
  }
`;


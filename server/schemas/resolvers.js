const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const GraphQLJSON = require("graphql-type-json"); // ✅ added here

const User = require("../models/User");
const Team = require("../models/Team");
const Player = require("../models/Player");
const Lineup = require("../models/Lineup");

const resolvers = {
  JSON: GraphQLJSON,
  Query: {
    me: async (_, __, { user }) => {
      if (!user) throw new Error("Unauthorized");
      const foundUser = await User.findById(user._id);
      return foundUser;
    },

    teams: async () => {
      return await Team.find().populate("coach").populate("players");
    },

    team: async (_, { id }) => {
      return await Team.findById(id).populate("coach").populate("players");
    },

    teamPlayers: async (_, { teamId }) => {
      return await Player.find({ team: teamId });
    },

    lineups: async (_, { teamId }, context) => {
      const { user } = context;

      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can view lineups.");
      }

      const team = await Team.findById(teamId);
      if (!team || team.coach.toString() !== user._id.toString()) {
        throw new Error("Unauthorized.");
      }

      return Lineup.find({ team: teamId }).sort({ createdAt: -1 });
    },
  },

  Mutation: {
    login: async (_, { username, password }, { res }) => {
      const user = await User.findOne({ username });
      if (!user) throw new Error("User not found");

      const isMatch = await user.comparePassword(password); // assuming you're using bcrypt
      if (!isMatch) {
        throw new Error("Invalid password");
      }

      const token = jwt.sign(
        { _id: user._id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );


      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return {
        token,
        _id: user._id,
        username: user.username,
        role: user.role,
        teamId: user.teamId,
      };
    },

    signup: async (_, { username, password, role, teamId, playerName }, { res }) => {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        throw new Error("Username already exists");
      }

      if (role === "coach") {
        const newCoach = new User({ username, password, role });
        await newCoach.save();
        return newCoach;
      }

      if (role === "player") {
        if (!teamId || !playerName) {
          throw new Error("Team ID and player name are required");
        }

        const team = await Team.findById(teamId);
        if (!team) throw new Error("Team not found");

        const player = await Player.findOne({ name: playerName, team: teamId });
        if (!player) throw new Error("Player not found on this team");

        const newPlayer = new User({
          username,
          password,
          role,
          teamId,
        });

        await newPlayer.save();
        return newPlayer;
      }

      throw new Error("Invalid role");
    },

    logout: async (_, __, { res }) => {
      res.clearCookie("token", {
        httpOnly: true,
        sameSite: "Lax",
        secure: process.env.NODE_ENV === "production",
      });
      return true;
    },

    deleteAccount: async (_, __, { user, res }) => {
      if (!user) throw new Error("Unauthorized.");

      if (user.role === "coach") {
        const team = await Team.findOne({ coach: user._id });
        if (team) {
          await Player.deleteMany({ team: team._id });
          await Team.findByIdAndDelete(team._id);
        }
      }

      await User.findByIdAndDelete(user._id);

      res.clearCookie("token", {
        httpOnly: true,
        sameSite: "Lax",
        secure: process.env.NODE_ENV === "production",
      });

      return true;
    },

    createTeam: async (_, { name }, { user }) => {
      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can create teams.");
      }

      // Create and save team
      const team = new Team({ name, coach: user._id });
      await team.save();

      // Assign teamId to the user
      await User.findByIdAndUpdate(user._id, { teamId: team._id });

      // Populate coach and players on the saved team
      const populatedTeam = await Team.findById(team._id)
        .populate("coach")
        .populate("players");

      return populatedTeam;
    },

    addPlayer: async (_, { teamId, input }, { user }) => {
      if (!user || user.role !== "coach") throw new Error("Only coaches can add players.");

      const team = await Team.findById(teamId);
      if (!team) throw new Error("Team not found.");
      if (team.coach.toString() !== user._id.toString()) throw new Error("Unauthorized.");

      const player = new Player({ ...input, team: team._id });
      await player.save();

      team.players.push(player._id);
      await team.save();

      return player;
    },

    updatePlayer: async (_, { id, input }, { user }) => {
      if (!user || user.role !== "coach") throw new Error("Only coaches can update players.");

      const player = await Player.findById(id);
      if (!player) throw new Error("Player not found.");

      const team = await Team.findById(player.team);
      if (!team) throw new Error("Team not found.");
      if (team.coach.toString() !== user._id.toString()) throw new Error("Unauthorized.");

      const updated = await Player.findByIdAndUpdate(id, input, { new: true }).populate("team");
      if (!updated) throw new Error("Failed to update player.");

      return updated;
    },

    deletePlayer: async (_, { id }, { user }) => {

      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can delete players.");
      }

      try {
        const player = await Player.findById(id);
        if (!player) {
          throw new Error("Player not found.");
        }

        const team = await Team.findById(player.team);
        if (!team) {
          throw new Error("Team not found.");
        }

        if (team.coach.toString() !== user._id.toString()) {
          throw new Error("Unauthorized.");
        }

        await Player.findByIdAndDelete(id);

        team.players = team.players.filter((p) => p.toString() !== id);
        await team.save();

        console.log("✅ Successfully deleted player");
        return true;
      } catch (err) {
        console.error("❌ Caught error in deletePlayer resolver:", err);
        throw err;
      }
    },

    saveLineup: async (_, { input }, { user }) => {
      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can save lineups.");
      }

      const team = await Team.findById(input.team);
      if (!team || team.coach.toString() !== user._id.toString()) {
        throw new Error("Unauthorized.");
      }

      const existing = await Lineup.findOne({
        team: input.team,
        gameDate: input.gameDate,
      });

      if (existing) {
        throw new Error("A lineup already exists for this date.");
      }

      const newLineup = await Lineup.create({
        ...input,
      });

      return newLineup;
    },

    updateLineup: async (_, { id, input }, { user }) => {
      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can update lineups.");
      }

      const lineup = await Lineup.findById(id);
      if (!lineup) throw new Error("Lineup not found.");

      const team = await Team.findById(lineup.team);
      if (!team || team.coach.toString() !== user._id.toString()) {
        throw new Error("Unauthorized.");
      }

      lineup.gameDate = input.gameDate;
      lineup.usesDH = input.usesDH;
      lineup.battingLineup = input.battingLineup;
      lineup.positionAssignments = input.positionAssignments;

      await lineup.save();
      return lineup;
    },

    deleteLineup: async (_, { id }, { user }) => {
      if (!user || user.role !== "coach") throw new Error("Only coaches can delete lineups.");

      const lineup = await Lineup.findById(id);
      if (!lineup) throw new Error("Lineup not found.");

      const team = await Team.findById(lineup.team);
      if (!team || team.coach.toString() !== user._id.toString()) {
        throw new Error("Unauthorized.");
      }

      await Lineup.findByIdAndDelete(id);
      return true;
    },
  },

  User: {
    team: async (parent) => {
      if (!parent.teamId) return null;
      return await Team.findById(parent.teamId);
    },
  },
};



module.exports = { resolvers };

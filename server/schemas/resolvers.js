const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const GraphQLJSON = require("graphql-type-json");

const User = require("../models/User");
const Team = require("../models/Team");
const Player = require("../models/Player");
const Lineup = require("../models/Lineup");

const generateSignupCode = () => {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
};

const generateUniqueSignupCode = async () => {
  let signupCode;
  let existingPlayer;

  do {
    signupCode = generateSignupCode();
    existingPlayer = await Player.findOne({ signupCode });
  } while (existingPlayer);

  return signupCode;
};

// Normalize MongoDB ObjectIds and populated documents.
const idString = (value) => {
  return value == null ? null : String(value._id ?? value);
};

// Compare MongoDB document IDs.
const sameId = (a, b) => {
  return idString(a) !== null && idString(a) === idString(b);
};

// Verify that a user is authorized to access a team.
const requireTeamAccess = async (user, teamId) => {
  if (!user || !teamId) {
    throw new Error("Unauthorized.");
  }

  const team = await Team.findById(idString(teamId));

  if (!team) {
    throw new Error("Unauthorized.");
  }

  // Verify coach ownership.
  if (
    user.role === "coach" &&
    sameId(team.coach, user._id)
  ) {
    return team;
  }

  // Verify active player membership.
  if (
    user.role === "player" &&
    sameId(user.teamId, team._id) &&
    user.playerId
  ) {
    const membership = await Player.exists({
      _id: user.playerId,
      team: team._id,
      user: user._id,
      isClaimed: true,
    });

    if (membership) {
      return team;
    }
  }

  throw new Error("Unauthorized.");
};

const resolvers = {
  JSON: GraphQLJSON,
  Query: {
    me: async (_, __, { user }) => {
      if (!user) throw new Error("Unauthorized");

      const foundUser = await User.findById(user._id);
      return foundUser;
    },

    teams: async (_, __, { user }) => {
      if (!user) {
        throw new Error("Unauthorized.");
      }

      // Coaches can only retrieve teams they own.
      if (user.role === "coach") {
        return Team.find({ coach: user._id });
      }

      // Players can only retrieve their own team.
      if (user.role === "player") {
        return [await requireTeamAccess(user, user.teamId)];
      }

      throw new Error("Unauthorized.");
    },

    team: async (_, { id }, { user }) => {
      return requireTeamAccess(user, id);
    },

    teamPlayers: async (_, { teamId }, { user }) => {
      const team = await requireTeamAccess(user, teamId);

      return Player.find({ team: team._id });
    },

    lineups: async (_, { teamId }, { user }) => {
      const team = await requireTeamAccess(user, teamId);

      return Lineup.find({ team: team._id })
        .sort({ gameDate: -1 });
    },
  },

  Mutation: {
    login: async (_, { username, password }, { res }) => {
      const user = await User.findOne({ username });

      if (!user) {
        throw new Error("User not found");
      }

      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        throw new Error("Invalid password");
      }

      const token = jwt.sign(
        {
          _id: user._id,
          username: user.username,
          role: user.role,
          teamId: user.teamId,
          playerId: user.playerId,
        },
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
        playerId: user.playerId,
      };
    },

    signup: async (_, { username, password, role, signupCode }) => {
      const existingUser = await User.findOne({ username });

      if (existingUser) {
        throw new Error("Username already exists");
      }

      if (role === "coach") {
        const newCoach = new User({
          username,
          password,
          role,
        });

        await newCoach.save();

        return newCoach;
      }

      if (role === "player") {
        if (!signupCode) {
          throw new Error("A player signup code is required.");
        }

        const normalizedSignupCode = signupCode.trim().toUpperCase();

        const player = await Player.findOne({
          signupCode: normalizedSignupCode,
        });

        if (!player) {
          throw new Error("Invalid signup code.");
        }

        if (player.isClaimed || player.user) {
          throw new Error("This player has already created an account.");
        }

        const newPlayerUser = new User({
          username,
          password,
          role,
          teamId: player.team,
          playerId: player._id,
        });

        await newPlayerUser.save();

        player.user = newPlayerUser._id;
        player.isClaimed = true;

        // Use undefined instead of null so Mongo does not keep duplicate null values
        // in a unique sparse signupCode index.
        player.signupCode = undefined;

        await player.save();

        return newPlayerUser;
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
      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can add players.");
      }

      const team = await Team.findById(teamId);

      if (!team) {
        throw new Error("Team not found.");
      }

      if (team.coach.toString() !== user._id.toString()) {
        throw new Error("Unauthorized.");
      }

      const signupCode = await generateUniqueSignupCode();

      const player = new Player({
        ...input,
        team: team._id,
        signupCode,
        isClaimed: false,
      });

      await player.save();

      team.players.push(player._id);
      await team.save();

      return player;
    },

    updatePlayer: async (_, { id, input }, { user }) => {
    // Only authenticated coaches can update players.
      if (!user || user.role !== "coach") {
        throw new Error("Only coaches can update players.");
      }

      const player = await Player.findById(id);

      if (!player) {
        throw new Error("Player not found.");
      }

      const team = await Team.findById(player.team);

      if (!team) {
        throw new Error("Team not found.");
      }

      // Verify that the coach owns the player's team.
      if (!sameId(team.coach, user._id)) {
        throw new Error("Unauthorized.");
      }

      // Explicitly allow only editable player fields.
      const {
        name,
        number,
        position,
        battingAverage,
        homeruns,
        hits,
        rbis,
      } = input;

      // Exclude fields that were not provided.
      const changes = Object.fromEntries(
        Object.entries({
          name,
          number,
          position,
          battingAverage,
          homeruns,
          hits,
          rbis,
        }).filter(([, value]) => value !== undefined)
      );

      const updated = await Player.findOneAndUpdate(
        {
          _id: id,
          team: team._id,
        },
        {
          $set: changes,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!updated) {
        throw new Error("Failed to update player.");
      }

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
    team: async (parent, _, { user }) => {
      // Users can retrieve their own team relationship.
      if (
        !user ||
        !sameId(parent._id, user._id) ||
        !parent.teamId
      ) {
        return null;
      }

      return requireTeamAccess(user, parent.teamId);
    },

    player: async (parent, _, { user }) => {
      // Users can retrieve their own linked player profile.
      if (
        !user ||
        !sameId(parent._id, user._id) ||
        !parent.playerId
      ) {
        return null;
      }

      const team = await requireTeamAccess(
        user,
        parent.teamId
      );

      return Player.findOne({
        _id: parent.playerId,
        team: team._id,
        user: user._id,
      });
    },
  },

  Team: {
    players: async (parent, _, { user }) => {
      const team = await requireTeamAccess(
        user,
        parent._id
      );

      return Player.find({ team: team._id });
    },

    coach: async (parent, _, { user }) => {
      const team = await requireTeamAccess(
        user,
        parent._id
      );

      return User.findById(idString(team.coach));
    },
  },

  Player: {
    team: async (parent, _, { user }) => {
      return requireTeamAccess(user, parent.team);
    },

    user: async (parent, _, { user }) => {
      if (!user || !parent.user) {
        return null;
      }

      const team = await requireTeamAccess(
        user,
        parent.team
      );

      const isOwnAccount = sameId(
        parent.user,
        user._id
      );

      const isOwningCoach =
        user.role === "coach" &&
        sameId(team.coach, user._id);

      if (!isOwnAccount && !isOwningCoach) {
        return null;
      }

      return User.findById(idString(parent.user));
    },

    signupCode: async (parent, _, { user }) => {
      if (!user || user.role !== "coach") {
        return null;
      }

      if (!parent.team || parent.isClaimed || parent.user) {
        return null;
      }

      const team = await Team.findById(
        idString(parent.team)
      );

      if (!team || !sameId(team.coach, user._id)) {
        return null;
      }

      return parent.signupCode ?? null;
    },
  },
};



module.exports = { resolvers };

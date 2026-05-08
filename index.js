import express from "express";
import getData from "./api/user.js";
import dailyGift from "./api/daily.js";

const app = express();
const PORT = 3000;
const DEFAULT_COUNTRY = "IN";

/**
 * GET /user/:userId
 * Returns player stats including nickname, rank, level, and a link to claim daily rewards.
 */
app.get("/user/:userId", (req, res) => {
  const { userId } = req.params;

  getData(userId, DEFAULT_COUNTRY)
    .then((result) => {
      // Handle successful user data retrieval
      if (result.success) {
        const userProfile = result.data.result;
        const userData = {
          success: true,
          nickname: userProfile.nickname,
          pic: userProfile.picUrl,
          countryCode: userProfile.country,
          countryId: userProfile.countryId,
          shortId: userProfile.shortId,
          level: {
            current: userProfile.level,
            image: userProfile.customLevelImageUrl,
          },
          rank: {
            class: userProfile.rankClass,
            multiplayerRank: userProfile.customReadableMpRank,
            image: userProfile.customMpRankImageUrl,
            rating: userProfile.rating,
          },
          // Generate claim endpoint URL for this user
          dailyGift: `${req.protocol}://${req.get("host")}/claim/${userId}`,
        };
        return res.json(userData);
      }

      // Handle user not found
      if (!result.data?.result) {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      // Handle other failures
      return res.status(500).json({
        success: false,
        error: result.error || "Failed to retrieve user data",
      });
    })
    .catch((error) => {
      console.error("Error in /user/:userId endpoint:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    });
});

/**
 * GET /claim/:userId
 * Claims the daily free reward for a specified user
 */
app.get("/claim/:userId", (req, res) => {
  const { userId } = req.params;

  dailyGift(userId, DEFAULT_COUNTRY)
    .then((result) => {
      res.json(result);
    })
    .catch((error) => {
      console.error("Error in /claim/:userId endpoint:", error);
      res.status(500).json({
        success: false,
        error: "Failed to claim daily reward",
      });
    });
});
//add a root / redited to https://github.com/Harry260/codm-api
app.get("/", (req, res) => {
  res.redirect("https://github.com/Harry260/codm-api");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

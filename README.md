# Call of Duty: Mobile API (Unofficial)

A lightweight unofficial API for accessing Call of Duty: Mobile player information and claiming the Daily Secret Cache reward by reverse engineering the official CODM webstore APIs.

## Base URL

```
https://callofdutymobile.vercel.app/
```

## Endpoints

This API provides two endpoints: `/user` for retrieving user information and `/claim` for claiming the daily gift.

### 1. Get User Data

**Endpoint:** `GET /user/<Nickname>` or `GET /user/<UID>`

Retrieves player profile information based on nickname or UID.

#### Example Response

```json
{
  "success": true,
  "data": {
    "type": "SUCCESS",
    "result": 0,
    "countryId": 840,
    "level": 178,
    "customLevelImageUrl": "https://cdn1.codashop.com/S/content/webstore/codm/images/icon_playerlevel.png",
    "nickname": "ShadowHex",
    "picUrl": "https://randomuser.me/api/portraits/men/42.jpg",
    "rankClass": 24,
    "customReadableMpRank": "Grand Master IV",
    "customMpRankImageUrl": "https://cdn1.codashop.com/S/content/webstore/codm/images/icon_pvp_ranking_5_rating_4.png",
    "rating": 6421,
    "shortId": "XZ9KPL",
    "country": "US"
  }
}
```

#### Response Fields

| Field                  | Description                                 |
| ---------------------- | ------------------------------------------- |
| `type`                 | API response status                         |
| `countryId`            | Country identifier (internal)               |
| `level`                | Player level                                |
| `customLevelImageUrl`  | Player level icon URL                       |
| `nickname`             | Player nickname                             |
| `picUrl`               | Player avatar URL                           |
| `rankClass`            | Internal MP rank class                      |
| `customReadableMpRank` | Human-readable MP rank                      |
| `customMpRankImageUrl` | Rank icon image URL                         |
| `rating`               | Ranked MP rating                            |
| `shortId`              | CODM internal ID                            |
| `country`              | Country code (e.g., "US" for United States) |

### 2. Claim Daily Gift

**Endpoint:** `GET /claim/<Nickname>` or `GET /claim/<UID>`

Claims the daily secret cache reward for the specified player.

#### Example Response

```json
{
  "success": true,
  "message": "Daily reward claimed successfully",
  "userProfile": {
    "userId": "8WTJCP",
    "country": "IN",
    "nickname": "Nyx8080"
  }
}
```

## Known Issues

- Daily gift may not work in some regions.
- Sometimes an Epic cache is claimed when a Legendary cache is available.

---

<p align="center">
 <b>Unofficial API - Use at your own risk.</b> This project is intended for educational and development purposes only and this api is not affiliated with Call of Duty: Mobile. Made with ❤️ by
          <a href="https://github.com/harry260" target="_blank">Harry</a>
        </p>

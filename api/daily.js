import { randomUUID } from "crypto";
import getData from "./user.js";

// Generate a unique device identifier for API requests
const deviceId = randomUUID();
const GRAPHQL_ENDPOINT = "https://api-sa.codashop.com/spring/api/graphql";
const CLAIM_ENDPOINT = "https://order-sa.codashop.com/claim-freebie-reward";
const STORE_REFERRER = "https://store.callofdutymobile.com/";
const SHOP_LANG = "en_in";
const WHITELABEL_ID = 1;
const LVT_ID = 11347;
const SKU_ID = "com.activision.callofduty.weekotov2_1e_0_0";
const PRICING_SCHEME = "freebie";
const GVT_ID = 494;
const VOUCHER_TYPE_ID = 347;
const VOUCHER_TYPE_NAME = "CALL_OF_DUTY_MOBILE_WL";
const CHECKOUT_ID = "fe1e32c7-2b43-4ea0-8d90-a514f590aeb8";

/**
 * Orchestrates the reward claim process for a user.
 * Validates input and delegates to the claim reward function.
 *
 * @param {string} userId - The user's short ID
 * @param {string} country - The user's country code
 * @returns {Promise<Object>} Response object with success status and claim result
 */
async function claimRewardSequence(userId = "", country = "IN") {
  // Validate that we have a valid user ID before attempting to claim
  if (!userId) {
    console.error("Cannot claim reward: missing user ID");
    return {
      success: false,
      error: "Invalid user ID provided",
    };
  }

  return await claimReward(userId, country);
}

/**
 * Executes the actual reward claim process.
 * Fetches SKU information from the GraphQL API, extracts the free denomination token,
 * and submits a claim request to the reward system.
 *
 * @param {string} userId - The user's short ID
 * @param {string} country - The user's country code
 * @returns {Promise<Object>} Response object indicating success or failure of the claim
 */
async function claimReward(userId = "", country = "IN") {
  try {
    // Step 1: Fetch SKU information via GraphQL
    const skuResponse = await fetch(GRAPHQL_ENDPOINT, {
      headers: {
        accept: "*/*,application/json",
        "accept-language": "en-US,en;q=0.9",
        "content-type": "application/json",
      },
      referrer: STORE_REFERRER,
      referrerPolicy: "strict-origin-when-cross-origin",
      body: JSON.stringify({
        operationName: "GetDynamicSkuInfo",
        variables: {
          deviceId,
          whitelabelId: WHITELABEL_ID,
          userId,
          serverId: "",
          characterId: "",
          worldId: "",
          lvtId: LVT_ID,
          shopLang: SHOP_LANG,
        },
        extensions: {
          clientLibrary: {
            name: "@apollo/client",
            version: "4.0.9",
          },
        },
        query: `query GetDynamicSkuInfo($shopLang: String!, $lvtId: Int!, $serverId: String, $userId: String, $worldId: String, $characterId: String, $deviceId: String, $whitelabelId: Int) {
  getDynamicSkuInfo(
    shopLang: $shopLang
    serverId: $serverId
    lvtId: $lvtId
    userId: $userId
    worldId: $worldId
    characterId: $characterId
    deviceId: $deviceId
    whitelabelId: $whitelabelId
  ) {
    denominationCategories {
      title
      imageUrl
      description
      id
      level
      name
      parentId
      subTitle
      sortOrder
      __typename
    }
    denominationGroups {
      tags
      dynamicSkuToken
      denomCategoryId
      denomDetailsImageUrl
      denomDetailsTitle
      denomImageUrl
      bannerImageUrl
      isHighlighted
      displayId
      displayText
      skuTitle
      skuSubTitle
      flashSalePromoDetail {
        promoUsage
        promoEndDate
        __typename
      }
      hasStock
      isVariableDenom
      isPopular
      isLuckyDraw
      originalSku
      sortOrderId
      status
      strikethroughPrice
      strikethroughPriceBeforeTax
      voucherId
      webStoreExclusive
      isPackage
      pricePoints {
        bestdeal
        hasDiscount
        discountAmount
        id
        isEnabled
        isVariablePrice
        price {
          amount
          currency
          __typename
        }
        priceBeforeTax {
          amount
          currency
          __typename
        }
        publisherPrice
        pricePointDynamicSkuToken
        pricingEngineToken
        paymentChannel {
          displayName
          id
          imageUrl
          infoMessages {
            icon
            text
            __typename
          }
          isMno
          isPromotion
          promotionText
          sortOrder
          status
          statusMessage
          tagline
          tutorialLabel
          tutorialType
          tutorialURL
          minPrice
          __typename
        }
        __typename
      }
      pricingScheme
      endTime
      userLimit
      userLimitRefreshRate
      userLimitRefreshType
      userLimitRefreshTime
      userLimitRemaining
      userRedemption {
        limit
        refreshDate
        claimUrlEndpoint
        __typename
      }
      promoId
      statusSubtype
      loyaltyPointsAcquiredAmount
      loyaltyPointsConsumptionPrice
      __typename
    }
    promoDetails {
      promoId
      promoCode
      tagReference
      statusCode
      statusMessage
      claimUrlEndpoint
      limit {
        limit
        refreshRate
        limitRemaining
        limitRefreshTime
        __typename
      }
      __typename
    }
    __typename
  }
}`,
      }),
      method: "POST",
      mode: "cors",
      credentials: "omit",
    });

    // Handle GraphQL endpoint errors
    if (!skuResponse.ok) {
      const errorText = await skuResponse.text();
      console.error(
        "GraphQL endpoint returned error:",
        skuResponse.status,
        errorText,
      );
      return {
        success: false,
        error: errorText,
      };
    }

    const skuData = await skuResponse.json();
    const dynamicSkuToken = getDailyGiftDynamicSkuToken(skuData);

    // Validate that we obtained a valid token
    if (!dynamicSkuToken) {
      console.error("Failed to extract dynamic SKU token from response");
      return {
        success: false,
        error: "Unable to retrieve reward information",
      };
    }

    // Step 2: Submit the claim request to the reward endpoint
    const claimResponse = await fetch(CLAIM_ENDPOINT, {
      headers: {
        accept: "application/json, text/plain, */*",
        "accept-language": "en-US,en;q=0.9",
        "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      referrer: STORE_REFERRER,
      referrerPolicy: "strict-origin-when-cross-origin",
      body: new URLSearchParams({
        shopLang: SHOP_LANG.toUpperCase(),
        "user.userId": userId,
        "user.zoneId": "",
        checkoutId: CHECKOUT_ID,
        dynamicSkuToken,
        status: "1",
        lvtId: LVT_ID.toString(),
        skuId: SKU_ID,
        pricingScheme: PRICING_SCHEME,
        gvtId: GVT_ID.toString(),
        voucherTypeId: VOUCHER_TYPE_ID.toString(),
        voucherTypeName: VOUCHER_TYPE_NAME,
        callOrderAPI: "false",
      }).toString(),
      method: "POST",
      mode: "cors",
      credentials: "omit",
    });

    // Handle claim endpoint errors
    if (!claimResponse.ok) {
      const errorText = await claimResponse.text();
      console.error(
        "Claim endpoint returned error:",
        claimResponse.status,
        errorText,
      );
      return {
        success: false,
        error: errorText,
      };
    }

    const responseData = await claimResponse.text();
    return {
      success: true,
      data: responseData,
    };
  } catch (error) {
    console.error("Request failed:", error.message);
    return {
      success: false,
      error: "Failed to process reward claim",
    };
  }
}

/**
 * Extracts the dynamic SKU token for the free daily reward.
 * Searches through denomination groups to find the one with a price amount of 0.0 (free).
 *
 * @param {Object} data - The GraphQL response containing denomination information
 * @returns {string|null} The dynamic SKU token for the free reward, or null if not found
 */
function getDailyGiftDynamicSkuToken(data) {
  // Validate the response structure
  if (
    !data ||
    !data.data ||
    !data.data.getDynamicSkuInfo ||
    !data.data.getDynamicSkuInfo.denominationGroups
  ) {
    console.error("Invalid GraphQL response structure");
    return null;
  }

  const denominationGroups = data.data.getDynamicSkuInfo.denominationGroups;

  // Find the denomination with zero cost (free reward)
  const freeDenomination = denominationGroups.find(
    (denom) =>
      denom.pricePoints &&
      denom.pricePoints.some(
        (pricePoint) => pricePoint.price && pricePoint.price.amount === "0.0",
      ),
  );

  if (freeDenomination) {
    return freeDenomination.dynamicSkuToken;
  }

  console.warn("Free denomination (price = 0.0) not found in response");
  return null;
}

/**
 * Main entry point for the daily gift claiming workflow.
 * Retrieves user data first, then attempts to claim the daily reward.
 *
 * @param {string} userId - The user's unique identifier
 * @param {string} country - The user's country code
 * @returns {Promise<Object>} Response containing claim status and user profile data
 */
async function dailyGift(userId = "", country = "IN") {
  return getData(userId, country)
    .then(async (userDataResponse) => {
      // Check if user data retrieval was successful
      if (!userDataResponse.success) {
        return {
          success: false,
          error: userDataResponse.error,
        };
      }

      const userProfile = userDataResponse.data.result;
      const userShortId = userProfile.shortId;
      const userCountry = userProfile.country;

      // Attempt to claim the daily reward
      const claimResult = await claimRewardSequence(userShortId, userCountry);

      // Return claim status along with user profile data
      return {
        success: claimResult.success,
        ...(claimResult.success
          ? { message: "Daily reward claimed successfully" }
          : { error: claimResult.error }),
        userProfile: {
          userId: userShortId,
          country: userCountry,
          nickname: userProfile.nickname,
        },
      };
    })
    .catch((error) => {
      console.error("Error in daily gift workflow:", error);
      return {
        success: false,
        error: "Failed to process daily gift claim",
      };
    });
}

export default dailyGift;

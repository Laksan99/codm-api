import { randomUUID } from "crypto";

// Generate a unique device identifier for API requests
const deviceId = randomUUID();
const CODASHOP_VALIDATE_URL = "https://order-sg.codashop.com/validate";
const VOUCHER_TYPE = "CALL_OF_DUTY_MOBILE_WL";
const WHITE_LABEL_ID = "1";

/**
 * Fetches user profile data from the Call of Duty Mobile API.
 *
 * This function makes a POST request to validation endpoint to retrieve
 * player information including rank, level, and other profile details.
 * It handles automatic country code redirection when needed.
 *
 * @param {string} userId - The user's unique identifier in Call of Duty Mobile
 * @param {string} country - The country code (ISO 3166-1 alpha-2 format)
 * @returns {Promise<Object>} Response object with success flag and either data or error message
 */
async function getData(userId = "", country = "IN") {
  try {
    const response = await fetch(CODASHOP_VALIDATE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        country,
        voucherTypeName: VOUCHER_TYPE,
        whiteLabelId: WHITE_LABEL_ID,
        deviceId,
        userId,
      }),
    });

    // Handle HTTP errors
    if (!response.ok) {
      const errorText = await response.text();
      console.error("API returned HTTP error:", response.status, errorText);
      return { success: false, error: errorText };
    }

    const data = await response.json();

    // Handle country code redirect
    if (data.errorCode === -200) {
      console.log(`Redirecting to country: ${data.homeBaseCountry2Name}`);
      return await getData(userId, data.homeBaseCountry2Name);
    }

    // Handle API-level failures
    if (data.success === false) {
      return {
        success: false,
        error: data.errorMessage || "User data validation failed",
      };
    }

    data.result.country = country;
    return { success: true, data };
  } catch (error) {
    console.error("Network request failed:", error.message);
    return {
      success: false,
      error: "Network request failed",
    };
  }
}

export default getData;

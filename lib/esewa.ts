import crypto from "crypto";

export const ESEWA_CONFIG = {
    PRODUCT_CODE: process.env.NEXT_PUBLIC_ESEWA_PRODUCT_CODE || "EPAYTEST",
    SECRET_KEY: process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q", // UAT Secret Key
    GATEWAY_URL: process.env.NEXT_PUBLIC_ESEWA_GATEWAY_URL || "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
    STATUS_CHECK_URL: process.env.NEXT_PUBLIC_ESEWA_STATUS_CHECK_URL || "https://rc.esewa.com.np/api/epay/transaction/status/",
};

/**
 * Generates eSewa signature (HMAC-SHA256)
 * @param message The string formed by concatenating total_amount, transaction_uuid, and product_code
 * @returns Base64 encoded signature
 */
export function generateEsewaSignature(message: string): string {
    const hmac = crypto.createHmac("sha256", ESEWA_CONFIG.SECRET_KEY);
    hmac.update(message);
    const hash = hmac.digest("base64");
    return hash;
}

/**
 * Verifies eSewa signature from callback response
 * @param decodedResponse Decoded response body from eSewa
 * @returns boolean
 */
export function verifyEsewaSignature(decodedResponse: any): boolean {
    const { signed_field_names, signature } = decodedResponse;
    const fields = signed_field_names.split(",");
    
    // Construct the message string in the same order as signed_field_names
    const message = fields
        .map((field: string) => `${field}=${decodedResponse[field]}`)
        .join(",");

    const generatedSignature = generateEsewaSignature(message);
    return generatedSignature === signature;
}

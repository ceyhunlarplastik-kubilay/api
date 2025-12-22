export interface ParsedRawCode {
    productKey: string;        // "10.11"
    categoryCode: string;      // "10"
    seriesNumber: string;      // "11"
    supplierCode: string;      // "C"
    versionCode: string;       // "V1"
    measurementCodes: string[]; // ["1"] | ["14"] | ["M4"] | ["1","14"]
}

export function parseRawCode(rawCode: string): ParsedRawCode {
    if (!rawCode || typeof rawCode !== "string") {
        throw new Error("rawCode must be a non-empty string");
    }

    const parts = rawCode.split(".");
    // 10.11.C.V1.1 => min 5 parça
    if (parts.length < 5) {
        throw new Error("Invalid product code format. Expected: 10.11.C.V1.1");
    }

    const [categoryCode, seriesNumber, supplierCode, versionCode, ...measurementCodes] = parts;

    if (!categoryCode || !seriesNumber || !supplierCode || !versionCode) {
        throw new Error("Invalid product code format");
    }

    if (!measurementCodes.length) {
        throw new Error("At least one measurement code is required");
    }

    return {
        productKey: `${categoryCode}.${seriesNumber}`,
        categoryCode,
        seriesNumber,
        supplierCode,
        versionCode,
        measurementCodes,
    };
}

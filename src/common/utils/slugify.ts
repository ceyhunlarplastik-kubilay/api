import slugifyLib from "slugify";

export function slugify(text: string) {
    return slugifyLib(text, {
        lower: true,
        strict: true,   // özel karakterleri at
        locale: "tr",   // ç, ğ, ı → düzgün dönüşür
        trim: true,
    });
}

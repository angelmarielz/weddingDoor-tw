import { customAlphabet } from "nanoid";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";

export const newEditToken = customAlphabet(alphabet, 22);
export const newViewToken = customAlphabet(alphabet, 22);
export const newMemberToken = customAlphabet(alphabet, 20);
export const newRsvpToken = customAlphabet(alphabet, 14);
export const newSlug = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 10);

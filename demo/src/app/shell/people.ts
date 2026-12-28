/** Who may sit at the computer of the workshop; their names and roles are in the dictionary `entry`. */
export const PEOPLE = ["owner", "dispatcher", "master"] as const;

export type Person = (typeof PEOPLE)[number];

/** Every answer is shown as a file in one folder. */
export const FOLDER = "crystal";

export const fileName = (id: string) => `${id}.json`;

export const filePath = (id: string) => `${FOLDER}/${fileName(id)}`;

/** Results from Crystal's resume, for the Numbers window. */
export const NUMBERS = [
  { company: "CoreWeave", figure: "70%+", caption: "cut from POC approval time" },
  {
    company: "Stripe",
    figure: "$2.3B+",
    caption: "in processing volume enabled by reactivating stalled Link users",
  },
  { company: "Coda", figure: "~10%", caption: "lift in affiliate signups" },
] as const;

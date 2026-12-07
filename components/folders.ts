/** Every answer is shown as a file in one folder. */
export const FOLDER = "crystal";

export const fileName = (id: string) => `${id}.json`;

export const filePath = (id: string) => `${FOLDER}/${fileName(id)}`;


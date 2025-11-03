
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // The result is a data URL (e.g., "data:image/jpeg;base64,...").
      // We only need the base64 part, so we split by the comma and take the second part.
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

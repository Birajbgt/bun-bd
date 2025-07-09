import * as fs from "fs";
import * as path from "path";

/**
 * Reads an XML file from a common root directory and returns its content as a string
 * @param filename Name of the XML file (e.g. 'lowFare.xml')
 * @returns Promise<string>
 */
export const readXmlFileAsString = (filename: string): Promise<string> => {
  // Adjust the root directory as needed
  const rootDir = path.join(__dirname, "../xml"); // Example: common XML folder
  const filePath = path.join(rootDir, filename);

  return new Promise((resolve, reject) => {
    fs.readFile(filePath, "utf8", (err, data) => {
      if (err) {
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
        reject(`Error reading XML file: ${err.message}`);
      } else {
        resolve(data);
      }
    });
  });
};

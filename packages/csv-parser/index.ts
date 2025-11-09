import { parse } from "csv-parse";
import fs from "fs";
import { orderBy } from "lodash";
import path from "path";
import { unzip } from "./zip";

const [_node, _script, dataPathRelativeToProjectRoot] = process.argv;

type MetaData = {
  columns: {
    key: string;
    label: string;
  }[];
  filename: string;
};

const main = async () => {
  await new Promise<void>((resolve, reject) => {
    const absoluteDirectoryPath = path.resolve(
      "../..",
      dataPathRelativeToProjectRoot
    );
    const metaContent = fs.readFileSync(
      path.join(absoluteDirectoryPath, "meta.json"),
      "utf-8"
    );
    const meta = JSON.parse(metaContent) as MetaData;

    const filePath = unzip(absoluteDirectoryPath, meta.filename);

    const parser = fs
      .createReadStream(filePath)
      .pipe(parse({ columns: true }));

    const collection: object[] = [];

    parser.on("data", (record) => {
      const row = meta.columns.reduce((acc, column) => {
        return {
          ...acc,
          [column.key]: record[column.label],
        };
      }, {});

      collection.push(row);
    });

    parser.on("end", () => {
      const orderedCollection = orderBy(collection, "accountId");
      const output = JSON.stringify(orderedCollection);

      fs.writeFileSync(path.join(absoluteDirectoryPath, "output.json"), output);

      resolve();
    });

    parser.on("error", (err) => {
      reject(err);
    });
  });
};

main();

import fs from "node:fs";
import { parse } from "csv-parse";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { randomUUID } from 'node:crypto' 
import { Database } from './database.js'

// Caminho absoluto do CSV com base neste módulo
const __filename = fileURLToPath(new URL("../tasks.csv", import.meta.url));

const processFile = async () => {
  const records = [];

   const parser = fs.createReadStream(`${__filename}`).pipe(
    parse({
      columns: true, // usa cabeçalhos do CSV
      trim: true,
    }),
  )

  for await (const record of parser) {
    // work with each record
    records.push(record);
  }
  return records
};

(async () => {
  const records = await processFile();

  const database = await new Database();
  await database.load(); // carrega antes de usar
  
  for (const row of records) {
    const task = {
      id: randomUUID(),
      title: row.title,
      description: row.description,
      completed_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    //console.log("Inserindo:", task);

    database.insert("tasks", task); 
    }
  }
)();
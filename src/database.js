import fs from 'node:fs/promises';

const databasePath = new URL('../db.json', import.meta.url);

export class Database {
  // # --> torna a propriedade privada, não acessível fora da classe
  #database = {}

/*
  constructor() {
    fs.readFile(databasePath, 'utf-8')
      .then(data => {
        this.#database = JSON.parse(data)
      })
      .catch(() => {
        this.#persist()
      })
  }

   #persist() {
    fs.writeFile(databasePath, JSON.stringify(this.#database))
  }
 */

  async load() {
    try {
      const data = await fs.readFile(databasePath, 'utf-8');
      this.#database = JSON.parse(data);
    } catch {
      await this.#persist();
    }
  }

  async #persist() {
    await fs.writeFile(databasePath, JSON.stringify(this.#database, null, 2));
  }  



  select(table, search) {
    //const data = this.#database[table] ?? []
    let data = this.#database[table] ?? []

    if (search) {
      data = data.filter(row => {
        return Object.entries(search).some(([key, value]) => {
          return row[key].toLowerCase().includes(value.toLowerCase())
        })
      })
    }

    return data
  }

  selectById(table, id) {
    const data = this.#database[table] ?? []
    
    // encontra o registro cujo id seja igual ao informado
    const row = data.find(item => item.id === id)

    return row ?? null
  }

  insert(table, data) {
    if (Array.isArray(this.#database[table])) {
      this.#database[table].push(data)
    } else {
      this.#database[table] = [data]
    }

    this.#persist()
    
    return data
  }

  update(table, id, data) {
    const rowIndex = this.#database[table].findIndex(row => row.id === id)

    if (rowIndex > -1) {
      this.#database[table][rowIndex] = {id, ...data}
      this.#persist()
    }
  }

  delete(table, id) {
    const rowIndex = this.#database[table].findIndex(row => row.id === id)

    if (rowIndex > -1) {
      this.#database[table].splice(rowIndex, 1)
      this.#persist()
    }
  }
}
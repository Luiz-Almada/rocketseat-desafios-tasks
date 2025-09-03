import { randomUUID } from 'node:crypto' 
import { Database } from './database.js'

const database = new Database();
await database.load(); // garante que carregou antes do servidor começar

import { buildRoutePath } from './utils/build-route-path.js'

export const routes = [
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {

      if (!req.body.hasOwnProperty('title')) {
        return res.writeHead(400).end(JSON.stringify({ error: 'Missing required property: title'}))
      }

      if (!req.body.hasOwnProperty('description')) {
        return res.writeHead(400).end(JSON.stringify({ error: 'Missing required property: description'}))
      }

      const { title, description, completed_at } = req.body;

      const task ={
        id: randomUUID(),
        title,
        description,
        completed_at: null,
        created_at: new Date(),
        updated_at: new Date(),
      };  

      database.insert('tasks', task)

      return res.writeHead(201).end()
    }
  },
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { search } = req.query

      const tasks = database.select('tasks', search ? {
        title: search,
        description: search
      } : null);

      return res.end(JSON.stringify(tasks));
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {

      if (!req.body.hasOwnProperty('title')) {
        return res.writeHead(400).end(JSON.stringify({ error: 'Missing required property: title'}))
      }

      if (!req.body.hasOwnProperty('description')) {
        return res.writeHead(400).end(JSON.stringify({ error: 'Missing required property: description'}))
      }

      const { id } = req.params

      // Procura a task
      const task = database.selectById('tasks', id) // retorna null se não encontrar

      // Verifica se a task existe
      if (!task) {
        res.statusCode = 404
        return res.end(JSON.stringify({ message: 'Record not found' }))
      }

      const data = req.body

      // Atualiza campos
      database.update('tasks', id, {
        title: data.title,
        description: data.description,
        completed_at: task.completed_at, // mantém o valor atual
        created_at: task.created_at, // mantém o valor atual
        updated_at: new Date() // atualiza a data de atualização
      })

      return res.writeHead(204).end() 
    }
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params

      // Procura a task
      const task = database.selectById('tasks', id) // retorna null se não encontrar

      // Verifica se a task existe
      if (!task) {
        res.statusCode = 404
        return res.end(JSON.stringify({ message: 'Record not found' }))
      }

      // Delete a task
      database.delete('tasks', id)

      return res.writeHead(204).end()
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
      const { id } = req.params

      // Procura a task
      const task = database.selectById('tasks', id) // retorna null se não encontrar

      // Verifica se a task existe
      if (!task) {
        res.statusCode = 404
        return res.end(JSON.stringify({ message: 'Record not found' }))
      }

      // Atualiza campos
      task.completed_at = task.completed_at ? null : new Date() // alterna entre completar e descompletar
      task.updated_at = new Date()

      return res.writeHead(204).end() 
    }
  }

]
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000' })

export const startWorkflow = (item, budget) =>
  api.post('/start-workflow', { item, budget })

export const getWorkflow = (id) =>
  api.get(`/workflow/${id}`)

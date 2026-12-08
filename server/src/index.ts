import { createApp } from './app'
import { env } from './config/env'

const app = createApp()

app.listen(env.port, () => {
  console.log(`API kører på http://localhost:${env.port} (${env.nodeEnv})`)
})

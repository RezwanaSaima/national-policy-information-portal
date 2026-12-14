import { searchRoutes }   from './search.js'
import { documentRoutes } from './documents.js'
import { ministryRoutes } from './ministries.js'
import { categoryRoutes } from './categories.js'
import { statsRoutes }    from './stats.js'
import { adminRoutes }    from './admin.js'
import { authRoutes }     from './auth.js'
import { voiceRoutes }    from './voice.js'

export async function v1Routes(app) {
  await app.register(authRoutes)
  await app.register(searchRoutes)
  await app.register(voiceRoutes)
  await app.register(documentRoutes)
  await app.register(ministryRoutes)
  await app.register(categoryRoutes)
  await app.register(statsRoutes)
  await app.register(adminRoutes)
}

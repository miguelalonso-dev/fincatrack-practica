import { app } from './app.js'

// El puerto: el que diga la variable PORT o, si no hay, el 3000
const PUERTO = Number(process.env.PORT ?? 3000)

// Arranca el servidor y se queda escuchando peticiones
app.listen(PUERTO, () => {
  console.log(`Servidor de FincaTrack en http://localhost:${PUERTO}`)
})
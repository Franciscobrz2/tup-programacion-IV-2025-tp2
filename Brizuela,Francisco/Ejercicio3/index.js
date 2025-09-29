import express from "express"
import conectarDB from "../Ejercicio1/db.js"
import alumnosRouter from "./alumnos/alumnos.js";
import materiasRouter from "./materias/materias.js"
import notasRouter from "./notas/notas.js"

conectarDB();

const app = express();
const port = 3000;

// Para interpretar body como JSON
app.use(express.json());

app.use("/api/alumnos", alumnosRouter);
app.use("/api/materias", materiasRouter);
app.use("/api/notas",notasRouter)

app.get("/", (_, res) => {
  res.send("Hola mundo!");
});

app.use((req,res) => {
  res.status(404).json({
    succes: false,
    message: `404 Not Found. Recurso (${req.method} ${req.hostname}${req.path})no encontrado`
  })
})


app.listen(port, () => {
  console.log(`La aplicación esta funcionando en el puerto ${port} \n Ejercicio 3`);
});
import express from "express"
import conectarDB from "../Ejercicio1/db.js"
import tareasRouter from "./tareas/tareas.js";
import completadaRouter from "./completadas/completadas.js"

conectarDB();

const app = express();
const port = 3000;

// Para interpretar body como JSON
app.use(express.json());

app.use("/api/tareas", tareasRouter);
app.use("/api/completadas", completadaRouter);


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
  console.log(`La aplicación esta funcionando en el puerto ${port} \n Ejercicio 2`);
});
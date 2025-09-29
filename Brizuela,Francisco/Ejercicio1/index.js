import express from "express"
import conectarDB from "./db.js"
import calculosRouter from "./calculos.js";

conectarDB();

const app = express();
const port = 3000;

// Para interpretar body como JSON
app.use(express.json());

app.use("/api/calculos", calculosRouter);

app.get("/", (_, res) => {
  res.send("Hola mundo!");
});

app.get("/api", (req, res) => {
  res.send("GET /calculos\nPOST /calculos\nPUT /calculos ");
})

app.use((req,res) => {
  res.status(404).json({
    succes: false,
    message: `404 Not Found. Recurso (${req.method} ${req.hostname}${req.path})no encontrado`
  })
})

app.listen(port, () => {
  console.log(`La aplicación esta funcionando en el puerto ${port} \n Ejercicio 1`);
});
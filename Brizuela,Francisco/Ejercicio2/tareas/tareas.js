import { db } from "../../Ejercicio1/db.js";
import express from "express";
import { body, query } from "express-validator";
import { validationId, verificarValidaciones } from "../../middleware/validarId_VerificarValidaciones.js";


const router = express.Router();

const mapeoBoolean =  (tareas) =>{
    return tareas.map( c => (
        {... c,
        tarea: c.tarea
        , completada: c.completada.toLocaleLowerCase().includes("si")? 
        true : false}  
    ))
}


const validarQuery = [
    query('filtro').toLowerCase().trim()
        .isIn(['si','no','1','2']).withMessage('Solo se puede filtrar por si,1(completada) o no,2(no completada).').optional()
]
router.get("/", validarQuery, verificarValidaciones,async(req,res) => {
    console.log(req.query.filtro)
    
    const filtro = req.query.filtro? req.query.filtro
    .toLocaleLowerCase().trim().replaceAll(" ","") : false

    let parametro 
    let sql = `
        SELECT
            t.nombre AS tarea,
            c.nombre AS completada
        FROM tareas t
        JOIN completadas c ON t.completada_id = c.id
    `
    if(filtro === "1" || filtro === "2"){
        console.log("esIdDe",filtro)
        sql += ` WHERE completada_id = ?`   
        parametro = filtro
    }else if(filtro){
        sql += `WHERE c.nombre LIKE ?`
        parametro = `%${filtro}%`
    }
    console.log(sql)
    const [tareas] = await db.execute(sql,!parametro? null:[parametro])
   
    
    res.json({
        success: true,
        tareas: mapeoBoolean(tareas)
    })
})

router.get("/:id", validarQuery, verificarValidaciones,async(req,res) => {
    console.log(req.query.filtro)
    const id = Number(req.params.id)
    const filtro = req.query.filtro? req.query.filtro
    .toLocaleLowerCase().trim() : false

    let parametro 
    let sql = `
        SELECT
            t.nombre AS tarea,
            c.nombre AS completada
        FROM tareas t
        JOIN completadas c ON t.completada_id = c.id
    `
    if(filtro === "1" || filtro === "2"){
        console.log("esIdDe",filtro)
        sql += ` WHERE completada_id = ?`   
        parametro = filtro
    }else if(filtro){
        sql += `WHERE c.nombre LIKE ?`
        parametro = `%${filtro}%`
    }
   
    sql += 'WHERE id = ?'
    console.log(sql)

    const [tareas] = await db.execute(sql,!parametro? null:[parametro,id])
    
    res.json({
        success: true,
        tareas: mapeoBoolean(tareas)
    })
})


const valoresPermitidos = [
    "true",
    "si",
    "completada",
    "completa",
    "terminada",
    "finalizada",

    "false",
    "no",
    "no completada",
    "no completa",
    "no finalizada",
    "no terminada",
    "no se termino",
    "falta",
    "en proceso"
] 
//permitir hasta cierto numero
for(let i = 1; i <= 5 ; i++){
    valoresPermitidos.push(String(i))
}

const validarBody = [
    body('tarea').trim().replace(" ","")
        .notEmpty().withMessage('La tarea no puede estar vacia.')
        .isAlpha('es-ES',{ignore: " "}).withMessage('La tarea debe ser una cadena alfabetica.')
        .custom(async(tarea) =>{
            console.log(tarea)
            const [tareas] = await db.execute("SELECT * FROM tareas WHERE nombre = ?",[tarea])
            if(tareas.length > 0){
                throw new Error(`La tarea ${tarea} ya existe.`)
            }
        }),
    body('completada').toLowerCase().trim().replace("  ","")
        .notEmpty().withMessage('Debe decir si esta completada o no.')
        .custom(async(completada) => {
            //si no es un numero salta el proceso
            if(isNaN(completada)){
                return 
            }

            const [buscar] = await db.execute(
                "SELECT * FROM completadas"
            )
            console.log(buscar)
            const [existeId] = await db.execute(
                "SELECT id FROM completadas WHERE id = ?",
                [completada]
            )
            const losId = buscar.reduce((acc,element) =>(
                acc += ` Para ${element.nombre}: ${element.id}`
            ),"")
            if(existeId.length === 0){
                throw new Error(`${losId}`)
            }
            
        })
        // permite hasta el numero del for
        .isIn(valoresPermitidos).withMessage(`Se debe asignar con los de ${valoresPermitidos.join(", ")}.`)
]

router.post("/", validarBody, verificarValidaciones, async(req,res) => {

    const tarea = req.body.tarea.trim().replaceAll("  ","")
    let completada = req.body.completada

    console.log("completada->", completada)

    //1er paso lo busca el si o no u otra cosa y trae el id
    const [buscar] = await db.execute(
       "SELECT * FROM completadas"
    )
    //2do paso hacer un objeto con el nombre como propiedad y el valor es el id del mismo
    const esIdDe = buscar.reduce((acc,elemento) => (
        acc = {...acc, [elemento.nombre.toLocaleLowerCase().replaceAll(" ","")]: elemento.id}
    ),{})
    console.log(esIdDe)
    
    //3er paso hecerlo objeto y asignarle el valor de la clave foranea
    const reduceValores= valoresPermitidos.reduce((acc,elemento) => {
        let valor = esIdDe.si
        const elementoLimpio = elemento.toLocaleLowerCase().trim().replaceAll(" ","") 
        if(["falta", "false", "enproceso", String(esIdDe.no)].includes(elementoLimpio) ||
            elemento.includes("no")
        ){
            valor = esIdDe.no
        } 
        acc = {...acc,[elementoLimpio]: valor}
        return acc
    },{})

    console.log(reduceValores)
    if (!typeof completada === "string"){
        console.log("pasa por aca",true)
        completada = completada == esIdDe.si ||  completada == esIdDe.si ?
        Number(completada) : completada === esIdDe.si ? esIdDe.si : esIdDe.no
    }else{
        completada = reduceValores[completada.toLocaleLowerCase().trim().replaceAll(" ","")]
    }

    let sqlTarea = `
        INSERT INTO tareas (nombre, completada_id) VALUE(?, ?)
    `
    if(completada === undefined){
        return res.status(400).json({
            success: false,
            message: "Error al crear tarea." 
        })
    }
    const [tareas] = await db.execute(sqlTarea,[tarea, completada])

    if(tareas.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Error al crear tarea."
        })
    }
    res.status(201).json({
        success: true,
        data: {id:tareas.insertId, tarea: tarea, completada: completada}
    })
})

//hacer POST para completada
router.put("/:id", validationId, validarBody, verificarValidaciones, async (req, res) => {

    const tarea = req.body.tarea.trim().replaceAll("  ","")
    let completada = req.body.completada

     const [buscar] = await db.execute(
       "SELECT * FROM completadas"
    )
    //2do paso hacer un objeto con el nombre como propiedad y el valor es el id del mismo
    const esIdDe = buscar.reduce((acc,elemento) => (
        acc = {...acc, [elemento.nombre.toLocaleLowerCase().replaceAll(" ","")]: elemento.id}
    ),{})
    console.log(esIdDe)
    
    //3er paso hecerlo objeto y asignarle el valor de la clave foranea
    const reduceValores= valoresPermitidos.reduce((acc,elemento) => {
        let valor = esIdDe.si
        const elementoLimpio = elemento.toLocaleLowerCase().trim().replaceAll(" ","") 
        if(["falta", "false", "enproceso", String(esIdDe.no)].includes(elementoLimpio) ||
            elemento.includes("no")
        ){
            valor = esIdDe.no
        } 
        acc = {...acc,[elementoLimpio]: valor}
        return acc
    },{})

    if (typeof completada === "string"){
        completada = completada === "1" || completada === "2" ? 
        Number(completada) : reduceValores[completada.toLocaleLowerCase().trim().replaceAll(" ","")]
    }else{
        completada = completada == 1 ? 1 : 2
    }

    let sqlTarea = `
        INSERT INTO tareas (nombre, completada_id) VALUE(?, ?)
    `
    if(completada === undefined){
        return res.status(400).json({
            succes: false,
            message: "Error al crear tarea." 
        })
    }
    const [tareas] = await db.execute(sqlTarea,[tarea, completada])

    if(tareas.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de completadas no encontrado."
        })
    }
    res.status(201).json({
        success: true,
        data: {id, tarea: tarea, completada: completada}
    })
 
})

router.delete("/:id", validationId, verificarValidaciones, async (req,res) => {
    const id = Number(req.params.id)

    const [tareas] = await db.execute(
        "DELETE FROM tareas WHERE id = ?",
        [id]
    )

    if(tareas.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de tareas no encontrado.",
        })
    }

    res.json({
        success: true,
        message: "Tarea eliminada con exito.",
        id
    })
})

export default router;
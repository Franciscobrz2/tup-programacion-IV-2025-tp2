import { db } from "../../Ejercicio1/db.js";
import express from "express";
import { body } from "express-validator";
import { validationId, verificarValidaciones } from "../../middleware/validarId_VerificarValidaciones.js";

const router = express.Router();

router.get("/", async(_,res) => {

    let sql = `
    SELECT  
        a.id,
        a.nombre,
        m.nombre AS materia,
        n.nota1,
        n.nota2,
        n.nota3
    FROM alumnos a 
    JOIN notas n ON a.notas_id= n.id
	JOIN materias m ON n.materia_id = m.id
    `
    const [alumnos] = await db.execute(sql) 
    
    if(alumnos.length < 1){
        return res.json({
            success: false,
            message: "Error al obtener alumnos"
        })
    }
    
    res.json({
        success: true,
        alumnos
    })
})

router.get("/:id",validationId, verificarValidaciones, async(req,res) => {

    const id = Number(req.params.id)
    let sql = `
    SELECT  
        a.id,
        a.nombre,
        m.nombre AS materia,
        n.nota1,
        n.nota2,
        n.nota3
    FROM alumnos a 
    JOIN notas n ON a.notas_id= n.id
	JOIN materias m ON n.materia_id = m.id
    WHERE a.id = ? 
    `
    const [alumnos] = await db.execute(sql, [id]) 
    
    if(alumnos.length < 1){
        return res.status(404).json({
            success: false,
            message: "No existe el alumno con ese ID."
        })
    }
    
    res.json({
        success: true,
        alumnos
    })
})

const validarBody = [
    body('nombre', 'Error en nombre')
        .isAlpha('es-ES',{ignore: " "}).withMessage('El nombre no puede estar vacio y debe ser alfabetico.'),
    body('materia_id', 'Error en materia_id')
        .isInt({min:1}).withMessage('La materia debe ser un numero entero positivo.')
        .custom(async(materia_id, {req})=>{
            const [existe] = await db.execute(
                `
                SELECT 
                    a.nombre,
                    n.materia_id
                FROM alumnos a
                JOIN notas n ON a.notas_id = n.id
                WHERE a.nombre = ? AND n.materia_id = ? 
                `,
                [ req.body.nombre, materia_id]
            )
            if(existe.length > 0){
                throw new Error("El alumno ya existe en la materia.")
            }

        }),
    body('nota1')
        .isFloat({min: 0.1, max: 10}).withMessage('Las notas deben cumplir la escala del 0 a 10.'),
    body('nota2')
        .isFloat({min: 0.1, max: 10}).withMessage('Las notas deben cumplir la escala del 0 a 10.'),
    body('nota3')
        .isFloat({min: 0.1, max: 10}).withMessage('Las notas deben cumplir la escala del 0 a 10.')
]

router.post("/notas/materias",validarBody, verificarValidaciones, async(req,res) => {
    
    const {nombre} = req.body
    const materia_id = Number(req.body.materia_id)
    const nota1 = Number(req.body.nota1)
    const nota2 = Number(req.body.nota2)
    const nota3 = Number(req.body.nota3)

    const [notas] = await db.execute(
        "INSERT INTO notas (nota1, nota2, nota3, materia_id) VALUE(?, ?, ?, ?)",
        [nota1, nota2, nota3, materia_id]
    )

    if(notas.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Error al crear notas"
        })
    }
    const idNotas = notas.insertId

    const [alumno] = await db.execute(
        "INSERT INTO alumnos (nombre, notas_id) VALUE(?, ?)",
        [nombre, idNotas]
    )

    if(alumno.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Erro al crear alumno"
        })
    }

    res.status(201).json({
        success: true,
        data: {id: alumno.insertId, nombre, materia_id, nota1, nota2, nota3}
    })
})

const validarBodyEspecifico = [validarBody[0], 
    body('notas_id')
        .isInt({min: 1}).withMessage('El id de la nota debe ser un numero entero positivo.')
      
]
//si el cliente ya sabe las notas de esa materia
router.post("/",validarBodyEspecifico, verificarValidaciones, async(req,res) => {
    
    const { nombre } = req.body
    const notas_id = Number(req.body.notas_id)

    const [materia] = await db.execute(
        "SELECT materia_id FROM notas WHERE id = ?",
        [notas_id]
    )

    if (materia.length === 0) {
        return res.status(400).json({
            success: false,
            message: "El id de notas no existe"
        })
    }
    const idMateria = materia[0].materia_id

    const [existe] = await db.execute(
        `
        SELECT 1
        FROM alumnos a
        JOIN notas n ON a.notas_id = n.id
        WHERE a.nombre = ? 
          AND n.materia_id = ?
        LIMIT 1
        `,
        [nombre, idMateria]
    )

    if (existe.length > 0) {
        return res.status(400).json({
            success: false,
            message: "El alumno ya existe en la materia."
        })
    }
    
    const [alumno] = await db.execute(
        "INSERT INTO alumnos (nombre, notas_id) VALUE(?, ?)",
        [nombre, notas_id]
    )

    if(alumno.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Erro al crear alumno"
        })
    }

    res.status(201).json({
        success: true,
        data: {id: alumno.insertId, notas_id}
    })
})

router.put("/:id", validarBodyEspecifico, validationId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id) 
    const {nombre} = req.body
    const notas_id = Number(req.body.notas_id)
    
    const [materia] = await db.execute(
        "SELECT materia_id FROM notas WHERE id = ?",
        [notas_id]
    )

    if (materia.length === 0) {
        return res.status(400).json({
            success: false,
            message: "El id de notas no existe"
        })
    }
    const idMateria = materia[0].materia_id

    const [existe] = await db.execute(
        `
        SELECT 1
        FROM alumnos a
        JOIN notas n ON a.notas_id = n.id
        WHERE a.nombre = ? 
          AND n.materia_id = ?
        LIMIT 1
        `,
        [nombre, idMateria]
    )

    if (existe.length > 0) {
        return res.status(400).json({
            success: false,
            message: "El alumno ya existe en la materia."
        })
    }

    const [alumno] = await db.execute(
        "UPDATE alumnos SET nombre = ?, notas_id = ? WHERE id = ? ",
        [nombre, notas_id, id]
    )

    if(alumno.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Alumno no encontrado ID fuera de rango."
        })
    }
    res.status(200).json({
        success: true,
        message: "Alumno modificado con exito.",
        data: {id, nombre, notas_id}
    })
})

router.delete("/:id", validationId, verificarValidaciones, async (req,res) =>{

    const id = Number(req.params.id) 

    const [alumno] = await db.execute(
        "DELETE FROM alumnos WHERE id = ?",
        [id]
    )

    if(alumno.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de alumno no encontrado."
        })
    }

    res.status(200).json({
        success: true,
        message: "Alumno eliminado con exito.",
        id
    })
})

export default router;
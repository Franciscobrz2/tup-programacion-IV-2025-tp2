import { db } from "../../Ejercicio1/db.js";
import express from "express";
import { body } from "express-validator";
import { validationId, verificarValidaciones } from "../../middleware/validarId_VerificarValidaciones.js";


const router = express.Router();


router.get("/", async (_,res) =>{


    const [materias] = await db.execute(
        "SELECT * FROM materias"
    )

    if(materias.length < 0){
        return res.json({
            success: false,
            message: "No existen materias aun."
        })
    }

    res.status(201).json({
        success: true,
        data: materias
    })
})

router.get("/:id", validationId, verificarValidaciones, async (req,res) =>{

    const id = Number(req.params.id) 

    const [materias] = await db.execute(
        "SELECT * FROM materias WHERE id = ?",
        [id]
    )

    if(materias.length < 0){
        return res.json({
            success: false,
            message: "No existe materias con ese id."
        })
    }

    res.status(201).json({
        success: true,
        data: materias
    })
})

const validarMateria =[ 
    body('materia')
        .isAlpha('es-ES',{ignore: " "}).withMessage("El nombre de la materia debe ser una cadena alfabetica.")
        .custom(async(materia)=>{
            const [existe] = await db.execute(
                "SELECT * FROM materias WHERE nombre = ?",
                [materia]
            )
            if(existe.length > 0){
                throw new Error('La materia "'+materia+'" ya existe. Selecciona la materia.')
            }
        })
]

router.post("/", validarMateria, verificarValidaciones, async (req,res) =>{
    const materia = req.body.materia.replaceAll(" ","")

    const [result] = await db.execute(
        "INSERT INTO materias (nombre) VALUE(?)",
        [materia]
    )

    if(result.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Error al crear materia"
        })
    }

    res.status(201).json({
        success: true,
        data: {id: materia.insertId, materia}
    })
})

router.put("/:id", validationId, validarMateria, verificarValidaciones, async (req,res) =>{
    const id = Number(req.params.id) 
    const materia = req.body.materia.trim().replaceAll("  ","")

    
    const [result] = await db.execute(
        "UPDATE materias SET nombre = ? WHERE id = ?",
        [materia, id]
    )

    if(result.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de materia no encontrada."
        })
    }

    res.status(201).json({
        success: true,
        message: "Materia modificada con exito.",
        data: {id, materia}
    })
})



router.delete("/:id", validationId, verificarValidaciones, async (req,res) =>{

    const id = Number(req.params.id) 

    const [materias] = await db.execute(
        "DELETE FROM materias WHERE id = ?",
        [id]
    )

    if(materias.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de materia no encontrada."
        })
    }

    res.status(200).json({
        success: true,
        message: "Materia eliminada con exito.",
        id
    })
})


export default router
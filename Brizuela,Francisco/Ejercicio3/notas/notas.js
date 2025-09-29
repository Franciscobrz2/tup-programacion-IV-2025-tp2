import { db } from "../../Ejercicio1/db.js";
import express from "express";
import { body } from "express-validator";
import { validationId, verificarValidaciones } from "../../middleware/validarId_VerificarValidaciones.js";


const router = express.Router();

router.get("/", async (_,res) =>{

    const [notas] = await db.execute(
        "SELECT * FROM notas"
    )

    if(notas.length < 0){
        return res.json({
            success: false,
            message: "No existen notas aun."
        })
    }

    res.status(201).json({
        success: true,
        data: notas
    })
})

router.get("/:id", validationId, verificarValidaciones, async (req,res) =>{
    const id = Number(req.params.id) 

    const [notas] = await db.execute(
        "SELECT * FROM notas WHERE id = ?",
        [id]
    )

    if(notas.length < 0){
        return res.status(404).json({
            success: false,
            message: "No se encontraron notas con ese id."
        })
    }

    res.status(201).json({
        success: true,
        data: notas
    })
})

const validarNotas =[ 
    body('nota1')
        .isFloat({min: 0.1, max: 10}).withMessage("Las notas deben cumplir la escala del 0 a 10."),
    body('nota2')
        .isFloat({min: 0.1, max: 10}).withMessage("Las notas deben cumplir la escala del 0 a 10."),
    body('nota3')
        .isFloat({min: 0.1, max: 10}).withMessage("Las notas deben cumplir la escala del 0 a 10."),
    body('materia_id')
        .isInt({min: 1}).withMessage("El id de la materia debe ser un numero positivo"),
]

router.post("/", validarNotas, verificarValidaciones, async (req,res) =>{
    const nota1 = Number(req.body.nota1)
    const nota2 = Number(req.body.nota2)
    const nota3 = Number(req.body.nota3)
    const materia_id = Number(req.body.materia_id)

    const [result] = await db.execute(
        "INSERT INTO notas (nota1, nota2, nota3, materia_id) VALUE(?, ?, ?, ?)",
        [nota1, nota2, nota3, materia_id]
    )

    if(result.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Error al crear notas"
        })
    }

    res.status(201).json({
        success: true,
        data: {id: result.insertId, nota1, nota2, nota3, materia_id}
    })
})


router.put("/:id", validationId,validarNotas, verificarValidaciones, async (req,res) =>{
    
    const id = Number(req.params.id) 
    const nota1 = Number(req.body.nota1)
    const nota2 = Number(req.body.nota2)
    const nota3 = Number(req.body.nota3)
    const materia_id = Number(req.body.materia_id)


    const [result] = await db.execute(
        "UPDATE notas SET nota1 = ?, nota2 = ?, nota3 = ?, materia_id = ? WHERE id = ?",
        [nota1, nota2, nota3, materia_id, id]
    )

    if(result.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de notas no encontrada."
        })
    }

    res.status(201).json({
        success: true,
        data: {id, nota1, nota2, nota3, materia_id}
    })
})



router.delete("/:id", validationId, verificarValidaciones, async (req,res) =>{

    const id = Number(req.params.id) 

    const [notas] = await db.execute(
        "DELETE FROM notas WHERE id = ?",
        [id]
    )

    if(notas.affectedRows ===  0){
        return res.status(404).json({
            success: false,
            message: "Id de notas no encontrada."
        })
    }

    res.status(200).json({
        success: true,
        message: "Nota eliminada con exito",
        id
    })
})

export default router
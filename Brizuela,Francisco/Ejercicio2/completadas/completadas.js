import { db } from "../../Ejercicio1/db.js";
import express from "express";
import { body } from "express-validator";
import { validationId, verificarValidaciones } from "../../middleware/validarId_VerificarValidaciones.js";


const router = express.Router();

router.get("/", async (_,res) =>{

    const [completadas] = await db.execute(
        "SELECT * FROM completadas"
    )
    if(completadas.length < 0){
        return res.json({
            success: false,
            message: "No existen completadas aun."
        })
    }

    res.status(201).json({
        success: true,
        data: completadas
    })
})

router.get("/:id", validationId, verificarValidaciones, async (req,res) =>{
    const id = Number(req.params.id) 

    const [completadas] = await db.execute(
        "SELECT * FROM completadas WHERE id = ?",
        [id]
    )

    if(completadas.length === 0){
        return res.status(404).json({
            success: false,
            message: "No se encontraron completadas con ese id."
        })
    }

    res.status(201).json({
        success: true,
        data: completadas
    })
})

const validarCompletadas =[ 
    body('completada')
        .isAlpha('es-ES').withMessage("El campo debe contener solo letras")
        .custom(async (completada,{res}) => {
            const [existe] = await db.execute(
                "SELECT * FROM completadas WHERE nombre = ?",
                [completada]
            )   
            console.log(existe)
            if(existe.length > 0 || existe.length >= 5){
                throw new Error("Ya existe "+completada+" en la base de datos y solo se puede crear hasta 5")
            }
        }),
    
]

router.post("/", validarCompletadas, verificarValidaciones, async (req,res) =>{
    const completadas = req.body.completada

    const [result] = await db.execute(
        "INSERT INTO completadas (nombre) VALUE(?)",
        [completadas]
    )

    if(result.affectedRows === 0){
        return res.status(500).json({
            success: false,
            message: "Error al crear completadas"
        })
    }

    res.status(201).json({
        success: true,
        data: {id: result.insertId, completadas}
    })
})


router.put("/:id", validationId, validarCompletadas, verificarValidaciones, async (req,res) =>{
    const id = Number(req.params.id) 
    const completadas = req.body.completada

    const [result] = await db.execute(
        "UPDATE completadas SET nombre = ? WHERE id = ?",
        [completadas, id]
    )

    if(result.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Id de completadas no encontrado."
        })
    }

    res.status(200).json({
        success: true,
        data: {id, completadas}
        
    })
})



router.delete("/:id", validationId, verificarValidaciones, async (_,res) =>{

    const id = Number(req.params.id) 

    const [completadas] = await db.execute(
        "DELETE FROM completadas WHERE id = ?",
        [id]
    )

    if(completadas.affectedRows ===  0){
        return res.status(404).json({
            success: false,
            message: "Id de completadas no encontrado."
        })
    }

    res.status(200).json({
        success: true,
        message: "Completadas eliminada con exito",
        id
    })
})

export default router
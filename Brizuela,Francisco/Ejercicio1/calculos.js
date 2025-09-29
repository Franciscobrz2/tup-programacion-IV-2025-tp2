import { db } from "./db.js";
import express from "express";
import { body } from "express-validator";
import { validationId ,verificarValidaciones } from "../middleware/validarId_VerificarValidaciones.js";
const router = express.Router();

router.get("/", async(_,res) => {
    const [calculos] = await db.execute("SELECT * FROM calculos")

    if(calculos.length < 0){
        return res.json({
            success: false,
            message: "No existen Calculos aun."
        })
    }

    res.status(200).json({succes: true, calculos})
})


router.get("/:id", validationId, verificarValidaciones,async(req,res) => {
    const id = Number(req.params.id)
    const [calculos] = await db.execute(
        "SELECT * FROM calculos WHERE id = ?",
        [id]
    )

    if(calculos.length < 0){
        return res.json({
            success: false,
            message: "No existen Calculos aun."
        })
    }
    
    res.status(200).json({succes: true, calculos})
})

const validateBody =[
    body('base')
        .notEmpty().withMessage('La base no debe estar vacia.')
        .isFloat({ min: 0.01, max:9999 }).withMessage('La base debe ser un numero positivo y no puede exceder los 4 digitos.'),
    body('altura')
        .notEmpty().withMessage('La altura no debe estar vacia.')
        .isFloat({ min: 0.01, max:9999 }).withMessage('La altura debe ser un numero positivo y no puede exceder los 4 digitos.'),
]

router.post("/",validateBody, verificarValidaciones,async (req,res) => {
    const base = Number(req.body.base)
    const altura = Number(req.body.altura)

    let perimetro
    const superficie = base * altura
    if(base === altura){
        perimetro = altura * 4
    }else{
        perimetro = (base + altura) * 2
    }
    
    const sql = 
    "INSERT INTO "+
        "calculos "+
    "(base, altura, superficie, perimetro) "+
    "VALUES(?, ?, ?, ?)"

    const [calculos] = await db.execute(sql,
        [base, altura, superficie, perimetro]
    )

    if(calculos.affectedRows === 0){
        return res.status(500).json({
            succes: false,
            message: "Error al crear calculos."
        })
    }

    res.status(201).json({
        succes: true,
        message: "Calculo creado con exito",
        data: {id: calculos.insertId, base, altura, superficie, perimetro, superficie}
    })

})

router.put("/:id", validateBody, validationId, verificarValidaciones, async (req,res) => {
    const id = Number(req.params.id)
    const base = Number(req.body.base)
    const altura = Number(req.body.altura)

    console.log(base, altura)
    let perimetro
    const superficie = base * altura
    if(base === altura){
        perimetro = base * 4
    }else{
        perimetro = (base + altura) * 2
    }

    const sql = 
    "UPDATE "
        +"calculos SET "+
    "base = ?, "+
    "altura = ?, "+
    "superficie = ?, "+
    "perimetro = ? "+
    "WHERE id = ?"
    const [calculos] = await db.execute(sql,
        [base, altura, superficie, perimetro, id]
    )

    if(calculos.affectedRows === 0){
        return res.status(404).json({
            success: false,
            message: "Calculo no encontrado ID fuera de rango."
        })
    }

    res.status(200).json({
        succes: true,
        message: "Calculo modificado con exito",
        data: {id, base, altura, superficie, perimetro, superficie}
    })
})

router.delete("/:id", validationId, verificarValidaciones, async (req,res) => {
    const id = Number(req.params.id)
    
    const [calculos] = await db.execute(
        "DELETE FROM calculos WHERE id = ?",
        [id]
    )

    if(calculos.affectedRows ===  0){
        return res.status(404).json({
            success: false,
            message: "Id de completadas no encontrado.."
        })
    }

    res.status(200).json({
        succes: true,
        message: "Calculo eliminado con exito.",
        id
    })
})

export default router;
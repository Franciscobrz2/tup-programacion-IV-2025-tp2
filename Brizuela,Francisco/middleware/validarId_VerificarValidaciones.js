import {validationResult, param} from "express-validator"

export const verificarValidaciones = (req,res,next) => {
    const validacion = validationResult(req)
    if(!validacion.isEmpty()){
        return res.status(400).json({
            success: false, 
            errors: validacion.array() })
    }
    next()
}


export const validationId = [param('id').isInt({min: 1}).withMessage("El id debe ser un numero positivo")]



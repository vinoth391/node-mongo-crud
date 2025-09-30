import jwt from 'jsonwebtoken'

/**
 * 
 * @param {import ("express").Request} req
 * @param {import ("express").Response} res
 * @param {import ("express").NextFunction} next
 */
export const authMiddleware = (req, res, next) => {
    try {
        const tokenheader = req.header["authorization"]

        if (!tokenheader) {
            return next()
        }

        if (!tokenheader.startsWith("Bearer ")) {
            return res.status(400).json({error: 'Authentication header must start with Bearer '})
        }

        const token = tokenheader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();

    } catch (error) {
        next()
    }
}

export const ensureAuthenticated = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'You must be authenticated to access this'});
    }

    next();
}
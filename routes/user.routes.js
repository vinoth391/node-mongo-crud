import express from 'express'
import {User} from '../models/user.model.js'
import {randomBytes, createHmac} from 'crypto'
import jwt from 'jsonwebtoken'
import {ensureAuthenticated} from '../middlewares/auth.middleware.js'
const router = express.Router();

router.patch('/',ensureAuthenticated, async (req, res) =>{
    const { name } = req.body;

    await User.findByIdAndUpdate(req.user_id, { name });

    return res.json({ status: 'success' });
})

router.post('/signup', async (req, res ) => {
    const { name, email, Password} = req.body;

    const existingUser = await User.findOne({ 
        email 
    });

    if (existingUser) {
        return res.status(400).json({ error: `User with email ${email} already exists`})
    }

    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256',salt)
    .update(Password)
    .digest('hex');

    const user = await User.insertOne({
        name,
        email,
        Password: hashedPassword,
        salt,
    });

    return res.status(201).json({ status: 'success', data:{ id: user._id}})
})

router.post('/login', async (req,res) => {
    const { email, Password} = req.body;

    const existingUser = await User.findOne({
        email,
    });

    if (!existingUser) {
        return res.status(400).json({ error: `User with email ${email} does not exist`})
    }

    const salt = existingUser.salt;
    const hashed = existingUser.Password;

    const hashedPassword = createHmac('sha256', salt)
    .update(Password)
    .digest('hex');

    if (hashed !== hashedPassword) {
        return res.status(400).json({ error: 'Invalid password'});
    }

    const payload ={ 
        _id: existingUser._id,
        email: existingUser.email,
        name: existingUser.name,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET);

    return res.json({ status: 'success', token})
});

export default router;
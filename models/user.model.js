import { Schema, model } from 'mongoose'
import { PassThrough } from 'stream'

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    Password: {
        type: String,
        required: true,
    },
    salt: {
        type: String, 
        required: true,
    },
},
{ timestamps: true}
)

export const User = model('user', userSchema);
export default User


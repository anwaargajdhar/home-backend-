import express from "express";
import {config} from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import pkg, { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';
import productRoute from './routes/productRoute.js';
import stripeRoute from './routes/stripeRoute.js';
import subscriberRoute from "./routes/subscriberRoute.js";
import { authRouter } from "./controllers/authController.js";

config();

const app = express();

app.use(cors());


app.listen(process.env.PORT,()=>console.log(` server running on ${process.env.PORT} port`));


mongoose
    .connect(process.env.MONGO_URL)
    .then(() => console.log("✅ Database is connected"))
    .catch((error) => console.log("❌ MongoDB error:", error.message));
app.use(express.json());

app.use('/stripe',stripeRoute);
app.use("/product",productRoute);
app.use("/subscriber",subscriberRoute);
app.use('/auth',authRouter);


cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
 
})

app.use((req,res,next)=>{
    req.cloudinary = cloudinary;
    next();
});

const storage = new CloudinaryStorage({
    cloudinary:cloudinary,
    params:{
        folder:"image",
        allowedFormats:['jpeg','png','jpg'],
    }
});

const parser = multer({storage:storage });

app.post('/upload-image', parser.single('file'), (req, res) => {
    console.log("Upload request received");

    if (!req.file) {
        console.log('No file found in request');
        return res.status(400).send('No file uploaded');
    }

    try {
        console.log('File details:', {
            fieldname: req.file.fieldname,
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            path: req.file.path || 'no path'
        });

        if (!req.file.path) {
            console.error('No path in uploaded file');
            throw new Error('File uploaded, but no path available');
        }

        console.log('Upload successful, returning URL:', req.file.path);
        res.json({ secure_url: req.file.path });
    } catch (error) {
        console.error('Error during file processing:', error);
        res.status(500).send(error.message || "Internal server error");
    }
});



app.post('/upload-image',parser.single('file'),(req,res)=>{
   console.log("upload request received");

   parser.single('file')(req,res,(err)=>{
    if(err){
        console.error('Multer/Cludinary Error:' ,err);
        return res.status(500).send(err.message);
    }
    console.log("Checking file in request ...");
    if(!req.file){
        console.log(' no file found in request ');
        return res.status(400).send('no file uploaded');
    }
    try{
        console.log('File details:',{
            fieldname:req.file.fieldname,
            originalname:req.file.originalname,
            minetype:req.file.minetype,
            size:req.file.size,
            path:req.file.path||'no path'
        });
        if(!req.file.path){
            console.error('no path in uploaded file');
            throw new Error('File uploaded ,but no path available');
        }
        console.log('uploads successful ,returning URL:',req.file.path);
        res.json({secure_url:req.file.path});
    }
    catch(error){
        console.error('Error during file process :',error);
        console.error("Full error details :",JSON.stringify(error,Object.getOwnPropertyNames(error)));
        res.status(500).send(error.message || "Internal server error") 
    }
   });
});
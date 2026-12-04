import {Router} from 'express';
import multer from 'multer';
import {v2 as cloudinary} from 'cloudinary';
const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:8},fileFilter:(req,file,cb)=>{if(file.mimetype.startsWith('image/'))cb(null,true);else cb(new Error('Only image files are accepted'));}});
const configured=Boolean(process.env.CLOUDINARY_CLOUD_NAME&&process.env.CLOUDINARY_API_KEY&&process.env.CLOUDINARY_API_SECRET);
if(configured)cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET});
router.post('/',upload.array('photos',8),async(req,res)=>{
  if(!configured)return res.status(503).json({message:'Photo uploads are not configured. Please send photos through WhatsApp.'});
  try{const photos=await Promise.all((req.files||[]).map(file=>new Promise((resolve,reject)=>{const stream=cloudinary.uploader.upload_stream({folder:'frame-fusion/customer-uploads',resource_type:'image'},(error,result)=>error?reject(error):resolve({url:result.secure_url,publicId:result.public_id}));stream.end(file.buffer);})));res.status(201).json({photos});}
  catch(error){console.error('Cloudinary upload failed:',error.message);res.status(502).json({message:'Could not upload photos. Please try again.'});}
});
export default router;

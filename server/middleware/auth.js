import jwt from 'jsonwebtoken';
export function requireAdmin(req,res,next){
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!token)return res.status(401).json({message:'Authentication required'});
  try{const payload=jwt.verify(token,process.env.JWT_SECRET);if(payload.role!=='admin')throw new Error('Not admin');req.admin=payload;next();}
  catch{return res.status(401).json({message:'Invalid or expired token'});}
}

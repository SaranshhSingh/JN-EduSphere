import User from '../../models/User.js'
import jwt from 'jsonwebtoken';
import sendMail from '../../middlewares/sendMail.js';
import errorHandler from '../../middlewares/errorHandler.js';
import bcrypt from 'bcryptjs';


export const register = errorHandler(async(req,res)=>{
  const { name, email, phone, password } = req.body;

   
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Generate OTP for email verification
    const otp = Math.floor(Math.random()*1000000);

    // Generate token
      const token = jwt.sign(
    { name, email, phone, password, otp },
    process.env.JWT_SECRET || 'edusphere_secret',
    { expiresIn: '10m' }
  );

    const data  = {
        name,otp
    };
    
    try {
      await sendMail(
              email,
              "EduSphere - OTP Verification",
              data
              
      )
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      return res.status(500).json({ 
        message: 'Failed to send OTP email. Please check your email configuration.',
        error: emailError.message 
      });
    }

    res.status(201).json({
      message: 'Otp Sent to your mail',
      token,
    });
});

export const verifyUser = errorHandler(async(req,res)=>{
  const {otp,token} = req.body;
  if (!token) {
    return res.status(400).json({ message: "Token missing. Please resend OTP." });
  }
  try{
  const verify  = jwt.verify(token,process.env.JWT_SECRET);
  if(!verify)
    return res.status(400).json({
      messege:"otp expired",
    });

    if(parseInt(verify.otp) !== parseInt(otp))
      return res.status(400).json({
        messege:'Wrong OTP',
      });
    const user  = await User.create({
      name:verify.name,
      email:verify.email,
      phone:verify.phone,
      password:verify.password,
    });
    
    res.status(200).json({
      messege:"User Registered",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  }catch(error){
    console.error(error.message);
    return res.status(400).json({message:'otp expired or invalid'})
  }
  

});

export const loginUser = errorHandler(async (req,res)=>{
  const {email,password} = req.body;
  try{
  const user = await User.findOne({email});
  if(!user){
    return res.status(400).json({
      messege:"No User with this email",
    })

  }
  const matchPassword = await bcrypt.compare(password,user.password);
  if(!matchPassword){
    return res.status(400).json({
      messege:"Wrong Password"
    })

  }
  const token = jwt.sign({_id:user._id, userId: user._id, role: user.role}, process.env.JWT_SECRET,{
    expiresIn:'30d',
  });
  res.json({
    messege:`Welcome Back ${user.name}`,
    token,
    user,
  })
}catch(error){
  console.log(error.message);
  res.status(400).json({
    message:"something gone wrong",
  })
}

});

export const myProfile = errorHandler(async (req,res)=>{

  const user = await User.findById(req.user._id);
  res.json({user});

})


import errorHandler from "../middlewares/errorHandler.js";
import  Course  from '../models/Course.js'
import  Video   from "../models/Video.js";


export const createCourse = errorHandler(async(req,res)=>{
    try{
    const {title,description,category,price,instructor,duration} = req.body;

    const thumbnail = req.files?.file?.[0];
    await Course.create({
        title,
        description,
        category,
        instructor,
        thumbnail:thumbnail?.path,
        duration,
        price,

    });
    res.status(201).json({
            message:"course created successfully",
    });
}catch(error){
    console.log(error.message);
}
});

export const createVideo = errorHandler(async (req,res)=>{
    try{
       const course = await Course.findById(req.params.id ); 
        if(!course){
            return res.status(404).json({
                message:"No Course With this id",

            });
        };
            const {title,description}= req.body;
            const file = req.files?.video?.[0];
            console.log("req.file:", req.file);
            console.log("req.body:", req.body);
            const video = await Video.create({
                title,
                description,
                video:file?.path,
                course:course._id,
            });
            res.status(202).json({
                message:"Video Uploaded Successfully",
                video
            })

        }catch(error){
            console.log(error.message);
        }

    });


            
        


import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { CloudinaryUploadFile } from '../../../interfaces/cloudinaryUpload';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { ICourse } from './course.interface';
import { CourseService } from './course.service';

const createCourse = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;

  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      success: false,
      message: 'User not authenticated',
    });
  }

  // For single file upload, use req.file instead of req.files
  const thumbnail = req.file as CloudinaryUploadFile;

  const data = {
    ...req.body,
    thumbnail, // Single file object
  };
  // const userId = '68b5ae658d7077ec73462b94';
  const result = await CourseService.createCourse(userId, data);

  sendResponse<ICourse>(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Course created successfully',
    data: result,
  });
});

// for multiple image uploads

// const createCourseWithMultipleImages = catchAsync(
//   async (req: Request, res: Response) => {
// const userId = req.user?._id as string;

// if (!userId) {
//   return res.status(httpStatus.UNAUTHORIZED).json({
//     success: false,
//     message: 'User not authenticated',
//   });
// }

//     // Validate max files (max 5)
//     if (req.files && Array.isArray(req.files) && req.files.length > 5) {
//       return res.status(httpStatus.BAD_REQUEST).json({
//         success: false,
//         message: 'Maximum 5 images allowed',
//       });
//     }

//     const images = req.files as CloudinaryUploadFile[];

//     if (!images || images.length === 0) {
//       return res.status(httpStatus.BAD_REQUEST).json({
//         success: false,
//         message: 'At least one image is required',
//       });
//     }

//     const data = {
//       ...req.body,
//       images,
//     };

//     // const userId = '68b5ae658d7077ec73462b94';
//     const result = await CourseService.createCourseWithMultipleImages(
//       userId,
//       data,
//     );

//     sendResponse<ICourse>(res, {
//       statusCode: httpStatus.CREATED,
//       success: true,
//       message: 'Course created with multiple images successfully',
//       data: result,
//     });
//   },
// );

export const CourseController = {
  createCourse,
  // createCourseWithMultipleImages,
};

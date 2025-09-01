/* eslint-disable no-undef */
import httpStatus from 'http-status';
import slugify from 'slugify';
import ApiError from '../../../errors/ApiError';
import {
  deleteCloudinaryFiles,
  uploadToCloudinary,
} from '../../../shared/cloudinary';
import { User } from '../auth/auth.model';
import { ICourse } from './course.interface';
import { Course } from './course.model';

const createCourse = async (
  userId: string,
  payload: ICourse & { thumbnail?: Express.Multer.File }, // Add thumbnail as Multer file
): Promise<ICourse | null> => {
  const { title, thumbnail } = payload;

  // Validate that thumbnail exists
  if (!thumbnail) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Thumbnail is required');
  }

  const baseSlug = slugify(title, { lower: true });

  // Upload single image to Cloudinary (wrap in array and take first result)
  const uploadResults = await uploadToCloudinary([thumbnail]);
  const uploadedImage = uploadResults[0];

  const findUser = await User.findOne({ _id: userId });

  if (!findUser) {
    // Clean up uploaded image if user not found
    await deleteCloudinaryFiles([uploadedImage.public_id]);
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const data = {
    ...payload,
    slug: baseSlug,
    thumbnail: uploadedImage.secure_url, // Store the secure URL
    createdBy: userId,
  };

  try {
    const result = await Course.create(data);
    return result;
  } catch (error) {
    // Clean up uploaded image if course creation fails
    await deleteCloudinaryFiles([uploadedImage.public_id]);
    throw error;
  }
};

// for multiple image uploads

// const createCourseWithMultipleImages = async (
//   userId: string,
//   payload: ICourse & { images?: Express.Multer.File[] },
// ): Promise<ICourse | null> => {
//   const { title, images } = payload;

//   // Validate that images exist
//   if (!images || images.length === 0) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       'At least one image is required',
//     );
//   }

//   const baseSlug = slugify(title, { lower: true });

//   // Upload multiple images to Cloudinary
//   const uploadResults = await uploadToCloudinary(images);

//   // Extract secure URLs for all uploaded images
//   const imageUrls = uploadResults.map(result => result.secure_url);

//   const findUser = await User.findOne({ _id: userId });

//   if (!findUser) {
//     // Clean up uploaded images if user not found
//     await deleteCloudinaryFiles(uploadResults.map(img => img.public_id));
//     throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
//   }

//   const data = {
//     ...payload,
//     slug: baseSlug,
//     images: imageUrls, // Store array of image URLs
//     createdBy: userId,
//   };

//   try {
//     const result = await Course.create(data);
//     return result;
//   } catch (error) {
//     // Clean up uploaded images if course creation fails
//     await deleteCloudinaryFiles(uploadResults.map(img => img.public_id));
//     throw error;
//   }
// };

export const CourseService = {
  createCourse,
  // createCourseWithMultipleImages,
};

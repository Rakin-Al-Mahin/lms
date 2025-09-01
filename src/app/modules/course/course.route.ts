// // Define your routes here

import express from 'express';
import multer from 'multer';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { fileFilter, storage } from '../../../shared/cloudinary';
import auth from '../../middlewares/auth';
import { CourseController } from './course.controller';

// Configure multer for single file upload
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 5, // Maximum 5 files
  },
});

const router = express.Router();

router.post(
  '/create-course',
  auth(ENUM_USER_ROLE.ADMIN),
  upload.single('thumbnail'), // Single file upload with field name 'thumbnail'
  // validateRequest(CourseValidation.createCourseZodSchema),
  CourseController.createCourse,
);

// router.post(
//   '/create-course-with-multiple-images',
//   // auth(ENUM_USER_ROLE.ADMIN),
//   upload.array('images', 5), // Accept up to 5 files with field name 'images'
//   // validateRequest(CourseValidation.createCourseZodSchema),
//   CourseController.createCourseWithMultipleImages,
// );

export const CourseRoutes = router;

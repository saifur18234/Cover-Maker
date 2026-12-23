import mongoose from "mongoose";
import StudentInfo from "@/models/StudentInfo";
import connectToDatabase from "@/lib/mongodb";
import type { StudentInfoInput } from "@/lib/validations/student-info";

/** Returns the user's saved academic information, or null if none saved. */
export async function getStudentInfo(userId: mongoose.Types.ObjectId) {
  await connectToDatabase();

  const info = await StudentInfo.findOne({ userId }).lean();
  return info ?? null;
}

/** Creates or updates the user's own saved academic information. */
export async function upsertStudentInfo(
  userId: mongoose.Types.ObjectId,
  data: StudentInfoInput,
) {
  await connectToDatabase();

  const info = await StudentInfo.findOneAndUpdate(
    { userId },
    { $set: data, $setOnInsert: { userId } },
    { upsert: true, returnDocument: "after", runValidators: true },
  );

  return info.toJSON();
}

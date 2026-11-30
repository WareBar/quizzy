import { ChangePasswordInput, ChangePasswordSchema, type UserResponse, UpdateUserInput, UpdateUserSchema } from '@quizzy/shared';
import { BadRequestError, ConflictError, NotFoundError, UnauthorizedError } from '../../errors.js';
import { PrismaClient } from '../../generated/prisma/client.js';
import type { UploadedFile, UploadResult } from '../../plugins/file-upload.js';
import { toUserResponse } from './user.mapper.js';
import bcrypt from 'bcryptjs';
import { PAYLOAD_TTL, type AppCache } from '../../plugins/cache.js';

const PROFILE_NS = 'user:profile';

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const avatarDataUriPattern = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i;




export class UserService {
  constructor(
    private prisma: PrismaClient,
    private uploadAvatar: (file: UploadedFile) => Promise<UploadResult>,
    private cache: AppCache,
  ) {}


  async findById(id: string) {
    const stamp = await this.cache.getStamp(PROFILE_NS, id);
    const key = this.cache.key(PROFILE_NS, id, stamp);

    const cached = await this.cache.get<UserResponse>(key);
    if (cached) return cached;

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError("USER_NOT_FOUND",`User with an id of ${id} not found`)

    const result = toUserResponse(user);
    await this.cache.set(key, result, PAYLOAD_TTL);
    return result;
  }

  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async update(userId:string, input:unknown){
    const user = await this.findById(userId)

    const data: UpdateUserInput = UpdateUserSchema.parse(input)

    if (data.avatar && (data.avatarFileType ?? 'link') === 'file') {
      data.avatar = await this.resolveAvatar(user.id, data.avatar)
    }

    const { avatarFileType, ...updateData } = data

    const updated = await this.prisma.user.update({
      where: {id:user.id},
      data: updateData
    })

    await this.cache.bumpStamp(PROFILE_NS, userId);
    return updated;

  }

  private async resolveAvatar(userId: string, avatar: string): Promise<string> {
    const match = avatarDataUriPattern.exec(avatar)
    if (!match) {
      throw new BadRequestError('AVATAR_INVALID', 'Avatar must be a base64 data URI image')
    }

    const mimetype = match[1].toLowerCase()
    const buffer = Buffer.from(match[2].replace(/\s/g, ''), 'base64')

    if (buffer.length === 0) {
      throw new BadRequestError('AVATAR_INVALID', 'Avatar image is empty')
    }

    if (buffer.length > AVATAR_MAX_BYTES) {
      throw new BadRequestError('AVATAR_TOO_LARGE', 'Avatar must be 5 MB or smaller')
    }

    const subtype = mimetype.split('/')[1] ?? 'png'
    const ext = subtype.replace('+xml', '').replace(/[^a-z0-9]/g, '') || 'png'

    const result = await this.uploadAvatar({
      originalname: `avatar-${userId}.${ext}`,
      mimetype,
      size: buffer.length,
      buffer,
    })

    return result.url
  }

  // get users stats
  // quizzes taken, average score, total points, current streak with label, sublabel, and value
  async stats(id:string){
    const quizzes = await this.prisma.quizParticipant.findMany({
      where:{userId:id, session:{status:"FINISHED"}},
      select:{
        sessionId:true,
        session:{
          select:{
            quiz:{
              select:{
                questions:{
                  select:{ questionId:true }
                }
              }
            }
          }
        },
        answers:{
          select:{
            totalPoints:true,
            isCorrect:true,
            questionId:true,
          }
        }
      }
    })

    const quizzesTaken = quizzes.length;

    let totalQuestions = 0;
    let correctAnswers = 0;
    let totalPoints = 0;

    for (const quiz of quizzes) {
      const questionIds = new Set(quiz.session.quiz.questions.map((q) => q.questionId));
      totalQuestions += questionIds.size;

      for (const answer of quiz.answers) {
        if (!answer.isCorrect || !questionIds.has(answer.questionId)) continue;
        correctAnswers += 1;
        totalPoints += answer.totalPoints ?? 0;
      }
    }

    const accuracy = totalQuestions === 0 ? 0 : Math.round((correctAnswers / totalQuestions) * 100);

    const data = [
      {
      label: "Quizzes taken",
      subLabel: 'The number of quizzes you have taken',
      value: quizzesTaken
      },
      {
      label: "Average score",
      subLabel: 'Overall average',
      value: `${accuracy}%`
      },
      {
      label: "Total points",
      subLabel: 'Summation of correct answers',
      value: totalPoints
      },
    ]

    return data


  }

  async changePassword(userId:string, input:unknown){
    const data: ChangePasswordInput = ChangePasswordSchema.parse(input)

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {password:true}
    })

    if (!user){
      throw new NotFoundError("USER_NOT_FOUND","User not found")
    }

    const valid = await bcrypt.compare(data.currentPassword, user.password)
    if (!valid){
      throw new UnauthorizedError("INVALID_CREDENTIALS","Current password doesnt match")
    }

    if (data.newPassword !== data.confirmPassword){
      throw new ConflictError("PASSWORD_DOESNT_MATCH","New and Confirm password doesnt match")
    }

    const hashedNewPassword = await bcrypt.hash(data.confirmPassword, 10);
    await this.prisma.user.update({
      where: {id:userId},
      data: {password: hashedNewPassword}
    })

    await this.prisma.refreshSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await this.cache.bumpStamp(PROFILE_NS, userId);

    return {
      "message":"Changed Password Successfully"
    }
    

  }

}

import { NotFoundError } from '../../errors.js';
import { PrismaClient } from '../../generated/prisma/client.js';
import { toUserResponse } from './user.mapper.js';

export class UserService {
  constructor(private prisma: PrismaClient) {}


  async findById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError("USER_NOT_FOUND",`User with an id of ${id} not found`)

    return toUserResponse(user);
  }

  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }

  // get users stats
  // quizzes taken, average score, total points, current streak with label, sublabel, and value
  async stats(id:string){
    const quizzes = await this.prisma.quizParticipant.findMany({
      where:{userId:id},
      select:{
        sessionId:true,
        answers:{
          select:{
            totalPoints:true,
            isCorrect:true,
          }
        }
      }
    })

    const quizzesTaken = quizzes.length;

    const allAnswers = quizzes.flatMap((q) => q.answers);
    // average correctness
    const accuracy =
      allAnswers.length === 0
        ? 0
        : (allAnswers.filter((a) => a.isCorrect).length / allAnswers.length) * 100;

    const totalPoints = allAnswers
      .filter((a) => a.isCorrect)
      .reduce((sum, a) => sum + (a.totalPoints ?? 0), 0);

    const data = [
      {
      label: "Quizzes taken",
      subLabel: 'The number of quizzes you have taken',
      value: quizzesTaken
      },
      {
      label: "Average score",
      subLabel: 'Correct / inCorrect',
      value: `${accuracy.toFixed(0)}%`
      },
      {
      label: "Total points",
      subLabel: 'Summation of all answers',
      value: totalPoints
      },
    ]

    return data


  }

}

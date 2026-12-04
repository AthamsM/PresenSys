import prisma from '../config/database.js';

class AttendanceRepository {

  async existsByClassAndDate(classId, date) {
    const startDate = new Date(`${date}T00:00:00`);
    const endDate = new Date(`${date}T23:59:59`);
    const attendance = await prisma.attendance.findFirst({
        where: {
            date: {
              gte: startDate,
              lte: endDate,
            },
            student: {
              classId: classId,
            },
        },
    });
    return !!attendance;
}

  async registerInBatch(register) {
   
    return prisma.$transaction(
      register.map((reg) => 
        prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: reg.studentId,
              date: new Date(reg.date),
            },
          },

          update: { 
            present: reg.present,
            excusedAbsence: reg.excusedAbsence || '',
          },

          create: {
            studentId: reg.studentId,
            date: new Date(reg.date),
            present: reg.present, 
            excusedAbsence: reg.excusedAbsence || '',
          },
        })
      )
    );
  }

  async getAttendanceByClassAndDate(classId, date) {
    const startDate = new Date(`${date}T00:00:00`);
    const endDate = new Date(`${date}T23:59:59`);

    return prisma.attendance.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
        student: {
          classId: Number(classId),
        },
      },
      select: {
        studentId: true,
        present: true,
        excusedAbsence: true,
      },
    });
}

  async foulsPerMonth(year) {

    const startDate = new Date(`${year}-01-01T00:00:00`);
    const endDate = new Date(`${year}-12-31T23:59:59`);

    return prisma.$queryRaw`
    
      SELECT EXTRACT(month FROM date)::int AS mnt, 
      COUNT(*) FILTER (WHERE present = true)::int AS presences,
      COUNT(*) FILTER (WHERE present = false)::int AS fouls 
      FROM "attendance" 
      WHERE date >= ${startDate} AND date <= ${endDate}
      GROUP BY mnt
      ORDER BY mnt ASC;
    
    `;

  }

  async studentsMostFouls(year) {

    const mostFouls = await prisma.attendance.groupBy({

      by: "studentId", 
      where: {
        date : {gte: new Date(`${year}-01-01T00:00:00`), lte: new Date(`${year}-12-31T23:59:59`)}, 
        present: false
      },
      _count: {studentId: true},
      orderBy: { _count: {studentId: "desc"}},
      take: 10,

    });

    const presences = await prisma.attendance.groupBy({

      by: "studentId", 
      where: {
        studentId: {in: mostFouls.map(fouls => fouls.studentId)},
        date : {gte: new Date(`${year}-01-01T00:00:00`), lte: new Date(`${year}-12-31T23:59:59`)}, 
        present: true,
      },
      _count: {studentId: true},

    });

    const students = await prisma.student.findMany({where: {id: {in: mostFouls.map(fouls => fouls.studentId)}}});

    return mostFouls.map(fouls => ({

      student: students.find(student => student.id === fouls.studentId),
      fouls: fouls._count.studentId,
      presences: presences.find(presence => presence.studentId === fouls.studentId)?._count.studentId ?? 0,

    }));

  }

  async classesFouls(year) {

    const mostFouls = await prisma.attendance.groupBy({

      by: "studentId", 
      where: {
        date : {gte: new Date(`${year}-01-01T00:00:00`), lte: new Date(`${year}-12-31T23:59:59`)}, 
        present: false,
      },
      _count: {studentId: true},

    });

    const presences = await prisma.attendance.groupBy({

      by: "studentId", 
      where: {
        date : {gte: new Date(`${year}-01-01T00:00:00`), lte: new Date(`${year}-12-31T23:59:59`)}, 
        present: true,
      },
      _count: {studentId: true},

    });

    const students = await prisma.student.findMany({include: {class: true}});

    const totalFouls = students.map(student => ({

      classes: student.class,
      fouls: mostFouls.find(fouls => fouls.studentId == student.id)?._count.studentId ?? 0,
      presences: presences.find(presence => presence.studentId === student.id)?._count.studentId ?? 0,

    }));

    return totalFouls.filter(total => total.classes.schoolYear == year);

  }

  async presencesFouls(year) {

    const startDate = new Date(`${year}-01-01T00:00:00`);
    const endDate = new Date(`${year}-12-31T23:59:59`);

    return prisma.$queryRaw`
    
      SELECT 
      COUNT(*) FILTER (WHERE present = true)::int AS presences,
      COUNT(*) FILTER (WHERE present = false)::int AS fouls 
      FROM "attendance" 
      WHERE date >= ${startDate} AND date <= ${endDate};
    
    `;

  }
  
}

export default new AttendanceRepository();
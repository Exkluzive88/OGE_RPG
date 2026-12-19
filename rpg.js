export function getLevelInfo(xp) {
  const level = Math.floor(xp / 300) + 1;
  let league = 'Бронза';
  if (xp >= 3000) league = 'Алмаз';
  else if (xp >= 1500) league = 'Золото';
  else if (xp >= 600) league = 'Серебро';
  return { level, league };
}

export function calcSubjectStats(subject, allTasks, solvedIds) {
  const subjTasks = allTasks.filter(t => t.subject === subject.id);
  const solvedCount = subjTasks.filter(t => solvedIds.includes(t.id)).length;
  const pct = subjTasks.length ? Math.round((solvedCount / subjTasks.length) * 100) : 0;

  const predictedPoints = Math.round((pct / 100) * subject.maxPoints);
  let grade = 2;
  if (predictedPoints >= subject.grades['5']) grade = 5;
  else if (predictedPoints >= subject.grades['4']) grade = 4;
  else if (predictedPoints >= subject.grades['3']) grade = 3;

  return { pct, predictedPoints, grade, solvedCount, total: subjTasks.length };
}

export function buildLeagueTop(userXp) {
  const bots = [
    { name: 'Алиса К.', xp: Math.max(userXp + 340, 920), isMe: false },
    { name: 'Ты', xp: userXp, isMe: true },
    { name: 'Максим В.', xp: Math.max(userXp - 180, 140), isMe: false }
  ];
  return bots.sort((a, b) => b.xp - a.xp);
}

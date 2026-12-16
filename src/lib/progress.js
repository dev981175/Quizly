export function getPracticeStreak(attempts) {
  const dayMs = 24 * 60 * 60 * 1000
  const practiceDays = [
    ...new Set(
      attempts
        .map((attempt) => {
          const date = new Date(attempt.createdAt)
          return Number.isNaN(date.getTime())
            ? null
            : Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
        })
        .filter((date) => date !== null)
    ),
  ].sort((first, second) => second - first)

  if (!practiceDays.length) return 0

  const today = new Date()
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  if (todayUtc - practiceDays[0] > dayMs) return 0

  let streak = 1
  for (
    let index = 1;
    index < practiceDays.length && practiceDays[index - 1] - practiceDays[index] === dayMs;
    index += 1
  ) {
    streak += 1
  }

  return streak
}

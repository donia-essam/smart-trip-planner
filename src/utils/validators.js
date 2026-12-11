export function validateActivity(activity) {
  const errors = {}
  if (!activity.title?.trim()) errors.title = 'Give this activity a name.'
  if (!Number.isFinite(Number(activity.duration)) || Number(activity.duration) < 0) errors.duration = 'Enter a valid duration.'
  if (!Number.isFinite(Number(activity.cost)) || Number(activity.cost) < 0) errors.cost = 'Enter a valid cost.'
  return errors
}

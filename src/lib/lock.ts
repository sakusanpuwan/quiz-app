// Runs database rewrites one at a time, so an update cannot overwrite a question you are saving.
let queue: Promise<unknown> = Promise.resolve()

export function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

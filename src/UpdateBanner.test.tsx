// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import UpdateBanner from './UpdateBanner'

afterEach(cleanup)

test('shows nothing until an update is ready', () => {
  render(<UpdateBanner ready={false} onReload={() => {}} />)
  expect(screen.queryByRole('button')).toBeNull()
})

test('reloads when tapped', async () => {
  const onReload = vi.fn()
  render(<UpdateBanner ready onReload={onReload} />)
  await userEvent.click(screen.getByRole('button', { name: /update available/i }))
  expect(onReload).toHaveBeenCalledOnce()
})

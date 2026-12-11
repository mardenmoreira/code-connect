import { render, screen } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

const wcagTwoAnd21AA = {
  runOnly: {
    type: 'tag' as const,
    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  },
}

function formatViolations(results: axe.AxeResults) {
  return results.violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `- ${node.target.join(' ')}\n  ${node.failureSummary ?? ''}`)
        .join('\n')

      return `[${violation.impact}] ${violation.id}: ${violation.help}\n${nodes}`
    })
    .join('\n\n')
}

async function expectAccessiblePage(path: string) {
  window.history.replaceState({}, '', path)
  render(<App />)

  await screen.findByRole('main')
  const results = await axe.run(document, wcagTwoAnd21AA)

  expect(results.violations, formatViolations(results)).toEqual([])
}

afterEach(() => {
  window.history.replaceState({}, '', '/')
})

describe('WCAG 2.1 Level AA automated accessibility', () => {
  it('has no detected accessibility violations on the login page', async () => {
    await expectAccessiblePage('/')
  })

  it('has no detected accessibility violations on the registration page', async () => {
    await expectAccessiblePage('/register')
  })
})

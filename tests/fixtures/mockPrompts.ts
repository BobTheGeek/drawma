import type { Prompt } from '../../src/types'

export const mockEasyPrompt: Prompt = {
  id: 'prompt_easy_1',
  text: 'Cat',
  category: 'easy',
}

export const mockMediumPrompt: Prompt = {
  id: 'prompt_medium_1',
  text: 'Dancing',
  category: 'medium',
}

export const mockHardPrompt: Prompt = {
  id: 'prompt_hard_1',
  text: 'Time',
  category: 'hard',
}

export const createMockPrompt = (overrides?: Partial<Prompt>): Prompt => ({
  id: `prompt_${Math.random().toString(36).substr(2, 9)}`,
  text: 'Test Prompt',
  category: 'easy',
  ...overrides,
})

export const mockUsedPrompts = ['Cat', 'Dog', 'Tree', 'House', 'Car']

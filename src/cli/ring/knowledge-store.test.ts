import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { attachMemoryProfile } from './memory-store'
import {
  indexKnowledgeTree,
  isFilesystemRoot,
  KnowledgeStoreError,
  searchKnowledge
} from './knowledge-store'

let root: string | undefined

afterEach(async () => {
  if (root) {
    await rm(root, { recursive: true, force: true })
    root = undefined
  }
})

describe('knowledge index', () => {
  it('finds a course note and skips files outside the directory', async () => {
    root = await mkdtemp(join(tmpdir(), 'orca-knowledge-'))
    const userData = join(root, 'profile')
    const docs = join(root, 'docs')
    const outside = join(root, 'outside')
    attachMemoryProfile(userData)
    mkdirSync(docs)
    mkdirSync(join(docs, 'node_modules'))
    mkdirSync(outside)
    writeFileSync(
      join(docs, 'lecture.md'),
      'The pumping lemma separates regular languages from context-free ones.'
    )
    writeFileSync(
      join(docs, 'node_modules', 'secret.md'),
      'node_modules should stay out of the index'
    )
    writeFileSync(join(outside, 'other.md'), 'A file outside the root is not part of this course.')
    symlinkSync(join(outside, 'other.md'), join(docs, 'linked.md'))
    const directory = join(userData, 'ring')
    mkdirSync(directory)

    expect(indexKnowledgeTree(directory, docs)).toBe(1)
    const hits = searchKnowledge(directory, 'pumping lemma')
    expect(hits.map((hit) => hit.path)).toEqual(['lecture.md'])
    expect(hits[0]?.snippet).toContain('regular languages')
    expect(searchKnowledge(directory, 'node_modules should stay')).toEqual([])
    expect(searchKnowledge(directory, 'outside the root')).toEqual([])
    expect(() => indexKnowledgeTree(directory, join(docs, 'missing'))).toThrow(KnowledgeStoreError)
    expect(() => indexKnowledgeTree(directory, '/')).toThrow(KnowledgeStoreError)
  })

  it('treats a drive root and a UNC share as too broad to index', () => {
    expect(isFilesystemRoot('/')).toBe(true)
    expect(isFilesystemRoot('\\')).toBe(true)
    expect(isFilesystemRoot('//')).toBe(true)
    expect(isFilesystemRoot('\\\\')).toBe(true)
    expect(isFilesystemRoot('C:\\')).toBe(true)
    expect(isFilesystemRoot('C:/')).toBe(true)
    expect(isFilesystemRoot('\\\\?\\C:\\')).toBe(true)
    expect(isFilesystemRoot('\\\\server\\share')).toBe(true)
    expect(isFilesystemRoot('//server/share')).toBe(true)
    expect(isFilesystemRoot('\\\\?\\UNC\\server\\share')).toBe(true)
    expect(isFilesystemRoot('\\\\.\\UNC\\server\\share')).toBe(true)
    expect(isFilesystemRoot('/tmp/notes')).toBe(false)
    expect(isFilesystemRoot('//server/share/notes')).toBe(false)
    expect(isFilesystemRoot('\\\\?\\C:\\notes')).toBe(false)
    expect(isFilesystemRoot('\\\\?\\UNC\\server\\share\\notes')).toBe(false)
    expect(() => indexKnowledgeTree('unused', '\\')).toThrow(
      'Index root must be a folder inside a drive'
    )
    expect(() => indexKnowledgeTree('unused', '//')).toThrow(
      'Index root must be a folder inside a drive'
    )
    expect(() => indexKnowledgeTree('unused', '\\\\')).toThrow(
      'Index root must be a folder inside a drive'
    )
    expect(() => indexKnowledgeTree('unused', '\\\\?\\UNC\\server\\share')).toThrow(
      'Index root must be a folder inside a drive'
    )
  })
})

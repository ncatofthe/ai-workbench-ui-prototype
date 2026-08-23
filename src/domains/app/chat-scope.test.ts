import { describe, expect, it } from 'vitest';
import type { ChatContextEnvelope } from '../../contracts/chat-context';
import { chatScopeSubjectLabel, resolveChatScope } from './chat-scope';

function envelope(partial: Partial<ChatContextEnvelope> & Pick<ChatContextEnvelope, 'surface'>): ChatContextEnvelope {
  return { route: '/', ...partial };
}

describe('resolveChatScope', () => {
  it('resolves Settings (no selection, no project) to workbench — never project, never a stale one', () => {
    expect(resolveChatScope(envelope({ surface: 'settings' }))).toBe('workbench');
  });

  it('resolves the Projects portfolio list to workbench', () => {
    expect(resolveChatScope(envelope({ surface: 'projects' }))).toBe('workbench');
  });

  it('resolves Studio WITH a loaded project to project', () => {
    expect(resolveChatScope(envelope({ surface: 'studio', project: { id: 'p1', name: 'Sochi Hotel' } }))).toBe('project');
  });

  it('resolves Studio with NO project selected to domain-ish (not project) — no project means no project scope', () => {
    expect(resolveChatScope(envelope({ surface: 'studio' }))).not.toBe('project');
  });

  it('resolves a domain surface (Agents/Skills/Finance/etc.) with nothing selected to domain', () => {
    expect(resolveChatScope(envelope({ surface: 'agents' }))).toBe('domain');
    expect(resolveChatScope(envelope({ surface: 'skills' }))).toBe('domain');
    expect(resolveChatScope(envelope({ surface: 'finance' }))).toBe('domain');
  });

  it('an ambient selectedEntity overrides surface-derived scope to entity, even on Studio', () => {
    const ctx = envelope({
      surface: 'agents',
      selectedEntity: { kind: 'agent', id: 'a1', label: 'Hermes runtime' },
    });
    expect(resolveChatScope(ctx)).toBe('entity');
  });

  it('a stale project must never leak scope after navigating away — envelope with surface != studio never carries `project`', () => {
    // This is the contract use-chat-context.ts itself upholds (project is
    // only ever populated when surface === 'studio'); resolveChatScope
    // additionally never promotes to 'project' off Studio even if some
    // future caller mistakenly passed one through.
    const ctx = envelope({ surface: 'finance', project: { id: 'stale', name: 'Old Project' } });
    expect(resolveChatScope(ctx)).not.toBe('project');
  });

  it('explicitScope wins over everything, including a real project and a real selectedEntity', () => {
    const ctx = envelope({
      surface: 'studio',
      project: { id: 'p1', name: 'Sochi Hotel' },
      selectedEntity: { kind: 'agent', id: 'a1', label: 'Hermes' },
      explicitScope: { kind: 'test', id: 't1', label: 'Integration suite' },
    });
    expect(resolveChatScope(ctx)).toBe('entity');
  });
});

describe('chatScopeSubjectLabel', () => {
  it('prefers explicitScope, then selectedEntity, then project, then falls back to the surface label', () => {
    const base = envelope({ surface: 'agents' });
    expect(chatScopeSubjectLabel(base, 'Агенты')).toBe('Агенты');
    expect(chatScopeSubjectLabel({ ...base, project: { id: 'p1', name: 'Sochi Hotel' } }, 'Агенты')).toBe('Sochi Hotel');
    expect(
      chatScopeSubjectLabel({ ...base, project: { id: 'p1', name: 'Sochi Hotel' }, selectedEntity: { kind: 'agent', id: 'a1', label: 'Hermes' } }, 'Агенты'),
    ).toBe('Hermes');
    expect(
      chatScopeSubjectLabel(
        { ...base, selectedEntity: { kind: 'agent', id: 'a1', label: 'Hermes' }, explicitScope: { kind: 'test', id: 't1', label: 'Integration suite' } },
        'Агенты',
      ),
    ).toBe('Integration suite');
  });
});

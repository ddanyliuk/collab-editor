import { describe, it, expect } from 'vitest';
import { roomName } from '../src/ws/collab.js';

describe('roomName', () => {
  it('namespaces rooms by tenant and document', () => {
    expect(roomName('acme', 'doc-1')).toBe('acme::doc-1');
  });

  it('keeps identical document ids in different tenants isolated', () => {
    expect(roomName('acme', 'doc-1')).not.toBe(roomName('globex', 'doc-1'));
  });
});
